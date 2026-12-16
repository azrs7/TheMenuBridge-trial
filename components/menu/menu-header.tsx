import { LANGUAGES, fillTemplate, type Lang, type Translation } from '@/lib/menu-data'

type Props = {
  t: Translation
  restaurantName: string
  tableNumber?: string
  lang: Lang
  onLangChange: (lang: Lang) => void
  search: string
  onSearchChange: (value: string) => void
}

export function MenuHeader({ t, restaurantName, tableNumber, lang, onLangChange, search, onSearchChange }: Props) {
  const tableLabel = lang === 'bm' ? 'Meja' : lang === 'zh' ? '桌号' : 'Table'

  return (
    <header className="bg-[#EE3F24] text-white pt-4 pb-3 px-4 shadow-md sticky top-0 z-30 flex flex-col gap-2.5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5 bg-[#023820]/30 backdrop-blur-sm text-[#FFEFCB] px-2.5 py-1 rounded-full text-xs font-semibold">
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z"
            />
          </svg>
          {tableNumber && <span>{tableLabel} {tableNumber}</span>}
        </div>

        <div
          role="group"
          aria-label="Language"
          className="flex items-center bg-[#FFEFCB] rounded-full p-0.5 border border-[#F9A11B]/40 shadow-inner"
        >
          {LANGUAGES.map((l) => {
            const active = l.code === lang
            return (
              <button
                key={l.code}
                type="button"
                onClick={() => onLangChange(l.code)}
                aria-pressed={active}
                className={`px-2 py-0.5 rounded-full text-xs transition-all ${
                  active
                    ? 'bg-[#023820] text-[#FFEFCB] font-bold'
                    : 'text-[#023820] font-medium hover:text-[#EE3F24]'
                }`}
              >
                {l.label}
              </button>
            )
          })}
        </div>
      </div>

      <div className="flex items-center gap-3 pt-1">
        <div className="w-12 h-12 rounded-2xl bg-[#FFEFCB] flex items-center justify-center p-2 shadow-sm border-2 border-[#F9A11B] flex-shrink-0">
          <svg className="w-8 h-8 text-[#EE3F24]" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M4 19h16v2H4zM4 15c0-4.42 3.58-8 8-8s8 3.58 8 8v2H4v-2zm8-6a5.98 5.98 0 00-5.66 4h11.32A5.98 5.98 0 0012 9zm0-5c.83 0 1.5-.67 1.5-1.5S12.83 1 12 1s-1.5.67-1.5 1.5S11.17 4 12 4z" />
          </svg>
        </div>
        <div className="flex-1 min-w-0">
          <h1 className="text-xl font-black tracking-tight leading-tight text-[#FFEFCB] drop-shadow-sm truncate">
            {restaurantName}
          </h1>
          <p className="text-xs text-[#FFEFCB]/90 font-medium truncate">{t.tagline}</p>
        </div>
      </div>

      <div className="relative mt-1">
        <label htmlFor="menu-search-input" className="sr-only">
          {t.searchPlaceholder}
        </label>
        <input
          id="menu-search-input"
          type="text"
          value={search}
          placeholder={t.searchPlaceholder}
          onChange={(e) => onSearchChange(e.target.value)}
          className="w-full bg-[#FFEFCB] text-[#023820] text-xs font-semibold placeholder-[#023820]/50 rounded-xl py-2 pl-8 pr-7 focus:outline-none focus:ring-2 focus:ring-[#F9A11B] border border-[#F9A11B]/40 shadow-inner transition"
        />
        <svg
          className="w-3.5 h-3.5 text-[#023820]/60 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        {search.length > 0 && (
          <button
            type="button"
            onClick={() => onSearchChange('')}
            aria-label="Clear search"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-[#023820]/60 hover:text-[#EE3F24] font-bold"
          >
            ✕
          </button>
        )}
      </div>
    </header>
  )
}
