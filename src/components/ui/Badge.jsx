const variants = {
  success: { background: 'rgba(52,199,89,0.1)',   color: '#1a8a3c', border: '1px solid rgba(52,199,89,0.2)' },
  danger:  { background: 'rgba(255,59,48,0.1)',    color: '#c0392b', border: '1px solid rgba(255,59,48,0.2)' },
  warning: { background: 'rgba(255,149,0,0.1)',    color: '#b36200', border: '1px solid rgba(255,149,0,0.2)' },
  default: { background: 'rgba(88,86,214,0.1)',    color: '#5856d6', border: '1px solid rgba(88,86,214,0.2)' },
  muted:   { background: 'rgba(0,0,0,0.05)',       color: '#6e6e73', border: '1px solid rgba(0,0,0,0.08)' },
  blue:    { background: 'rgba(0,122,255,0.1)',    color: '#0055b3', border: '1px solid rgba(0,122,255,0.2)' },
}

export function Badge({ children, variant = 'default', style = {} }) {
  const v = variants[variant] || variants.default
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: '4px',
      padding: '3px 10px', borderRadius: '999px',
      fontSize: '11px', fontWeight: '600', letterSpacing: '0.02em',
      ...v, ...style,
    }}>
      {children}
    </span>
  )
}
