import { useReducer } from 'react'
import { mockProducts, mockInventoryMovements } from '../data/mockData'
import { InventoryContext } from './inventoryStore'

const initialState = { products: mockProducts, movements: mockInventoryMovements }

// Id con sufijo aleatorio: varias líneas de una misma factura pueden
// despacharse en el mismo tick (mismo Date.now()).
const newMovementId = () => `mv-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`

// useReducer (en vez de dos useState independientes) para que cada
// entrada/salida se calcule siempre sobre el stock ya actualizado por el
// movimiento anterior — incluso si varias líneas de la misma factura
// (mismo producto) se despachan en el mismo evento síncrono.
function inventoryReducer(state, action) {
  switch (action.type) {
    case 'ADD_PRODUCT':
      return { ...state, products: [...state.products, action.product] }
    case 'UPDATE_PRODUCT':
      return { ...state, products: state.products.map((p) => (p.id === action.id ? { ...p, ...action.patch } : p)) }
    case 'DELETE_PRODUCT':
      return { ...state, products: state.products.filter((p) => p.id !== action.id) }

    // Entrada (compra): recalcula el CUP por promedio ponderado (NIIF PYMES
    // Sección 13) — CUP_nuevo = (Stock×CUP_ant + Cant×Costo) / (Stock + Cant).
    case 'ENTRADA': {
      const { productId, cantidad, costoUnitario, fecha, motivo = 'Compra', refInvoiceId = null } = action
      const products = state.products.map((p) => {
        if (p.id !== productId) return p
        const nuevoStock = p.stockActual + cantidad
        const nuevoCup = +((p.stockActual * p.cup + cantidad * costoUnitario) / nuevoStock).toFixed(4)
        return { ...p, stockActual: nuevoStock, cup: nuevoCup }
      })
      const movement = { id: newMovementId(), productId, tipo: 'entrada', cantidad, cupUnitario: costoUnitario, fecha, motivo, refInvoiceId }
      return { products, movements: [movement, ...state.movements] }
    }

    // Salida (venta): descuenta stock al CUP vigente (no lo modifica) y ese
    // valor es lo que se reconoce como Costo de Ventas del periodo.
    case 'SALIDA': {
      const { productId, cantidad, fecha, motivo = 'Venta', refInvoiceId = null } = action
      const product = state.products.find((p) => p.id === productId)
      if (!product) return state
      const cantidadReal = Math.min(cantidad, product.stockActual)
      const products = state.products.map((p) => (p.id === productId ? { ...p, stockActual: p.stockActual - cantidadReal } : p))
      const movement = { id: newMovementId(), productId, tipo: 'salida', cantidad: cantidadReal, cupUnitario: product.cup, fecha, motivo, refInvoiceId }
      return { products, movements: [movement, ...state.movements] }
    }

    // Ajuste manual: mermas/robos/autoconsumo (salida sin factura) o balances
    // iniciales (entrada sin factura). No afecta el Costo de Ventas del
    // periodo — es una pérdida o corrección de stock, no una venta.
    case 'AJUSTE': {
      const { productId, cantidad, direccion, costoUnitario, fecha, motivo } = action
      const product = state.products.find((p) => p.id === productId)
      if (!product) return state
      if (direccion === 'entrada') {
        const products = state.products.map((p) => {
          if (p.id !== productId) return p
          const nuevoStock = p.stockActual + cantidad
          const nuevoCup = costoUnitario
            ? +((p.stockActual * p.cup + cantidad * costoUnitario) / nuevoStock).toFixed(4)
            : p.cup
          return { ...p, stockActual: nuevoStock, cup: nuevoCup }
        })
        const movement = { id: newMovementId(), productId, tipo: 'ajuste_entrada', cantidad, cupUnitario: costoUnitario || product.cup, fecha, motivo, refInvoiceId: null }
        return { products, movements: [movement, ...state.movements] }
      }
      const cantidadReal = Math.min(cantidad, product.stockActual)
      const products = state.products.map((p) => (p.id === productId ? { ...p, stockActual: p.stockActual - cantidadReal } : p))
      const movement = { id: newMovementId(), productId, tipo: 'ajuste_salida', cantidad: cantidadReal, cupUnitario: product.cup, fecha, motivo, refInvoiceId: null }
      return { products, movements: [movement, ...state.movements] }
    }

    default:
      return state
  }
}

export function InventoryProvider({ children }) {
  const [{ products, movements }, dispatch] = useReducer(inventoryReducer, initialState)

  const addProduct = (product) => dispatch({ type: 'ADD_PRODUCT', product })
  const updateProduct = (id, patch) => dispatch({ type: 'UPDATE_PRODUCT', id, patch })
  const deleteProduct = (id) => dispatch({ type: 'DELETE_PRODUCT', id })
  const registrarEntrada = (payload) => dispatch({ type: 'ENTRADA', ...payload })
  const registrarSalida = (payload) => dispatch({ type: 'SALIDA', ...payload })
  const registrarAjuste = (payload) => dispatch({ type: 'AJUSTE', ...payload })

  return (
    <InventoryContext.Provider value={{
      products, movements,
      addProduct, updateProduct, deleteProduct,
      registrarEntrada, registrarSalida, registrarAjuste,
    }}>
      {children}
    </InventoryContext.Provider>
  )
}
