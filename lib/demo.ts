import type { ReviewResult, PRMetadata, FetchPRResponse } from './types'

export const DEMO_PR_URL = 'https://github.com/vercel/next.js/pull/12345'

export const DEMO_METADATA: PRMetadata = {
  title: 'feat: add rate limiting middleware for API routes',
  author: 'demo-contributor',
  description: 'This PR adds a reusable rate limiting middleware to protect API routes from abuse. Uses an in-memory sliding window approach.',
  number: 12345,
  filesChanged: 4,
  additions: 87,
  deletions: 12,
  url: DEMO_PR_URL,
  baseRepo: 'vercel/next.js',
}

export const DEMO_FETCH_RESPONSE: FetchPRResponse = {
  metadata: DEMO_METADATA,
  files: [
    {
      filename: 'lib/rateLimit.ts',
      status: 'added',
      additions: 52,
      deletions: 0,
      patch: `@@ -0,0 +1,52 @@
+import { NextRequest, NextResponse } from 'next/server'
+
+const rateLimitMap = new Map<string, { count: number; resetAt: number }>()
+
+export function rateLimit(maxRequests: number, windowMs: number) {
+  return function middleware(req: NextRequest) {
+    const ip = req.ip ?? req.headers.get('x-forwarded-for') ?? 'unknown'
+    const now = Date.now()
+    const entry = rateLimitMap.get(ip)
+
+    if (!entry || now > entry.resetAt) {
+      rateLimitMap.set(ip, { count: 1, resetAt: now + windowMs })
+      return null
+    }
+
+    if (entry.count >= maxRequests) {
+      return NextResponse.json({ error: 'Too many requests' }, { status: 429 })
+    }
+
+    entry.count++
+    return null
+  }
+}`,
    },
    {
      filename: 'app/api/users/route.ts',
      status: 'modified',
      additions: 18,
      deletions: 8,
      patch: `@@ -1,12 +1,22 @@
+import { rateLimit } from '@/lib/rateLimit'
+
+const limiter = rateLimit(10, 60_000)
+
 export async function GET(req: NextRequest) {
+  const limited = limiter(req)
+  if (limited) return limited
+
-  const users = await db.query('SELECT * FROM users')
+  const users = await db.query('SELECT id, name, email FROM users WHERE active = true')
   return NextResponse.json(users)
 }`,
    },
  ],
  truncated: false,
}

export const DEMO_REVIEW: ReviewResult = {
  summary:
    'This PR introduces a functional rate limiting middleware using an in-memory sliding window, which is a solid starting point. However, it has critical issues around memory leaks and multi-instance deployments that must be addressed before merging.',
  verdict: 'REQUEST_CHANGES',
  score: 6,
  issues: [
    {
      file: 'lib/rateLimit.ts',
      line: '5',
      severity: 'critical',
      comment:
        'The in-memory Map grows unboundedly. Entries for expired windows are never cleaned up, which will cause memory leaks in long-running processes.',
      suggestion: `// Add periodic cleanup\nsetInterval(() => {\n  const now = Date.now()\n  for (const [key, val] of rateLimitMap) {\n    if (now > val.resetAt) rateLimitMap.delete(key)\n  }\n}, 60_000)`,
    },
    {
      file: 'lib/rateLimit.ts',
      line: '8',
      severity: 'warning',
      comment:
        "Using `req.ip` directly is not reliable across all deployment environments. The `x-forwarded-for` header can also be spoofed. Consider using a Redis-backed store for production rate limiting.",
    },
    {
      file: 'lib/rateLimit.ts',
      line: '1',
      severity: 'warning',
      comment:
        'This in-memory approach will not work correctly across multiple server instances (e.g., in a horizontally-scaled deployment). Each instance maintains its own state.',
    },
    {
      file: 'app/api/users/route.ts',
      line: '8',
      severity: 'suggestion',
      comment:
        'Good improvement on the SQL query — selecting specific columns and filtering by `active` is much better than `SELECT *`. Consider adding pagination for large datasets.',
    },
  ],
  positives: [
    'Clean, composable middleware factory pattern with `rateLimit(maxRequests, windowMs)`',
    'Improved SQL query selects only necessary columns and filters inactive users',
    'Consistent use of NextResponse for responses',
    'Good separation of concerns — rate limiting logic is isolated in its own module',
  ],
  summary_by_file: [
    {
      file: 'lib/rateLimit.ts',
      assessment:
        'New middleware with a good API design but critical memory leak and single-instance limitations. Needs a persistent store (Redis) for production use.',
    },
    {
      file: 'app/api/users/route.ts',
      assessment:
        'Integration of rate limiter is clean. The SQL query improvement is a nice bonus change. Add pagination before this endpoint sees real traffic.',
    },
  ],
}
