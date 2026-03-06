import OpenAI from 'openai'
import type { PRMetadata, PRFile, ReviewResult } from './types'

let client: OpenAI | null = null

function getClient() {
  if (!client) {
    client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  }
  return client
}

const SYSTEM_PROMPT = `You are a senior software engineer doing a pull request code review.
Analyze the provided diff and return a JSON response with this exact structure:
{
  "summary": "string (2-3 sentence overall assessment)",
  "verdict": "APPROVE" | "REQUEST_CHANGES" | "NEEDS_DISCUSSION",
  "score": number (1-10),
  "issues": [
    {
      "file": "string",
      "line": "string",
      "severity": "critical" | "warning" | "suggestion",
      "comment": "string",
      "suggestion": "string (optional improved code snippet)"
    }
  ],
  "positives": ["string array of things done well"],
  "summary_by_file": [{ "file": "string", "assessment": "string" }]
}

Be thorough, constructive, and specific. Focus on correctness, security, performance, readability, and maintainability.
Return ONLY valid JSON — no markdown fences, no extra text.`

function buildUserPrompt(metadata: PRMetadata, files: PRFile[]): string {
  const header = [
    `PR #${metadata.number}: ${metadata.title}`,
    `Author: ${metadata.author}`,
    `Repository: ${metadata.baseRepo}`,
    `Files changed: ${metadata.filesChanged}, +${metadata.additions} -${metadata.deletions}`,
    metadata.description ? `\nDescription:\n${metadata.description}` : '',
    '\n--- DIFF ---',
  ].join('\n')

  const diffs = files
    .map((f) => {
      const header = `\n### ${f.filename} (${f.status}, +${f.additions}/-${f.deletions})`
      const patch = f.patch ? `\n\`\`\`diff\n${f.patch}\n\`\`\`` : '\n[diff omitted — file too large]'
      return header + patch
    })
    .join('\n')

  return header + diffs
}

export async function generateReview(metadata: PRMetadata, files: PRFile[]): Promise<ReviewResult> {
  const openai = getClient()
  const userPrompt = buildUserPrompt(metadata, files)

  const response = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      { role: 'user', content: userPrompt },
    ],
    temperature: 0.3,
    response_format: { type: 'json_object' },
  })

  const content = response.choices[0]?.message?.content
  if (!content) throw new Error('OpenAI returned an empty response')

  const parsed = JSON.parse(content) as ReviewResult

  // Validate required fields with safe defaults
  return {
    summary: parsed.summary ?? '',
    verdict: parsed.verdict ?? 'NEEDS_DISCUSSION',
    score: typeof parsed.score === 'number' ? Math.min(10, Math.max(1, parsed.score)) : 5,
    issues: Array.isArray(parsed.issues) ? parsed.issues : [],
    positives: Array.isArray(parsed.positives) ? parsed.positives : [],
    summary_by_file: Array.isArray(parsed.summary_by_file) ? parsed.summary_by_file : [],
  }
}
