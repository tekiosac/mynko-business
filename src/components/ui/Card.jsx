export function Card({ children, style = {}, onClick, hoverable = false }) {
  const base = {
    background: '#ffffff',
    border: '1px solid rgba(0,0,0,0.07)',
    borderRadius: '20px',
    padding: '24px',
    boxShadow: '0 1px 4px rgba(0,0,0,0.06), 0 0 1px rgba(0,0,0,0.04)',
    transition: 'all 0.2s cubic-bezier(0.4,0,0.2,1)',
    ...style,
  }
  if (hoverable || onClick) base.cursor = 'pointer'

  return (
    <div
      style={base}
      onClick={onClick}
      onMouseEnter={hoverable || onClick ? (e) => {
        e.currentTarget.style.boxShadow = '0 4px 16px rgba(0,0,0,0.1), 0 1px 3px rgba(0,0,0,0.06)'
        e.currentTarget.style.transform = 'translateY(-1px)'
      } : undefined}
      onMouseLeave={hoverable || onClick ? (e) => {
        e.currentTarget.style.boxShadow = '0 1px 4px rgba(0,0,0,0.06), 0 0 1px rgba(0,0,0,0.04)'
        e.currentTarget.style.transform = 'translateY(0)'
      } : undefined}
    >
      {children}
    </div>
  )
}

export function CardHeader({ children, style = {} }) {
  return <div style={{ marginBottom: '18px', ...style }}>{children}</div>
}

export function CardTitle({ children, style = {} }) {
  return (
    <h3 style={{
      margin: 0, fontSize: '11px', fontWeight: '700',
      color: '#aeaeb2', textTransform: 'uppercase', letterSpacing: '0.08em',
      ...style,
    }}>
      {children}
    </h3>
  )
}
