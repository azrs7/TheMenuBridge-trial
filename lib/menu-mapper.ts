import type { CategoryId, MenuItem } from './menu-data'
import { readMenuItemMetadata } from './menu-item-metadata'

export type MenuItemRow = {
  id: string
  restaurant: string | null
  category: string | null
  dish_name_exact: string | null
  name_en: string | null
  name_zh: string | null
  price: number | string | null
  price_option: number | string | null
  price_option_label: string | null
  price_option_label_en: string | null
  price_option_label_zh: string | null
  price_note: string | null
  halal_tag: string | null
  allergens_ingredients: string | null
  allergens_en: string | null
  allergens_zh: string | null
  desc_bm: string | null
  desc_en: string | null
  desc_zh: string | null
  photo_url: string | null
  sold_out: boolean | null
}

export const MENU_ITEM_COLUMNS =
  'id,restaurant,category,dish_name_exact,name_en,name_zh,price,price_option,price_option_label,price_option_label_en,price_option_label_zh,price_note,halal_tag,allergens_ingredients,allergens_en,allergens_zh,desc_bm,desc_en,desc_zh,photo_url,sold_out'

export const PLACEHOLDER_IMAGE = '/images/menu/placeholder.svg'

const CATEGORY_GROUPS: Record<string, Exclude<CategoryId, 'all' | 'others'>> = {
  roti: 'roti',
  bread: 'roti',
  'roti canai': 'roti',
  capati: 'roti',
  naan: 'roti',
  tosai: 'roti',
  thosai: 'roti',
  'bombay toast': 'roti',
  'nasi goreng': 'rice',
  nasi: 'rice',
  rice: 'rice',
  'rice dishes': 'rice',
  'nasi lemak': 'rice',
  'nasi briyani': 'rice',
  'nasi campur': 'rice',
  'mee / bihun / kuey teow': 'noodles',
  mee: 'noodles',
  noodles: 'noodles',
  noodle: 'noodles',
  'mee / bee hoon': 'noodles',
  maggi: 'noodles',
  ayam: 'mains',
  mains: 'mains',
  lauk: 'mains',
  'daging / sotong / udang': 'mains',
  ikan: 'mains',
  telur: 'mains',
  tandoori: 'mains',
  sup: 'soups',
  soups: 'soups',
  tomyam: 'soups',
  sayur: 'vegetables',
  vegetable: 'vegetables',
  vegetables: 'vegetables',
  minuman: 'beverages',
  beverages: 'beverages',
  drinks: 'beverages',
  'minuman special': 'beverages',
  'fresh juice': 'beverages',
  'shake drinks': 'beverages',
}

const MATCHED_IMAGES: Record<string, string> = {
  'NASI LEMAK BIASA': '/images/menu/nasi-lemak.png',
  'NASI GORENG KAMPUNG': '/images/menu/nasi-goreng.png',
  'TEH O AIS LIMAU': '/images/menu/iced-lemon-tea.png',
  'TEH O LEMON': '/images/menu/iced-lemon-tea.png',
  'LEMON': '/images/menu/iced-lemon-tea.png',
  'TEH / KOPI TARIK': '/images/menu/teh-tarik.png',
  'TEH': '/images/menu/teh-tarik.png',
  'CENDOL': '/images/menu/cendol.png',
  'CHAR KWAY TEOW': '/images/menu/char-kway-teow.png',
  'CHICKEN RICE': '/images/menu/chicken-rice.png',
  'CURRY LAKSA': '/images/menu/curry-laksa.png',
  'CURRY PUFF': '/images/menu/curry-puff.png',
  'RENDANG': '/images/menu/rendang.png',
}

const clean = (value: string | null | undefined) => {
  const trimmed = value?.trim()
  return trimmed ? trimmed : null
}

const toNumber = (value: number | string | null) => {
  if (value === null || value === '') return null
  const n = typeof value === 'number' ? value : Number(value)
  return Number.isFinite(n) ? n : null
}

export function groupCategory(category: string | null): Exclude<CategoryId, 'all'> {
  if (!category) return 'others'
  return CATEGORY_GROUPS[category.trim().toLowerCase().replace(/\s+/g, ' ')] ?? 'others'
}

export function mapMenuRow(row: MenuItemRow): MenuItem {
  const name = clean(row.dish_name_exact) ?? '—'
  const name_en = clean(row.name_en) ?? '-'
  const name_zh = clean(row.name_zh) ?? '-'
  const optionPrice = toNumber(row.price_option)
  const photo = clean(row.photo_url)
  const metadata = readMenuItemMetadata(row.price_note)

  return {
    id: row.id,
    categoryId: groupCategory(row.category),
    category: clean(row.category) ?? '',
    name,
    name_en,
    name_zh,
    price: toNumber(row.price),
    priceOption: optionPrice !== null 
      ? { 
          labels: {
            bm: clean(row.price_option_label) ?? '',
            en: clean(row.price_option_label_en) ?? clean(row.price_option_label) ?? '',
            zh: clean(row.price_option_label_zh) ?? clean(row.price_option_label) ?? '',
          },
          price: optionPrice 
        } 
      : null,
    priceNote: metadata.priceNote,
    spiceLevel: metadata.spiceLevel,
    vegetarian: metadata.vegetarian,
    takeawayPrice: metadata.takeawayPrice,
    descriptions: { en: clean(row.desc_en), bm: clean(row.desc_bm), zh: clean(row.desc_zh) },
    halal: clean(row.halal_tag),
    allergens: clean(row.allergens_ingredients),
    allergens_en: clean(row.allergens_en), 
    allergens_zh: clean(row.allergens_zh), 
    image: photo ?? MATCHED_IMAGES[name.toUpperCase()] ?? PLACEHOLDER_IMAGE,
    soldOut: row.sold_out === true,
  }
}
