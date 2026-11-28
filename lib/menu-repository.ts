import 'server-only'
import { createServerSupabase } from './supabase/server'
import { MENU_ITEM_COLUMNS, mapMenuRow, slugify, type MenuItemRow } from './menu-mapper'
import { CATEGORY_ORDER, type MenuItem, type Restaurant } from './menu-data'

export type MenuResult =
  | { status: 'ok'; restaurant: Restaurant; items: MenuItem[] }
  | { status: 'missing-restaurant' }
  | { status: 'not-found'; slug: string }
  | { status: 'error' }

type Supabase = ReturnType<typeof createServerSupabase>

export async function loadMenu(slug: string | null): Promise<MenuResult> {
  try {
    if (!slug) return { status: 'missing-restaurant' }

    const supabase = createServerSupabase(
    
    //restaurant
    const { data: restaurant, error: restaurantError } = await supabase
      .from('restaurants')
      .select('*')
      .eq('slug', slug)
      .single()
    if (restaurantError || !restaurant) {
      return { status: 'not-found', slug }
    }
    
    //menu
    const { data, error } = await supabase
      .from('menu_items')
      .select(MENU_ITEM_COLUMNS)
      .eq('restaurant', restaurant.name)
      .returns<MenuItemRow[]>()
    if (error) throw error

    const items = (data ?? []).map(mapMenuRow)
    items.sort((a, b) => CATEGORY_ORDER.indexOf(a.categoryId) - CATEGORY_ORDER.indexOf(b.categoryId))
    return { status: 'ok', 
    restaurant: { slug: restaurant.slug, name: restaurant.name }, 
    items 
    }
  } catch (error) {
    console.error('[menu] Failed to load menu from Supabase:', error)
    return { status: 'error' }
  }
}
