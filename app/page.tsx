import { MenuApp } from '@/components/menu/menu-app'
import { MenuStatus } from '@/components/menu/menu-status'
import { loadMenu } from '@/lib/menu-repository'
import type { Lang } from '@/lib/menu-data'

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>

function first(param: string | string[] | undefined): string | undefined {
  if (Array.isArray(param)) return param[0]
  return param
}

function getLang(value: string | undefined): Lang | undefined {
  return value === 'en' || value === 'bm' || value === 'zh' ? value : undefined
}

function getTableNumber(value: string | undefined): string | undefined {
  const tableNumber = value?.trim()
  return tableNumber || undefined
}

export default async function Page({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams
  const slug = first(params.restaurant) 
  const lang = getLang(first(params.lang))
  const tableNumber = getTableNumber(first(params.table))
  
  const result = await loadMenu(slug)

  switch (result.status) {
    case 'ok':
      return (
        <MenuApp
          restaurant={result.restaurant}
          items={result.items}
          initialLang={lang}
          tableNumber={tableNumber}
        />
      )
    case 'missing-restaurant':
      return <MenuStatus title="Invalid menu link" message="Please scan the QR code on your table again." />
    case 'not-found':
      return <MenuStatus title="Restaurant not found" message="This menu link is invalid. Please scan the QR code again." />
    default:
      return <MenuStatus title="Menu temporarily unavailable" message="Please try again in a moment." />
  }
}
