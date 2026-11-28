import 'server-only'
import { createServerSupabase } from './supabase/server'
import { MENU_ITEM_COLUMNS, mapMenuRow, type MenuItemRow } from './menu-mapper'
import { CATEGORY_ORDER, type MenuItem, type Restaurant } from './menu-data'

export type MenuResult =
  | { status: 'ok'; restaurant: Restaurant; items: MenuItem[] }
  | { status: 'missing-restaurant' }
  | { status: 'not-found'; slug: string }
  | { status: 'error' }

export async function loadMenu(slug: string | undefined): Promise<MenuResult> {
  try {
    if (!slug) {
      return { status: 'missing-restaurant' }
    }

    const supabase = createServerSupabase()

    // restaurant inquiries
    const { data: restaurant, error: restaurantError } = await supabase
      .from('restaurants')
      .select('*')
      .eq('slug', slug)
      .single()
    if (restaurantError || !restaurant) {
      console.error('Errors:', restaurantError)
      return { status: 'not-found', slug }
    }

    // menu inquiries
    const { data, error } = await supabase
      .from('menu_items')
      .select(MENU_ITEM_COLUMNS)
      .eq('restaurant', restaurant.restaurant)
      .returns<MenuItemRow[]>()
    if (error) throw error

    const items = (data ?? []).map(mapMenuRow)
    items.sort((a, b) => CATEGORY_ORDER.indexOf(a.categoryId) - CATEGORY_ORDER.indexOf(b.categoryId))

    // return
    return {
      status: 'ok',
      restaurant: { slug: restaurant.slug, name: restaurant.restaurant },
      items,
    }
  } catch (error) {
    console.error('[menu] Failed to load menu from Supabase:', error)
    return { status: 'error' }
    
    throw new Error(`真实错误原因是: ${error?.message || '未知错误，请检查Vercel环境变量'}`)
  }
}