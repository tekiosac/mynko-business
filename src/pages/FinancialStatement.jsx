import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Wallet, CreditCard, Banknote, Landmark, Package, Plus, Trash2, CheckCircle, ArrowRight, Scale, TrendingDown } from 'lucide-react'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { TrendStatCard } from '../components/ui/TrendStatCard'
import { Modal, FormField, Input, Select } from '../components/ui/Modal'
import { formatCurrency, getFinancialTotals, isLiabilityAccount } from '../lib/utils'
import { valorInventario } from '../lib/inventory'
import { useFinance } from '../context/financeStore'
import { useInventory } from '../context/inventoryStore'
import { POSITIVE, NEGATIVE, WARNING, INFO, BRAND_DARK, TEXT_POSITIVE, TEXT_NEGATIVE } from '../lib/theme'

const accountConfig = {
  bank:   { icon: Wallet,     label: 'Banco',    solid: INFO,     shadow: 'rgba(169,195,230,0.5)',  bg: 'rgba(169,195,230,0.14)', border: 'rgba(169,195,230,0.3)' },
  cash:   { icon: Banknote,   label: 'Caja',     solid: POSITIVE, shadow: 'rgba(109,173,147,0.5)',  bg: 'rgba(109,173,147,0.12)', border: 'rgba(109,173,147,0.3)' },
  credit: { icon: CreditCard, label: 'Crédito',  solid: NEGATIVE, shadow: 'rgba(240,196,221,0.6)',  bg: 'rgba(240,196,221,0.2)',  border: 'rgba(240,196,221,0.4)' },
  loan:   { icon: Landmark,   label: 'Préstamo', solid: WARNING,  shadow: 'rgba(242,238,104,0.6)',  bg: 'rgba(242,238,104,0.2)',  border: 'rgba(242,238,104,0.4)' },
}

// Naturaleza contable por defecto según el tipo de cuenta
const defaultNature = { bank: 'asset', cash: 'asset', credit: 'liability', loan: 'liability' }

