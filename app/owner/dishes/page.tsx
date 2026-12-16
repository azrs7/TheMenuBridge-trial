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
        if (active) setDishes((data ?? []).map(mapMenuRow))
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

  const groups = useMemo(
    () =>
      CATEGORY_ORDER.map((categoryId) => ({
        categoryId,
        label: CATEGORY_LABELS[categoryId],
        dishes: dishes.filter((dish) => dish.categoryId === categoryId),
      })).filter((group) => group.dishes.length > 0),
    [dishes],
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

                              <button
                                type="button"
                                role="switch"
                                aria-checked={dish.soldOut}
                                aria-label={`${dish.name}: Habis / Sold Out`}
                                disabled={updatingIds.has(dish.id)}
                                onClick={() => void toggleSoldOut(dish)}
                                className="flex min-h-11 shrink-0 flex-col items-center justify-center gap-1 rounded-xl border border-[#023820]/10 bg-white/65 px-2.5 py-1 text-[10px] font-bold disabled:opacity-60"
                              >
                                <span>Habis / Sold Out</span>
                                <span className="flex items-center gap-1.5">
                                  <span
                                    className={`relative h-5 w-9 rounded-full transition ${
                                      dish.soldOut ? 'bg-[#EE3F24]' : 'bg-[#023820]/25'
                                    }`}
                                  >
                                    <span
                                      className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition ${
                                        dish.soldOut ? 'left-[18px]' : 'left-0.5'
                                      }`}
                                    />
                                  </span>
                                  <span className={dish.soldOut ? 'text-[#EE3F24]' : 'text-[#023820]/65'}>
                                    {dish.soldOut ? 'Ya / On' : 'Tidak / Off'}
                                  </span>
                                </span>
                              </button>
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
