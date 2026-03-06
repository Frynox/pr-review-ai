import { NextRequest, NextResponse } from 'next/server'
import { parsePRUrl, fetchPRData } from '@/lib/github'
import { DEMO_PR_URL, DEMO_FETCH_RESPONSE } from '@/lib/demo'

export async function POST(req: NextRequest) {
  try {
    const { url } = await req.json()

    if (!url || typeof url !== 'string') {
      return NextResponse.json({ error: 'URL is required' }, { status: 400 })
    }

    // Demo mode — no API keys needed
    if (url.trim() === DEMO_PR_URL) {
      return NextResponse.json(DEMO_FETCH_RESPONSE)
    }

    const parsed = parsePRUrl(url.trim())
    if (!parsed) {
      return NextResponse.json(
        { error: 'Invalid GitHub PR URL. Expected format: https://github.com/owner/repo/pull/123' },
        { status: 400 }
      )
    }

    const data = await fetchPRData(parsed.owner, parsed.repo, parsed.pull)
    return NextResponse.json(data)
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error'
    const status = message.includes('not found') || message.includes('private') ? 404 : 500
    return NextResponse.json({ error: message }, { status })
  }
}
