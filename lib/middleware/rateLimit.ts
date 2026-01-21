/**
 * Rate Limiting Middleware
 * Protects API routes from abuse using an in-memory rate limiter
 * 
 * For production, consider using:
 * - Upstash Redis (@upstash/ratelimit)
 * - Vercel KV
 * - Redis Cloud
 */

interface RateLimitEntry {
  count: number;
  resetTime: number;
}

// In-memory store (will reset on server restart)
// For production, use Redis or Vercel KV
const rateLimitStore = new Map<string, RateLimitEntry>();

// Cleanup old entries every 5 minutes
setInterval(() => {
  const now = Date.now();
  for (const [key, entry] of rateLimitStore.entries()) {
    if (now > entry.resetTime) {
      rateLimitStore.delete(key);
    }
  }
}, 5 * 60 * 1000);

export interface RateLimitConfig {
  /** Maximum number of requests allowed in the window */
  maxRequests: number;
  /** Time window in seconds */
  windowSeconds: number;
  /** Custom identifier (defaults to IP address) */
  identifier?: string;
}

export interface RateLimitResult {
  success: boolean;
  limit: number;
  remaining: number;
  reset: number;
}

/**
 * Check if a request should be rate limited
 * @param request The incoming request
 * @param config Rate limit configuration
 * @returns Rate limit result
 */
export async function rateLimit(
  request: Request,
  config: RateLimitConfig
): Promise<RateLimitResult> {
  const { maxRequests, windowSeconds, identifier } = config;

  // Get identifier (IP address or custom)
  const ip = identifier || getClientIP(request);
  const key = `ratelimit:${ip}`;

  const now = Date.now();
  const windowMs = windowSeconds * 1000;
  const resetTime = now + windowMs;

  // Get current entry
  const entry = rateLimitStore.get(key);

  if (!entry || now > entry.resetTime) {
    // New window or expired window
    rateLimitStore.set(key, {
      count: 1,
      resetTime,
    });

    return {
      success: true,
      limit: maxRequests,
      remaining: maxRequests - 1,
      reset: resetTime,
    };
  }

  // Check if limit exceeded
  if (entry.count >= maxRequests) {
    return {
      success: false,
      limit: maxRequests,
      remaining: 0,
      reset: entry.resetTime,
    };
  }

  // Increment count
  entry.count++;
  rateLimitStore.set(key, entry);

  return {
    success: true,
    limit: maxRequests,
    remaining: maxRequests - entry.count,
    reset: entry.resetTime,
  };
}

/**
 * Get client IP address from request headers
 */
function getClientIP(request: Request): string {
  // Try various headers (Vercel, Cloudflare, etc.)
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    return forwarded.split(',')[0].trim();
  }

  const realIP = request.headers.get('x-real-ip');
  if (realIP) {
    return realIP;
  }

  const cfConnectingIP = request.headers.get('cf-connecting-ip');
  if (cfConnectingIP) {
    return cfConnectingIP;
  }

  return 'anonymous';
}

/**
 * Create a rate limit response
 */
export function createRateLimitResponse(result: RateLimitResult): Response {
  return Response.json(
    {
      error: 'Too many requests. Please try again later.',
      code: 'RATE_LIMIT_EXCEEDED',
    },
    {
      status: 429,
      headers: {
        'X-RateLimit-Limit': result.limit.toString(),
        'X-RateLimit-Remaining': result.remaining.toString(),
        'X-RateLimit-Reset': new Date(result.reset).toISOString(),
        'Retry-After': Math.ceil((result.reset - Date.now()) / 1000).toString(),
      },
    }
  );
}

/**
 * Preset rate limit configurations
 */
export const RateLimitPresets = {
  /** Strict: 10 requests per minute */
  STRICT: { maxRequests: 10, windowSeconds: 60 },
  
  /** Standard: 30 requests per minute */
  STANDARD: { maxRequests: 30, windowSeconds: 60 },
  
  /** Lenient: 100 requests per minute */
  LENIENT: { maxRequests: 100, windowSeconds: 60 },
  
  /** Auth: 5 login attempts per 5 minutes */
  AUTH: { maxRequests: 5, windowSeconds: 300 },
  
  /** API: 60 requests per minute */
  API: { maxRequests: 60, windowSeconds: 60 },
  
  /** Webhooks: 300 requests per minute */
  WEBHOOK: { maxRequests: 300, windowSeconds: 60 },
} as const;

/**
 * Helper function to wrap API routes with rate limiting
 * 
 * @example
 * ```ts
 * export const POST = withRateLimit(
 *   async (req: Request) => {
 *     // Your handler code
 *   },
 *   RateLimitPresets.STANDARD
 * );
 * ```
 */
export function withRateLimit<T>(
  handler: (request: Request) => Promise<Response>,
  config: RateLimitConfig
) {
  return async (request: Request): Promise<Response> => {
    const result = await rateLimit(request, config);

    if (!result.success) {
      return createRateLimitResponse(result);
    }

    // Add rate limit headers to successful responses
    const response = await handler(request);
    
    const headers = new Headers(response.headers);
    headers.set('X-RateLimit-Limit', result.limit.toString());
    headers.set('X-RateLimit-Remaining', result.remaining.toString());
    headers.set('X-RateLimit-Reset', new Date(result.reset).toISOString());

    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers,
    });
  };
}
