import "server-only";

const rateLimitMap = new Map<string, { count: number; resetTime: number }>();

export function rateLimit(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  const record = rateLimitMap.get(key);

  if (!record || now > record.resetTime) {
    rateLimitMap.set(key, { count: 1, resetTime: now + windowMs });
    return true; // Allow request
  }

  if (record.count >= limit) {
    return false; // Rate limit exceeded
  }

  record.count++;
  return true; // Allow request
}

export function getRateLimitRemaining(key: string): number {
  const record = rateLimitMap.get(key);
  if (!record) return 0;
  if (Date.now() > record.resetTime) {
    rateLimitMap.delete(key);
    return 0;
  }
  return record.count;
}
