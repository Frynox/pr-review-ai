import { NextRequest, NextResponse } from 'next/server'
import { generateReview } from '@/lib/openai'
import { DEMO_PR_URL, DEMO_REVIEW } from '@/lib/demo'
import type { PRMetadata, PRFile } from '@/lib/types'

export async function POST(req: NextRequest) {
  try {
    const { url, metadata, files } = await req.json() as {
      url: string
      metadata: PRMetadata
      files: PRFile[]
    }

    // Demo mode
    if (url?.trim() === DEMO_PR_URL) {
      // Simulate slight delay for realism
      await new Promise((r) => setTimeout(r, 800))
      return NextResponse.json(DEMO_REVIEW)
    }

    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json(
        { error: 'OPENAI_API_KEY is not configured. See README for setup instructions.' },
        { status: 500 }
      )
    }

    if (!metadata || !Array.isArray(files)) {
      return NextResponse.json({ error: 'metadata and files are required' }, { status: 400 })
    }

    const review = await generateReview(metadata, files)
    return NextResponse.json(review)
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
