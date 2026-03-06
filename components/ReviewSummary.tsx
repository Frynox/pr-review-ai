'use client'

import { useState } from 'react'
import type { ReviewResult, PRMetadata } from '@/lib/types'
import VerdictBadge from './VerdictBadge'
import IssueCard from './IssueCard'

interface Props {
  review: ReviewResult
  metadata: PRMetadata
  truncated: boolean
}

function ScoreRing({ score }: { score: number }) {
  const color = score >= 8 ? '#34d399' : score >= 5 ? '#fbbf24' : '#f87171'
  const glow  = score >= 8 ? 'rgba(52,211,153,0.3)' : score >= 5 ? 'rgba(251,191,36,0.3)' : 'rgba(248,113,113,0.3)'
  const r = 38
  const circ = 2 * Math.PI * r
  const dash = ((score / 10) * circ)

  return (
    <div style={{ position: 'relative', width: '100px', height: '100px', flexShrink: 0 }}>
      <svg style={{ position: 'absolute', inset: 0, transform: 'rotate(-90deg)' }} width="100" height="100" viewBox="0 0 100 100">
        <circle cx="50" cy="50" r={r} strokeWidth="5" stroke="rgba(255,255,255,0.06)" fill="none" />
        <circle
          cx="50" cy="50" r={r}
          strokeWidth="5"
          stroke={color}
          fill="none"
          strokeDasharray={`${dash} ${circ}`}
          strokeLinecap="round"
          style={{ filter: `drop-shadow(0 0 8px ${glow})`, transition: 'stroke-dasharray 0.8s ease' }}
        />
      </svg>
      <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
        <span style={{ fontSize: '1.75rem', fontWeight: 800, color, fontFamily: 'var(--font-display)', lineHeight: 1 }}>{score}</span>
        <span style={{ fontSize: '0.7rem', color: 'var(--text-3)', fontFamily: 'var(--font-code)' }}>/10</span>
      </div>
    </div>
  )
}

function SectionHeader({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
      <h3 style={{
        margin: 0,
        fontSize: '0.72rem',
        fontWeight: 700,
        textTransform: 'uppercase',
        letterSpacing: '0.1em',
        color: 'var(--text-3)',
        fontFamily: 'var(--font-display)',
        whiteSpace: 'nowrap',
      }}>
        {children}
      </h3>
      <div style={{ flex: 1, height: '1px', background: 'var(--border)' }} />
    </div>
  )
}

function copyMarkdown(review: ReviewResult, metadata: PRMetadata) {
  const lines: string[] = [
    `# PR Review: ${metadata.title}`,
    `**Verdict:** ${review.verdict} | **Score:** ${review.score}/10`,
    '',
    `## Summary`,
    review.summary,
    '',
    `## Issues`,
  ]
  for (const sev of ['critical', 'warning', 'suggestion'] as const) {
    const group = review.issues.filter((i) => i.severity === sev)
    if (!group.length) continue
    lines.push(`\n### ${sev.charAt(0).toUpperCase() + sev.slice(1)}`)
    for (const issue of group) {
      lines.push(`\n**${issue.file}** (line ${issue.line})`)
      lines.push(issue.comment)
      if (issue.suggestion) lines.push(`\`\`\`\n${issue.suggestion}\n\`\`\``)
    }
  }
  lines.push('', '## Positives')
  for (const p of review.positives) lines.push(`- ${p}`)
  navigator.clipboard.writeText(lines.join('\n'))
}

