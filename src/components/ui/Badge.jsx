import { TINT } from '../../lib/theme'

const variants = {
  success: { background: TINT.positive.bg, color: TINT.positive.text, border: `1px solid ${TINT.positive.border}` },
  danger:  { background: TINT.negative.bg, color: TINT.negative.text, border: `1px solid ${TINT.negative.border}` },
  warning: { background: TINT.warning.bg,  color: TINT.warning.text,  border: `1px solid ${TINT.warning.border}` },
  default: { background: TINT.info.bg,     color: TINT.info.text,     border: `1px solid ${TINT.info.border}` },
  muted:   { background: TINT.muted.bg,    color: TINT.muted.text,    border: `1px solid ${TINT.muted.border}` },
  blue:    { background: TINT.info.bg,     color: TINT.info.text,     border: `1px solid ${TINT.info.border}` },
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
