import 'server-only'
import { createServerSupabase } from './supabase/server'
import { MENU_ITEM_COLUMNS, mapMenuRow, slugify, type MenuItemRow } from './menu-mapper'
import { CATEGORY_ORDER, type MenuItem, type Restaurant } from './menu-data'

export type MenuResult =
  | { status: 'ok'; restaurant: Restaurant; items: MenuItem[] }
  | { status: 'missing-restaurant'; restaurants: Restaurant[] }
  | { status: 'not-found'; slug: string; restaurants: Restaurant[] }
  | { status: 'error' }

type Supabase = ReturnType<typeof createServerSupabase>

async function listRestaurants(supabase: Supabase): Promise<Restaurant[]> {
  const { data, error } = await supabase.from('restaurants').select('slug,name').order('name')
  if (error) throw error
  const fromTable = (data ?? []).filter((r): r is Restaurant => Boolean(r.slug && r.name))
  if (fromTable.length > 0) return fromTable

  // `restaurants` currently returns no rows to the publishable key (RLS), so derive
  // the list from the real restaurant names referenced by menu_items instead.
  const { data: rows, error: rowsError } = await supabase.from('menu_items').select('restaurant')
  if (rowsError) throw rowsError
  const names = [...new Set((rows ?? []).map((r) => r.restaurant?.trim()).filter(Boolean) as string[])].sort()
  return names.map((name) => ({ slug: slugify(name), name }))
}

function matchRestaurant(restaurants: Restaurant[], slug: string) {
  const target = slugify(slug)
  return (
    restaurants.find((r) => r.slug === target) ??
    restaurants.find((r) => slugify(r.name) === target) ??
    // Allows short slugs such as "vargina-corner" for "Restoran Vargina Corner".
    restaurants.find((r) => slugify(r.name).endsWith(`-${target}`))
  )
}

export async function loadMenu(slug: string | null): Promise<MenuResult> {
  try {
    const supabase = createServerSupabase()
    const restaurants = await listRestaurants(supabase)
    if (!slug) return { status: 'missing-restaurant', restaurants }

    const match = matchRestaurant(restaurants, slug)
    if (!match) return { status: 'not-found', slug, restaurants }
    const restaurant = { slug, name: match.name }

    const { data, error } = await supabase
      .from('menu_items')
      .select(MENU_ITEM_COLUMNS)
      .eq('restaurant', match.name)
      .returns<MenuItemRow[]>()
    if (error) throw error

    const items = (data ?? []).map(mapMenuRow)
    items.sort((a, b) => CATEGORY_ORDER.indexOf(a.categoryId) - CATEGORY_ORDER.indexOf(b.categoryId))
    return { status: 'ok', restaurant, items }
  } catch (error) {
    console.error('[menu] Failed to load menu from Supabase:', error)
    return { status: 'error' }
  }
}
