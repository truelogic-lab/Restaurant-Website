import 'dotenv/config';
import crypto from 'node:crypto';

const ALLOWED_ORIGINS = (process.env.ALLOWED_ORIGINS || '')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

const MAX_BODY_BYTES = 64 * 1024;
const RATE_LIMIT_WINDOW_MS = 60 * 1000;
const RATE_LIMIT_MAX = 60;

const rateBuckets = new Map();

export function getClientIp(req) {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.length > 0) {
    return forwarded.split(',')[0].trim();
  }
  return req.socket?.remoteAddress || 'unknown';
}

export function setSecurityHeaders(res, { methods = ['GET', 'POST', 'OPTIONS'] } = {}) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'geolocation=(self), camera=(), microphone=()');
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
  res.setHeader('X-XSS-Protection', '0');
  res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  res.setHeader('Allow', methods.join(', '));

  const origin = res.req?.headers?.origin;
  if (origin && (ALLOWED_ORIGINS.length === 0 || ALLOWED_ORIGINS.includes(origin))) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Credentials', 'true');
    res.setHeader('Access-Control-Allow-Methods', methods.join(', '));
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    res.setHeader('Access-Control-Max-Age', '600');
  }
}

export function applyRateLimit(req, res, { max = RATE_LIMIT_MAX, windowMs = RATE_LIMIT_WINDOW_MS, keyPrefix = '' } = {}) {
  const ip = getClientIp(req);
  const now = Date.now();
  const key = `${keyPrefix}:${ip}`;
  const bucket = rateBuckets.get(key);

  if (!bucket || now > bucket.resetAt) {
    rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
    res.setHeader('X-RateLimit-Limit', String(max));
    res.setHeader('X-RateLimit-Remaining', String(max - 1));
    return true;
  }

  bucket.count += 1;
  const remaining = max - bucket.count;
  res.setHeader('X-RateLimit-Limit', String(max));
  res.setHeader('X-RateLimit-Remaining', String(Math.max(0, remaining)));
  res.setHeader('X-RateLimit-Reset', String(Math.ceil(bucket.resetAt / 1000)));

  if (bucket.count > max) {
    res.statusCode = 429;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: 'Too many requests. Please slow down.' }));
    return false;
  }
  return true;
}

export function requireMethod(req, res, allowed) {
  if (!allowed.includes(req.method)) {
    res.statusCode = 405;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: `Method ${req.method} not allowed` }));
    return false;
  }
  return true;
}

export async function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
        reject(new Error('BODY_TOO_LARGE'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      if (chunks.length === 0) return resolve({});
      try {
        const raw = Buffer.concat(chunks).toString('utf8');
        const parsed = JSON.parse(raw);
        if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) {
          return reject(new Error('BODY_NOT_OBJECT'));
        }
        resolve(parsed);
      } catch {
        reject(new Error('BODY_INVALID_JSON'));
      }
    });
    req.on('error', () => reject(new Error('BODY_STREAM_ERROR')));
  });
}

export function badRequest(res, message) {
  res.statusCode = 400;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify({ error: message }));
}

export function unauthorized(res, message = 'Not authenticated') {
  res.statusCode = 401;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify({ error: message }));
}

export function forbidden(res, message = 'Not permitted') {
  res.statusCode = 403;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify({ error: message }));
}

export function notFound(res, message = 'Not found') {
  res.statusCode = 404;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify({ error: message }));
}

export function serverError(res, message = 'Unexpected server error') {
  res.statusCode = 500;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify({ error: message }));
}

export function ok(res, payload) {
  res.statusCode = 200;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(payload));
}

export function created(res, payload) {
  res.statusCode = 201;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(payload));
}

