'use client'

import Link from 'next/link'
import { getCartItemUnitPrice, useCart } from './cart-context'
import type { Lang, Translation } from '@/lib/menu-data'
import { DishImage } from '../dish-image'

type Props = {
  open: boolean
  onClose: () => void
  lang: Lang
  t: Translation
  restaurantSlug: string
  tableNumber?: string
}

export function CartSheet({ open, onClose, lang, t, restaurantSlug, tableNumber }: Props) {
  const { cart, clearCart, updateQty, removeFromCart } = useCart()

  const total = cart.reduce((sum, item) => {
    const unitPrice = getCartItemUnitPrice(item)
    return sum + (unitPrice ?? 0) * item.qty
  }, 0)

  return (
    <div
      className={`sheet-backdrop ${open ? '' : 'hidden-sheet'} fixed sm:absolute inset-0 bg-[#023820]/60 z-50 flex items-end justify-center backdrop-blur-xs`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="sheet-panel w-full max-w-md bg-[#FFEFCB] rounded-t-3xl max-h-[85vh] overflow-y-auto shadow-2xl flex flex-col p-4 relative text-[#023820]">
        <div className="w-12 h-1.5 bg-[#023820]/20 rounded-full mx-auto mb-3" />

        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-black">{t.cartTitle}</h2>
          <button onClick={onClose} className="text-xl font-bold w-8 h-8 flex items-center justify-center bg-[#023820]/10 rounded-full">
            ✕
          </button>
        </div>

        <p className="text-sm text-[#023820]/70 font-medium mb-4 bg-[#FFEFCB] p-2 rounded-lg border border-[#023820]/10">
          🙋‍♂️ {t.cartGuide}
        </p>

        {cart.length === 0 ? (
          <p className="text-center text-sm text-[#023820]/60 py-10">
            {t.cartEmpty}
          </p>
        ) : (
          <div className="flex-1 overflow-y-auto space-y-3 mb-4">
            {cart.map((item) => (
              <div key={item.id} className="bg-white/60 p-3 rounded-xl border border-[#023820]/10 flex flex-col gap-2 relative">
                <button
                  onClick={() => removeFromCart(item.id)}
                  className="absolute top-2 right-2 text-red-500 hover:bg-red-50 rounded-full w-6 h-6 flex items-center justify-center text-xs border border-red-200 transition"
                  title="Remove item"
                >
                  ✕
                </button>

                <div className="flex items-start gap-3 pr-6">
                  <DishImage imageUrl={item.image_url} alt={item.name} className="h-12 w-12" />
                  <div className="min-w-0">
                    <p className="break-words font-bold text-sm">
                      {item.category ? `${item.category} - ${item.name}` : item.name}
                    </p>
                    {item.option && item.option !== 'Normal' && (
                      <p className="text-xs text-[#EE3F24] font-semibold">{item.option}</p>
                    )}
                  </div>
                </div>
                
                <div className="flex items-center justify-between mt-1 border-t border-[#023820]/5 pt-2">
                  <p className="font-black text-sm text-[#EE3F24]">{item.price}</p>
                  
                  <div className="flex items-center gap-2 bg-[#FFF4E6] rounded-lg p-1 border border-[#023820]/10">
                    <button
                      onClick={() => updateQty(item.id, -1)}
                      className="w-6 h-6 flex items-center justify-center font-bold text-[#023820] hover:bg-[#023820] hover:text-white rounded transition-colors"
                    >-</button>
                    <span className="font-bold text-xs w-4 text-center">{item.qty}</span>
                    <button
                      onClick={() => updateQty(item.id, 1)}
                      className="w-6 h-6 flex items-center justify-center font-bold text-[#023820] hover:bg-[#023820] hover:text-white rounded transition-colors"
                    >+</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {cart.length > 0 && (
          <div className="border-t border-[#023820]/10 pt-3 mb-4 flex justify-between items-center">
            <span className="font-bold text-sm">{t.cartTotal}</span>
            <span className="font-black text-[#EE3F24]">RM {total.toFixed(2)}</span>
          </div>
        )}

        <div className="flex gap-2">
          {cart.length > 0 && (
            <button onClick={clearCart} className="px-4 py-3 bg-red-100 text-red-600 rounded-xl font-bold text-sm">
              {t.cartClear}
            </button>
          )}
          <button onClick={onClose} className="flex-1 py-3 bg-[#EE3F24] text-[#FFEFCB] rounded-xl font-bold text-sm">
            {t.backToMenu}
          </button>
        </div>
        {cart.length > 0 && (
          <Link
            href={`/order-summary?restaurant=${encodeURIComponent(restaurantSlug)}&lang=${lang}${
              tableNumber ? `&table=${encodeURIComponent(tableNumber)}` : ''
            }`}
            className="mt-2 block w-full rounded-xl bg-[#023820] py-3 text-center text-sm font-bold text-[#FFEFCB]"
          >
            Review order
          </Link>
        )}
      </div>
    </div>
  )
}
