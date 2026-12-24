'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { Plus } from 'lucide-react'
import { OwnerPageShell } from '@/components/owner/owner-page-shell'
import { useOwnerSession } from '@/components/owner/use-owner-session'
import { createBrowserSupabase } from '@/lib/supabase/client'
import { CATEGORY_ORDER, formatPrice, type CategoryId, type MenuItem } from '@/lib/menu-data'
import { MENU_ITEM_COLUMNS, mapMenuRow, type MenuItemRow } from '@/lib/menu-mapper'
import { DishImage } from '@/components/menu/dish-image'

const CATEGORY_LABELS: Record<Exclude<CategoryId, 'all'>, string> = {
  roti: 'Roti / Bread',
  rice: 'Nasi / Rice',
  noodles: 'Mee / Noodles',
  mains: 'Lauk / Mains',
  soups: 'Sup / Soups',
  vegetables: 'Sayur / Vegetables',
  beverages: 'Minuman / Beverages',
  others: 'Lain-lain / Others',
}

export default function OwnerDishesPage() {
  const session = useOwnerSession()
  const [dishes, setDishes] = useState<MenuItem[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [actionError, setActionError] = useState('')
  const [updatingIds, setUpdatingIds] = useState<Set<string>>(new Set())
  const [actionFeedback, setActionFeedback] = useState<Record<string, string>>({})
  const [priceDrafts, setPriceDrafts] = useState<Record<string, string>>({})
  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState<CategoryId>('all')
  const restaurantName = session.restaurant?.name

  useEffect(() => {
    if (session.status !== 'authorized' || !restaurantName) return
    let active = true

    async function loadDishes() {
      setLoading(true)
      setLoadError('')
      try {
        const { data, error } = await createBrowserSupabase()
          .from('menu_items')
          .select(MENU_ITEM_COLUMNS)
          .eq('restaurant', restaurantName)
          .order('category')
          .order('dish_name_exact')
          .returns<MenuItemRow[]>()
        if (error) throw error
        if (active) {
          const mapped = (data ?? []).map(mapMenuRow)
          setDishes(mapped)
          setPriceDrafts(Object.fromEntries(mapped.map((dish) => [dish.id, dish.price === null ? '' : String(dish.price)])))
        }
      } catch (error) {
        console.error('[owner] Failed to load dishes:', error)
        if (active) setLoadError('Hidangan tidak dapat dimuatkan. / Dishes could not be loaded.')
      } finally {
        if (active) setLoading(false)
      }
    }

    void loadDishes()
    return () => {
      active = false
    }
  }, [restaurantName, session.status])

  const filteredDishes = useMemo(() => {
    const query = search.trim().toLowerCase()
    return dishes.filter((dish) => {
      const matchesCategory = categoryFilter === 'all' || dish.categoryId === categoryFilter
      const matchesSearch =
        !query ||
        [dish.name, dish.name_en, dish.name_zh, dish.category]
          .some((value) => value?.toLowerCase().includes(query))
      return matchesCategory && matchesSearch
    })
  }, [categoryFilter, dishes, search])

  const groups = useMemo(
    () =>
      CATEGORY_ORDER.map((categoryId) => ({
        categoryId,
        label: CATEGORY_LABELS[categoryId],
        dishes: filteredDishes.filter((dish) => dish.categoryId === categoryId),
      })).filter((group) => group.dishes.length > 0),
    [filteredDishes],
  )

  async function toggleSoldOut(dish: MenuItem) {
    if (!session.restaurant || updatingIds.has(dish.id)) return
    setActionError('')
    setUpdatingIds((current) => new Set(current).add(dish.id))

    try {
      const { data, error } = await createBrowserSupabase()
        .from('menu_items')
        .update({ sold_out: !dish.soldOut })
        .eq('id', dish.id)
        .eq('restaurant', session.restaurant.name)
        .select('id')
        .maybeSingle()
      if (error) throw error
      if (!data) throw new Error('Dish was not updated for this owner')

      setDishes((current) =>
        current.map((item) => (item.id === dish.id ? { ...item, soldOut: !dish.soldOut } : item)),
      )
      setActionFeedback((current) => ({
        ...current,
        [dish.id]: !dish.soldOut ? 'Habis dijual / Marked sold out' : 'Tersedia / Marked available',
      }))
    } catch (error) {
      console.error('[owner] Failed to update sold-out status:', error)
      setActionError('Status habis dijual tidak dapat dikemas kini. / Sold-out status could not be updated.')
    } finally {
      setUpdatingIds((current) => {
        const next = new Set(current)
        next.delete(dish.id)
        return next
      })
    }
  }

  async function toggleHidden(dish: MenuItem) {
    if (!session.restaurant || updatingIds.has(dish.id)) return
    setActionError('')
    setUpdatingIds((current) => new Set(current).add(dish.id))

    try {
      const { data, error } = await createBrowserSupabase()
        .from('menu_items')
        .update({ is_hidden: !dish.isHidden })
        .eq('id', dish.id)
        .eq('restaurant', session.restaurant.name)
        .select('id')
        .maybeSingle()
      if (error) throw error
      if (!data) throw new Error('Dish was not updated for this owner')

      setDishes((current) =>
        current.map((item) => (item.id === dish.id ? { ...item, isHidden: !dish.isHidden } : item)),
      )
      setActionFeedback((current) => ({
        ...current,
        [dish.id]: dish.isHidden ? 'Dipaparkan kepada pelanggan / Shown to customers' : 'Disembunyikan / Hidden from customers',
      }))
    } catch (error) {
      console.error('[owner] Failed to update dish visibility:', error)
      setActionError('Paparan hidangan tidak dapat dikemas kini. / Dish visibility could not be updated.')
    } finally {
      setUpdatingIds((current) => {
        const next = new Set(current)
        next.delete(dish.id)
        return next
      })
    }
  }

  async function savePrice(dish: MenuItem) {
    if (!session.restaurant || updatingIds.has(dish.id)) return
    const draft = priceDrafts[dish.id] ?? ''
    const normalized = draft.trim()
    const price = normalized === '' ? null : Number(normalized)
    if (price !== null && (!Number.isFinite(price) || price < 0)) {
      setActionFeedback((current) => ({ ...current, [dish.id]: 'Masukkan harga sifar atau lebih / Enter a non-negative price' }))
      return
    }

    setActionError('')
    setUpdatingIds((current) => new Set(current).add(dish.id))
    try {
      const { data, error } = await createBrowserSupabase()
        .from('menu_items')
        .update({ price })
        .eq('id', dish.id)
        .eq('restaurant', session.restaurant.name)
        .select('id')
        .maybeSingle()
      if (error) throw error
      if (!data) throw new Error('Dish was not updated for this owner')

      setDishes((current) => current.map((item) => (item.id === dish.id ? { ...item, price } : item)))
      setPriceDrafts((current) => ({ ...current, [dish.id]: price === null ? '' : String(price) }))
      setActionFeedback((current) => ({ ...current, [dish.id]: 'Harga disimpan / Price saved' }))
    } catch (error) {
      console.error('[owner] Failed to update dish price:', error)
      setActionError('Harga tidak dapat dikemas kini. / Price could not be updated.')
    } finally {
      setUpdatingIds((current) => {
        const next = new Set(current)
        next.delete(dish.id)
        return next
      })
    }
  }

  const pageError = session.errorMessage || loadError || actionError

  return (
    <OwnerPageShell
      title="Senarai Hidangan / Dish List"
      restaurantName={session.restaurant?.name ?? 'Menu Bridge'}
      signingOut={session.signingOut}
      onSignOut={session.signOut}
    >
      {pageError && (
        <p role="alert" className="rounded-xl border border-[#EE3F24]/30 bg-[#EE3F24]/10 px-3 py-2.5 text-sm font-semibold text-[#A52715]">
          {pageError}
        </p>
      )}

      {session.status === 'checking' ? (
        <p role="status" className="rounded-xl border border-[#F9A11B]/50 bg-[#FFEFCB] p-4 text-sm font-semibold">
          Mengesahkan sesi pemilik... / Verifying owner session...
        </p>
      ) : session.status === 'authorized' ? (
        <>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm font-medium text-[#023820]/70">
              Urus hidangan restoran anda / Manage your restaurant dishes
            </p>
            <Link
              href="/owner/dishes/new"
              className="flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#EE3F24] px-4 py-2.5 text-sm font-extrabold text-[#FFEFCB] shadow-md transition hover:bg-[#D9341D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F9A11B]"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Tambah Hidangan / Add Dish
            </Link>
          </div>

          <div className="flex flex-col gap-3 rounded-2xl border border-[#F9A11B]/40 bg-white/50 p-3">
            <label htmlFor="dish-search" className="sr-only">Cari hidangan / Search dishes</label>
            <input
              id="dish-search"
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Cari hidangan / Search dishes"
              className="min-h-11 w-full rounded-xl border border-[#F9A11B]/50 bg-white px-3 py-2 text-sm font-medium outline-none focus:border-[#EE3F24] focus:ring-2 focus:ring-[#F9A11B]/40"
            />
            <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by category">
              <button
                type="button"
                aria-pressed={categoryFilter === 'all'}
                onClick={() => setCategoryFilter('all')}
                className={`min-h-10 rounded-full border px-3 py-1.5 text-xs font-bold ${
                  categoryFilter === 'all' ? 'border-[#023820] bg-[#023820] text-white' : 'border-[#023820]/20 bg-white/70'
                }`}
              >
                Semua / All
              </button>
              {CATEGORY_ORDER.map((category) => (
                <button
                  key={category}
                  type="button"
                  aria-pressed={categoryFilter === category}
                  onClick={() => setCategoryFilter(category)}
                  className={`min-h-10 rounded-full border px-3 py-1.5 text-xs font-bold ${
                    categoryFilter === category ? 'border-[#023820] bg-[#023820] text-white' : 'border-[#023820]/20 bg-white/70'
                  }`}
                >
                  {CATEGORY_LABELS[category]}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div role="status" className="rounded-xl border border-[#F9A11B]/50 bg-[#FFEFCB] p-4 text-sm font-semibold">
              Memuatkan hidangan... / Loading dishes...
            </div>
          ) : dishes.length === 0 ? (
            <div className="rounded-2xl border-2 border-dashed border-[#023820]/20 bg-white/40 px-5 py-10 text-center">
              <p className="font-extrabold">Tiada hidangan lagi / No dishes yet</p>
              <p className="mt-1 text-sm text-[#023820]/65">
                Tambah hidangan pertama anda / Add your first dish
              </p>
            </div>
          ) : filteredDishes.length === 0 ? (
            <p className="rounded-xl border border-[#023820]/10 bg-white/50 p-4 text-sm font-semibold">
              Tiada hidangan sepadan / No matching dishes
            </p>
          ) : (
            <div className="flex flex-col gap-5">
              {groups.map((group) => (
                <section key={group.categoryId} className="flex flex-col gap-2.5">
                  <h2 className="border-b border-[#023820]/10 pb-1 text-base font-black">{group.label}</h2>
                  <ul className="flex flex-col gap-2.5">
                    {group.dishes.map((dish) => {
                      const missingTranslation =
                        !dish.descriptions.en?.trim() || !dish.descriptions.zh?.trim()
                      const priceText =
                        dish.price === null
                          ? dish.priceNote && dish.priceNote.toUpperCase() !== 'TBA'
                            ? dish.priceNote
                            : 'Harga belum ditetapkan / Price TBA'
                          : formatPrice(dish.price)

                      return (
                        <li key={dish.id}>
                          <article className="rounded-2xl border border-[#F9A11B]/45 bg-[#FFEFCB] p-3.5 shadow-sm">
                            <div className="flex items-start justify-between gap-3">
                              <Link
                                href={`/owner/dishes/${encodeURIComponent(dish.id)}`}
                                className="flex min-w-0 flex-1 items-start gap-3 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EE3F24]"
                              >
                                <DishImage imageUrl={dish.image} alt={dish.name} className="h-14 w-14" />
                                <div className="min-w-0">
                                  <h3 className="break-words text-base font-black leading-snug">{dish.name}</h3>
                                  <p className="mt-1 text-sm font-extrabold text-[#EE3F24]">{priceText}</p>
                                  {typeof dish.takeawayPrice === 'number' && (
                                    <p className="mt-0.5 text-xs font-semibold text-[#023820]/70">
                                      Bungkus / Takeaway: RM {dish.takeawayPrice.toFixed(2)}
                                    </p>
                                  )}
                                  <div className="mt-2 flex flex-wrap gap-1.5">
                                    {missingTranslation && (
                                      <span className="rounded-full border border-[#F9A11B]/60 bg-white/65 px-2 py-1 text-[10px] font-bold text-[#794B00]">
                                        Bahasa Melayu sahaja / Malay only
                                      </span>
                                    )}
                                    {dish.vegetarian && (
                                      <span className="rounded-full bg-[#023820]/10 px-2 py-1 text-[10px] font-bold">
                                        Sayur / Vegetarian
                                      </span>
                                    )}
                                    {dish.spiceLevel !== undefined && dish.spiceLevel > 0 && (
                                      <span className="rounded-full bg-[#EE3F24]/10 px-2 py-1 text-[10px] font-bold text-[#A52715]">
                                        Pedas / Spice: {dish.spiceLevel}/3
                                      </span>
                                    )}
                                  </div>
                                </div>
                              </Link>

                              <div className="flex shrink-0 flex-col gap-2">
                                <button
                                  type="button"
                                  role="switch"
                                  aria-checked={dish.soldOut}
                                  aria-label={`${dish.name}: Habis / Sold Out`}
                                  disabled={updatingIds.has(dish.id)}
                                  onClick={() => void toggleSoldOut(dish)}
                                  className="flex min-h-11 flex-col items-center justify-center gap-1 rounded-xl border border-[#023820]/10 bg-white/65 px-2.5 py-1 text-[10px] font-bold disabled:opacity-60"
                                >
                                  <span>Habis / Sold Out</span>
                                  <span className="flex items-center gap-1.5">
                                    <span className={`relative h-5 w-9 rounded-full transition ${dish.soldOut ? 'bg-[#EE3F24]' : 'bg-[#023820]/25'}`}>
                                      <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition ${dish.soldOut ? 'left-[18px]' : 'left-0.5'}`} />
                                    </span>
                                    <span className={dish.soldOut ? 'text-[#EE3F24]' : 'text-[#023820]/65'}>
                                      {dish.soldOut ? 'Ya / On' : 'Tidak / Off'}
                                    </span>
                                  </span>
                                </button>
                                <button
                                  type="button"
                                  role="switch"
                                  aria-checked={dish.isHidden}
                                  aria-label={`${dish.name}: Hide from customers`}
                                  disabled={updatingIds.has(dish.id)}
                                  onClick={() => void toggleHidden(dish)}
                                  className="min-h-11 rounded-xl border border-[#023820]/10 bg-white/65 px-2.5 py-1 text-[10px] font-bold disabled:opacity-60"
                                >
                                  {dish.isHidden ? 'Tunjuk / Show' : 'Sembunyi / Hide'}
                                </button>
                              </div>
                            </div>
                            {dish.isHidden && (
                              <p className="mt-2 text-xs font-extrabold text-[#A52715]">
                                Disembunyikan daripada pelanggan / Hidden from customers
                              </p>
                            )}
                            <div className="mt-3 flex flex-wrap items-end gap-2 border-t border-[#023820]/10 pt-3">
                              <label htmlFor={`price-${dish.id}`} className="flex min-w-32 flex-1 flex-col gap-1 text-xs font-bold">
                                Harga RM / Price RM
                                <input
                                  id={`price-${dish.id}`}
                                  type="number"
                                  min="0"
                                  step="0.01"
                                  value={priceDrafts[dish.id] ?? ''}
                                  onChange={(event) => {
                                    setPriceDrafts((current) => ({ ...current, [dish.id]: event.target.value }))
                                    setActionFeedback((current) => ({ ...current, [dish.id]: '' }))
                                  }}
                                  placeholder="TBA"
                                  className="min-h-10 rounded-lg border border-[#F9A11B]/50 bg-white px-2.5 text-sm font-semibold outline-none focus:border-[#EE3F24] focus:ring-2 focus:ring-[#F9A11B]/40"
                                />
                              </label>
                              <button
                                type="button"
                                disabled={updatingIds.has(dish.id)}
                                onClick={() => void savePrice(dish)}
                                className="min-h-10 rounded-lg bg-[#023820] px-3 text-xs font-extrabold text-white disabled:opacity-60"
                              >
                                Simpan harga / Save price
                              </button>
                              {actionFeedback[dish.id] && (
                                <p role="status" className="w-full text-xs font-bold text-[#023820]">
                                  {actionFeedback[dish.id]}
                                </p>
                              )}
                            </div>
                          </article>
                        </li>
                      )
                    })}
                  </ul>
                </section>
              ))}
            </div>
          )}
        </>
      ) : null}
    </OwnerPageShell>
  )
}
