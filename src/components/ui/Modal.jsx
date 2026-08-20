import { X } from 'lucide-react'
import { useEffect } from 'react'
import { TEXT_NEGATIVE } from '../../lib/theme'

export function Modal({ isOpen, onClose, title, children, width = '500px' }) {
  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') onClose() }
    if (isOpen) { document.addEventListener('keydown', handler); document.body.style.overflow = 'hidden' }
    return () => { document.removeEventListener('keydown', handler); document.body.style.overflow = '' }
  }, [isOpen, onClose])

  if (!isOpen) return null

  return (
    <div onClick={onClose} style={{
      position: 'fixed', inset: 0,
      background: 'rgba(0,0,0,0.25)',
      backdropFilter: 'blur(6px)',
      WebkitBackdropFilter: 'blur(6px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      zIndex: 1000, padding: '24px',
    }}>
      <div onClick={(e) => e.stopPropagation()} style={{
        background: '#ffffff',
        border: '1px solid rgba(0,0,0,0.08)',
        borderRadius: '24px',
        padding: '32px',
        width, maxWidth: '100%',
        maxHeight: '90vh', overflowY: 'auto',
        boxShadow: '0 24px 60px rgba(0,0,0,0.15), 0 4px 16px rgba(0,0,0,0.08)',
        animation: 'fade-up 0.22s cubic-bezier(0.4,0,0.2,1) forwards',
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '28px' }}>
          <h2 style={{ margin: 0, fontSize: '19px', fontWeight: '700', color: '#1d1d1f', letterSpacing: '-0.3px' }}>
            {title}
          </h2>
          <button onClick={onClose} style={{
            background: 'rgba(0,0,0,0.05)', border: '1px solid rgba(0,0,0,0.08)',
            borderRadius: '10px', cursor: 'pointer', color: '#aeaeb2',
            width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center',
            transition: 'all 0.15s',
          }}
            onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(0,0,0,0.09)'; e.currentTarget.style.color = '#1d1d1f' }}
            onMouseLeave={(e) => { e.currentTarget.style.background = 'rgba(0,0,0,0.05)'; e.currentTarget.style.color = '#aeaeb2' }}
          >
            <X size={16} />
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}

export function FormField({ label, children, error }) {
  return (
    <div style={{ marginBottom: '16px' }}>
      <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: '#6e6e73', marginBottom: '7px', letterSpacing: '0.02em' }}>
        {label}
      </label>
      {children}
      {error && <span style={{ fontSize: '12px', color: TEXT_NEGATIVE, marginTop: '5px', display: 'block' }}>{error}</span>}
    </div>
  )
}

const inputStyle = {
  width: '100%', padding: '11px 14px',
  background: '#f9f9fb',
  border: '1px solid rgba(0,0,0,0.1)',
  borderRadius: '12px', color: '#1d1d1f',
  fontSize: '14px', outline: 'none', fontFamily: 'inherit',
  transition: 'all 0.15s',
}

export function Input({ ...props }) {
  return (
    <input {...props}
      style={{ ...inputStyle, ...props.style }}
      onFocus={(e) => { e.target.style.borderColor = 'rgba(0,0,0,0.35)'; e.target.style.boxShadow = '0 0 0 3px rgba(0,0,0,0.08)'; props.onFocus?.(e) }}
      onBlur={(e)  => { e.target.style.borderColor = 'rgba(0,0,0,0.1)'; e.target.style.boxShadow = 'none'; props.onBlur?.(e) }}
    />
  )
}

export function Select({ children, ...props }) {
  return (
    <select {...props}
      style={{ ...inputStyle, cursor: 'pointer', ...props.style }}
      onFocus={(e) => { e.target.style.borderColor = 'rgba(0,0,0,0.35)'; e.target.style.boxShadow = '0 0 0 3px rgba(0,0,0,0.08)' }}
      onBlur={(e)  => { e.target.style.borderColor = 'rgba(0,0,0,0.1)'; e.target.style.boxShadow = 'none' }}
    >
      {children}
    </select>
  )
}
