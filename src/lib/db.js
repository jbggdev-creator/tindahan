import { openDB } from 'idb'

const DB_NAME = 'tindahan-db'
const DB_VERSION = 1

let dbPromise = null

export function getDB() {
  if (!dbPromise) {
    dbPromise = openDB(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains('stores')) {
          db.createObjectStore('stores', { keyPath: 'id' })
        }
        if (!db.objectStoreNames.contains('products')) {
          const ps = db.createObjectStore('products', { keyPath: 'id' })
          ps.createIndex('by_store', 'store_id')
        }
        if (!db.objectStoreNames.contains('customers')) {
          const cs = db.createObjectStore('customers', { keyPath: 'id' })
          cs.createIndex('by_store', 'store_id')
        }
        if (!db.objectStoreNames.contains('utang_entries')) {
          const ue = db.createObjectStore('utang_entries', { keyPath: 'id' })
          ue.createIndex('by_customer', 'customer_id')
          ue.createIndex('by_store', 'store_id')
        }
        if (!db.objectStoreNames.contains('utang_payments')) {
          const up = db.createObjectStore('utang_payments', { keyPath: 'id' })
          up.createIndex('by_entry', 'utang_entry_id')
        }
        if (!db.objectStoreNames.contains('sales')) {
          const sl = db.createObjectStore('sales', { keyPath: 'id' })
          sl.createIndex('by_store', 'store_id')
          sl.createIndex('by_date', 'sold_at')
        }
        if (!db.objectStoreNames.contains('offline_queue')) {
          db.createObjectStore('offline_queue', { keyPath: 'id', autoIncrement: true })
        }
      }
    })
  }
  return dbPromise
}

function uuid() {
  return crypto.randomUUID()
}

function now() {
  return new Date().toISOString()
}

// Store
export async function saveStore(store) {
  const db = await getDB()
  await db.put('stores', store)
  return store
}

export async function getStore(id) {
  const db = await getDB()
  return db.get('stores', id)
}

export async function getAllStores() {
  const db = await getDB()
  return db.getAll('stores')
}

// Products
export async function getProducts(storeId) {
  const db = await getDB()
  return db.getAllFromIndex('products', 'by_store', storeId)
}

export async function addProduct(storeId, data) {
  const db = await getDB()
  const product = { id: uuid(), store_id: storeId, ...data, created_at: now(), is_active: true }
  await db.put('products', product)
  return product
}

export async function updateProduct(id, updates) {
  const db = await getDB()
  const existing = await db.get('products', id)
  const updated = { ...existing, ...updates, updated_at: now() }
  await db.put('products', updated)
  return updated
}

export async function deleteProduct(id) {
  const db = await getDB()
  await db.delete('products', id)
}

// Customers
export async function getCustomers(storeId) {
  const db = await getDB()
  return db.getAllFromIndex('customers', 'by_store', storeId)
}

export async function addCustomer(storeId, data) {
  const db = await getDB()
  const customer = { id: uuid(), store_id: storeId, ...data, created_at: now() }
  await db.put('customers', customer)
  return customer
}

export async function updateCustomer(id, updates) {
  const db = await getDB()
  const existing = await db.get('customers', id)
  const updated = { ...existing, ...updates }
  await db.put('customers', updated)
  return updated
}

// Sales
export async function getSales(storeId) {
  const db = await getDB()
  return db.getAllFromIndex('sales', 'by_store', storeId)
}

export async function addSale(storeId, data) {
  const db = await getDB()
  const sale = { id: uuid(), store_id: storeId, ...data, sold_at: now(), synced: false }
  await db.put('sales', sale)
  return sale
}

// Utang
export async function getUtangEntries(storeId) {
  const db = await getDB()
  return db.getAllFromIndex('utang_entries', 'by_store', storeId)
}

export async function addUtangEntry(storeId, data) {
  const db = await getDB()
  const entry = { id: uuid(), store_id: storeId, ...data, date: now(), is_paid: false }
  await db.put('utang_entries', entry)
  return entry
}

export async function markUtangPaid(id) {
  const db = await getDB()
  const existing = await db.get('utang_entries', id)
  const updated = { ...existing, is_paid: true, paid_at: now() }
  await db.put('utang_entries', updated)
  return updated
}

export async function getUtangPayments(storeId) {
  const db = await getDB()
  const all = await db.getAll('utang_payments')
  return all.filter(p => p.store_id === storeId)
}

export async function addUtangPayment(storeId, data) {
  const db = await getDB()
  const payment = { id: uuid(), store_id: storeId, ...data, paid_at: now() }
  await db.put('utang_payments', payment)
  return payment
}

// Session persistence (not IndexedDB — just localStorage)
export function saveSession(session) {
  localStorage.setItem('tindahan_session', JSON.stringify(session))
}

export function loadSession() {
  try {
    const raw = localStorage.getItem('tindahan_session')
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function clearSession() {
  localStorage.removeItem('tindahan_session')
}
