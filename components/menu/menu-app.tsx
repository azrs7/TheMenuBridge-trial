'use client'

import Link from 'next/link'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  CATEGORY_ORDER,
  TRANSLATIONS,
  fillTemplate,
  type CategoryId,
  type Lang,
  type MenuItem,
  type Restaurant,
} from '@/lib/menu-data'
import { useMenuLanguage } from './use-menu-language'
import { MenuHeader } from './menu-header'
import { CategorySidebar } from './category-sidebar'
import { FoodCard } from './food-card'
import { DishSheet } from './dish-sheet'
import { CategoryIcon } from './category-icon'
import { CartProvider, useCart } from './cart/cart-context'
import { CartSheet } from './cart/cart-sheet'

type Props = {
  restaurant: Restaurant
  items: MenuItem[]
  initialLang?: Lang
  tableNumber?: string
}

function MenuAppContent({ restaurant, items, initialLang = 'en', tableNumber }: Props) {
  const [lang, setLang] = useMenuLanguage(initialLang)
  const [activeId, setActiveId] = useState<CategoryId>('all')
  const [search, setSearch] = useState('')
  const [fullFrame, setFullFrame] = useState(false)
  const [selected, setSelected] = useState<MenuItem | null>(null)
  const [sheetOpen, setSheetOpen] = useState(false)
  const [toastVisible, setToastVisible] = useState(false)

  const { cart, hydrated, refreshCartImages } = useCart()
  const [cartOpen, setCartOpen] = useState(false)
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const scrollRef = useRef<HTMLElement>(null)

  useEffect(() => {
    if (hydrated) refreshCartImages(items)
  }, [hydrated, items, refreshCartImages])

  const t = TRANSLATIONS[lang]
  const query = search.trim().toLowerCase()

  const categoryIds = useMemo<CategoryId[]>(() => {
    const present = new Set(items.map((item) => item.categoryId))
    return ['all', ...CATEGORY_ORDER.filter((id) => present.has(id))]
  }, [items])

  const searchIndex = useMemo(
    () =>
      new Map(
        items.map((item) => [
          item.id,
          [item.name, item.category, item.descriptions.en, item.descriptions.bm, item.descriptions.zh]
            .filter(Boolean)
            .join(' ')
            .toLowerCase(),
        ]),
      ),
    [items],
  )

  const filtered = useMemo(
    () =>
      items.filter((item) => {
        if (activeId !== 'all' && item.categoryId !== activeId) return false
        if (!query) return true
        return searchIndex.get(item.id)?.includes(query) ?? false
      }),
    [items, activeId, query, searchIndex],
  )

  const allHalal = items.length > 0 && items.every((item) => item.halal?.toLowerCase() === 'halal')

  const selectCategory = (id: CategoryId) => {
    setActiveId(id)
    setSearch('')
    scrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const openDish = (item: MenuItem) => {
    setSelected(item)
    setSheetOpen(true)
  }

  const closeDish = useCallback(() => setSheetOpen(false), [])

  const categoryDesc = query
    ? `Showing results for "${query}"`
    : activeId === 'all'
      ? t.allMenuDesc
      : `${t.categories[activeId]} {t.selection}`
  const ownerLoginHref = `/owner/login?restaurant=${encodeURIComponent(restaurant.slug)}`

  return (
    <div className="min-h-screen flex flex-col items-center justify-start p-0 sm:p-4">
      <div className="w-full max-w-md my-2 px-3 items-center justify-between text-xs text-[#023820] opacity-80 hidden sm:flex">
        <div className="flex items-center gap-1.5 font-medium">
          <span className="inline-block w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span>Menu Bridge Mobile Preview</span>
        </div>
        <button
          type="button"
          onClick={() => setFullFrame((v) => !v)}
          className="px-2.5 py-1 rounded-md bg-[#FFEFCB] hover:bg-[#F9A11B] text-[#023820] font-semibold transition border border-[#023820]/10"
        >
          {fullFrame ? 'Phone Size View' : 'Toggle Full / Phone Width'}
        </button>
      </div>

      <main
        className={`w-full ${fullFrame ? 'max-w-3xl' : 'max-w-md'} bg-[#FFF4E6] sm:rounded-3xl sm:shadow-2xl overflow-hidden h-dvh sm:h-[844px] flex flex-col relative border-0 sm:border-4 sm:border-[#023820]/15`}
      >
        <MenuHeader
          t={t}
          restaurantName={restaurant.name}
          tableNumber={tableNumber}
          lang={lang}
          onLangChange={setLang}
          search={search}
          onSearchChange={setSearch}
        />

        <div className="bg-[#FFEFCB] border-b border-[#F9A11B]/30 px-3 py-1.5 flex items-center justify-between text-[11px] text-[#023820] font-semibold">
          <div className="flex items-center gap-1.5 overflow-hidden">
            <span className="bg-[#EE3F24] text-white text-[10px] px-1.5 py-0.5 rounded-md uppercase font-bold tracking-wider flex-shrink-0">
              {t.chefPick}
            </span>
            <span className="truncate">{t.bannerText}</span>
          </div>
          {allHalal && <span className="text-[#EE3F24] font-bold flex-shrink-0 ml-1">100% Halal</span>}
        </div>

        <div className="flex-1 flex overflow-hidden relative min-h-0">
          <CategorySidebar t={t} categoryIds={categoryIds} activeId={activeId} onSelect={selectCategory} />

          <section
            ref={scrollRef}
            aria-labelledby="current-category-title"
            className="flex-1 bg-[#FFF4E6] overflow-y-auto px-3 py-3 flex flex-col gap-3"
          >
            <div className="flex items-center justify-between pb-1 border-b border-[#023820]/10">
              <div>
                <h2 id="current-category-title" className="text-base font-extrabold text-[#023820] flex items-center gap-1.5">
                  <span className="inline-flex items-center justify-center w-6 h-6 rounded-lg bg-[#FFEFCB] text-[#023820] border border-[#023820]/15 p-1">
                    <CategoryIcon id={activeId} className="w-4 h-4" />
                  </span>
                  <span>{t.categories[activeId]}</span>
                </h2>
                <p className="text-[11px] text-[#023820]/70 font-medium">{categoryDesc}</p>
              </div>
              <span className="text-[11px] bg-[#FFEFCB] text-[#023820] font-bold px-2 py-0.5 rounded-full border border-[#023820]/15 whitespace-nowrap">
                {t.itemsCount.replace('{count}', String(filtered.length))}
              </span>
            </div>

            {filtered.length > 0 ? (
              <div className="flex flex-col gap-3">
                {filtered.map((item) => (
                  <FoodCard key={item.id} item={item} lang={lang} t={t} onOpen={openDish} />
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <div className="w-16 h-16 rounded-full bg-[#FFEFCB] flex items-center justify-center text-2xl mb-2 text-[#023820]" aria-hidden="true">
                  🔍
                </div>
                <h3 className="text-sm font-bold text-[#023820]">{t.emptyTitle}</h3>
                <p className="text-xs text-[#023820]/70 mt-1 max-w-[200px]">{t.emptyDesc}</p>
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  className="mt-3 px-3 py-1.5 rounded-lg bg-[#EE3F24] text-white text-xs font-bold shadow hover:bg-[#EE3F24]/90"
                >
                  {t.resetFilter}
                </button>
              </div>
            )}

            <footer className="mt-4 pt-4 border-t border-[#023820]/10 text-center text-xs text-[#023820]/60 pb-6 flex flex-col items-center gap-1">
              <div className="flex items-center gap-1 font-semibold text-[#023820]">
                <span>{restaurant.name}</span>
              </div>
              <p className="text-[11px]">{t.nettPriceNote}</p>
              <p className="text-[10px] text-[#023820]/50">{t.waveStaffNote}</p>
              <Link
                href={ownerLoginHref}
                className="mt-3 text-[11px] font-medium text-[#023820]/45 underline-offset-2 transition hover:text-[#023820]/75 hover:underline"
              >
                Owner login
              </Link>
            </footer>
          </section>
        </div>

        <div className="absolute bottom-3 right-3 z-20">
          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="flex items-center gap-1.5 bg-[#023820] text-[#FFEFCB] hover:bg-[#EE3F24] px-4 py-2.5 rounded-full shadow-lg border border-[#F9A11B]/40 text-xs font-bold transition transform active:scale-95 relative"
          >
            <svg className="w-4 h-4 text-[#F9A11B]" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
            <span>{t.viewOrder}</span>
            
            
            {cart.length > 0 && (
              <span className="absolute -top-1.5 -right-1.5 bg-[#EE3F24] text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center border-2 border-[#FFF4E6]">
                {cart.length}
              </span>
            )}
          </button>
        </div>

        <DishSheet item={selected} open={sheetOpen} lang={lang} t={t} onClose={closeDish} />
        
        <CartSheet
          open={cartOpen}
          onClose={() => setCartOpen(false)}
          lang={lang}
          t={t}
          restaurantSlug={restaurant.slug}
          tableNumber={tableNumber}
        />

      </main>
    </div>
  )
}

export function MenuApp(props: Props) {
  return (
    <CartProvider key={props.restaurant.slug} restaurantSlug={props.restaurant.slug}>
      <MenuAppContent {...props} />
    </CartProvider>
  )
}