export default function ReviewSummary({ review, metadata, truncated }: Props) {
  const [copied, setCopied] = useState(false)
  const critical    = review.issues.filter((i) => i.severity === 'critical')
  const warnings    = review.issues.filter((i) => i.severity === 'warning')
  const suggestions = review.issues.filter((i) => i.severity === 'suggestion')

  function handleCopy() {
    copyMarkdown(review, metadata)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="animate-fade-up" style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>

      {/* Top card */}
      <div style={{ borderRadius: '20px', border: '1px solid var(--border-2)', background: 'var(--surface)', overflow: 'hidden' }}>
        {/* Verdict color bar */}
        <div style={{
          height: '4px',
          background: review.verdict === 'APPROVE'
            ? 'linear-gradient(90deg, #34d399, transparent)'
            : review.verdict === 'REQUEST_CHANGES'
            ? 'linear-gradient(90deg, #f87171, transparent)'
            : 'linear-gradient(90deg, #fbbf24, transparent)',
        }} />

        <div style={{ padding: '28px 32px' }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '24px' }}>
            <div style={{ flex: 1, minWidth: 0 }}>
              {/* Verdict + link */}
              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
                <VerdictBadge verdict={review.verdict} size="lg" />
                <a
                  href={metadata.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ fontSize: '0.82rem', color: 'var(--text-3)', fontFamily: 'var(--font-code)', textDecoration: 'none', transition: 'color 0.2s' }}
                  onMouseEnter={e => ((e.target as HTMLElement).style.color = 'var(--accent)')}
                  onMouseLeave={e => ((e.target as HTMLElement).style.color = 'var(--text-3)')}
                >
                  {metadata.baseRepo}#{metadata.number} ↗
                </a>
              </div>

              {/* PR title */}
              <h2 style={{
                margin: '0 0 8px',
                fontSize: '1.4rem',
                fontWeight: 700,
                color: 'var(--text-1)',
                fontFamily: 'var(--font-display)',
                letterSpacing: '-0.025em',
                lineHeight: 1.3,
              }}>
                {metadata.title}
              </h2>

              {/* Author + stats */}
              <p style={{ margin: '0 0 20px', fontSize: '0.9rem', color: 'var(--text-2)', fontFamily: 'var(--font-body)' }}>
                by{' '}
                <span style={{ color: 'var(--text-1)' }}>{metadata.author}</span>
                {' '}·{' '}
                <span style={{ color: 'var(--text-2)' }}>{metadata.filesChanged} files</span>
                {' '}·{' '}
                <span style={{ color: 'var(--green)' }}>+{metadata.additions}</span>
                {' '}
                <span style={{ color: 'var(--red)' }}>-{metadata.deletions}</span>
              </p>

              {/* Summary */}
              <p style={{ margin: 0, fontSize: '0.97rem', color: 'var(--text-1)', lineHeight: '1.7', fontFamily: 'var(--font-body)' }}>
                {review.summary}
              </p>
            </div>

            <ScoreRing score={review.score} />
          </div>

          {/* Truncation warning */}
          {truncated && (
            <div style={{
              marginTop: '20px',
              borderRadius: '10px',
              padding: '12px 16px',
              background: 'rgba(251,191,36,0.08)',
              border: '1px solid rgba(251,191,36,0.2)',
              fontSize: '0.85rem',
              color: '#fcd34d',
              fontFamily: 'var(--font-body)',
            }}>
              ⚠️ Large diff detected — some file patches were omitted to stay within token limits. The review covers the most changed files.
            </div>
          )}

          {/* Stats row */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginTop: '20px' }}>
            {[
              { n: critical.length,    label: 'critical',    bg: 'rgba(248,113,113,0.1)',  color: '#fca5a5' },
              { n: warnings.length,    label: 'warnings',    bg: 'rgba(251,191,36,0.1)',   color: '#fcd34d' },
              { n: suggestions.length, label: 'suggestions', bg: 'rgba(34,211,238,0.08)',  color: 'var(--accent)' },
              { n: review.positives.length, label: 'positives', bg: 'rgba(52,211,153,0.1)', color: '#6ee7b7' },
            ].map((s) => (
              <span key={s.label} style={{
                borderRadius: '999px',
                padding: '5px 14px',
                fontSize: '0.82rem',
                fontWeight: 600,
                fontFamily: 'var(--font-body)',
                background: s.bg,
                color: s.color,
              }}>
                {s.n} {s.label}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Files changed */}
      {review.summary_by_file.length > 0 && (
        <section>
          <SectionHeader>Files Changed</SectionHeader>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {review.summary_by_file.map((f) => (
              <div key={f.file} style={{
                borderRadius: '14px',
                padding: '18px 22px',
                background: 'var(--surface)',
                border: '1px solid var(--border)',
              }}>
                <p style={{ margin: '0 0 6px', fontFamily: 'var(--font-code)', fontSize: '0.82rem', color: 'var(--accent)', opacity: 0.8 }}>
                  {f.file}
                </p>
                <p style={{ margin: 0, fontSize: '0.93rem', color: 'var(--text-1)', lineHeight: '1.65', fontFamily: 'var(--font-body)' }}>
                  {f.assessment}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Issues */}
      {review.issues.length > 0 && (
        <section>
          <SectionHeader>Issues ({review.issues.length})</SectionHeader>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {[...critical, ...warnings, ...suggestions].map((issue, i) => (
              <IssueCard key={i} issue={issue} />
            ))}
          </div>
        </section>
      )}

      {/* Positives */}
      {review.positives.length > 0 && (
        <section>
          <SectionHeader>What&apos;s Done Well</SectionHeader>
          <div style={{
            borderRadius: '16px',
            padding: '22px 26px',
            background: 'rgba(52,211,153,0.04)',
            border: '1px solid rgba(52,211,153,0.2)',
            display: 'flex',
            flexDirection: 'column',
            gap: '12px',
          }}>
            {review.positives.map((p, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                <span style={{
                  width: '22px',
                  height: '22px',
                  borderRadius: '50%',
                  background: 'rgba(52,211,153,0.15)',
                  border: '1px solid rgba(52,211,153,0.3)',
                  color: '#34d399',
                  fontSize: '0.7rem',
                  fontWeight: 700,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  marginTop: '2px',
                }}>✓</span>
                <span style={{ fontSize: '0.95rem', color: 'var(--text-1)', lineHeight: '1.65', fontFamily: 'var(--font-body)' }}>
                  {p}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Copy button */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', paddingBottom: '16px' }}>
        <button
          onClick={handleCopy}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            borderRadius: '12px',
            padding: '12px 22px',
            fontSize: '0.9rem',
            fontWeight: 600,
            fontFamily: 'var(--font-body)',
            background: copied ? 'rgba(52,211,153,0.1)' : 'var(--surface)',
            border: `1px solid ${copied ? 'rgba(52,211,153,0.3)' : 'var(--border-2)'}`,
            color: copied ? '#34d399' : 'var(--text-1)',
            cursor: 'pointer',
            transition: 'all 0.2s',
          }}
        >
          {copied ? (
            <>
              <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
              Copied!
            </>
          ) : (
            <>
              <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.666 3.888A2.25 2.25 0 0013.5 2.25h-3c-1.03 0-1.9.693-2.166 1.638m7.332 0c.055.194.084.4.084.612v0a.75.75 0 01-.75.75H9a.75.75 0 01-.75-.75v0c0-.212.03-.418.084-.612m7.332 0c.646.049 1.288.11 1.927.184 1.1.128 1.907 1.077 1.907 2.185V19.5a2.25 2.25 0 01-2.25 2.25H6.75A2.25 2.25 0 014.5 19.5V6.257c0-1.108.806-2.057 1.907-2.185a48.208 48.208 0 011.927-.184" />
              </svg>
              Copy as Markdown
            </>
          )}
        </button>
      </div>
    </div>
  )
}
