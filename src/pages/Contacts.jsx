import { useState } from 'react'
import { Plus, Search, Mail, Phone, Trash2 } from 'lucide-react'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Modal, FormField, Input, Select } from '../components/ui/Modal'
import { mockContacts } from '../data/mockData'

const tabs = ['Todos', 'Clientes', 'Proveedores']

const avatarPalette = [
  ['#5856d6', '#7c6af7'],
  ['#34c759', '#30d158'],
  ['#ff3b30', '#ff6961'],
  ['#007aff', '#409cff'],
  ['#ff9500', '#ffb340'],
]

export default function Contacts() {
  const [contacts, setContacts] = useState(mockContacts)
  const [tab, setTab] = useState('Todos')
  const [search, setSearch] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState({ name: '', type: 'customer', email: '', phone: '', ruc: '' })

  const filtered = contacts.filter((c) => {
    const matchTab = tab === 'Todos' || (tab === 'Clientes' ? c.type === 'customer' : c.type === 'supplier')
    const matchSearch = c.name.toLowerCase().includes(search.toLowerCase()) || c.email.toLowerCase().includes(search.toLowerCase())
    return matchTab && matchSearch
  })

  const customers = contacts.filter(c => c.type === 'customer').length
  const suppliers  = contacts.filter(c => c.type === 'supplier').length

  const handleSubmit = (e) => {
    e.preventDefault()
    setContacts([...contacts, { id: Date.now().toString(), ...form }])
    setShowModal(false)
    setForm({ name: '', type: 'customer', email: '', phone: '', ruc: '' })
  }

  return (
    <div style={{ maxWidth: '1100px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '28px' }}>
        <div>
          <p style={{ margin: '0 0 4px', fontSize: '12px', fontWeight: '600', color: '#aeaeb2', letterSpacing: '0.08em', textTransform: 'uppercase' }}>Gestión</p>
          <h1 style={{ margin: 0, fontSize: '28px', fontWeight: '800', color: '#1d1d1f', letterSpacing: '-0.6px' }}>Contactos</h1>
        </div>
        <Button onClick={() => setShowModal(true)}><Plus size={15} /> Nuevo contacto</Button>
      </div>

      {/* Summary */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px', marginBottom: '20px' }}>
        {[
          { label: 'Total',       value: contacts.length, color: '#1d1d1f', bg: '#fff',                    border: 'rgba(0,0,0,0.09)' },
          { label: 'Clientes',    value: customers,        color: '#1a8a3c', bg: 'rgba(52,199,89,0.07)',  border: 'rgba(52,199,89,0.15)' },
          { label: 'Proveedores', value: suppliers,         color: '#5856d6', bg: 'rgba(88,86,214,0.07)', border: 'rgba(88,86,214,0.15)' },
        ].map(({ label, value, color, bg, border }) => (
          <div key={label} style={{ padding: '20px 24px', background: bg, border: `1px solid ${border}`, borderRadius: '20px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
            <div style={{ fontSize: '11px', color: '#aeaeb2', fontWeight: '600', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{label}</div>
            <div style={{ fontSize: '32px', fontWeight: '900', color, letterSpacing: '-1px' }}>{value}</div>
          </div>
        ))}
      </div>

      {/* Toolbar */}
      <div style={{ display: 'flex', gap: '10px', marginBottom: '18px', alignItems: 'center', flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', gap: '3px', background: '#fff', border: '1px solid rgba(0,0,0,0.09)', borderRadius: '12px', padding: '4px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
          {tabs.map((t) => (
            <button key={t} onClick={() => setTab(t)} style={{
              padding: '7px 16px', borderRadius: '9px', border: 'none',
              background: tab === t ? 'linear-gradient(135deg, #5856d6, #7c6af7)' : 'transparent',
              color: tab === t ? '#fff' : '#6e6e73',
              fontSize: '13px', fontWeight: '600', cursor: 'pointer', fontFamily: 'inherit',
              boxShadow: tab === t ? '0 2px 8px rgba(88,86,214,0.25)' : 'none',
              transition: 'all 0.18s',
            }}>{t}</button>
          ))}
        </div>
        <div style={{ position: 'relative', flex: 1, minWidth: '200px' }}>
          <Search size={14} style={{ position: 'absolute', left: '13px', top: '50%', transform: 'translateY(-50%)', color: '#aeaeb2' }} />
          <input placeholder="Buscar contacto..." value={search} onChange={(e) => setSearch(e.target.value)}
            style={{ width: '100%', padding: '10px 14px 10px 38px', background: '#fff', border: '1px solid rgba(0,0,0,0.09)', borderRadius: '12px', color: '#1d1d1f', fontSize: '13px', outline: 'none', fontFamily: 'inherit', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }} />
        </div>
      </div>

      {/* Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '14px' }}>
        {filtered.map((contact, idx) => {
          const [c1, c2] = avatarPalette[idx % avatarPalette.length]
          const initials = contact.name.split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase()
          return (
            <div key={contact.id} style={{
              background: '#fff', border: '1px solid rgba(0,0,0,0.07)',
              borderRadius: '22px', padding: '22px',
              boxShadow: '0 1px 4px rgba(0,0,0,0.06)', transition: 'all 0.2s',
            }}
              onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 6px 20px rgba(0,0,0,0.09)' }}
              onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 1px 4px rgba(0,0,0,0.06)' }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '13px' }}>
                  <div style={{
                    width: '46px', height: '46px', borderRadius: '15px',
                    background: `linear-gradient(135deg, ${c1}, ${c2})`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '16px', fontWeight: '800', color: '#fff', flexShrink: 0,
                    boxShadow: `0 3px 10px ${c1}40`,
                  }}>
                    {initials}
                  </div>
                  <div>
                    <div style={{ fontSize: '14px', fontWeight: '700', color: '#1d1d1f', marginBottom: '5px' }}>{contact.name}</div>
                    <Badge variant={contact.type === 'customer' ? 'success' : 'default'}>
                      {contact.type === 'customer' ? 'Cliente' : 'Proveedor'}
                    </Badge>
                  </div>
                </div>
                <button onClick={() => setContacts(contacts.filter(c => c.id !== contact.id))}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#aeaeb2', padding: '4px', borderRadius: '8px', transition: 'color 0.15s' }}
                  onMouseEnter={(e) => e.currentTarget.style.color = '#c0392b'}
                  onMouseLeave={(e) => e.currentTarget.style.color = '#aeaeb2'}
                >
                  <Trash2 size={14} />
                </button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '7px', paddingTop: '14px', borderTop: '1px solid rgba(0,0,0,0.06)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '9px', fontSize: '12px' }}>
                  <Mail size={12} color="#aeaeb2" />
                  <span style={{ color: '#6e6e73', fontWeight: '500' }}>{contact.email}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '9px', fontSize: '12px' }}>
                  <Phone size={12} color="#aeaeb2" />
                  <span style={{ color: '#6e6e73', fontWeight: '500' }}>{contact.phone}</span>
                </div>
                {contact.ruc && (
                  <div style={{ marginTop: '4px', padding: '5px 10px', background: '#f9f9fb', border: '1px solid rgba(0,0,0,0.06)', borderRadius: '8px', fontSize: '11px', color: '#aeaeb2', fontFamily: 'monospace', fontWeight: '600' }}>
                    RUC {contact.ruc}
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {filtered.length === 0 && <div style={{ textAlign: 'center', padding: '60px', color: '#aeaeb2', fontSize: '14px' }}>No hay contactos</div>}

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Nuevo contacto">
        <form onSubmit={handleSubmit}>
          <FormField label="Nombre / Razón social"><Input placeholder="Ej. Acme Corporation" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></FormField>
          <FormField label="Tipo"><Select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}><option value="customer">Cliente</option><option value="supplier">Proveedor</option></Select></FormField>
          <FormField label="Email"><Input type="email" placeholder="contacto@empresa.com" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></FormField>
          <FormField label="Teléfono"><Input placeholder="+51 1 234 5678" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></FormField>
          <FormField label="RUC"><Input placeholder="20XXXXXXXXX" value={form.ruc} onChange={(e) => setForm({ ...form, ruc: e.target.value })} /></FormField>
          <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '8px' }}>
            <Button variant="secondary" onClick={() => setShowModal(false)} type="button">Cancelar</Button>
            <Button type="submit">Guardar contacto</Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
