import { useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { LineChart, ArrowLeftRight, Scale, FileText, Users, TrendingUp, Boxes, ChevronDown } from 'lucide-react'
import { BRAND_DARK } from '../lib/theme'

const nav = [
  { to: '/analysis',     icon: LineChart,       label: 'Análisis Financiero' },
  { to: '/transactions', icon: ArrowLeftRight,  label: 'Transacciones' },
  { to: '/financial-statement', icon: Scale,    label: 'Estado Financiero' },
  { to: '/invoices',     icon: FileText,        label: 'Facturas' },
  {
    key: 'inventory', icon: Boxes, label: 'Inventario',
    children: [
      { to: '/inventory/catalog',       label: 'Catálogo y Valorización' },
      { to: '/inventory/movements',     label: 'Movimientos' },
      { to: '/inventory/replenishment', label: 'Reabastecimiento' },
      { to: '/inventory/analytics',     label: 'Analytics' },
    ],
  },
  { to: '/contacts',     icon: Users,           label: 'Contactos' },
]

const linkStyle = ({ isActive }) => ({
  display: 'flex', alignItems: 'center', gap: '11px',
  padding: '10px 12px', borderRadius: '12px',
  textDecoration: 'none', fontSize: '14px',
  fontWeight: isActive ? '600' : '500',
  color: isActive ? BRAND_DARK : '#6e6e73',
  background: isActive ? 'rgba(0,0,0,0.05)' : 'transparent',
  border: isActive ? '1px solid rgba(0,0,0,0.09)' : '1px solid transparent',
  transition: 'all 0.18s cubic-bezier(0.4,0,0.2,1)',
})

export default function Sidebar() {
  const location = useLocation()
  const [openGroup, setOpenGroup] = useState(() =>
    nav.find((item) => item.children?.some((c) => location.pathname.startsWith(c.to)))?.key ?? null
  )

  return (
    <aside style={{
      position: 'fixed', top: 0, left: 0,
      width: '240px', height: '100vh',
      background: 'rgba(255,255,255,0.82)',
      backdropFilter: 'blur(24px)',
      WebkitBackdropFilter: 'blur(24px)',
      borderRight: '1px solid rgba(0,0,0,0.07)',
      display: 'flex', flexDirection: 'column',
      padding: '20px 0', zIndex: 100,
      boxShadow: '1px 0 0 rgba(0,0,0,0.04)',
      overflowY: 'auto',
    }}>
      {/* Logo */}
      <div style={{ padding: '8px 20px 28px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{
            width: '40px', height: '40px', borderRadius: '14px',
            background: BRAND_DARK,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 4px 14px rgba(0,0,0,0.25)',
          }}>
            <TrendingUp size={20} color="#fff" strokeWidth={2.5} />
          </div>
          <div>
            <div style={{ fontWeight: '800', fontSize: '17px', color: '#1d1d1f', letterSpacing: '-0.4px', lineHeight: 1 }}>
              Mynko
            </div>
            <div style={{ fontSize: '11px', color: '#aeaeb2', marginTop: '3px', fontWeight: '500' }}>
              Finanzas
            </div>
          </div>
        </div>
      </div>

      {/* Section label */}
      <div style={{ padding: '0 20px 8px', fontSize: '10px', fontWeight: '700', color: '#aeaeb2', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
        Principal
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: '0 10px', display: 'flex', flexDirection: 'column', gap: '2px' }}>
        {nav.map((item) => {
          if (item.children) {
            const isOpen = openGroup === item.key
            const groupActive = item.children.some((c) => location.pathname.startsWith(c.to))
            const Icon = item.icon
            return (
              <div key={item.key}>
                <button
                  onClick={() => setOpenGroup(isOpen ? null : item.key)}
                  style={{
                    width: '100%', display: 'flex', alignItems: 'center', gap: '11px',
                    padding: '10px 12px', borderRadius: '12px', cursor: 'pointer',
                    fontSize: '14px', fontFamily: 'inherit',
                    fontWeight: groupActive ? '600' : '500',
                    color: groupActive ? BRAND_DARK : '#6e6e73',
                    background: groupActive ? 'rgba(0,0,0,0.05)' : 'transparent',
                    border: groupActive ? '1px solid rgba(0,0,0,0.09)' : '1px solid transparent',
                    transition: 'all 0.18s cubic-bezier(0.4,0,0.2,1)',
                  }}
                >
                  <div style={{
                    width: '30px', height: '30px', borderRadius: '9px',
                    background: groupActive ? BRAND_DARK : 'rgba(0,0,0,0.05)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    flexShrink: 0,
                    boxShadow: groupActive ? '0 2px 8px rgba(0,0,0,0.22)' : 'none',
                    transition: 'all 0.18s',
                  }}>
                    <Icon size={15} color={groupActive ? '#fff' : '#aeaeb2'} strokeWidth={groupActive ? 2.5 : 2} />
                  </div>
                  <span style={{ flex: 1, textAlign: 'left' }}>{item.label}</span>
                  <ChevronDown size={14} style={{ transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.18s', flexShrink: 0 }} />
                </button>
                {isOpen && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', marginTop: '2px', marginBottom: '2px' }}>
                    {item.children.map((c) => (
                      <NavLink key={c.to} to={c.to} style={({ isActive }) => ({
                        display: 'flex', alignItems: 'center', gap: '9px',
                        padding: '8px 12px 8px 51px', borderRadius: '10px',
                        textDecoration: 'none', fontSize: '13px',
                        fontWeight: isActive ? '600' : '500',
                        color: isActive ? BRAND_DARK : '#8a8a8e',
                        background: isActive ? 'rgba(0,0,0,0.05)' : 'transparent',
                        transition: 'all 0.15s',
                      })}>
                        {c.label}
                      </NavLink>
                    ))}
                  </div>
                )}
              </div>
            )
          }

          const Icon = item.icon
          return (
            <NavLink key={item.to} to={item.to} style={linkStyle}>
              {({ isActive }) => (
                <>
                  <div style={{
                    width: '30px', height: '30px', borderRadius: '9px',
                    background: isActive ? BRAND_DARK : 'rgba(0,0,0,0.05)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    flexShrink: 0,
                    boxShadow: isActive ? '0 2px 8px rgba(0,0,0,0.22)' : 'none',
                    transition: 'all 0.18s',
                  }}>
                    <Icon size={15} color={isActive ? '#fff' : '#aeaeb2'} strokeWidth={isActive ? 2.5 : 2} />
                  </div>
                  {item.label}
                </>
              )}
            </NavLink>
          )
        })}
      </nav>

      {/* Bottom card */}
      <div style={{ padding: '16px 20px 0', borderTop: '1px solid rgba(0,0,0,0.06)' }}>
        <div style={{
          padding: '12px 14px', borderRadius: '12px',
          background: 'rgba(0,0,0,0.04)',
          border: '1px solid rgba(0,0,0,0.08)',
        }}>
          <div style={{ fontSize: '11px', fontWeight: '700', color: BRAND_DARK, marginBottom: '2px' }}>MVP v1.0</div>
          <div style={{ fontSize: '11px', color: '#aeaeb2', fontWeight: '400', lineHeight: 1.4 }}>Conecta Supabase para datos reales</div>
        </div>
      </div>
    </aside>
  )
}
