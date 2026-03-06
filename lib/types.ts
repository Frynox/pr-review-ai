export type Verdict = 'APPROVE' | 'REQUEST_CHANGES' | 'NEEDS_DISCUSSION'
export type Severity = 'critical' | 'warning' | 'suggestion'

export interface Issue {
  file: string
  line: string
  severity: Severity
  comment: string
  suggestion?: string
}

export interface FileSummary {
  file: string
  assessment: string
}

export interface ReviewResult {
  summary: string
  verdict: Verdict
  score: number
  issues: Issue[]
  positives: string[]
  summary_by_file: FileSummary[]
  truncated?: boolean
}

export interface PRMetadata {
  title: string
  author: string
  description: string
  number: number
  filesChanged: number
  additions: number
  deletions: number
  url: string
  baseRepo: string
}

export interface PRFile {
  filename: string
  status: string
  additions: number
  deletions: number
  patch?: string
}

export interface FetchPRResponse {
  metadata: PRMetadata
  files: PRFile[]
  truncated: boolean
}

export interface ReviewRecord {
  id: string
  url: string
  prTitle: string
  verdict: Verdict
  score: number
  reviewedAt: string
}
