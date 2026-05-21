import { create } from 'zustand'
import * as db from '../lib/db'
import { SEEDED_PRODUCTS } from '../lib/seeds'
import { t, getLang } from '../lib/i18n'

const useStore = create((set, get) => ({
  // Auth
  session: null,
  storeId: null,
  storeName: '',

  // Data
  products: [],
  customers: [],
  sales: [],
  utangEntries: [],
  utangPayments: [],

  // UI
  toasts: [],
  isLoading: false,
  language: getLang(),

  setSession: (session) => set({ session }),
  setStoreInfo: (storeId, storeName) => set({ storeId, storeName }),

  setLanguage: (lang) => {
    localStorage.setItem('tindahan_lang', lang)
    set({ language: lang })
  },

  // Helper: get current translations
  _tr: () => t[get().language] || t.fil,

  // Toast
  addToast: (message, type = 'success') => {
    const id = Date.now()
    set(s => ({ toasts: [...s.toasts, { id, message, type }] }))
    setTimeout(() => set(s => ({ toasts: s.toasts.filter(toast => toast.id !== id) })), 3000)
  },
  removeToast: (id) => set(s => ({ toasts: s.toasts.filter(toast => toast.id !== id) })),

  // Load all data for a store
  loadAll: async (storeId) => {
    set({ isLoading: true })
    try {
      const [products, customers, sales, utangEntries, utangPayments] = await Promise.all([
        db.getProducts(storeId),
        db.getCustomers(storeId),
        db.getSales(storeId),
        db.getUtangEntries(storeId),
        db.getUtangPayments(storeId)
      ])
      set({ products, customers, sales, utangEntries, utangPayments })
    } finally {
      set({ isLoading: false })
    }
  },

  // Seed default products for a new store
  seedProducts: async (storeId) => {
    const existing = await db.getProducts(storeId)
    if (existing.length > 0) return existing
    const seeded = []
    for (const p of SEEDED_PRODUCTS) {
      const product = await db.addProduct(storeId, { ...p, qty: Math.max(p.reorder_level * 3, 30) })
      seeded.push(product)
    }
    set({ products: seeded })
    return seeded
  },

  // Products
  addProduct: async (data) => {
    const { storeId, _tr } = get()
    const product = await db.addProduct(storeId, data)
    set(s => ({ products: [...s.products, product] }))
    get().addToast(_tr().productAdded)
    return product
  },

  updateProduct: async (id, updates) => {
    const updated = await db.updateProduct(id, updates)
    set(s => ({ products: s.products.map(p => p.id === id ? updated : p) }))
    return updated
  },

  deleteProduct: async (id) => {
    const { _tr } = get()
    await db.deleteProduct(id)
    set(s => ({ products: s.products.filter(p => p.id !== id) }))
    get().addToast(_tr().productDeleted, 'info')
  },

  // Sales
  recordSale: async (productId, qty) => {
    const { storeId, products, _tr } = get()
    const product = products.find(p => p.id === productId)
    if (!product) return

    const total = product.price * qty
    const sale = await db.addSale(storeId, {
      product_id: productId,
      product_name: product.name,
      qty,
      unit_price: product.price,
      total
    })

    const updatedProduct = await db.updateProduct(productId, { qty: Math.max(0, product.qty - qty) })
    set(s => ({
      sales: [...s.sales, sale],
      products: s.products.map(p => p.id === productId ? updatedProduct : p)
    }))
    get().addToast(`${_tr().saleRecorded} ₱${total.toFixed(2)}`)
    return sale
  },

  // Customers
  addCustomer: async (data) => {
    const { storeId } = get()
    const customer = await db.addCustomer(storeId, data)
    set(s => ({ customers: [...s.customers, customer] }))
    return customer
  },

  // Utang
  addUtang: async (data) => {
    const { storeId, _tr } = get()
    const entry = await db.addUtangEntry(storeId, data)
    set(s => ({ utangEntries: [...s.utangEntries, entry] }))
    get().addToast(_tr().utangSaved)
    return entry
  },

  markUtangPaid: async (entryId) => {
    const { _tr } = get()
    const updated = await db.markUtangPaid(entryId)
    set(s => ({ utangEntries: s.utangEntries.map(e => e.id === entryId ? updated : e) }))
    get().addToast(_tr().utangPaid)
  },

  addPayment: async (data) => {
    const { storeId, _tr } = get()
    const payment = await db.addUtangPayment(storeId, data)
    set(s => ({ utangPayments: [...s.utangPayments, payment] }))
    get().addToast(_tr().paymentSaved(data.amount_paid.toFixed(2)))
    return payment
  },

  // Derived: utang balance per customer
  getCustomerBalance: (customerId) => {
    const { utangEntries, utangPayments } = get()
    const entries = utangEntries.filter(e => e.customer_id === customerId && !e.is_paid)
    const totalOwed = entries.reduce((sum, e) => sum + e.amount, 0)
    const payments = utangPayments.filter(p =>
      entries.some(e => e.id === p.utang_entry_id)
    )
    const totalPaid = payments.reduce((sum, p) => sum + p.amount_paid, 0)
    return Math.max(0, totalOwed - totalPaid)
  },

  // Derived: today's sales
  getTodaySales: () => {
    const { sales } = get()
    const today = new Date().toDateString()
    return sales.filter(s => new Date(s.sold_at).toDateString() === today)
  },

  // Derived: low stock products
  getLowStockProducts: () => {
    const { products } = get()
    return products.filter(p => p.is_active !== false && p.qty <= p.reorder_level)
  },

  logout: () => {
    db.clearSession()
    set({
      session: null, storeId: null, storeName: '',
      products: [], customers: [], sales: [],
      utangEntries: [], utangPayments: []
    })
  }
}))

export default useStore
