import { OwnerLoginForm } from './owner-login-form'

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>

function first(param: string | string[] | undefined): string | undefined {
  if (Array.isArray(param)) return param[0]
  return param
}

export default async function Page({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams
  return <OwnerLoginForm restaurantSlug={first(params.restaurant) ?? ''} />
}
