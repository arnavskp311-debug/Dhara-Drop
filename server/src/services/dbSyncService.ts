import fs from 'fs';
import path from 'path';
import { db, isTursoActive } from '../db/connection.js';
import { config } from '../config.js';

const SUPABASE_URL = process.env.SUPABASE_URL || config.supabaseUrl;
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || config.supabaseServiceRoleKey;
const BUCKET = process.env.SUPABASE_STORAGE_BUCKET || config.supabaseStorageBucket || 'spring-photos';

/**
 * High-performance fetch with timeout to prevent serverless cold-start blocking
 */
async function fetchWithTimeout(url: string, options: RequestInit = {}, timeoutMs = 1500): Promise<Response> {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { ...options, signal: controller.signal });
    clearTimeout(id);
    return res;
  } catch (err) {
    clearTimeout(id);
    throw err;
  }
}

export interface PersistentReportRecord {
  id: string;
  idempotency_key: string;
  spring_id: string;
  spring_name: string;
  village: string;
  district: string;
  source_type: string;
  flow_status: string;
  latitude: number;
  longitude: number;
  location_source: string;
  gps_accuracy?: number;
  observation_timestamp: string;
  submission_timestamp: string;
  photo_url: string;
  photo_file_id?: string;
  photo_storage_type?: string;
  visible_erosion?: number;
  construction_nearby?: number;
  discoloration_debris?: number;
  recent_rainfall?: number;
  user_notes?: string;
  reporter_type?: string;
  reporter_contact?: string;
  review_status: string;
  reviewer_id?: string;
  verification_timestamp?: string;
  risk_category?: string;
  risk_explanation?: string;
  internal_reviewer_notes?: string;
  consent_version?: string;
  schema_version?: string;
  is_demo?: number;
  ai_analysis?: string;
}

/**
 * Uploads a JSON record to persistent Supabase Cloud Storage
 */
export async function persistJsonToCloud(remotePath: string, data: any): Promise<boolean> {
  if (!SUPABASE_URL || !SUPABASE_KEY) return false;
  try {
    const url = `${SUPABASE_URL.replace(/\/$/, '')}/storage/v1/object/${BUCKET}/${remotePath}`;
    const res = await fetchWithTimeout(url, {
      method: 'POST',
      headers: {
        'apikey': SUPABASE_KEY,
        'Authorization': `Bearer ${SUPABASE_KEY}`,
        'Content-Type': 'application/json',
        'x-upsert': 'true'
      },
      body: JSON.stringify(data, null, 2)
    });
    return res.ok;
  } catch (err) {
    console.warn(`Failed to persist JSON to ${remotePath}:`, err);
    return false;
  }
}

/**
 * Downloads a JSON record from persistent Supabase Cloud Storage
 */
export async function fetchJsonFromCloud<T = any>(remotePath: string): Promise<T | null> {
  if (!SUPABASE_URL || !SUPABASE_KEY) return null;
  try {
    const url = `${SUPABASE_URL.replace(/\/$/, '')}/storage/v1/object/public/${BUCKET}/${remotePath}`;
    const res = await fetchWithTimeout(url);
    if (!res.ok) return null;
    return await res.json() as T;
  } catch {
    return null;
  }
}

/**
 * Backs up the SQLite database binary file to Supabase Cloud Storage
 */
export async function backupSqliteToCloud(): Promise<boolean> {
  if (isTursoActive) return true;
  if (!SUPABASE_URL || !SUPABASE_KEY) return false;
  try {
    if (!fs.existsSync(config.dbPath)) return false;
    // Checkpoint SQLite WAL so main DB file is complete
    try {
      db.pragma('wal_checkpoint(TRUNCATE)');
    } catch {}

    const fileBuf = fs.readFileSync(config.dbPath);
    if (fileBuf.length === 0) return false;

    const url = `${SUPABASE_URL.replace(/\/$/, '')}/storage/v1/object/${BUCKET}/data/dhara_drop.sqlite`;
    const res = await fetchWithTimeout(url, {
      method: 'POST',
      headers: {
        'apikey': SUPABASE_KEY,
        'Authorization': `Bearer ${SUPABASE_KEY}`,
        'Content-Type': 'application/octet-stream',
        'x-upsert': 'true'
      },
      body: fileBuf
    });
    return res.ok;
  } catch (err) {
    console.warn('Failed to backup SQLite to cloud:', err);
    return false;
  }
}

/**
 * Restores the SQLite database from Supabase Cloud Storage on cold start if available
 */
