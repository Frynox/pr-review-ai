import type { PRMetadata, PRFile, FetchPRResponse } from './types'

const GITHUB_API = 'https://api.github.com'
const MAX_DIFF_CHARS = 60000 // ~15k tokens

function githubHeaders() {
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github.v3+json',
    'User-Agent': 'PR-Review-AI',
  }
  const token = process.env.GITHUB_TOKEN?.trim()
  if (token) {
    headers['Authorization'] = `Bearer ${token}`
  }
  return headers
}

export function parsePRUrl(url: string): { owner: string; repo: string; pull: number } | null {
  const match = url.match(/github\.com\/([^/]+)\/([^/]+)\/pull\/(\d+)/)
  if (!match) return null
  return { owner: match[1], repo: match[2], pull: parseInt(match[3], 10) }
}

export async function fetchPRData(owner: string, repo: string, pull: number): Promise<FetchPRResponse> {
  const headers = githubHeaders()

  const [prRes, filesRes] = await Promise.all([
    fetch(`${GITHUB_API}/repos/${owner}/${repo}/pulls/${pull}`, { headers }),
    fetch(`${GITHUB_API}/repos/${owner}/${repo}/pulls/${pull}/files?per_page=100`, { headers }),
  ])

  if (prRes.status === 401) {
    throw new Error('GitHub API error: 401 Unauthorized. Your GITHUB_TOKEN is invalid or expired. Remove it from .env.local to use unauthenticated access, or replace it with a valid token.')
  }
  if (prRes.status === 404) {
    throw new Error('PR not found. It may be from a private repository or the URL is incorrect.')
  }
  if (prRes.status === 403) {
    throw new Error('GitHub API rate limit exceeded. Add a GITHUB_TOKEN to increase the limit.')
  }
  if (!prRes.ok) {
    throw new Error(`GitHub API error: ${prRes.status} ${prRes.statusText}`)
  }
  if (filesRes.status === 401) {
    throw new Error('GitHub API error: 401 Unauthorized. Your GITHUB_TOKEN is invalid or expired.')
  }
  if (!filesRes.ok) {
    throw new Error(`Failed to fetch PR files: ${filesRes.status} ${filesRes.statusText}`)
  }

  const prData = await prRes.json()
  const filesData: PRFile[] = await filesRes.json()

  const metadata: PRMetadata = {
    title: prData.title,
    author: prData.user?.login ?? 'unknown',
    description: prData.body ?? '',
    number: prData.number,
    filesChanged: prData.changed_files,
    additions: prData.additions,
    deletions: prData.deletions,
    url: prData.html_url,
    baseRepo: `${owner}/${repo}`,
  }

  // Sort by most changed first, then truncate if too large
  const sortedFiles = [...filesData].sort(
    (a, b) => (b.additions + b.deletions) - (a.additions + a.deletions)
  )

  let totalChars = 0
  let truncated = false
  const trimmedFiles: PRFile[] = []

  for (const file of sortedFiles) {
    const patchLen = file.patch?.length ?? 0
    if (totalChars + patchLen > MAX_DIFF_CHARS && trimmedFiles.length > 0) {
      truncated = true
      // Include the file but without its patch
      trimmedFiles.push({ ...file, patch: undefined })
    } else {
      totalChars += patchLen
      trimmedFiles.push(file)
    }
  }

  return { metadata, files: trimmedFiles, truncated }
}