export default function FinancialStatement() {
  const { accounts, addAccount, deleteAccount, exchangeRate, setExchangeRate } = useFinance()
  const { products } = useInventory()
  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState({ name: '', type: 'bank', nature: 'asset', balance: '', currency: 'PEN' })

  const inventoryValue = valorInventario(products)
  const { totalAssets, totalLiabilities, equity } = getFinancialTotals(accounts, exchangeRate, inventoryValue)
  const assetAccounts = accounts.filter(a => !isLiabilityAccount(a))
  const liabilityAccounts = accounts.filter(isLiabilityAccount)

  const handleSubmit = (e) => {
    e.preventDefault()
    // Los pasivos se registran en valor absoluto (saldo acreedor positivo)
    const balance = form.nature === 'liability' ? Math.abs(parseFloat(form.balance)) : parseFloat(form.balance)
    addAccount({ id: Date.now().toString(), ...form, balance })
    setShowModal(false)
    setForm({ name: '', type: 'bank', nature: 'asset', balance: '', currency: 'PEN' })
  }

  return (
    <div style={{ maxWidth: '1100px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '28px' }}>
        <div>
          <p style={{ margin: '0 0 4px', fontSize: '12px', fontWeight: '600', color: '#aeaeb2', letterSpacing: '0.08em', textTransform: 'uppercase' }}>Gestión</p>
          <h1 style={{ margin: 0, fontSize: '28px', fontWeight: '800', color: '#1d1d1f', letterSpacing: '-0.6px' }}>Estado Financiero</h1>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 14px', background: '#fff', border: '1px solid rgba(0,0,0,0.09)', borderRadius: '12px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
            <span style={{ fontSize: '11px', fontWeight: '600', color: '#aeaeb2', textTransform: 'uppercase', letterSpacing: '0.05em' }} title="Tipo de cambio de cierre: valoriza en soles solo los saldos pendientes en dólares. Las operaciones cerradas conservan su T.C. propio.">T.C. cierre</span>
            <input type="number" step="0.01" min="0" value={exchangeRate}
              onChange={(e) => setExchangeRate(parseFloat(e.target.value) || 0)}
              style={{ width: '58px', padding: '4px 6px', background: '#f9f9fb', border: '1px solid rgba(0,0,0,0.1)', borderRadius: '8px', color: '#1d1d1f', fontSize: '13px', fontWeight: '700', outline: 'none', fontFamily: 'inherit' }} />
          </div>
          <Button onClick={() => setShowModal(true)}><Plus size={15} /> Nueva cuenta</Button>
        </div>
      </div>

      {/* Summary: Activo = Pasivo + Patrimonio (en soles) */}
      <div style={{ display: 'flex', gap: '12px', marginBottom: '14px', flexWrap: 'wrap' }}>
        <TrendStatCard label="Total activos" icon={<Wallet size={15} strokeWidth={2.5} />} value={formatCurrency(totalAssets, 'PEN')} color={POSITIVE} />
        <TrendStatCard label="Total pasivos" icon={<TrendingDown size={15} strokeWidth={2.5} />} value={formatCurrency(totalLiabilities, 'PEN')} color={NEGATIVE} />
        <TrendStatCard label="Patrimonio" icon={<Scale size={15} strokeWidth={2.5} />} value={formatCurrency(equity, 'PEN')} color={equity >= 0 ? INFO : NEGATIVE} />
      </div>

      {/* Ecuación contable fundamental */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap',
        padding: '14px 20px', marginBottom: '24px',
        background: '#fff', border: '1px solid rgba(0,0,0,0.07)', borderRadius: '16px',
        boxShadow: '0 1px 4px rgba(0,0,0,0.05)',
      }}>
        <CheckCircle size={16} color={TEXT_POSITIVE} strokeWidth={2.5} />
        <span style={{ fontSize: '13px', fontWeight: '700', color: '#1d1d1f' }}>Activo = Pasivo + Patrimonio</span>
        <span style={{ fontSize: '13px', color: '#6e6e73', fontWeight: '500' }}>
          {formatCurrency(totalAssets, 'PEN')} = {formatCurrency(totalLiabilities, 'PEN')} + {formatCurrency(equity, 'PEN')}
        </span>
        <span style={{ marginLeft: 'auto', fontSize: '11px', fontWeight: '600', color: TEXT_POSITIVE }}>Ecuación balanceada · en soles</span>
      </div>

      {/* Activos */}
      <SectionLabel color={POSITIVE}>Activos · Saldo deudor</SectionLabel>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))', gap: '14px', marginBottom: '28px' }}>
        {assetAccounts.map((acc) => (
          <AccountCard key={acc.id} account={acc} onDelete={() => deleteAccount(acc.id)} />
        ))}
        <InventoryValueCard value={inventoryValue} />
        <AddPlaceholder onClick={() => setShowModal(true)} />
      </div>

      {/* Pasivos */}
      <SectionLabel color={NEGATIVE}>Pasivos · Saldo acreedor</SectionLabel>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))', gap: '14px' }}>
        {liabilityAccounts.map((acc) => (
          <AccountCard key={acc.id} account={acc} onDelete={() => deleteAccount(acc.id)} />
        ))}
        {liabilityAccounts.length === 0 && (
          <div style={{ padding: '24px', border: '1.5px dashed rgba(0,0,0,0.12)', borderRadius: '22px', color: '#aeaeb2', fontSize: '13px', fontWeight: '500', textAlign: 'center' }}>
            Sin obligaciones registradas
          </div>
        )}
      </div>

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Nueva cuenta">
        <form onSubmit={handleSubmit}>
          <FormField label="Nombre de la cuenta"><Input placeholder="Ej. Cuenta BBVA Principal" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></FormField>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <FormField label="Tipo">
              <Select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value, nature: defaultNature[e.target.value] })}>
                <option value="bank">Banco</option>
                <option value="cash">Caja</option>
                <option value="credit">Crédito</option>
                <option value="loan">Préstamo</option>
              </Select>
            </FormField>
            <FormField label="Clasificación">
              <Select value={form.nature} onChange={(e) => setForm({ ...form, nature: e.target.value })}>
                <option value="asset">Activo</option>
                <option value="liability">Pasivo</option>
              </Select>
            </FormField>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <FormField label={form.nature === 'liability' ? 'Monto adeudado' : 'Saldo inicial'}>
              <Input type="number" placeholder="0.00" step="0.01" min={form.nature === 'liability' ? '0' : undefined} value={form.balance} onChange={(e) => setForm({ ...form, balance: e.target.value })} required />
            </FormField>
            <FormField label="Moneda"><Select value={form.currency} onChange={(e) => setForm({ ...form, currency: e.target.value })}><option value="PEN">Soles (S/)</option><option value="USD">Dólares (US$)</option></Select></FormField>
          </div>
          <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '8px' }}>
            <Button variant="secondary" onClick={() => setShowModal(false)} type="button">Cancelar</Button>
            <Button type="submit">Crear cuenta</Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}

function SectionLabel({ color, children }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
      <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: color }} />
      <span style={{ fontSize: '12px', fontWeight: '700', color: '#6e6e73', letterSpacing: '0.06em', textTransform: 'uppercase' }}>{children}</span>
    </div>
  )
}

