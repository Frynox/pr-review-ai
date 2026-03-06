import type { Verdict } from '@/lib/types'

interface Props {
  verdict: Verdict
  size?: 'sm' | 'lg'
}

const config: Record<Verdict, { label: string; bg: string; border: string; color: string; dot: string }> = {
  APPROVE: {
    label: 'Approved',
    bg:     'rgba(52,211,153,0.1)',
    border: 'rgba(52,211,153,0.25)',
    color:  '#6ee7b7',
    dot:    '#34d399',
  },
  REQUEST_CHANGES: {
    label: 'Request Changes',
    bg:     'rgba(248,113,113,0.1)',
    border: 'rgba(248,113,113,0.25)',
    color:  '#fca5a5',
    dot:    '#f87171',
  },
  NEEDS_DISCUSSION: {
    label: 'Needs Discussion',
    bg:     'rgba(251,191,36,0.1)',
    border: 'rgba(251,191,36,0.25)',
    color:  '#fcd34d',
    dot:    '#fbbf24',
  },
}

export default function VerdictBadge({ verdict, size = 'sm' }: Props) {
  const { label, bg, border, color, dot } = config[verdict] ?? config.NEEDS_DISCUSSION

  const style: React.CSSProperties = {
    display: 'inline-flex',
    alignItems: 'center',
    gap: size === 'lg' ? '8px' : '6px',
    borderRadius: '999px',
    padding: size === 'lg' ? '8px 16px' : '4px 10px',
    fontSize: size === 'lg' ? '0.9rem' : '0.75rem',
    fontWeight: size === 'lg' ? 600 : 500,
    background: bg,
    border: `1px solid ${border}`,
    color,
    fontFamily: size === 'lg' ? 'var(--font-display)' : 'var(--font-body)',
    letterSpacing: size === 'lg' ? '-0.01em' : '0',
    whiteSpace: 'nowrap',
  }

  return (
    <span style={style}>
      <span style={{
        width: size === 'lg' ? '8px' : '6px',
        height: size === 'lg' ? '8px' : '6px',
        borderRadius: '50%',
        background: dot,
        flexShrink: 0,
        boxShadow: `0 0 6px ${dot}80`,
      }} />
      {label}
    </span>
  )
}
