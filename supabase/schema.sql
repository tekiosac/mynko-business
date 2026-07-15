-- Esquema contable de Mynko — Perú (soles y dólares)
-- Regla de oro (validada en el backend): Activo Total = Pasivo Total + Patrimonio

create table if not exists accounts (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  type text not null check (type in ('bank', 'cash', 'credit', 'loan')),
  -- Naturaleza contable: 'asset' = saldo deudor (activo), 'liability' = saldo acreedor (pasivo)
  nature text not null check (nature in ('asset', 'liability')),
  -- Los pasivos se almacenan en valor absoluto: balance = monto adeudado
  balance numeric(14, 2) not null default 0,
  currency text not null default 'PEN' check (currency in ('PEN', 'USD')),
  created_at timestamptz not null default now()
);

-- Trigger: los pasivos incrementan en obligaciones y nunca se guardan en negativo
create or replace function enforce_liability_positive()
returns trigger
language plpgsql
as $$
begin
  if new.nature = 'liability' and new.balance < 0 then
    raise exception 'Los pasivos se registran en valor absoluto (saldo acreedor positivo)';
  end if;
  return new;
end;
$$;

drop trigger if exists accounts_liability_positive on accounts;
create trigger accounts_liability_positive
  before insert or update on accounts
  for each row execute function enforce_liability_positive();

-- Estado de situación financiera agregado.
-- El patrimonio se deriva de la ecuación contable (Activo = Pasivo + Patrimonio),
-- por lo que la ecuación se cumple por construcción. Un activo con saldo negativo
-- (sobregiro bancario) se reclasifica como pasivo.
create or replace view financial_position as
select
  coalesce(sum(balance)      filter (where nature = 'asset'     and balance >= 0), 0) as total_assets,
  coalesce(sum(abs(balance)) filter (where nature = 'liability' or  balance < 0),  0) as total_liabilities,
  coalesce(sum(balance)      filter (where nature = 'asset'     and balance >= 0), 0)
    - coalesce(sum(abs(balance)) filter (where nature = 'liability' or balance < 0), 0) as equity
from accounts;


-- ============================================================
-- Facturación: facturas + pagos (tabla intermedia)
-- ============================================================

create table if not exists facturas (
  id uuid primary key default gen_random_uuid(),
  -- 'issued' = venta propia (ingreso) | 'received' = compra a proveedor (egreso)
  tipo text not null check (tipo in ('issued', 'received')),
  serie text not null,                       -- ej. 'F001-000045'
  emisor_id uuid,                            -- datos fiscales (RUC) del emisor
  receptor_id uuid,                          -- datos fiscales (RUC) del receptor
  contact text not null,
  ruc text not null,
  currency text not null default 'PEN' check (currency in ('PEN', 'USD')),
  tipo_cambio numeric(8, 4) not null default 1,  -- T.C. congelado del día de emisión (S/ x US$)
  fecha_emision date not null,
  fecha_vencimiento date not null,           -- clave para alertas de cobranza
  subtotal numeric(14, 2) not null,
  igv numeric(14, 2) not null default 0,     -- 18% del subtotal (crédito/débito fiscal)
  total numeric(14, 2) not null,
  saldo_pendiente numeric(14, 2) not null,   -- arranca = total y disminuye con cada pago
  estado text not null default 'pendiente'
    check (estado in ('pendiente', 'parcial', 'pagada', 'anulada')),
  created_at timestamptz not null default now()
);

-- Tabla intermedia: permite pagar una factura en varias partes (crédito) y
-- vincula cada abono con el movimiento de caja (transacción) que lo generó.
create table if not exists pagos_facturas (
  id uuid primary key default gen_random_uuid(),
  factura_id uuid not null references facturas(id) on delete cascade,
  movimiento_caja_id uuid,                   -- FK al módulo de Flujo de Caja (transacciones)
  monto_pagado numeric(14, 2) not null check (monto_pagado > 0),
  tipo_cambio numeric(8, 4) not null default 1,  -- T.C. del día del pago (puede diferir del de emisión)
  fecha_pago date not null default current_date,
  created_at timestamptz not null default now()
);
-- Nota: comparar tipo_cambio del pago vs. el de la factura da la ganancia/pérdida
-- por diferencia de cambio (siguiente etapa).

-- Al registrar un pago: saldo_pendiente = saldo_pendiente − monto_pagado
-- y se recalcula el estado (0 → pagada, > 0 → parcial).
create or replace function apply_invoice_payment()
returns trigger
language plpgsql
as $$
declare
  nuevo_saldo numeric(14, 2);
begin
  update facturas
     set saldo_pendiente = greatest(0, saldo_pendiente - new.monto_pagado)
   where id = new.factura_id
   returning saldo_pendiente into nuevo_saldo;

  update facturas
     set estado = case when nuevo_saldo <= 0 then 'pagada' else 'parcial' end
   where id = new.factura_id and estado <> 'anulada';

  return new;
end;
$$;

drop trigger if exists pagos_facturas_apply on pagos_facturas;
create trigger pagos_facturas_apply
  after insert on pagos_facturas
  for each row execute function apply_invoice_payment();

-- Periodo Promedio de Cobro (PPC): días de mora reales = fecha_pago − fecha_vencimiento,
-- promediados sobre los pagos de facturas emitidas. Alimenta la Alerta de Liquidez.
create or replace view collection_kpis as
select
  avg(pf.fecha_pago - f.fecha_vencimiento) as ppc_dias,
  count(*) as pagos_considerados
from pagos_facturas pf
join facturas f on f.id = pf.factura_id
where f.tipo = 'issued';
