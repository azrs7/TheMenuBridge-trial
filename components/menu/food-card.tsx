import {
  getDescription,
  getOptionPrice,
  getPrimaryPrice,
  type Lang,
  type MenuItem,
  type Translation,
} from '@/lib/menu-data'
import { DishImage } from './dish-image'

type Props = {
  item: MenuItem
  lang: Lang
  t: Translation
  onOpen: (item: MenuItem) => void
}

export function FoodCard({ item, lang, t, onOpen }: Props) {
  const desc = getDescription(item, lang)
  const optionPrice = getOptionPrice(item, lang)

  return (
    <article
      className={`food-card bg-[#FFEFCB] rounded-2xl shadow-sm border border-[#023820]/10 relative overflow-hidden group hover:shadow-md hover:border-[#F9A11B] ${
        item.soldOut ? 'opacity-60' : ''
      }`}
    >
      <button
        type="button"
        onClick={() => onOpen(item)}
        className="w-full text-left p-2.5 flex gap-2.5 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F9A11B] rounded-2xl"
      >
        <DishImage
          imageUrl={item.image}
          alt={item.name}
          className="w-20 h-20 sm:w-24 sm:h-24"
          imageClassName={`group-hover:scale-105 transition-transform duration-300 ${
            item.soldOut ? 'grayscale' : ''
          }`}
        >
          {item.soldOut ? (
            <div className="absolute top-1 left-1 bg-[#023820] text-[#FFEFCB] text-[9px] font-extrabold px-1.5 py-px rounded-md shadow-sm">
              {t.soldOut}
            </div>
          ) : (
            item.halal && (
              <div className="absolute top-1 left-1 bg-[#EE3F24] text-white text-[9px] font-extrabold px-1.5 py-px rounded-md shadow-sm">
                {item.halal}
              </div>
            )
          )}
        </DishImage>

        <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5">
          <div>
            <h3 className="text-xs sm:text-sm font-black text-[#023820] leading-snug line-clamp-1 group-hover:text-[#EE3F24] transition-colors">
              {item.name}
            </h3>
            {(lang === 'zh' && item.name_zh) || (lang === 'en' && item.name_en) ? (
              <p className="text-[#EE3F24] font-bold text-[11px] mb-1">
                {lang === 'zh' ? item.name_zh : item.name_en}
              </p>
            ) : null}
            {desc && <p className="text-[11px] text-[#023820]/75 line-clamp-2 mt-0.5 leading-tight font-medium">{desc}</p>}
          </div>

          <div className="mt-1.5 flex flex-col items-stretch gap-1.5 border-t border-[#023820]/10 pt-1 sm:flex-row sm:items-center sm:justify-between sm:gap-2">
            <div className="flex min-w-0 flex-col">
              <span className="text-xs sm:text-sm font-black text-[#EE3F24] tracking-tight">{getPrimaryPrice(item, t)}</span>
              {optionPrice && (
                <span className="break-words text-[10px] text-[#023820]/70 font-semibold leading-tight">{optionPrice}</span>
              )}
              {typeof item.takeawayPrice === 'number' && (
                <span className="text-[10px] text-[#023820]/70 font-semibold leading-tight">
                  Bungkus / Takeaway: RM {item.takeawayPrice.toFixed(2)}
                </span>
              )}
            </div>
            <span className="flex max-w-full items-center justify-center gap-1 whitespace-normal break-words rounded-lg border border-[#F9A11B]/60 bg-[#F9A11B]/30 px-2 py-1 text-center text-[11px] font-bold text-[#023820] transition-all group-hover:bg-[#F9A11B] sm:shrink-0">
              <span>{t.viewDetails}</span>
              <svg className="h-3 w-3 shrink-0 text-[#023820]" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
              </svg>
            </span>
          </div>
        </div>
      </button>
    </article>
  )
}
