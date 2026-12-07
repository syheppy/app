import { createClient } from '@supabase/supabase-js'
import {
  MOCK_CATEGORIES,
  MOCK_BANNERS,
  MOCK_POPUPS,
  MOCK_PRODUCTS,
  MOCK_USER,
  MOCK_COUPONS,
  MOCK_ADDRESSES,
  MOCK_ORDERS,
  MOCK_ORDER_ITEMS,
} from '../data/mockData'

const useMock = import.meta.env.VITE_USE_MOCK !== 'false'

function createMockSupabase() {
  const db = {
    categories: structuredClone(MOCK_CATEGORIES),
    banners: structuredClone(MOCK_BANNERS),
    popups: structuredClone(MOCK_POPUPS),
    products: structuredClone(MOCK_PRODUCTS),
    coupons: structuredClone(MOCK_COUPONS),
    addresses: structuredClone(MOCK_ADDRESSES),
    orders: structuredClone(MOCK_ORDERS),
    order_items: structuredClone(MOCK_ORDER_ITEMS),
    cart_items: [],
  }

  let currentUser = structuredClone(MOCK_USER)
  const authListeners = new Set()

  const genId = (prefix = 'id') =>
    `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`

  function enrichRow(table, row, selectClause) {
    const copy = { ...row }
    if (!selectClause) return copy
    if (table === 'cart_items' && selectClause.includes('products(')) {
      copy.products = db.products.find(p => p.id === row.product_id) || null
    }
    if (table === 'orders' && selectClause.includes('order_items(')) {
      copy.order_items = db.order_items.filter(i => i.order_id === row.id)
    }
    return copy
  }

  function matchOrClause(row, clause) {
    const parts = clause.split(',')
    return parts.some(part => {
      const m = part.trim().match(/^([^.]+)\.ilike\.%(.*)%$/i)
      if (m) {
        const [, field, pattern] = m
        const val = String(row[field] ?? '').toLowerCase()
        return val.includes(pattern.toLowerCase())
      }
      const eq = part.trim().match(/^([^.]+)\.eq\.(.*)$/i)
      if (eq) {
        const [, field, val] = eq
        return String(row[field]) === val
      }
      return false
    })
  }

  class QueryBuilder {
    constructor(table) {
      this.table = table
      this.action = 'select'
      this.selectClause = '*'
      this.payload = null
      this.filters = []
      this.orders = []
      this.limitCount = null
      this.isSingle = false
      this.isMaybeSingle = false
    }

    select(clause = '*') {
      if (this.action === 'select') {
        this.selectClause = clause
      } else {
        this.returnSelect = clause
      }
      return this
    }

    insert(payload) {
      this.action = 'insert'
      this.payload = payload
      return this
    }

    update(payload) {
      this.action = 'update'
      this.payload = payload
      return this
    }

    delete() {
      this.action = 'delete'
      return this
    }

    eq(col, val) {
      this.filters.push(row => row[col] === val)
      return this
    }

    neq(col, val) {
      this.filters.push(row => row[col] !== val)
      return this
    }

    in(col, vals) {
      this.filters.push(row => Array.isArray(vals) && vals.includes(row[col]))
      return this
    }

    ilike(col, pattern) {
      const clean = String(pattern).replace(/%/g, '').toLowerCase()
      this.filters.push(row => String(row[col] ?? '').toLowerCase().includes(clean))
      return this
    }

    or(clause) {
      this.filters.push(row => matchOrClause(row, clause))
      return this
    }

    order(col, opts = {}) {
      this.orders.push({ col, ascending: opts.ascending !== false })
      return this
    }

    limit(n) {
      this.limitCount = n
      return this
    }

    single() {
      this.isSingle = true
      return this
    }

    maybeSingle() {
      this.isMaybeSingle = true
      return this
    }

    async execute() {
      if (!db[this.table]) db[this.table] = []
      const rows = db[this.table]

      if (this.action === 'insert') {
        const items = Array.isArray(this.payload) ? this.payload : [this.payload]
        const inserted = items.map(item => ({
          id: item.id || genId(this.table),
          created_at: item.created_at || new Date().toISOString(),
          ...item,
        }))
        rows.push(...inserted)
        const result = this.isSingle ? inserted[0] || null : inserted
        return { data: result, error: null }
      }

      if (this.action === 'update') {
        const updated = []
        for (let i = 0; i < rows.length; i++) {
          if (this.filters.every(fn => fn(rows[i]))) {
            rows[i] = { ...rows[i], ...this.payload }
            updated.push(rows[i])
          }
        }
        const result = this.isSingle ? updated[0] || null : updated
        return { data: result, error: null }
      }

      if (this.action === 'delete') {
        const remaining = []
        const deleted = []
        for (const r of rows) {
          if (this.filters.every(fn => fn(r))) deleted.push(r)
          else remaining.push(r)
        }
        db[this.table] = remaining
        return { data: deleted, error: null }
      }

      // select
      let result = rows.filter(r => this.filters.every(fn => fn(r)))

      for (let i = this.orders.length - 1; i >= 0; i--) {
        const { col, ascending } = this.orders[i]
        result = [...result].sort((a, b) => {
          const av = a[col]
          const bv = b[col]
          if (av === bv) return 0
          if (av == null) return 1
          if (bv == null) return -1
          return (av > bv ? 1 : -1) * (ascending ? 1 : -1)
        })
      }

      if (this.limitCount != null) {
        result = result.slice(0, this.limitCount)
      }

      result = result.map(r => enrichRow(this.table, r, this.selectClause))

      if (this.isSingle) {
        if (result.length === 0) {
          return { data: null, error: { message: 'Row not found' } }
        }
        return { data: result[0], error: null }
      }

      if (this.isMaybeSingle) {
        return { data: result[0] || null, error: null }
      }

      return { data: result, error: null }
    }

    then(resolve, reject) {
      return this.execute().then(resolve, reject)
    }
  }

  return {
    from(table) {
      return new QueryBuilder(table)
    },
    auth: {
      async getSession() {
        return {
          data: { session: currentUser ? { user: currentUser } : null },
          error: null,
        }
      },
      async getUser() {
        return { data: { user: currentUser }, error: null }
      },
      onAuthStateChange(cb) {
        authListeners.add(cb)
        return {
          data: {
            subscription: {
              unsubscribe: () => authListeners.delete(cb),
            },
          },
        }
      },
      async signInWithPassword({ email }) {
        currentUser = {
          ...MOCK_USER,
          email: email || MOCK_USER.email,
        }
        authListeners.forEach(cb => cb('SIGNED_IN', { user: currentUser }))
        return { data: { user: currentUser, session: { user: currentUser } }, error: null }
      },
      async signUp({ email }) {
        currentUser = {
          ...MOCK_USER,
          email: email || MOCK_USER.email,
        }
        authListeners.forEach(cb => cb('SIGNED_IN', { user: currentUser }))
        return { data: { user: currentUser, session: { user: currentUser } }, error: null }
      },
      async signOut() {
        currentUser = null
        authListeners.forEach(cb => cb('SIGNED_OUT', null))
        return { error: null }
      },
      async updateUser({ data }) {
        if (currentUser) {
          currentUser = {
            ...currentUser,
            user_metadata: { ...currentUser.user_metadata, ...data },
          }
        }
        return { data: { user: currentUser }, error: null }
      },
    },
  }
}

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabase = useMock
  ? createMockSupabase()
  : createClient(supabaseUrl, supabaseAnonKey)