export async function restoreSqliteFromCloud(): Promise<boolean> {
  // Turso is already persistent in the cloud; skip binary snapshot restore
  if (isTursoActive) return false;
  // Do not restore or overwrite local database during automated test execution
  if (process.env.NODE_ENV === 'test') return false;
  if (!SUPABASE_URL || !SUPABASE_KEY) return false;
  try {
    const url = `${SUPABASE_URL.replace(/\/$/, '')}/storage/v1/object/${BUCKET}/data/dhara_drop.sqlite`;
    const res = await fetchWithTimeout(url, {
      headers: {
        'apikey': SUPABASE_KEY,
        'Authorization': `Bearer ${SUPABASE_KEY}`
      }
    });

    if (res.ok) {
      const buf = Buffer.from(await res.arrayBuffer());
      if (buf.length > 100) {
        const dbDir = path.dirname(config.dbPath);
        if (!fs.existsSync(dbDir)) fs.mkdirSync(dbDir, { recursive: true });
        fs.writeFileSync(config.dbPath, buf);
        console.log(`[Database Sync] Restored persistent SQLite snapshot from Supabase (${buf.length} bytes)`);
        return true;
      }
    }
  } catch (err) {
    console.warn('[Database Sync] Cloud SQLite restore skipped:', err);
  }
  return false;
}

/**
 * Synchronizes individual reports stored in Supabase cloud storage into the active SQLite DB
 */
export async function syncReportsFromCloud(): Promise<number> {
  if (isTursoActive) return 0;
  if (process.env.NODE_ENV === 'test') return 0;
  if (!SUPABASE_URL || !SUPABASE_KEY) return 0;
  try {
    const listUrl = `${SUPABASE_URL.replace(/\/$/, '')}/storage/v1/object/list/${BUCKET}`;
    const listRes = await fetchWithTimeout(listUrl, {
      method: 'POST',
      headers: {
        'apikey': SUPABASE_KEY,
        'Authorization': `Bearer ${SUPABASE_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ prefix: 'data/reports/', limit: 100 })
    });

    if (!listRes.ok) return 0;
    const items = await listRes.json() as any[];
    if (!Array.isArray(items)) return 0;

    let restoredCount = 0;
    const insertReportStmt = db.prepare(`
      INSERT OR REPLACE INTO reports (
        id, idempotency_key, spring_id, spring_name, village, district, source_type,
        flow_status, latitude, longitude, location_source, gps_accuracy,
        observation_timestamp, submission_timestamp, photo_url, photo_file_id,
        photo_storage_type, visible_erosion, construction_nearby, discoloration_debris,
        recent_rainfall, user_notes, reporter_type, reporter_contact,
        review_status, reviewer_id, verification_timestamp, risk_category,
        risk_explanation, internal_reviewer_notes, consent_version, schema_version,
        is_demo, ai_analysis
      ) VALUES (
        @id, @idempotency_key, @spring_id, @spring_name, @village, @district, @source_type,
        @flow_status, @latitude, @longitude, @location_source, @gps_accuracy,
        @observation_timestamp, @submission_timestamp, @photo_url, @photo_file_id,
        @photo_storage_type, @visible_erosion, @construction_nearby, @discoloration_debris,
        @recent_rainfall, @user_notes, @reporter_type, @reporter_contact,
        @review_status, @reviewer_id, @verification_timestamp, @risk_category,
        @risk_explanation, @internal_reviewer_notes, @consent_version, @schema_version,
        @is_demo, @ai_analysis
      )
    `);

    for (const item of items) {
      if (!item.name || !item.name.endsWith('.json')) continue;
      const report = await fetchJsonFromCloud<PersistentReportRecord>(`data/reports/${item.name}`);
      if (report && report.id) {
        const sanitized = {
          ...report,
          reporter_type: ['public', 'volunteer', 'official'].includes(report.reporter_type as any) ? report.reporter_type : 'public',
          location_source: ['GPS', 'Manual Pin'].includes(report.location_source as any) ? report.location_source : 'GPS',
          flow_status: ['Normal', 'Trickling', 'Completely Dried', 'Unable to determine'].includes(report.flow_status as any) ? report.flow_status : 'Normal',
          source_type: ['Dhara', 'Naula', 'Other Spring', 'Unknown'].includes(report.source_type as any) ? report.source_type : 'Dhara',
          risk_category: report.risk_category === 'Moderate' ? 'Medium' : (['Low', 'Medium', 'High', 'Critical', 'Unknown'].includes(report.risk_category as any) ? report.risk_category : 'Unknown'),
          review_status: ['Awaiting Verification', 'Verified', 'Flagged', 'Rejected'].includes(report.review_status as any) ? report.review_status : 'Awaiting Verification'
        };
        insertReportStmt.run(sanitized);
        restoredCount++;
      }
    }

    if (restoredCount > 0) {
      console.log(`[Database Sync] Synced ${restoredCount} persistent reports from Supabase cloud store.`);
    }
    return restoredCount;
  } catch (err) {
    console.warn('[Database Sync] Failed syncing reports from cloud:', err);
    return 0;
  }
}
