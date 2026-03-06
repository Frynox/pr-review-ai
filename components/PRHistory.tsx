'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import type { ReviewRecord } from '@/lib/types'
import VerdictBadge from './VerdictBadge'

export const HISTORY_KEY = 'pr_review_history'
const MAX_HISTORY = 5

export function saveToHistory(record: ReviewRecord) {
  try {
    const existing = loadHistory()
    const filtered = existing.filter((r) => r.id !== record.id)
    const updated = [record, ...filtered].slice(0, MAX_HISTORY)
    localStorage.setItem(HISTORY_KEY, JSON.stringify(updated))
  } catch { /* localStorage not available */ }
}

export function loadHistory(): ReviewRecord[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY)
    return raw ? (JSON.parse(raw) as ReviewRecord[]) : []
  } catch { return [] }
}

export default function PRHistory() {
  const [history, setHistory] = useState<ReviewRecord[]>([])

  useEffect(() => {
    setHistory(loadHistory())
    const handler = () => setHistory(loadHistory())
    window.addEventListener('pr_history_updated', handler)
    return () => window.removeEventListener('pr_history_updated', handler)
  }, [])

  if (history.length === 0) return null

  return (
    <aside>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px' }}>
        <h3 style={{
          margin: 0,
          fontSize: '0.7rem',
          fontWeight: 700,
          textTransform: 'uppercase',
          letterSpacing: '0.1em',
          color: 'var(--text-3)',
          fontFamily: 'var(--font-display)',
          whiteSpace: 'nowrap',
        }}>
          Recent Reviews
        </h3>
        <div style={{ flex: 1, height: '1px', background: 'var(--border)' }} />
      </div>

      <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {history.map((r) => (
          <li key={r.id}>
            <Link
              href={`/review/${r.id}`}
              style={{ display: 'block', textDecoration: 'none' }}
            >
              <div
                style={{
                  borderRadius: '12px',
                  padding: '14px 16px',
                  background: 'var(--surface)',
                  border: '1px solid var(--border)',
                  transition: 'border-color 0.2s, background 0.2s',
                }}
                onMouseEnter={e => {
                  const el = e.currentTarget as HTMLElement
                  el.style.borderColor = 'var(--border-2)'
                  el.style.background = 'var(--surface-2)'
                }}
                onMouseLeave={e => {
                  const el = e.currentTarget as HTMLElement
                  el.style.borderColor = 'var(--border)'
                  el.style.background = 'var(--surface)'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '10px', marginBottom: '8px' }}>
                  <span style={{
                    fontSize: '0.85rem',
                    fontWeight: 500,
                    color: 'var(--text-1)',
                    fontFamily: 'var(--font-body)',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                    flex: 1,
                    minWidth: 0,
                  }}>
                    {r.prTitle}
                  </span>
                  <VerdictBadge verdict={r.verdict} size="sm" />
                </div>
                <div style={{ display: 'flex', gap: '8px', fontSize: '0.75rem', color: 'var(--text-3)', fontFamily: 'var(--font-code)' }}>
                  <span style={{ color: 'var(--text-2)' }}>{r.score}/10</span>
                  <span>·</span>
                  <span>{new Date(r.reviewedAt).toLocaleDateString()}</span>
                </div>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </aside>
  )
}
