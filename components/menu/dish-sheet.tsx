'use client'

import { useEffect, useRef, useState } from 'react'
import {
  getDescription,
  getDishChoiceGroup,
  getOptionPrice,
  getPrimaryPrice,
  formatPrice,
  type Lang,
  type MenuItem,
  type Translation,
} from '@/lib/menu-data'
import { useCart } from './cart/cart-context'
import { DishImage } from './dish-image'

type Props = {
  item: MenuItem | null
  open: boolean
  lang: Lang
  t: Translation
  onClose: () => void
}

export function DishSheet({ item, open, lang, t, onClose }: Props) {
  const { addToCart } = useCart()
  
  const [selectedOption, setSelectedOption] = useState('')
  const [qty, setQty] = useState(1)
  const [choiceError, setChoiceError] = useState('')
  const firstChoiceButton = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  useEffect(() => {
    setSelectedOption('')
    setQty(1)
    setChoiceError('')
  }, [item])

  const desc = item ? getDescription(item, lang) : ''
  const choiceGroup = item ? getDishChoiceGroup(item, lang) : null
  const selectedChoice = choiceGroup?.choices.find((choice) => choice.value === selectedOption)
  
  const basePriceStr = item ? getPrimaryPrice(item, t) : ''
  const basePriceNum = item?.price ?? null
  
  const optionPriceStr = item ? getOptionPrice(item, lang) : null

  const selectedPrice = selectedChoice ? selectedChoice.price : basePriceNum
  const finalUnitPriceStr = selectedPrice === null ? basePriceStr : formatPrice(selectedPrice)

  const handleAddToCart = () => {
    if (!item) return
    if (choiceGroup && !selectedChoice) {
      setChoiceError(choiceGroup.title)
      firstChoiceButton.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      firstChoiceButton.current?.focus()
      return
    }

    setChoiceError('')
    addToCart({
      menuItemId: item.id,
      name: item.name,
      category: item.category,
      name_en: item.name_en,
      name_zh: item.name_zh,
      image_url: item.image,
      option: selectedChoice?.label ?? 'Normal',
      price: finalUnitPriceStr,
      unitPrice: selectedPrice,
    }, qty)
    onClose()
    alert(t.addedToOrder)
  }

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
      aria-hidden={!open}
      className={`sheet-backdrop ${open ? '' : 'hidden-sheet'} fixed sm:absolute inset-0 bg-[#023820]/60 z-50 flex items-end justify-center backdrop-blur-xs`}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-dish-name"
        className="sheet-panel w-full max-w-md bg-[#FFEFCB] rounded-t-3xl max-h-[85vh] overflow-y-auto shadow-2xl border-t-2 border-[#F9A11B] flex flex-col p-4 relative text-[#023820]"
      >
        <div className="w-12 h-1.5 bg-[#023820]/20 rounded-full mx-auto mb-3" />

        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          tabIndex={open ? 0 : -1}
          className="absolute top-1.5 right-4 w-8 h-8 rounded-full bg-[#023820]/10 hover:bg-[#EE3F24] hover:text-white flex items-center justify-center font-bold text-sm transition z-10"
        >
          ✕
        </button>

        {item && (
          <>
            <p className="py-1.5 text-center text-xs font-medium text-[#023820]/70">
              {lang === 'bm'
                ? 'Gambar hanya untuk tujuan ilustrasi'
                : lang === 'zh'
                  ? '图片仅供参考'
                  : 'Photos are for illustration only'}
            </p>
            <DishImage
              imageUrl={item.image}
              alt={item.name}
              className="mt-4 mb-3 h-42 w-full rounded-2xl"
              imageClassName={item.soldOut ? 'grayscale' : ''}
            >
              {item.soldOut && (
                <div className="absolute top-2 left-2 bg-[#023820] text-[#FFEFCB] text-[11px] font-black px-2.5 py-0.5 rounded-full uppercase tracking-wider shadow">
                  {t.soldOut}
                </div>
              )}
            </DishImage>

            <div className="flex items-start justify-between gap-2 mb-1.5">
              <div className="flex-1 min-w-0">
                <h3 id="modal-dish-name" className="text-lg font-black text-[#023820] leading-snug">
                  {item.name}
                </h3>
                {lang === 'zh' && item.name_zh && <span className="text-[#EE3F24] font-black text-sm block">{item.name_zh}</span>}
                {lang === 'en' && item.name_en && <span className="text-[#EE3F24] font-black text-sm block">{item.name_en}</span>}
              </div>
              <div className="flex flex-col items-end">
                <span className="text-lg font-black text-[#EE3F24] whitespace-nowrap">
                  {finalUnitPriceStr}
                </span>
                
                {optionPriceStr && !selectedOption && (
                  <span className="text-[11px] font-semibold text-[#023820]/70 whitespace-nowrap">
                    {optionPriceStr}
                  </span>
                )}
                {typeof item.takeawayPrice === 'number' && (
                  <span className="text-[11px] font-semibold text-[#023820]/70 whitespace-nowrap">
                    Bungkus / Takeaway: RM {item.takeawayPrice.toFixed(2)}
                  </span>
                )}
              </div>
            </div>

            {(item.halal || item.soldOut) && (
              <div className="flex flex-wrap items-center gap-1.5 mb-2.5">
                {item.halal && <span className="badge-halal text-[10px] font-bold px-2 py-0.5 rounded-md">{item.halal}</span>}
                {item.soldOut && (
                  <span className="bg-[#023820] text-[#FFEFCB] text-[10px] font-bold px-2 py-0.5 rounded-md">{t.soldOut}</span>
                )}
              </div>
            )}

            <div className="bg-[#FFF4E6] p-3 rounded-xl border border-[#023820]/10 mb-3 text-xs leading-relaxed text-[#023820]/90">
              <h4 className="font-bold text-[#023820] mb-0.5 flex items-center gap-1">
                <svg className="w-3.5 h-3.5 text-[#EE3F24]" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                </svg>
                <span>{t.descHeading}</span>
              </h4>
              <p>{desc || t.noDescription}</p>
            </div>

            {(item.allergens || item.allergens_en || item.allergens_zh) && (
              <div className="bg-[#FFF4E6] p-3 rounded-xl border border-[#023820]/10 mb-3 text-xs leading-relaxed text-[#023820]/90">
                <h4 className="font-bold text-[#023820] mb-0.5">{t.allergensTitle}</h4>
                <p>
                  {lang === 'zh' 
                    ? (item.allergens_zh || item.allergens) 
                    : lang === 'en' 
                      ? (item.allergens_en || item.allergens) 
                      : item.allergens}
                </p>
              </div>
            )}

            {choiceGroup && (
              <div className="bg-white/60 p-3 rounded-xl border border-[#023820]/10 mb-3">
                <h4 className="font-bold text-[#023820] text-sm mb-2">{choiceGroup.title}</h4>
                <div className="grid grid-cols-2 gap-2">
                  {choiceGroup.choices.map((opt, index) => (
                    <button
                      key={opt.value}
                      type="button"
                      ref={index === 0 ? firstChoiceButton : undefined}
                      onClick={() => {
                        setSelectedOption(opt.value)
                        setChoiceError('')
                      }}
                      className={`flex min-h-16 flex-col items-center justify-center gap-1 rounded-xl px-3 py-2 text-sm font-extrabold transition-all border ${
                        selectedOption === opt.value
                          ? 'bg-[#EE3F24] text-white border-[#EE3F24]'
                          : 'bg-white/70 text-[#023820] border-[#023820]/20 hover:border-[#EE3F24]'
                      }`}
                    >
                      <span>{opt.label}</span>
                      <span className="text-xs font-bold">
                        {opt.price === null ? t.priceTba : formatPrice(opt.price)}
                      </span>
                    </button>
                  ))}
                </div>
                {choiceError && (
                  <p role="alert" className="mt-2 text-center text-sm font-extrabold text-[#A52715]">
                    {choiceError}
                  </p>
                )}
              </div>
            )}

            {/*Quantity Choosing*/}
            <div className="flex items-center justify-between bg-white/60 p-2 rounded-xl border border-[#023820]/10 mb-4">
              <span className="font-bold text-xs text-[#023820]">
                {lang === 'zh' ? '数量' : 'Quantity'}
              </span>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setQty(Math.max(1, qty - 1))}
                  className="w-8 h-8 rounded-lg bg-[#FFF4E6] border border-[#023820]/20 flex items-center justify-center font-bold text-sm hover:bg-[#EE3F24] hover:text-white transition"
                >-</button>
                <span className="font-black text-xs w-6 text-center">{qty}</span>
                <button
                  type="button"
                  onClick={() => setQty(qty + 1)}
                  className="w-8 h-8 rounded-lg bg-[#FFF4E6] border border-[#023820]/20 flex items-center justify-center font-bold text-sm hover:bg-[#023820] hover:text-white transition"
                >+</button>
              </div>
            </div>
          </>
        )}

        <button
          type="button"
          onClick={handleAddToCart}
          disabled={!item || item.soldOut}
          tabIndex={open ? 0 : -1}
          className="w-full py-3 rounded-xl bg-[#EE3F24] hover:bg-[#EE3F24]/90 text-[#FFEFCB] font-extrabold text-sm shadow-md transition transform active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
          </svg>
          {t.cartAddButton}
        </button>
      </div>
    </div>
  )
}
