'use client'

import { useRouter } from 'next/navigation'
import { DishForm } from '@/components/owner/dish-form'
import { OwnerPageShell } from '@/components/owner/owner-page-shell'
import { useOwnerSession } from '@/components/owner/use-owner-session'
import { createBrowserSupabase } from '@/lib/supabase/client'
import type { OwnerDishPayload } from '@/lib/owner-dish-form'

export default function NewOwnerDishPage() {
  const router = useRouter()
  const session = useOwnerSession()

  async function addDish(payload: OwnerDishPayload) {
    if (!session.restaurant) throw new Error('Owner restaurant is unavailable')

    const { data, error } = await createBrowserSupabase()
      .from('menu_items')
      .insert(payload)
      .select('id')
      .single()
    if (error) throw error
    if (!data) throw new Error('Dish was not created')

    router.push('/owner/dishes')
    router.refresh()
  }

  return (
    <OwnerPageShell
      title="Tambah hidangan / Add dish"
      restaurantName={session.restaurant?.name ?? 'Menu Bridge'}
      signingOut={session.signingOut}
      onSignOut={session.signOut}
    >
      {session.errorMessage && (
        <p role="alert" className="rounded-xl border border-[#EE3F24]/30 bg-[#EE3F24]/10 px-3 py-2.5 text-sm font-semibold text-[#A52715]">
          {session.errorMessage}
        </p>
      )}

      {session.status === 'checking' ? (
        <p role="status" className="rounded-xl border border-[#F9A11B]/50 bg-[#FFEFCB] p-4 text-sm font-semibold">
          Mengesahkan sesi pemilik... / Verifying owner session...
        </p>
      ) : session.status === 'authorized' && session.restaurant ? (
        <DishForm
          mode="add"
          restaurantName={session.restaurant.name}
          onSave={addDish}
        />
      ) : null}
    </OwnerPageShell>
  )
}
