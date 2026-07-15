import { NavLink } from 'react-router-dom'
import { LineChart, ArrowLeftRight, Scale, FileText, Users, TrendingUp } from 'lucide-react'

const nav = [
  { to: '/analysis',     icon: LineChart,       label: 'Análisis Financiero' },
  { to: '/transactions', icon: ArrowLeftRight,  label: 'Transacciones' },
  { to: '/financial-statement', icon: Scale,    label: 'Estado Financiero' },
  { to: '/invoices',     icon: FileText,        label: 'Facturas' },
  { to: '/contacts',     icon: Users,           label: 'Contactos' },
]

export default function Sidebar() {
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
    }}>
      {/* Logo */}
      <div style={{ padding: '8px 20px 28px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{
            width: '40px', height: '40px', borderRadius: '14px',
            background: 'linear-gradient(135deg, #5856d6 0%, #7c6af7 100%)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 4px 14px rgba(88,86,214,0.3)',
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
        {nav.map(({ to, icon: Icon, label }) => (
          <NavLink key={to} to={to} style={({ isActive }) => ({
            display: 'flex', alignItems: 'center', gap: '11px',
            padding: '10px 12px', borderRadius: '12px',
            textDecoration: 'none', fontSize: '14px',
            fontWeight: isActive ? '600' : '500',
            color: isActive ? '#5856d6' : '#6e6e73',
            background: isActive ? 'rgba(88,86,214,0.08)' : 'transparent',
            border: isActive ? '1px solid rgba(88,86,214,0.15)' : '1px solid transparent',
            transition: 'all 0.18s cubic-bezier(0.4,0,0.2,1)',
          })}>
            {({ isActive }) => (
              <>
                <div style={{
                  width: '30px', height: '30px', borderRadius: '9px',
                  background: isActive
                    ? 'linear-gradient(135deg, #5856d6, #7c6af7)'
                    : 'rgba(0,0,0,0.05)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  flexShrink: 0,
                  boxShadow: isActive ? '0 2px 8px rgba(88,86,214,0.3)' : 'none',
                  transition: 'all 0.18s',
                }}>
                  <Icon size={15} color={isActive ? '#fff' : '#aeaeb2'} strokeWidth={isActive ? 2.5 : 2} />
                </div>
                {label}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Bottom card */}
      <div style={{ padding: '16px 20px 0', borderTop: '1px solid rgba(0,0,0,0.06)' }}>
        <div style={{
          padding: '12px 14px', borderRadius: '12px',
          background: 'rgba(88,86,214,0.06)',
          border: '1px solid rgba(88,86,214,0.12)',
        }}>
          <div style={{ fontSize: '11px', fontWeight: '700', color: '#5856d6', marginBottom: '2px' }}>MVP v1.0</div>
          <div style={{ fontSize: '11px', color: '#aeaeb2', fontWeight: '400', lineHeight: 1.4 }}>Conecta Supabase para datos reales</div>
        </div>
      </div>
    </aside>
  )
}
