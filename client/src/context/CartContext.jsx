import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import {
  fetchCart,
  apiAddToCart,
  apiUpdateItem,
  apiRemoveItem,
  apiClearCart,
} from '../api/cart'
import { getToken } from '../lib/auth'
import { toArray } from '../lib/toArray'

const CartContext = createContext(null)

export function CartProvider({ children }) {
  const [items, setItems] = useState([])

  // 로그인 상태가 바뀌면(auth-change) 서버 장바구니를 다시 불러오거나 비운다.
  useEffect(() => {
    const sync = () => {
      if (getToken()) {
        fetchCart()
          .then((data) => setItems(toArray(data)))
          .catch(() => setItems([]))
      } else {
        setItems([]) // 로그아웃: 화면에서만 비움 (서버 장바구니는 보존)
      }
    }
    sync()
    window.addEventListener('auth-change', sync)
    return () => window.removeEventListener('auth-change', sync)
  }, [])

  const addItem = async (product, qty = 1) => {
    if (!getToken()) return
    setItems(toArray(await apiAddToCart(product._id, qty)))
  }

  const updateQty = async (id, qty) => {
    if (!getToken()) return
    setItems(toArray(await apiUpdateItem(id, Math.max(1, qty))))
  }

  const removeItem = async (id) => {
    if (!getToken()) return
    setItems(toArray(await apiRemoveItem(id)))
  }

  // 주문 완료 후처럼 서버 장바구니까지 비워야 할 때 사용
  const clear = async () => {
    if (getToken()) {
      try {
        await apiClearCart()
      } catch {
        // 무시
      }
    }
    setItems([])
  }

  const value = useMemo(() => {
    const count = items.reduce((sum, i) => sum + i.quantity, 0)
    const total = items.reduce((sum, i) => sum + i.price * i.quantity, 0)
    return { items, addItem, updateQty, removeItem, clear, count, total }
  }, [items])

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be used within CartProvider')
  return ctx
}