const FIELD_RULES = {
  name: { type: 'string', min: 2, max: 120 },
  fullName: { type: 'string', min: 2, max: 120 },
  email: { type: 'email', max: 200 },
  phone: { type: 'phone' },
  subject: { type: 'string', min: 2, max: 160 },
  message: { type: 'string', min: 10, max: 4000 },
  notes: { type: 'string', min: 0, max: 1000 },
  note: { type: 'string', min: 0, max: 1000 },
  description: { type: 'string', min: 0, max: 600 },
  size: { type: 'string', min: 0, max: 80 },
  care: { type: 'string', min: 0, max: 120 },
  category: { type: 'string', min: 2, max: 80 },
  date: { type: 'date' },
  time: { type: 'time' },
  slot: { type: 'string', min: 2, max: 80 },
  location: { type: 'string', min: 2, max: 120 },
  reference: { type: 'string', min: 3, max: 40 },
  image: { type: 'string', min: 0, max: 300 }
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^\+?[\d\s()-]{9,20}$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/;

export function validateFields(body, spec) {
  const cleaned = {};
  const errors = [];

  for (const [field, rule] of Object.entries(spec)) {
    const value = body[field];
    const def = typeof rule === 'string' ? FIELD_RULES[rule] : rule;
    if (!def) {
      errors.push(`${field}: unknown rule`);
      continue;
    }

    const required = Boolean(def.required);
    if (value === undefined || value === null || value === '') {
      if (required) errors.push(`${field} is required`);
      continue;
    }

    if (def.type === 'string') {
      if (typeof value !== 'string') {
        errors.push(`${field} must be text`);
        continue;
      }
      const trimmed = value.trim();
      if (def.min && trimmed.length < def.min) {
        errors.push(`${field} must be at least ${def.min} characters`);
        continue;
      }
      if (def.max && trimmed.length > def.max) {
        errors.push(`${field} must be at most ${def.max} characters`);
        continue;
      }
      cleaned[field] = trimmed;
    } else if (def.type === 'email') {
      if (typeof value !== 'string' || !EMAIL_RE.test(value.trim())) {
        errors.push(`${field} must be a valid email`);
        continue;
      }
      cleaned[field] = value.trim().toLowerCase();
    } else if (def.type === 'phone') {
      if (typeof value !== 'string' || !PHONE_RE.test(value.trim())) {
        errors.push(`${field} must be a valid phone number`);
        continue;
      }
      cleaned[field] = value.trim();
    } else if (def.type === 'int') {
      const num = Number(value);
      if (!Number.isInteger(num)) {
        errors.push(`${field} must be an integer`);
        continue;
      }
      if (def.min !== undefined && num < def.min) {
        errors.push(`${field} must be at least ${def.min}`);
        continue;
      }
      if (def.max !== undefined && num > def.max) {
        errors.push(`${field} must be at most ${def.max}`);
        continue;
      }
      cleaned[field] = num;
    } else if (def.type === 'bool') {
      cleaned[field] = Boolean(value);
    } else if (def.type === 'date') {
      if (typeof value !== 'string' || !DATE_RE.test(value.trim())) {
        errors.push(`${field} must be a date`);
        continue;
      }
      cleaned[field] = value.trim();
    } else if (def.type === 'time') {
      if (typeof value !== 'string' || !TIME_RE.test(value.trim())) {
        errors.push(`${field} must be a time`);
        continue;
      }
      cleaned[field] = value.trim();
    } else if (def.type === 'enum') {
      if (!def.values.includes(value)) {
        errors.push(`${field} must be one of: ${def.values.join(', ')}`);
        continue;
      }
      cleaned[field] = value;
    } else if (def.type === 'array') {
      if (!Array.isArray(value)) {
        errors.push(`${field} must be an array`);
        continue;
      }
      if (def.maxItems && value.length > def.maxItems) {
        errors.push(`${field} must contain at most ${def.maxItems} items`);
        continue;
      }
      cleaned[field] = value;
    } else {
      cleaned[field] = value;
    }
  }

  return { cleaned, errors };
}

export function hasSqlInjectionRisk(value) {
  if (typeof value !== 'string') return false;
  const lowered = value.toLowerCase();
  if (lowered.includes('\0')) return true;
  const patterns = [
    /;\s*(drop|truncate|alter|delete|update|insert)\s/i,
    /union\s+select/i,
    /--\s/,
    /\/\*/,
    /\bpg_sleep\s*\(/i
  ];
  return patterns.some((re) => re.test(value));
}

export function signToken(payload, secret, ttlSeconds = 60 * 60 * 24 * 14) {
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
  const body = Buffer.from(
    JSON.stringify({
      ...payload,
      iat: Math.floor(Date.now() / 1000),
      exp: Math.floor(Date.now() / 1000) + ttlSeconds
    })
  ).toString('base64url');
  const data = `${header}.${body}`;
  const sig = crypto.createHmac('sha256', secret).update(data).digest('base64url');
  return `${data}.${sig}`;
}

export function verifyToken(token, secret) {
  if (typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [header, body, sig] = parts;
  const expected = crypto.createHmac('sha256', secret).update(`${header}.${body}`).digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const payload = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
    if (payload.exp && payload.exp < Math.floor(Date.now() / 1000)) return null;
    return payload;
  } catch {
    return null;
  }
}

export function readAuth(req, secret) {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) return null;
  return verifyToken(header.slice(7), secret);
}

export function requireAuth(req, res, secret, roles) {
  const payload = readAuth(req, secret);
  if (!payload) {
    unauthorized(res);
    return null;
  }
  if (roles && !roles.includes(payload.role)) {
    forbidden(res);
    return null;
  }
  return payload;
}

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

export function verifyPassword(password, stored) {
  if (typeof stored !== 'string' || !stored.includes(':')) return false;
  const [salt, hash] = stored.split(':');
  const check = crypto.scryptSync(password, salt, 64).toString('hex');
  const a = Buffer.from(hash);
  const b = Buffer.from(check);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function sanitizeString(value) {
  if (typeof value !== 'string') return '';
  return value.replace(/[\u0000-\u001F\u007F]/g, '').trim();
}

export function wrapHandler(handler, options = {}) {
  return async (req, res) => {
    try {
      setSecurityHeaders(res, options);
      if (req.method === 'OPTIONS') {
        res.statusCode = 204;
        return res.end();
      }
      if (!applyRateLimit(req, res, options.rateLimit || {})) return;
      if (options.methods && !requireMethod(req, res, options.methods)) return;
      return await handler(req, res);
    } catch (err) {
      if (err instanceof Error && err.message === 'BODY_TOO_LARGE') {
        res.statusCode = 413;
        res.setHeader('Content-Type', 'application/json');
        return res.end(JSON.stringify({ error: 'Request body too large' }));
      }
      if (err instanceof Error && ['BODY_NOT_OBJECT', 'BODY_INVALID_JSON'].includes(err.message)) {
        res.statusCode = 400;
        res.setHeader('Content-Type', 'application/json');
        return res.end(JSON.stringify({ error: 'Invalid request body' }));
      }
      console.error('Unhandled API error', err);
      return serverError(res);
    }
  };
}
