import type { Issue, Severity } from '@/lib/types'

interface Props {
  issue: Issue
}

const severityConfig: Record<Severity, {
  label: string
  bg: string
  border: string
  color: string
  stripeBg: string
  icon: string
}> = {
  critical: {
    label:    'Critical',
    bg:       'rgba(248,113,113,0.06)',
    border:   'rgba(248,113,113,0.2)',
    color:    '#fca5a5',
    stripeBg: '#f87171',
    icon:     '⛔',
  },
  warning: {
    label:    'Warning',
    bg:       'rgba(251,191,36,0.06)',
    border:   'rgba(251,191,36,0.2)',
    color:    '#fcd34d',
    stripeBg: '#fbbf24',
    icon:     '⚠️',
  },
  suggestion: {
    label:    'Suggestion',
    bg:       'rgba(34,211,238,0.04)',
    border:   'rgba(34,211,238,0.15)',
    color:    '#67e8f9',
    stripeBg: '#22d3ee',
    icon:     '💡',
  },
}

export default function IssueCard({ issue }: Props) {
  const cfg = severityConfig[issue.severity] ?? severityConfig.suggestion

  return (
    <div
      style={{
        borderRadius: '14px',
        border: `1px solid ${cfg.border}`,
        background: cfg.bg,
        overflow: 'hidden',
      }}
    >
      {/* Colored top stripe */}
      <div style={{ height: '3px', background: `linear-gradient(90deg, ${cfg.stripeBg}, transparent)` }} />

      <div style={{ padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
        {/* Header row */}
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '10px' }}>
          <span style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            borderRadius: '8px',
            padding: '4px 10px',
            fontSize: '0.75rem',
            fontWeight: 600,
            background: `${cfg.stripeBg}20`,
            border: `1px solid ${cfg.border}`,
            color: cfg.color,
            fontFamily: 'var(--font-body)',
            letterSpacing: '0.02em',
          }}>
            {cfg.icon} {cfg.label}
          </span>

          <span style={{
            borderRadius: '8px',
            padding: '4px 10px',
            fontSize: '0.78rem',
            fontFamily: 'var(--font-code)',
            background: 'var(--surface-2)',
            border: '1px solid var(--border)',
            color: 'var(--text-2)',
            maxWidth: '380px',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}>
            {issue.file}
          </span>

          {issue.line && (
            <span style={{ fontSize: '0.78rem', color: 'var(--text-3)', fontFamily: 'var(--font-code)' }}>
              :{issue.line}
            </span>
          )}
        </div>

        {/* Comment */}
        <p style={{ fontSize: '0.95rem', color: 'var(--text-1)', lineHeight: '1.65', fontFamily: 'var(--font-body)', margin: 0 }}>
          {issue.comment}
        </p>

        {/* Suggestion code block */}
        {issue.suggestion && (
          <div style={{ borderRadius: '10px', overflow: 'hidden', border: '1px solid var(--border)' }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '8px 16px',
              background: 'var(--surface-2)',
              borderBottom: '1px solid var(--border)',
            }}>
              <span style={{ fontSize: '0.72rem', color: 'var(--text-3)', fontFamily: 'var(--font-body)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Suggested fix
              </span>
            </div>
            <pre style={{
              margin: 0,
              padding: '16px 20px',
              fontSize: '0.82rem',
              fontFamily: 'var(--font-code)',
              color: '#86efac',
              lineHeight: '1.7',
              overflowX: 'auto',
              background: 'rgba(0,0,0,0.3)',
            }}>
              <code>{issue.suggestion}</code>
            </pre>
          </div>
        )}
      </div>
    </div>
  )
}
