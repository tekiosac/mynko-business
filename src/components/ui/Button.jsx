import { TINT } from '../../lib/theme'

const variants = {
  primary: {
    background: '#1d1d1f',
    color: '#fff', border: 'none',
    boxShadow: '0 4px 14px rgba(0,0,0,0.22)',
  },
  secondary: {
    background: '#ffffff', color: '#3a3a3c',
    border: '1px solid rgba(0,0,0,0.12)',
    boxShadow: '0 1px 3px rgba(0,0,0,0.07)',
  },
  danger: {
    background: TINT.negative.bg, color: TINT.negative.text,
    border: `1px solid ${TINT.negative.border}`,
    boxShadow: 'none',
  },
  ghost: {
    background: 'transparent', color: '#6e6e73',
    border: 'none', boxShadow: 'none',
  },
  success: {
    background: TINT.positive.bg, color: TINT.positive.text,
    border: `1px solid ${TINT.positive.border}`, boxShadow: 'none',
  },
}

const sizes = {
  sm: { padding: '6px 14px', fontSize: '12px', borderRadius: '10px', gap: '6px' },
  md: { padding: '10px 20px', fontSize: '14px', borderRadius: '12px', gap: '8px' },
  lg: { padding: '13px 28px', fontSize: '15px', borderRadius: '14px', gap: '8px' },
}

export function Button({ children, variant = 'primary', onClick, style = {}, disabled = false, type = 'button', size = 'md' }) {
  const v = variants[variant] || variants.primary
  const s = sizes[size] || sizes.md
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      style={{
        display: 'inline-flex', alignItems: 'center',
        gap: s.gap, padding: s.padding,
        borderRadius: s.borderRadius, fontSize: s.fontSize,
        fontWeight: '600', fontFamily: 'inherit',
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.45 : 1,
        transition: 'all 0.18s cubic-bezier(0.4,0,0.2,1)',
        ...v, ...style,
      }}
      onMouseEnter={(e) => { if (!disabled) { e.currentTarget.style.opacity = '0.88'; e.currentTarget.style.transform = 'translateY(-1px)' } }}
      onMouseLeave={(e) => { e.currentTarget.style.opacity = '1'; e.currentTarget.style.transform = 'translateY(0)' }}
    >
      {children}
    </button>
  )
}
