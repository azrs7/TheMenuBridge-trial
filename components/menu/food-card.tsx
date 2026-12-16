import {
  getDescription,
  getOptionPrice,
  getPrimaryPrice,
  type Lang,
  type MenuItem,
  type Translation,
} from '@/lib/menu-data'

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
        <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl overflow-hidden bg-[#023820]/10 flex-shrink-0 relative shadow-inner">
          <img
            src={item.image || '/placeholder.svg'}
            alt={item.name}
            loading="lazy"
            className={`w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 ${
              item.soldOut ? 'grayscale' : ''
            }`}
          />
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
        </div>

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

          <div className="flex items-center justify-between gap-2 mt-1.5 pt-1 border-t border-[#023820]/10">
            <div className="min-w-0 flex flex-col">
              <span className="text-xs sm:text-sm font-black text-[#EE3F24] tracking-tight">{getPrimaryPrice(item, t)}</span>
              {optionPrice && (
                <span className="text-[10px] text-[#023820]/70 font-semibold leading-tight truncate">{optionPrice}</span>
              )}
              {typeof item.takeawayPrice === 'number' && (
                <span className="text-[10px] text-[#023820]/70 font-semibold leading-tight">
                  Bungkus / Takeaway: RM {item.takeawayPrice.toFixed(2)}
                </span>
              )}
            </div>
            <span className="flex items-center gap-1 text-[11px] text-[#023820] font-bold bg-[#F9A11B]/30 group-hover:bg-[#F9A11B] px-2 py-0.5 rounded-lg transition-all border border-[#F9A11B]/60 flex-shrink-0">
              <span>{t.viewDetails}</span>
              <svg className="w-3 h-3 text-[#023820]" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
              </svg>
            </span>
          </div>
        </div>
      </button>
    </article>
  )
}
