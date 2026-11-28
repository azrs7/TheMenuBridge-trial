import { MenuApp } from '@/components/menu/menu-app'
import { MenuStatus } from '@/components/menu/menu-status'
import { loadMenu } from '@/lib/menu-repository'

type SearchParams = Promise<{ [key:string]: string | string[] | undefined }>

function first(param: string | string[] | undefined): string | undefined {
  if (Array.isArray(param)) return param[0]
  return param
}

function sanitizeTable(tableStr: string | undefined): string | null {
  if (!tableStr) return null
  const cleaned = tableStr.trim().replace(/[^a-zA-Z0-9-]/g, '')
  return cleaned || null
}

export default async function Page({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams
  const slug = first(params.restaurant)
  const table = sanitizeTable(first(params.table))
  const result = await loadMenu(slug)

  switch (result.status) {
    case 'ok':
      return (
        <MenuApp
          restaurant={result.restaurant}
          items={result.items}
          table={table}
        />
      )

    case 'missing-restaurant':
      return (
        <MenuStatus
          title="Invalid menu link"
          message="Please scan the QR code on your table again, or ask our staff for assistance."
        />
      )

    case 'not-found':
      return (
        <MenuStatus
          title="Restaurant not found"
          message="This menu link is invalid. Please scan the QR code on your table again."
        />
      )

    default:
      return (
        <MenuStatus
          title="Menu temporarily unavailable"
          message="We couldn't load the menu right now. Please try again in a moment, or ask our staff for assistance."
          retryHref={`/?${new URLSearchParams(Object.entries({ restaurant: slug ?? '', table: table ?? '' }).filter(([, v]) => v)).toString()}`}
        />
      )
  }
}
