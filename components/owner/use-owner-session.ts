'use client'

import { useCallback, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { getOwnerRestaurant, type OwnerRestaurant } from '@/lib/owner-auth'
import { createBrowserSupabase } from '@/lib/supabase/client'

type Status = 'checking' | 'authorized' | 'error'

export function useOwnerSession() {
  const router = useRouter()
  const [status, setStatus] = useState<Status>('checking')
  const [restaurant, setRestaurant] = useState<OwnerRestaurant | null>(null)
  const [errorMessage, setErrorMessage] = useState('')
  const [signingOut, setSigningOut] = useState(false)

  useEffect(() => {
    let active = true

    async function verifyOwner() {
      try {
        const supabase = createBrowserSupabase()
        const { data, error } = await supabase.auth.getUser()
        if (!active) return

        if (error || !data.user) {
          router.replace('/owner/login')
          return
        }

        const owner = getOwnerRestaurant(data.user.email)
        if (!owner) {
          await supabase.auth.signOut()
          if (active) router.replace('/owner/login')
          return
        }

        setRestaurant(owner)
        setStatus('authorized')
      } catch (error) {
        console.error('[owner] Failed to verify owner session:', error)
        if (active) {
          setStatus('error')
          setErrorMessage('Sesi pemilik tidak dapat disahkan. / Owner session could not be verified.')
        }
      }
    }

    void verifyOwner()
    return () => {
      active = false
    }
  }, [router])

  const signOut = useCallback(async () => {
    setErrorMessage('')
    setSigningOut(true)

    try {
      const { error } = await createBrowserSupabase().auth.signOut()
      if (error) {
        setErrorMessage('Log keluar tidak berjaya. Cuba lagi. / Log out failed. Please try again.')
        return
      }

      router.replace('/owner/login')
      router.refresh()
    } catch (error) {
      console.error('[owner] Failed to sign out:', error)
      setErrorMessage('Log keluar tidak tersedia buat masa ini. / Log out is unavailable right now.')
    } finally {
      setSigningOut(false)
    }
  }, [router])

  return { status, restaurant, errorMessage, signingOut, signOut }
}