function AccountCard({ account, onDelete }) {
  const cfg = accountConfig[account.type] || accountConfig.bank
  const Icon = cfg.icon
  const liability = isLiabilityAccount(account)
  return (
    <div style={{
      background: '#fff', border: '1px solid rgba(0,0,0,0.07)',
      borderRadius: '22px', padding: '24px',
      boxShadow: '0 1px 4px rgba(0,0,0,0.06)', transition: 'all 0.2s', position: 'relative', overflow: 'hidden',
    }}
      onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 6px 20px rgba(0,0,0,0.1)' }}
      onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 1px 4px rgba(0,0,0,0.06)' }}
    >
      <div style={{ position: 'absolute', top: 0, right: 0, width: '80px', height: '80px', background: `radial-gradient(circle, ${cfg.shadow} 0%, transparent 70%)`, pointerEvents: 'none', opacity: 0.4 }} />

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px' }}>
        <div style={{ width: '46px', height: '46px', borderRadius: '15px', background: cfg.solid, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 4px 12px ${cfg.shadow}` }}>
          <Icon size={22} color="#16281f" strokeWidth={2} />
        </div>
        <button onClick={onDelete}
          style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#aeaeb2', padding: '4px', borderRadius: '8px', transition: 'color 0.15s' }}
          onMouseEnter={(e) => e.currentTarget.style.color = TEXT_NEGATIVE}
          onMouseLeave={(e) => e.currentTarget.style.color = '#aeaeb2'}
        >
          <Trash2 size={15} />
        </button>
      </div>

      <div style={{ marginBottom: '4px', fontSize: '15px', fontWeight: '700', color: '#1d1d1f' }}>{account.name}</div>
      <div style={{ display: 'flex', gap: '6px' }}>
        <Badge variant="muted">{cfg.label}</Badge>
        <Badge variant="muted">{liability ? 'Pasivo' : 'Activo'}</Badge>
      </div>

      <div style={{ marginTop: '18px', paddingTop: '16px', borderTop: '1px solid rgba(0,0,0,0.06)' }}>
        <div style={{ fontSize: '11px', color: '#aeaeb2', marginBottom: '5px', fontWeight: '500' }}>{liability ? 'Saldo adeudado' : 'Saldo actual'}</div>
        <div style={{ fontSize: '28px', fontWeight: '900', color: liability ? TEXT_NEGATIVE : '#1d1d1f', letterSpacing: '-0.8px' }}>
          {formatCurrency(Math.abs(account.balance), account.currency)}
        </div>
      </div>
    </div>
  )
}

function InventoryValueCard({ value }) {
  return (
    <Link to="/inventory/catalog" style={{
      background: '#fff', border: '1px solid rgba(0,0,0,0.07)',
      borderRadius: '22px', padding: '24px',
      boxShadow: '0 1px 4px rgba(0,0,0,0.06)', transition: 'all 0.2s', position: 'relative', overflow: 'hidden',
      textDecoration: 'none', display: 'block',
    }}
      onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 6px 20px rgba(0,0,0,0.1)' }}
      onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 1px 4px rgba(0,0,0,0.06)' }}
    >
      <div style={{ position: 'absolute', top: 0, right: 0, width: '80px', height: '80px', background: 'radial-gradient(circle, rgba(169,195,230,0.4) 0%, transparent 70%)', pointerEvents: 'none', opacity: 0.4 }} />
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px' }}>
        <div style={{ width: '46px', height: '46px', borderRadius: '15px', background: INFO, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 12px rgba(169,195,230,0.5)' }}>
          <Package size={22} color="#16281f" strokeWidth={2} />
        </div>
        <ArrowRight size={15} color="#aeaeb2" />
      </div>
      <div style={{ marginBottom: '4px', fontSize: '15px', fontWeight: '700', color: '#1d1d1f' }}>Inventario</div>
      <Badge variant="muted">Valorizado a CUP</Badge>
      <div style={{ marginTop: '18px', paddingTop: '16px', borderTop: '1px solid rgba(0,0,0,0.06)' }}>
        <div style={{ fontSize: '11px', color: '#aeaeb2', marginBottom: '5px', fontWeight: '500' }}>Valor actual</div>
        <div style={{ fontSize: '28px', fontWeight: '900', color: '#1d1d1f', letterSpacing: '-0.8px' }}>{formatCurrency(value, 'PEN')}</div>
      </div>
    </Link>
  )
}

function AddPlaceholder({ onClick }) {
  return (
    <button onClick={onClick} style={{
      background: 'transparent', border: '1.5px dashed rgba(0,0,0,0.12)',
      borderRadius: '22px', padding: '24px', minHeight: '200px',
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
      gap: '10px', cursor: 'pointer', color: '#aeaeb2', transition: 'all 0.18s', fontFamily: 'inherit',
    }}
      onMouseEnter={(e) => { e.currentTarget.style.borderColor = 'rgba(0,0,0,0.3)'; e.currentTarget.style.color = BRAND_DARK; e.currentTarget.style.background = 'rgba(0,0,0,0.03)' }}
      onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'rgba(0,0,0,0.12)'; e.currentTarget.style.color = '#aeaeb2'; e.currentTarget.style.background = 'transparent' }}
    >
      <div style={{ width: '44px', height: '44px', borderRadius: '14px', border: '1.5px dashed currentColor', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Plus size={20} />
      </div>
      <span style={{ fontSize: '13px', fontWeight: '600' }}>Agregar cuenta</span>
    </button>
  )
}
