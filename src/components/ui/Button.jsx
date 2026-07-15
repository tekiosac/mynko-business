const variants = {
  primary: {
    background: 'linear-gradient(135deg, #5856d6 0%, #7c6af7 100%)',
    color: '#fff', border: 'none',
    boxShadow: '0 4px 14px rgba(88,86,214,0.3)',
  },
  secondary: {
    background: '#ffffff', color: '#3a3a3c',
    border: '1px solid rgba(0,0,0,0.12)',
    boxShadow: '0 1px 3px rgba(0,0,0,0.07)',
  },
  danger: {
    background: 'rgba(255,59,48,0.08)', color: '#c0392b',
    border: '1px solid rgba(255,59,48,0.2)',
    boxShadow: 'none',
  },
  ghost: {
    background: 'transparent', color: '#6e6e73',
    border: 'none', boxShadow: 'none',
  },
  success: {
    background: 'rgba(52,199,89,0.1)', color: '#1a8a3c',
    border: '1px solid rgba(52,199,89,0.2)', boxShadow: 'none',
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
