'use client'

import { useCallback, useEffect, useState } from 'react'
import type { Lang } from '@/lib/menu-data'

const LANGUAGE_STORAGE_KEY = 'menu_language'

function isLang(value: string | null): value is Lang {
  return value === 'en' || value === 'bm' || value === 'zh'
}

function updateLanguageInUrl(lang: Lang) {
  const url = new URL(window.location.href)
  if (url.searchParams.get('lang') === lang) return
  url.searchParams.set('lang', lang)
  window.history.replaceState(window.history.state, '', `${url.pathname}${url.search}${url.hash}`)
}

export function useMenuLanguage(initialLang: Lang = 'en') {
  const [lang, setLang] = useState<Lang>(initialLang)

  useEffect(() => {
    const queryLang = new URLSearchParams(window.location.search).get('lang')
    const storedLang = window.localStorage.getItem(LANGUAGE_STORAGE_KEY)
    const selectedLang = isLang(queryLang) ? queryLang : isLang(storedLang) ? storedLang : initialLang

    setLang(selectedLang)
    window.localStorage.setItem(LANGUAGE_STORAGE_KEY, selectedLang)
    updateLanguageInUrl(selectedLang)

    const onStorage = (event: StorageEvent) => {
      if (event.key !== LANGUAGE_STORAGE_KEY || !isLang(event.newValue)) return
      setLang(event.newValue)
      updateLanguageInUrl(event.newValue)
    }

    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [initialLang])

  const changeLang = useCallback((nextLang: Lang) => {
    setLang(nextLang)
    window.localStorage.setItem(LANGUAGE_STORAGE_KEY, nextLang)
    updateLanguageInUrl(nextLang)
  }, [])

  return [lang, changeLang] as const
}
