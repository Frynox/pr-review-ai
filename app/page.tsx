'use client'

import { useState, useRef, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import PRHistory from '@/components/PRHistory'
import { DEMO_PR_URL } from '@/lib/demo'

const GITHUB_PR_REGEX = /^https?:\/\/github\.com\/[^/]+\/[^/]+\/pull\/\d+/

function isValidPRUrl(url: string) {
  return GITHUB_PR_REGEX.test(url.trim())
}

export default function HomePage() {
  const router = useRouter()
  const [url, setUrl] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  async function handleSubmit(e: React.FormEvent, overrideUrl?: string) {
    e.preventDefault()
    const target = (overrideUrl ?? url).trim()
    setError('')

    if (!target) {
      setError('Please enter a GitHub Pull Request URL.')
      return
    }
    if (!isValidPRUrl(target)) {
      setError('Invalid URL. Expected: https://github.com/owner/repo/pull/123')
      return
    }

    setLoading(true)
    try {
      const id = btoa(target).replace(/[^a-zA-Z0-9]/g, '').slice(0, 32)
      sessionStorage.setItem(`pr_url_${id}`, target)
      router.push(`/review/${id}`)
    } catch {
      setError('Something went wrong. Please try again.')
      setLoading(false)
    }
  }

  function loadDemo(e: React.FormEvent) {
    e.preventDefault()
    setUrl(DEMO_PR_URL)
    handleSubmit(e, DEMO_PR_URL)
  }

  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden" style={{ background: 'var(--bg)' }}>
      {/* Grid background */}
      <div className="bg-grid absolute inset-0 pointer-events-none" />

      {/* Radial glow at center */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse 80% 60% at 50% 20%, rgba(34,211,238,0.055) 0%, transparent 70%)',
        }}
      />

      {/* Header */}
      <header className="relative z-10 border-b px-8 py-5" style={{ borderColor: 'var(--border)' }}>
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <div className="flex items-center gap-3">
            <div
              className="flex h-9 w-9 items-center justify-center rounded-xl text-base"
              style={{ background: 'var(--accent-dim)', border: '1px solid rgba(34,211,238,0.2)' }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ color: 'var(--accent)' }}>
                <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/><path d="M11 8v6M8 11h6"/>
              </svg>
            </div>
            <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.1rem', color: 'var(--text-1)', letterSpacing: '-0.02em' }}>
              PR Review AI
            </span>
          </div>

          <div className="flex items-center gap-3">
            <span
              className="inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs"
              style={{ background: 'var(--accent-dim)', border: '1px solid rgba(34,211,238,0.2)', color: 'var(--accent)' }}
            >
              <span className="h-1.5 w-1.5 rounded-full animate-pulse" style={{ background: 'var(--accent)' }} />
              GPT-4o
            </span>
            <a
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm transition-all"
              style={{ border: '1px solid var(--border-2)', background: 'var(--surface)', color: 'var(--text-2)' }}
              onMouseEnter={e => (e.currentTarget.style.color = 'var(--text-1)')}
              onMouseLeave={e => (e.currentTarget.style.color = 'var(--text-2)')}
            >
              <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0112 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z" />
              </svg>
              GitHub
            </a>
          </div>
        </div>
      </header>

      {/* Hero */}
      <main className="relative z-10 flex flex-1 flex-col items-center justify-center px-6 py-20">
        <div className="w-full max-w-4xl">

          {/* Eyebrow */}
          <div className="animate-fade-up mb-8 flex justify-center">
            <span
              className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium tracking-wide"
              style={{ fontFamily: 'var(--font-code)', background: 'var(--surface-2)', border: '1px solid var(--border-2)', color: 'var(--text-2)' }}
            >
              <span style={{ color: 'var(--accent)' }}>$</span> ai review --model gpt-4o --structured-output
            </span>
          </div>

          {/* Heading */}
          <div className="animate-fade-up-1 mb-6 text-center">
            <h1 style={{
              fontFamily: 'var(--font-display)',
              fontWeight: 800,
              fontSize: 'clamp(3rem, 6vw, 5.5rem)',
              lineHeight: 1.05,
              letterSpacing: '-0.04em',
              color: 'var(--text-1)',
            }}>
              AI Code Reviews,{' '}
              <span className="text-shimmer">instantly.</span>
            </h1>
          </div>

          <p className="animate-fade-up-2 mb-12 text-center text-lg leading-relaxed" style={{ color: 'var(--text-2)', fontFamily: 'var(--font-body)', maxWidth: '560px', margin: '0 auto 3rem' }}>
            Paste any public GitHub PR URL. Get a structured review with inline comments,
            severity ratings, per-file assessments, and a final verdict — in seconds.
          </p>

          {/* Input */}
          <div className="animate-fade-up-3">
            <form onSubmit={handleSubmit}>
              <div
                className="flex overflow-hidden transition-all duration-200"
                style={{
                  borderRadius: '16px',
                  border: `1px solid ${error ? 'rgba(248,113,113,0.4)' : 'var(--border-2)'}`,
                  background: 'var(--surface)',
                  boxShadow: error
                    ? '0 0 0 3px rgba(248,113,113,0.1)'
                    : '0 0 0 0px transparent',
                }}
                onFocus={() => {}}
              >
                <div className="flex items-center pl-5" style={{ color: 'var(--accent)', opacity: 0.7 }}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"/>
                  </svg>
                </div>
                <input
                  ref={inputRef}
                  type="url"
                  value={url}
                  onChange={(e) => { setUrl(e.target.value); setError('') }}
                  placeholder="https://github.com/owner/repo/pull/123"
                  className="flex-1 bg-transparent py-5 pl-4 pr-4 text-base outline-none"
                  style={{ fontFamily: 'var(--font-code)', color: 'var(--text-1)', fontSize: '0.95rem' }}
                  disabled={loading}
                  autoComplete="off"
                />
                <div className="p-2">
                  <button
                    type="submit"
                    disabled={loading || !url.trim()}
                    className="flex h-full items-center gap-2.5 rounded-xl px-7 text-base font-semibold transition-all duration-200"
                    style={{
                      fontFamily: 'var(--font-body)',
                      background: loading || !url.trim() ? 'var(--surface-2)' : 'var(--accent)',
                      color: loading || !url.trim() ? 'var(--text-3)' : '#020c10',
                      cursor: loading || !url.trim() ? 'not-allowed' : 'pointer',
                      minWidth: '140px',
                      justifyContent: 'center',
                    }}
                  >
                    {loading ? (
                      <>
                        <svg className="h-4 w-4 animate-spin" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                        </svg>
                        Loading…
                      </>
                    ) : (
                      <>
                        Review PR
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                          <path d="M5 12h14M12 5l7 7-7 7"/>
                        </svg>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {error && (
                <p className="mt-3 flex items-center gap-2 px-1 text-sm" style={{ color: 'var(--red)' }}>
                  <svg className="h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126z" />
                  </svg>
                  {error}
                </p>
              )}
            </form>

            {/* Demo link */}
            <div className="mt-5 flex items-center justify-center gap-3 text-sm" style={{ color: 'var(--text-3)' }}>
              <span>No API key?</span>
              <button
                onClick={loadDemo}
                className="transition-colors"
                style={{ color: 'var(--accent)', textDecoration: 'underline', textUnderlineOffset: '3px' }}
                onMouseEnter={e => (e.currentTarget.style.opacity = '0.75')}
                onMouseLeave={e => (e.currentTarget.style.opacity = '1')}
              >
                Try the demo
              </button>
              <span style={{ color: 'var(--border-2)' }}>·</span>
              <span style={{ fontFamily: 'var(--font-code)', fontSize: '0.75rem', color: 'var(--text-3)' }}>
                uses a pre-built review, no API calls
              </span>
            </div>
          </div>

          {/* Feature pills */}
          <div className="animate-fade-up-4 mt-14 flex flex-wrap justify-center gap-3">
            {[
              { icon: '⛔', label: 'Critical issues', color: 'rgba(248,113,113,0.1)', border: 'rgba(248,113,113,0.2)', text: '#fca5a5' },
              { icon: '⚠️', label: 'Warnings',        color: 'rgba(251,191,36,0.1)',  border: 'rgba(251,191,36,0.2)',  text: '#fcd34d' },
              { icon: '💡', label: 'Suggestions',     color: 'rgba(34,211,238,0.08)', border: 'rgba(34,211,238,0.2)', text: 'var(--accent)' },
              { icon: '✓',  label: 'Positives',       color: 'rgba(52,211,153,0.1)',  border: 'rgba(52,211,153,0.2)', text: '#6ee7b7' },
              { icon: '📋', label: 'Per-file review', color: 'rgba(167,139,250,0.1)', border: 'rgba(167,139,250,0.2)',text: '#c4b5fd' },
              { icon: '🕐', label: 'Review history',  color: 'var(--surface-2)',      border: 'var(--border-2)',       text: 'var(--text-2)' },
            ].map((f) => (
              <div
                key={f.label}
                className="flex items-center gap-2.5 rounded-xl px-4 py-2.5 text-sm font-medium"
                style={{ background: f.color, border: `1px solid ${f.border}`, color: f.text }}
              >
                <span className="text-base">{f.icon}</span>
                {f.label}
              </div>
            ))}
          </div>

          {/* History */}
          <div className="mt-12">
            <PRHistory />
          </div>
        </div>
      </main>

      <footer className="relative z-10 border-t py-5 text-center text-sm" style={{ borderColor: 'var(--border)', color: 'var(--text-3)', fontFamily: 'var(--font-code)', fontSize: '0.75rem' }}>
        a <span style={{ color: 'var(--text-2)', fontWeight: 600 }}>Frynox</span> product &nbsp;·&nbsp; PR Review AI &nbsp;·&nbsp; GPT-4o + GitHub REST API
      </footer>
    </div>
  )
}
