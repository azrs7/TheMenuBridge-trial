'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { DishForm } from '@/components/owner/dish-form'
import { OwnerPageShell } from '@/components/owner/owner-page-shell'
import { useOwnerSession } from '@/components/owner/use-owner-session'
import { createBrowserSupabase } from '@/lib/supabase/client'
import { MENU_ITEM_COLUMNS, type MenuItemRow } from '@/lib/menu-mapper'
import type { OwnerDishUpdatePayload } from '@/lib/owner-dish-form'

export default function EditOwnerDishPage() {
  const params = useParams<{ id: string }>()
  const dishId = params.id
  const router = useRouter()
  const session = useOwnerSession()
  const [dish, setDish] = useState<MenuItemRow | null>(null)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')

  useEffect(() => {
    const restaurantName = session.restaurant?.name
    if (session.status !== 'authorized' || !restaurantName) return
    let active = true

    async function loadDish() {
      setLoading(true)
      setLoadError('')
      try {
        const { data, error } = await createBrowserSupabase()
          .from('menu_items')
          .select(MENU_ITEM_COLUMNS)
          .eq('id', dishId)
          .eq('restaurant', restaurantName)
          .returns<MenuItemRow>()
          .maybeSingle()
        if (error) throw error
        if (!data) {
          if (active) setLoadError('Hidangan tidak ditemui atau tiada akses. / Dish not found or access denied.')
          return
        }
        if (active) setDish(data)
      } catch (error) {
        console.error('[owner] Failed to load dish:', error)
        if (active) setLoadError('Hidangan tidak dapat dimuatkan. / The dish could not be loaded.')
      } finally {
        if (active) setLoading(false)
      }
    }

    void loadDish()
    return () => {
      active = false
    }
  }, [dishId, session.restaurant?.name, session.status])

  async function saveDish(payload: OwnerDishUpdatePayload) {
    if (!session.restaurant) throw new Error('Owner restaurant is unavailable')

    const { data, error } = await createBrowserSupabase()
      .from('menu_items')
      .update(payload)
      .eq('id', dishId)
      .eq('restaurant', session.restaurant.name)
      .select('id')
      .maybeSingle()
    if (error) throw error
    if (!data) throw new Error('Dish was not updated for this owner')

    router.push('/owner/dishes')
    router.refresh()
  }

  async function deleteDish() {
    if (!session.restaurant) throw new Error('Owner restaurant is unavailable')

    const { data, error } = await createBrowserSupabase()
      .from('menu_items')
      .delete()
      .eq('id', dishId)
      .eq('restaurant', session.restaurant.name)
      .select('id')
      .maybeSingle()
    if (error) throw error
    if (!data) throw new Error('Dish was not deleted for this owner')

    router.push('/owner/dishes')
    router.refresh()
  }

  const errorMessage = session.errorMessage || loadError

  return (
    <OwnerPageShell
      title="Edit hidangan / Edit dish"
      restaurantName={session.restaurant?.name ?? 'Menu Bridge'}
      signingOut={session.signingOut}
      onSignOut={session.signOut}
    >
      {errorMessage && (
        <p role="alert" className="rounded-xl border border-[#EE3F24]/30 bg-[#EE3F24]/10 px-3 py-2.5 text-sm font-semibold text-[#A52715]">
          {errorMessage}
        </p>
      )}

      {session.status === 'checking' ? (
        <p role="status" className="rounded-xl border border-[#F9A11B]/50 bg-[#FFEFCB] p-4 text-sm font-semibold">
          Mengesahkan sesi pemilik... / Verifying owner session...
        </p>
      ) : session.status === 'authorized' && loading ? (
        <p role="status" className="rounded-xl border border-[#F9A11B]/50 bg-[#FFEFCB] p-4 text-sm font-semibold">
          Memuatkan hidangan... / Loading dish...
        </p>
      ) : session.status === 'authorized' && session.restaurant && dish ? (
        <DishForm
          key={dish.id}
          mode="edit"
          restaurantName={session.restaurant.name}
          initialDish={dish}
          onSave={saveDish}
          onDelete={deleteDish}
        />
      ) : null}
    </OwnerPageShell>
  )
}
