'use client'

import { useEffect, useState, useCallback } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import ReviewSummary from '@/components/ReviewSummary'
import { saveToHistory } from '@/components/PRHistory'
import PRHistory from '@/components/PRHistory'
import type { ReviewResult, PRMetadata, PRFile } from '@/lib/types'

type Stage = 'fetching' | 'reviewing' | 'done' | 'error'

function SkeletonPulse({ className }: { className: string }) {
  return (
    <div
      className={className}
      style={{
        background: 'linear-gradient(90deg, var(--surface) 25%, var(--surface-2) 50%, var(--surface) 75%)',
        backgroundSize: '200% 100%',
        animation: 'shimmerSkeleton 1.6s ease infinite',
        borderRadius: '8px',
      }}
    />
  )
}

function Skeleton() {
  return (
    <div className="space-y-6">
      <style>{`
        @keyframes shimmerSkeleton {
          0%   { background-position: 200% center; }
          100% { background-position: -200% center; }
        }
      `}</style>

      {/* Top card */}
      <div className="rounded-2xl p-8 space-y-5" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
        <div className="flex items-start justify-between gap-6">
          <div className="flex-1 space-y-4">
            <div className="flex gap-3">
              <SkeletonPulse className="h-8 w-36" />
              <SkeletonPulse className="h-8 w-24" />
            </div>
            <SkeletonPulse className="h-7 w-3/4" />
            <SkeletonPulse className="h-5 w-1/2" />
            <div className="space-y-2 pt-1">
              <SkeletonPulse className="h-4 w-full" />
              <SkeletonPulse className="h-4 w-5/6" />
              <SkeletonPulse className="h-4 w-4/6" />
            </div>
          </div>
          <SkeletonPulse className="h-24 w-24 rounded-full shrink-0" />
        </div>
      </div>

      {/* File cards */}
      <div className="space-y-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="rounded-xl p-5 space-y-3" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
            <SkeletonPulse className="h-4 w-1/3" />
            <SkeletonPulse className="h-4 w-2/3" />
          </div>
        ))}
      </div>

      {/* Issue cards */}
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="rounded-xl p-5 space-y-4" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
            <div className="flex gap-3">
              <SkeletonPulse className="h-6 w-24" />
              <SkeletonPulse className="h-6 w-40" />
            </div>
            <SkeletonPulse className="h-4 w-full" />
            <SkeletonPulse className="h-4 w-4/5" />
          </div>
        ))}
      </div>
    </div>
  )
}

