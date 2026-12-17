'use client'

import { createContext, useCallback, useContext, useState, useEffect } from 'react'
import type { MenuItem } from '@/lib/menu-data'

export type CartItem = {
  id: string
  menuItemId?: string
  name: string
  category?: string | null
  name_en?: string | null
  name_zh?: string | null
  image_url?: string | null
  option: string
  price: string
  unitPrice?: number | null
  qty: number
}

type CartContextType = {
  cart: CartItem[]
  hydrated: boolean
  addToCart: (item: Omit<CartItem, 'id' | 'qty'>, qty: number) => void
  updateQty: (id: string, delta: number) => void
  removeFromCart: (id: string) => void
  clearCart: () => void
  refreshCartImages: (items: Pick<MenuItem, 'id' | 'name' | 'category' | 'image'>[]) => void
}

const CartContext = createContext<CartContextType | null>(null)

export function CartProvider({
  children,
  restaurantSlug,
}: {
  children: React.ReactNode
  restaurantSlug: string
}) {
  const [cart, setCart] = useState<CartItem[]>([])
  const [hydrated, setHydrated] = useState(false)
  const storageKey = `menu_cart:${restaurantSlug}`

  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey)
      setCart(saved ? JSON.parse(saved) : [])
    } catch (e) {
      console.error('Failed to load cart', e)
    } finally {
      setHydrated(true)
    }
  }, [storageKey])

  const saveCart = (newCart: CartItem[]) => {
    setCart(newCart)
    localStorage.setItem(storageKey, JSON.stringify(newCart))
  }

  const addToCart = (item: Omit<CartItem, 'id' | 'qty'>, qty: number) => {
    const newItem = { ...item, id: Date.now().toString(), qty }
    saveCart([...cart, newItem])
  }

  const updateQty = (id: string, delta: number) => {
    const newCart = cart.map((item) => {
      if (item.id === id) {
        const newQty = item.qty + delta
        return { ...item, qty: newQty > 0 ? newQty : 1 }
      }
      return item
    })
    saveCart(newCart)
  }

  const removeFromCart = (id: string) => {
    saveCart(cart.filter((item) => item.id !== id))
  }

  const clearCart = () => saveCart([])

  const refreshCartImages = useCallback(
    (menuItems: Pick<MenuItem, 'id' | 'name' | 'category' | 'image'>[]) => {
      const byId = new Map(menuItems.map((item) => [item.id, item]))
      const byName = new Map(menuItems.map((item) => [item.name, item]))
      let changed = false

      const updatedCart = cart.map((cartItem) => {
        const menuItem =
          (cartItem.menuItemId ? byId.get(cartItem.menuItemId) : undefined) ?? byName.get(cartItem.name)
        if (!menuItem) return cartItem
        if (
          cartItem.menuItemId === menuItem.id &&
          cartItem.image_url === menuItem.image &&
          cartItem.category === menuItem.category
        ) return cartItem

        changed = true
        return {
          ...cartItem,
          menuItemId: menuItem.id,
          image_url: menuItem.image,
          category: menuItem.category,
        }
      })

      if (changed) {
        setCart(updatedCart)
        localStorage.setItem(storageKey, JSON.stringify(updatedCart))
      }
    },
    [cart, storageKey],
  )

  return (
    <CartContext.Provider
      value={{ cart, hydrated, addToCart, updateQty, removeFromCart, clearCart, refreshCartImages }}
    >
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const context = useContext(CartContext)
  if (!context) throw new Error('useCart must be used within a CartProvider')
  return context
}

export function getCartItemUnitPrice(item: CartItem): number | null {
  if (item.unitPrice !== undefined) return item.unitPrice
  if (/tba|belum ditetapkan|待定/i.test(item.price)) return null

  const amount = Number(item.price.replace(/[^0-9.]/g, ''))
  return Number.isFinite(amount) && /\d/.test(item.price) ? amount : null
}
