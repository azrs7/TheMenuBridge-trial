'use client'

import { useCart } from './cart-context'
import type { Lang, Translation } from '@/lib/menu-data'

type Props = {
  open: boolean
  onClose: () => void
  lang: Lang
  t: Translation 
}

export function CartSheet({ open, onClose, lang, t }: Props) {
  const { cart, clearCart } = useCart()

  const total = cart.reduce((sum, item) => {
    const priceNum = parseFloat(item.price.replace(/[^0-9.]/g, '')) || 0
    return sum + priceNum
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
          <button onClick={onClose} className="text-xl font-bold w-8 h-8 flex items-center justify-center bg-[#023820]/10 rounded-full">✕</button>
        </div>

        {cart.length === 0 ? (
          <p className="text-center text-sm text-[#023820]/60 py-10">
            {t.cartEmpty}
          </p>
        ) : (
          <div className="flex-1 overflow-y-auto space-y-3 mb-4">
            {cart.map((item) => (
              <div key={item.id} className="bg-white/60 p-3 rounded-xl border border-[#023820]/10 flex justify-between items-center">
                <div>
                  <p className="font-bold text-sm">{item.name}</p>
                  {item.option && item.option !== 'Normal' && (
                    <p className="text-xs text-[#EE3F24] font-semibold">{item.option}</p>
                  )}
                </div>
                <p className="font-black text-sm">{item.price}</p>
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
            <div className="flex gap-2">
              <button onClick={clearCart} className="px-4 py-3 bg-red-100 text-red-600 rounded-xl font-bold text-sm">
                {t.cartClear}
              </button>
              <button onClick={onClose} className="flex-1 py-3 bg-[#023820] text-[#FFEFCB] rounded-xl font-bold text-sm">
                {t.cartClose}
              </button>
            </div>
          )}
      </div>
    </div>
  )
}
