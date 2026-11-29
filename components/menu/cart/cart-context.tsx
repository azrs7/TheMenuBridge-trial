'use client'

import { createContext, useContext, useState, useEffect } from 'react'

export type CartItem = {
  id: string 
  name: string
  option: string
  price: string 
  qty: number
}

type CartContextType = {
  cart: CartItem[]
  addToCart: (item: Omit<CartItem, 'id' | 'qty'>, qty: number) => void
  updateQty: (id: string, delta: number) => void
  removeFromCart: (id: string) => void
  clearCart: () => void
}

const CartContext = createContext<CartContextType | null>(null)

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([])

  useEffect(() => {
    try {
      const saved = localStorage.getItem('menu_cart')
      if (saved) setCart(JSON.parse(saved))
    } catch (e) {
      console.error('Failed to load cart', e)
    }
  }, [])

  const saveCart = (newCart: CartItem[]) => {
    setCart(newCart)
    localStorage.setItem('menu_cart', JSON.stringify(newCart))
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

  return (
    <CartContext.Provider value={{ cart, addToCart, updateQty, removeFromCart, clearCart }}>
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const context = useContext(CartContext)
  if (!context) throw new Error('useCart must be used within a CartProvider')
  return context
}
