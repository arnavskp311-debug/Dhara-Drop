import { Router, Request, Response } from 'express';
import { db } from '../db/connection.js';
import { logAudit } from '../services/auditService.js';
import crypto from 'crypto';

const router = Router();

// Calculate Haversine distance in meters
function getHaversineDistanceMeters(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6371000; // Earth radius in meters
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

// Check for potential duplicate spring
router.post('/check-duplicate', (req: Request, res: Response) => {
  const { name, village, district, latitude, longitude } = req.body;

  if (!district) {
    return res.status(400).json({ error: 'District is required' });
  }

  const existingSprings = db.prepare(`
    SELECT id, name, village, district, source_type, latitude, longitude
    FROM springs
    WHERE district = ?
  `).all(district) as any[];

  const potentialDuplicates: any[] = [];

  for (const spring of existingSprings) {
    let matchReason = '';
    let distanceMeters: number | null = null;

    if (latitude && longitude && spring.latitude && spring.longitude) {
      distanceMeters = getHaversineDistanceMeters(Number(latitude), Number(longitude), spring.latitude, spring.longitude);
      if (distanceMeters < 500) {
        matchReason = `Located within ${Math.round(distanceMeters)}m of this existing spring`;
      }
    }

    if (name && spring.name.toLowerCase().trim() === name.toLowerCase().trim()) {
      matchReason = matchReason ? `${matchReason} & exact name match` : 'Exact name match in same district';
    } else if (village && spring.village.toLowerCase().trim() === village.toLowerCase().trim() && name && spring.name.toLowerCase().includes(name.toLowerCase())) {
      matchReason = matchReason ? `${matchReason} & similar name in same village` : 'Similar name in same village';
    }

    if (matchReason) {
      potentialDuplicates.push({
        ...spring,
        distanceMeters: distanceMeters ? Math.round(distanceMeters) : null,
        matchReason
      });
    }
  }

  return res.json({
    hasDuplicates: potentialDuplicates.length > 0,
    potentialDuplicates
  });
});

// List all springs with filters
router.get('/', (req: Request, res: Response) => {
  const { district, source_type, status, search, include_demo } = req.query;

  let query = `
    SELECT s.*,
      (SELECT flow_status FROM reports WHERE spring_id = s.id ORDER BY observation_timestamp DESC LIMIT 1) as latest_flow_status,
      (SELECT observation_timestamp FROM reports WHERE spring_id = s.id ORDER BY observation_timestamp DESC LIMIT 1) as latest_observation_timestamp,
      (SELECT review_status FROM reports WHERE spring_id = s.id ORDER BY observation_timestamp DESC LIMIT 1) as latest_review_status,
      (SELECT risk_category FROM reports WHERE spring_id = s.id ORDER BY observation_timestamp DESC LIMIT 1) as latest_risk_category,
      (SELECT COUNT(*) FROM reports WHERE spring_id = s.id) as total_reports_count
    FROM springs s
    WHERE 1=1
  `;
  const params: any[] = [];

  if (district && district !== 'ALL') {
    query += ' AND s.district = ?';
    params.push(district);
  }

  if (source_type && source_type !== 'ALL') {
    query += ' AND s.source_type = ?';
    params.push(source_type);
  }

  if (status && status !== 'ALL') {
    query += ' AND s.status = ?';
    params.push(status);
  }

  if (include_demo === 'false') {
    query += ' AND s.is_demo = 0';
  }

  if (search) {
    query += ' AND (s.name LIKE ? OR s.village LIKE ? OR s.id LIKE ?)';
    const term = `%${search}%`;
    params.push(term, term, term);
  }

  query += ' ORDER BY s.name ASC';

  const springs = db.prepare(query).all(...params) as any[];

  // Compute freshness & marker color classification for each spring
  const now = new Date().getTime();
  const enhancedSprings = springs.map(s => {
    let freshness: 'fresh' | 'aging' | 'stale' | 'no_data' = 'no_data';
    let daysSinceLastObservation: number | null = null;

    if (s.latest_observation_timestamp) {
      const obsTime = new Date(s.latest_observation_timestamp).getTime();
      daysSinceLastObservation = Math.floor((now - obsTime) / (1000 * 60 * 60 * 24));
      if (daysSinceLastObservation <= 30) {
        freshness = 'fresh';
      } else if (daysSinceLastObservation <= 60) {
        freshness = 'aging';
      } else {
        freshness = 'stale';
      }
    }

    // Determine map color classification
    // Green: Verified recent observation indicates normal water flow
    // Yellow: Trickling, conflicting reports, stale observations, or requiring review
    // Red: Verified dry spring or authorized urgent spring-flow report
    // Grey: Unknown, unavailable, insufficient evidence, or stale requiring reassessment
    let markerColor: 'green' | 'yellow' | 'red' | 'grey' = 'grey';
    let markerReason = 'No observations available yet';

    if (!s.latest_flow_status) {
      markerColor = 'grey';
      markerReason = 'No recent observation on record';
    } else if (s.latest_flow_status === 'Completely Dried') {
      markerColor = 'red';
      markerReason = 'Verified dry spring condition requiring immediate attention';
    } else if (freshness === 'stale') {
      markerColor = 'grey';
      markerReason = `Observation is stale (${daysSinceLastObservation} days old), requiring seasonal reassessment`;
    } else if (s.latest_flow_status === 'Trickling') {
      markerColor = 'yellow';
      markerReason = 'Trickling water flow detected; catchment review recommended';
    } else if (s.latest_flow_status === 'Normal') {
      if (s.latest_review_status === 'Verified') {
        markerColor = 'green';
        markerReason = 'Verified recent observation confirms normal healthy water flow';
      } else {
        markerColor = 'yellow';
        markerReason = 'Normal flow reported, awaiting field verification';
      }
    } else {
      markerColor = 'grey';
      markerReason = 'Condition undetermined or conflicting records';
    }

    return {
      ...s,
      freshness,
      daysSinceLastObservation,
      markerColor,
      markerReason
    };
  });

  return res.json({ springs: enhancedSprings });
});

// Get single spring with history
router.get('/:id', (req: Request, res: Response) => {
  const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;

  const spring = db.prepare('SELECT * FROM springs WHERE id = ?').get(id) as any;
  if (!spring) {
    return res.status(404).json({ error: 'Spring not found' });
  }

  const reports = db.prepare(`
    SELECT * FROM reports
    WHERE spring_id = ?
    ORDER BY observation_timestamp DESC
  `).all(id);

  const fieldVisits = db.prepare(`
    SELECT * FROM field_visits
    WHERE spring_id = ?
    ORDER BY scheduled_date DESC
  `).all(id);

  const restorationActions = db.prepare(`
    SELECT * FROM restoration_actions
    WHERE spring_id = ?
    ORDER BY created_at DESC
  `).all(id);

  return res.json({
    spring,
    reports,
    fieldVisits,
    restorationActions
  });
});

// Propose or register a new spring
router.post('/', (req: Request, res: Response) => {
  const { name, village, district, source_type, latitude, longitude, elevation_m, is_demo } = req.body;

  if (!name || !village || !district || !source_type || latitude === undefined || longitude === undefined) {
    return res.status(400).json({ error: 'Missing required spring registration fields' });
  }

  const districtPrefix = district.slice(0, 3).toUpperCase();
  const id = `SPR-${districtPrefix}-${Date.now().toString().slice(-4)}`;
  const now = new Date().toISOString();

  const stmt = db.prepare(`
    INSERT INTO springs (id, name, village, district, source_type, latitude, longitude, elevation_m, status, is_demo, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'active', ?, ?, ?)
  `);

  stmt.run(
    id,
    name.trim(),
    village.trim(),
    district.trim(),
    source_type,
    Number(latitude),
    Number(longitude),
    elevation_m ? Number(elevation_m) : null,
    is_demo ? 1 : 0,
    now,
    now
  );

  logAudit({
    action: 'SPRING_REGISTERED',
    actorId: req.user?.id || 'PUBLIC_USER',
    actorRole: req.user?.role || 'public_reporter',
    targetEntity: 'SPRING',
    targetId: id,
    ipAddress: req.ip || '127.0.0.1',
    details: { name, village, district, source_type }
  });

  return res.status(201).json({
    message: 'Spring registered successfully',
    springId: id
  });
});

export default router;
