import * as dotenv from 'dotenv';
import * as fs from 'fs';
import * as path from 'path';

// Load environment variables explicitly
let envLoaded = false;

export function loadEnv() {
  if (envLoaded) return;
  
  // Try .env.local first, then .env
  const envLocalPath = path.join(process.cwd(), '.env.local');
  const envPath = path.join(process.cwd(), '.env');
  
  if (fs.existsSync(envLocalPath)) {
    dotenv.config({ path: envLocalPath });
  } else if (fs.existsSync(envPath)) {
    dotenv.config({ path: envPath });
  }
  
  envLoaded = true;
}

// Load immediately
loadEnv();

export function getAdminPasswordHash(): string {
  loadEnv();
  const hash = process.env.ADMIN_PASSWORD_HASH;
  
  if (!hash) {
    throw new Error('ADMIN_PASSWORD_HASH is not set in environment');
  }
  
  // Remove any quotes if present
  return hash.replace(/^["']|["']$/g, '');
}

export function getSessionSecret(): string {
  loadEnv();
  const secret = process.env.SESSION_SECRET;
  
  if (!secret) {
    throw new Error('SESSION_SECRET is not set in environment');
  }
  
  return secret.replace(/^["']|["']$/g, '');
}

