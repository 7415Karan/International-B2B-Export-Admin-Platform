/**
 * ==============================================================================
 * MOHANLAL & SONS EXIM PRIVATE LIMITED - IN-MEMORY RATE LIMITING UTILITY
 * Sliding-window rate limiter to defend administrative login & sensitive endpoints
 * against brute-force attacks and credential stuffing.
 * ==============================================================================
 */

interface RateLimitRecord {
  attempts: number;
  firstAttemptAt: number;
  blockedUntil?: number;
}

const rateLimitStore = new Map<string, RateLimitRecord>();

// Automatically clean up expired entries every 5 minutes to prevent memory leaks
if (typeof setInterval !== "undefined") {
  const CLEANUP_INTERVAL_MS = 5 * 60 * 1000;
  setInterval(() => {
    const now = Date.now();
    rateLimitStore.forEach((record, key) => {
      if (record.blockedUntil && record.blockedUntil < now) {
        rateLimitStore.delete(key);
      } else if (now - record.firstAttemptAt > 60 * 60 * 1000) {
        rateLimitStore.delete(key);
      }
    });
  }, CLEANUP_INTERVAL_MS).unref?.();
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
  totalAttempts: number;
}

/**
 * Check if an action is allowed for a given identifier (IP / email / action key)
 * @param key Unique identifier (e.g. `login:192.168.1.1` or `login:admin@mohanlalexim.com`)
 * @param maxAttempts Maximum failed attempts allowed before blocking (default: 5)
 * @param windowMs Window duration in milliseconds (default: 15 minutes)
 * @param blockDurationMs Duration to block if limit exceeded (default: 15 minutes)
 */
export function checkRateLimit(
  key: string,
  maxAttempts: number = 5,
  windowMs: number = 15 * 60 * 1000,
  blockDurationMs: number = 15 * 60 * 1000
): RateLimitResult {
  const now = Date.now();
  const record = rateLimitStore.get(key);

  if (!record) {
    return {
      allowed: true,
      remaining: maxAttempts,
      retryAfterSeconds: 0,
      totalAttempts: 0,
    };
  }

  // Check if currently blocked
  if (record.blockedUntil && record.blockedUntil > now) {
    const retryAfterSeconds = Math.ceil((record.blockedUntil - now) / 1000);
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds,
      totalAttempts: record.attempts,
    };
  }

  // If window has passed, reset
  if (now - record.firstAttemptAt > windowMs) {
    rateLimitStore.delete(key);
    return {
      allowed: true,
      remaining: maxAttempts,
      retryAfterSeconds: 0,
      totalAttempts: 0,
    };
  }

  const remaining = Math.max(0, maxAttempts - record.attempts);
  const isAllowed = record.attempts < maxAttempts;

  return {
    allowed: isAllowed,
    remaining,
    retryAfterSeconds: isAllowed
      ? 0
      : Math.ceil((record.firstAttemptAt + windowMs - now) / 1000),
    totalAttempts: record.attempts,
  };
}

/**
 * Record a failed attempt
 */
export function recordFailedAttempt(
  key: string,
  maxAttempts: number = 5,
  windowMs: number = 15 * 60 * 1000,
  blockDurationMs: number = 15 * 60 * 1000
): RateLimitResult {
  const now = Date.now();
  let record = rateLimitStore.get(key);

  if (!record || now - record.firstAttemptAt > windowMs) {
    record = {
      attempts: 1,
      firstAttemptAt: now,
    };
  } else {
    record.attempts += 1;
  }

  // If reached limit, apply block
  if (record.attempts >= maxAttempts) {
    record.blockedUntil = now + blockDurationMs;
  }

  rateLimitStore.set(key, record);

  const retryAfterSeconds = record.blockedUntil
    ? Math.ceil((record.blockedUntil - now) / 1000)
    : 0;

  return {
    allowed: record.attempts < maxAttempts,
    remaining: Math.max(0, maxAttempts - record.attempts),
    retryAfterSeconds,
    totalAttempts: record.attempts,
  };
}

/**
 * Reset rate limit after successful authentication
 */
export function resetRateLimit(key: string): void {
  rateLimitStore.delete(key);
}
