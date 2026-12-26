import 'dotenv/config';
import { neon } from '@neondatabase/serverless';

let cachedSql = null;

export function getSql() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error('DATABASE_URL is not set');
  }
  if (!cachedSql) {
    cachedSql = neon(url, { fullResults: false });
  }
  return cachedSql;
}

export function isDbConfigured() {
  return Boolean(process.env.DATABASE_URL);
}

export function getAuthSecret() {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error('AUTH_SECRET must be set and at least 32 characters');
  }
  return secret;
}
