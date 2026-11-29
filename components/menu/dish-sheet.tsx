'use client'

import { useEffect } from 'react'
import {
  getDescription,
  getOptionPrice,
  getPrimaryPrice,
  type Lang,
  type MenuItem,
  type Translation,
} from '@/lib/menu-data'

type Props = {
  item: MenuItem | null
  open: boolean
  lang: Lang
  t: Translation
  onClose: () => void
}

export function DishSheet({ item, open, lang, t, onClose }: Props) {
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  const desc = item ? getDescription(item, lang) : ''
  const optionPrice = item ? getOptionPrice(item) : null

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
          className="absolute top-1.5 right-4 w-8 h-8 rounded-full bg-[#023820]/10 hover:bg-[#EE3F24] hover:text-white flex items-center justify-center font-bold text-sm transition"
        >
          ✕
        </button>

        {item && (
          <>
            <div className="relative w-full h-42 mt-4 rounded-2xl overflow-hidden bg-[#023820]/10 mb-3 shadow-inner">
              <img
                src={item.image || '/placeholder.svg'}
                alt={item.name}
                className={`w-full h-full object-cover ${item.soldOut ? 'grayscale' : ''}`}
              />
              {item.soldOut && (
                <div className="absolute top-2 left-2 bg-[#023820] text-[#FFEFCB] text-[11px] font-black px-2.5 py-0.5 rounded-full uppercase tracking-wider shadow">
                  {t.soldOut}
                </div>
              )}
            </div>

            <div className="flex items-start justify-between gap-2 mb-1.5">
              <div className="flex-1 min-w-0">
                <h3 id="modal-dish-name" className="text-lg font-black text-[#023820] leading-snug">
                  {item.name}
                </h3>
                  {lang === 'zh' && item.name_zh && <span className="text-[#EE3F24] font-black text-sm">{item.name_zh}</span>}
                  {lang === 'en' && item.name_en && <span className="text-[#EE3F24] font-black text-sm">{item.name_en}</span>}
              </div>
              <div className="flex flex-col items-end">
                <span className="text-lg font-black text-[#EE3F24] whitespace-nowrap">{getPrimaryPrice(item, t)}</span>
                {optionPrice && (
                  <span className="text-[11px] font-semibold text-[#023820]/70 whitespace-nowrap">{optionPrice}</span>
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
                  <path
                    fillRule="evenodd"
                    d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                    clipRule="evenodd"
                  />
                </svg>
                <span>{t.descHeading}</span>
              </h4>
              <p>{desc || t.noDescription}</p>
            </div>

            {item.allergens && (
              <div className="bg-[#FFF4E6] p-3 rounded-xl border border-[#023820]/10 mb-3 text-xs leading-relaxed text-[#023820]/90">
                <h4 className="font-bold text-[#023820] mb-0.5">{t.allergensTitle}</h4>
                <p>{item.allergens}</p>
              </div>
            )}

            <div className="grid grid-cols-2 gap-2 text-[11px] mb-4">
              <div className="bg-white/60 p-2 rounded-lg border border-[#023820]/10 flex items-center gap-2">
                <span className="text-base" aria-hidden="true">
                  🌿
                </span>
                <div>
                  <div className="font-bold text-[#023820]">{t.prepTitle}</div>
                  <div className="text-[#023820]/70">{t.prepVal}</div>
                </div>
              </div>
              <div className="bg-white/60 p-2 rounded-lg border border-[#023820]/10 flex items-center gap-2">
                <span className="text-base" aria-hidden="true">
                  🍽️
                </span>
                <div className="min-w-0">
                  <div className="font-bold text-[#023820]">{t.categoryTitle}</div>
                  <div className="text-[#023820]/70 truncate">{item.category || t.categories[item.categoryId]}</div>
                </div>
              </div>
            </div>
          </>
        )}

        <button
          type="button"
          onClick={onClose}
          tabIndex={open ? 0 : -1}
          className="w-full py-2.5 rounded-xl bg-[#EE3F24] hover:bg-[#EE3F24]/90 text-white font-extrabold text-sm shadow-md transition transform active:scale-[0.98]"
        >
          {t.cartAddButton}
        </button>
      </div>
    </div>
  )
}