function StatusBar({ stage }: { stage: Stage }) {
  if (stage === 'done' || stage === 'error') return null

  const steps = [
    { id: 'fetching',  label: 'Fetching PR',      sub: 'GitHub API' },
    { id: 'reviewing', label: 'AI Review',         sub: 'GPT-4o' },
  ]

  return (
    <div className="mb-10 flex flex-col items-center gap-5">
      <div className="flex items-center gap-6">
        {steps.map((step, i) => {
          const isActive = step.id === stage
          const isDone = stage === 'reviewing' && step.id === 'fetching'
          return (
            <div key={step.id} className="flex items-center gap-3">
              <div
                className="flex h-10 w-10 items-center justify-center rounded-full text-sm font-bold transition-all duration-500"
                style={{
                  background: isDone ? 'rgba(52,211,153,0.15)' : isActive ? 'var(--accent-dim)' : 'var(--surface)',
                  border: `1px solid ${isDone ? 'rgba(52,211,153,0.3)' : isActive ? 'rgba(34,211,238,0.4)' : 'var(--border)'}`,
                  color: isDone ? 'var(--green)' : isActive ? 'var(--accent)' : 'var(--text-3)',
                  boxShadow: isActive ? '0 0 20px rgba(34,211,238,0.2)' : 'none',
                }}
              >
                {isDone ? '✓' : isActive ? (
                  <svg className="h-4 w-4 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                ) : i + 1}
              </div>
              <div>
                <p className="text-sm font-semibold transition-colors" style={{ color: isActive ? 'var(--text-1)' : isDone ? 'var(--green)' : 'var(--text-3)', fontFamily: 'var(--font-display)' }}>
                  {step.label}
                </p>
                <p className="text-xs" style={{ color: 'var(--text-3)', fontFamily: 'var(--font-code)' }}>{step.sub}</p>
              </div>
              {i < steps.length - 1 && (
                <div className="ml-2 h-px w-12 transition-all duration-500" style={{ background: isDone ? 'rgba(52,211,153,0.3)' : 'var(--border)' }} />
              )}
            </div>
          )
        })}
      </div>
      <p className="text-sm animate-pulse" style={{ color: 'var(--text-3)', fontFamily: 'var(--font-code)' }}>
        {stage === 'fetching' ? '// connecting to github api...' : '// gpt-4o analyzing diff...'}
      </p>
    </div>
  )
}

export default function ReviewPage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()

  const [stage, setStage] = useState<Stage>('fetching')
  const [review, setReview] = useState<ReviewResult | null>(null)
  const [metadata, setMetadata] = useState<PRMetadata | null>(null)
  const [truncated, setTruncated] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')

  const run = useCallback(async () => {
    const url = sessionStorage.getItem(`pr_url_${id}`)
    if (!url) {
      setErrorMsg('Review session not found. Please go back and enter the PR URL again.')
      setStage('error')
      return
    }

    try {
      setStage('fetching')
      const fetchRes = await fetch('/api/fetch-pr', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url }),
      })
      const fetchData = await fetchRes.json()
      if (!fetchRes.ok) throw new Error(fetchData.error ?? 'Failed to fetch PR')

      const prMetadata: PRMetadata = fetchData.metadata
      const prFiles: PRFile[] = fetchData.files
      setMetadata(prMetadata)
      setTruncated(fetchData.truncated ?? false)

      setStage('reviewing')
      const reviewRes = await fetch('/api/review', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url, metadata: prMetadata, files: prFiles }),
      })
      const reviewData = await reviewRes.json()
      if (!reviewRes.ok) throw new Error(reviewData.error ?? 'Failed to generate review')

      setReview(reviewData as ReviewResult)
      setStage('done')

      saveToHistory({
        id,
        url,
        prTitle: prMetadata.title,
        verdict: reviewData.verdict,
        score: reviewData.score,
        reviewedAt: new Date().toISOString(),
      })
      window.dispatchEvent(new Event('pr_history_updated'))
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'An unknown error occurred')
      setStage('error')
    }
  }, [id])

  useEffect(() => { run() }, [run])

  return (
    <div className="relative min-h-screen flex flex-col" style={{ background: 'var(--bg)' }}>
      <div className="bg-grid absolute inset-0 pointer-events-none opacity-50" />

      {/* Header */}
      <header
        className="relative z-20 sticky top-0 flex items-center justify-between px-8 py-4"
        style={{ borderBottom: '1px solid var(--border)', background: 'rgba(4,7,14,0.85)', backdropFilter: 'blur(16px)' }}
      >
        <div className="flex items-center gap-4">
          <Link
            href="/"
            className="flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm transition-all"
            style={{ color: 'var(--text-2)', border: '1px solid var(--border)', background: 'var(--surface)' }}
            onMouseEnter={e => (e.currentTarget.style.color = 'var(--text-1)')}
            onMouseLeave={e => (e.currentTarget.style.color = 'var(--text-2)')}
          >
            <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
            </svg>
            Back
          </Link>

          <div className="h-5 w-px" style={{ background: 'var(--border-2)' }} />

          <div className="flex items-center gap-2.5">
            <div
              className="flex h-7 w-7 items-center justify-center rounded-lg text-sm"
              style={{ background: 'var(--accent-dim)', border: '1px solid rgba(34,211,238,0.2)' }}
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ color: 'var(--accent)' }}>
                <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/><path d="M11 8v6M8 11h6"/>
              </svg>
            </div>
            <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, color: 'var(--text-1)', fontSize: '0.95rem' }}>
              PR Review AI
            </span>
            <span style={{ fontSize: '0.7rem', color: 'var(--text-3)', fontFamily: 'var(--font-code)', paddingLeft: '4px' }}>
              by Frynox
            </span>
          </div>
        </div>

        {metadata && (
          <div className="flex items-center gap-3">
            <a
              href={metadata.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm transition-all"
              style={{ color: 'var(--text-2)', fontFamily: 'var(--font-code)', fontSize: '0.8rem' }}
              onMouseEnter={e => (e.currentTarget.style.color = 'var(--accent)')}
              onMouseLeave={e => (e.currentTarget.style.color = 'var(--text-2)')}
            >
              <svg className="h-3.5 w-3.5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0112 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z" />
              </svg>
              {metadata.baseRepo}#{metadata.number}
            </a>
          </div>
        )}
      </header>

      {/* Main — two-column on large screens */}
      <main className="relative z-10 flex flex-1 gap-8 px-8 py-8 xl:gap-10">
        {/* Left sidebar — sticky */}
        <aside
          className="hidden xl:flex flex-col gap-6 shrink-0"
          style={{ width: '300px', position: 'sticky', top: '73px', height: 'fit-content', maxHeight: 'calc(100vh - 89px)', overflowY: 'auto' }}
        >
          {/* PR Meta */}
          {metadata && (
            <div className="rounded-2xl p-6 space-y-4" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
              <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: 'var(--text-3)', fontFamily: 'var(--font-display)' }}>
                Pull Request
              </p>
              <div>
                <h3 className="text-base font-semibold leading-snug mb-1" style={{ color: 'var(--text-1)', fontFamily: 'var(--font-display)' }}>
                  {metadata.title}
                </h3>
                <p className="text-sm" style={{ color: 'var(--text-2)' }}>by {metadata.author}</p>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { label: 'Files', value: metadata.filesChanged },
                  { label: 'Added', value: `+${metadata.additions}`, color: 'var(--green)' },
                  { label: 'Removed', value: `-${metadata.deletions}`, color: 'var(--red)' },
                ].map((s) => (
                  <div key={s.label} className="rounded-xl p-3 text-center" style={{ background: 'var(--surface-2)', border: '1px solid var(--border)' }}>
                    <p className="text-base font-bold mb-0.5" style={{ color: s.color ?? 'var(--text-1)', fontFamily: 'var(--font-display)' }}>{s.value}</p>
                    <p className="text-xs" style={{ color: 'var(--text-3)' }}>{s.label}</p>
                  </div>
                ))}
              </div>
              {metadata.description && (
                <p className="text-sm leading-relaxed line-clamp-4" style={{ color: 'var(--text-2)' }}>
                  {metadata.description}
                </p>
              )}
            </div>
          )}

          {/* History */}
          <PRHistory />
        </aside>

        {/* Main content */}
        <div className="flex-1 min-w-0 max-w-4xl mx-auto xl:mx-0">
          <StatusBar stage={stage} />

          {stage === 'error' && (
            <div
              className="rounded-2xl p-10 text-center space-y-5"
              style={{ background: 'var(--surface)', border: '1px solid rgba(248,113,113,0.2)' }}
            >
              <div className="flex justify-center">
                <div
                  className="flex h-16 w-16 items-center justify-center rounded-full text-3xl"
                  style={{ background: 'rgba(248,113,113,0.1)', border: '1px solid rgba(248,113,113,0.2)' }}
                >
                  ⚠
                </div>
              </div>
              <div>
                <h2 className="text-2xl font-bold mb-3" style={{ fontFamily: 'var(--font-display)', color: 'var(--text-1)' }}>
                  Review Failed
                </h2>
                <p className="text-base leading-relaxed max-w-lg mx-auto" style={{ color: 'var(--text-2)' }}>
                  {errorMsg}
                </p>
              </div>
              <button
                onClick={() => router.push('/')}
                className="inline-flex items-center gap-2 rounded-xl px-6 py-3 text-base font-semibold transition-all"
                style={{ background: 'var(--surface-2)', border: '1px solid var(--border-2)', color: 'var(--text-1)', fontFamily: 'var(--font-body)' }}
                onMouseEnter={e => (e.currentTarget.style.borderColor = 'var(--accent)')}
                onMouseLeave={e => (e.currentTarget.style.borderColor = 'var(--border-2)')}
              >
                <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
                </svg>
                Try another PR
              </button>
            </div>
          )}

          {(stage === 'fetching' || stage === 'reviewing') && <Skeleton />}

          {stage === 'done' && review && metadata && (
            <ReviewSummary review={review} metadata={metadata} truncated={truncated} />
          )}
        </div>
      </main>
    </div>
  )
}
