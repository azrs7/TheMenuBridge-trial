'use client'

import { createContext, useContext, useState, useEffect } from 'react'

export type CartItem = {
  id: string 
  name: string
  option: string
  price: string 
  qty: number
}

const CartContext = createContext<any>(null)

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([])

  useEffect(() => {
    const saved = localStorage.getItem('menu_cart')
    if (saved) setCart(JSON.parse(saved))
  }, [])

  const addToCart = (item: Omit<CartItem, 'id'>) => {
    setCart((prev) => {
      const newCart = [...prev, { ...item, id: Date.now().toString() }]
      localStorage.setItem('menu_cart', JSON.stringify(newCart))
      return newCart
    })
  }

  const clearCart = () => {
    setCart([])
    localStorage.removeItem('menu_cart')
  }

  return (
    <CartContext.Provider value={{ cart, addToCart, clearCart }}>
      {children}
    </CartContext.Provider>
  )
}

export const useCart = () => useContext(CartContext)
