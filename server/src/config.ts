import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '../.env') });

const isVercel = Boolean(process.env.VERCEL);

export const config = {
  port: parseInt(process.env.PORT || '5000', 10),
  nodeEnv: process.env.NODE_ENV || 'development',
  isVercel,
  jwtSecret: process.env.JWT_SECRET || 'dhara-drop-secure-jwt-key-uttarakhand-2026-springs',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  dbPath: isVercel
    ? '/tmp/dhara_drop.sqlite'
    : (process.env.DATABASE_PATH || path.resolve(__dirname, '../dhara_drop.sqlite')),
  uploadDir: isVercel
    ? '/tmp/uploads'
    : (process.env.UPLOAD_DIR || path.resolve(__dirname, '../uploads')),
  
  // Google Cloud / Sheets & Drive configuration (optional, with fallback)
  googleServiceAccountEmail: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL || '',
  googlePrivateKey: process.env.GOOGLE_PRIVATE_KEY || '',
  googleSpreadsheetId: process.env.GOOGLE_SPREADSHEET_ID || '',
  googleDriveFolderId: process.env.GOOGLE_DRIVE_FOLDER_ID || '',

  // AI Service configuration
  geminiApiKey: process.env.GEMINI_API_KEY || '',
  aiModelName: process.env.AI_MODEL_NAME || 'gemini-3.1-flash-lite',

  // Turso (libSQL) Cloud Database (always-on serverless SQLite)
  tursoDatabaseUrl: process.env.TURSO_DATABASE_URL || '',
  tursoAuthToken: process.env.TURSO_AUTH_TOKEN || '',

  // Supabase Cloud Storage
  supabaseUrl: process.env.SUPABASE_URL || '',
  supabaseServiceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY || '',
  supabaseStorageBucket: process.env.SUPABASE_STORAGE_BUCKET || 'spring-photos',

  // Rate Limiting
  rateLimitWindowMs: 15 * 60 * 1000, // 15 minutes
  rateLimitMaxRequests: 300,

  // Demo Mode
  demoModeDefault: process.env.DEMO_MODE !== 'false',
};

export const UTTARAKHAND_DISTRICTS = [
  'Almora',
  'Bageshwar',
  'Chamoli',
  'Champawat',
  'Dehradun',
  'Haridwar',
  'Nainital',
  'Pauri Garhwal',
  'Pithoragarh',
  'Rudraprayag',
  'Tehri Garhwal',
  'Udham Singh Nagar',
  'Uttarkashi',
] as const;

export type UttarakhandDistrict = typeof UTTARAKHAND_DISTRICTS[number];
