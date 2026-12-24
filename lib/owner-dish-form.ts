import type { MenuItemRow } from './menu-mapper'
import { readMenuItemMetadata, writeMenuItemMetadata } from './menu-item-metadata'

export const DISH_CATEGORIES = [
  { value: 'Roti', label: 'Roti / Bread' },
  { value: 'Nasi', label: 'Nasi / Rice' },
  { value: 'Mee', label: 'Mee / Noodles' },
  { value: 'Mains', label: 'Lauk / Mains' },
  { value: 'Sup', label: 'Sup / Soups' },
  { value: 'Sayur', label: 'Sayur / Vegetables' },
  { value: 'Minuman', label: 'Minuman / Beverages' },
  { value: 'Lain-lain', label: 'Lain-lain / Others' },
] as const

export const CONTAINS_OPTIONS = [
  { key: 'seafood', bm: 'Makanan laut', en: 'Seafood', zh: '海鲜' },
  { key: 'nuts', bm: 'Kacang', en: 'Nuts', zh: '坚果' },
  { key: 'egg', bm: 'Telur', en: 'Egg', zh: '蛋' },
  { key: 'milk', bm: 'Susu', en: 'Milk', zh: '乳制品' },
  { key: 'beef', bm: 'Daging lembu', en: 'Beef', zh: '牛肉' },
] as const

export type ContainsKey = (typeof CONTAINS_OPTIONS)[number]['key']
export type ContainsValues = Record<ContainsKey, boolean>

export type OwnerDishFormValues = {
  dishName: string
  nameEn: string
  nameZh: string
  category: string
  price: string
  priceOption: string
  priceOptionLabelBm: string
  priceOptionLabelEn: string
  priceOptionLabelZh: string
  takeawayPrice: string
  priceNote: string
  photoUrl: string
  spiceLevel: 0 | 1 | 2 | 3
  vegetarian: boolean
  halalTag: string
  contains: ContainsValues
  additionalBm: string
  additionalEn: string
  additionalZh: string
  descriptionBm: string
  descriptionEn: string
  descriptionZh: string
}

export type OwnerDishPayload = Omit<MenuItemRow, 'id' | 'is_hidden'>
export type OwnerDishUpdatePayload = Partial<OwnerDishPayload>

const EMPTY_CONTAINS: ContainsValues = {
  seafood: false,
  nuts: false,
  egg: false,
  milk: false,
  beef: false,
}

export const EMPTY_OWNER_DISH: OwnerDishFormValues = {
  dishName: '',
  nameEn: '',
  nameZh: '',
  category: '',
  price: '',
  priceOption: '',
  priceOptionLabelBm: 'Sejuk',
  priceOptionLabelEn: 'Cold',
  priceOptionLabelZh: '冷',
  takeawayPrice: '',
  priceNote: '',
  photoUrl: '',
  spiceLevel: 0,
  vegetarian: false,
  halalTag: '',
  contains: EMPTY_CONTAINS,
  additionalBm: '',
  additionalEn: '',
  additionalZh: '',
  descriptionBm: '',
  descriptionEn: '',
  descriptionZh: '',
}

const CONTAINS_ALIASES: Record<ContainsKey, string[]> = {
  seafood: ['seafood', 'shellfish', 'makanan laut', 'udang', 'kerang', '海鲜'],
  nuts: ['nuts', 'nut', 'peanut', 'peanuts', 'kacang', '坚果', '花生'],
  egg: ['egg', 'eggs', 'telur', '蛋'],
  milk: ['milk', 'dairy', 'susu', '乳制品', '奶'],
  beef: ['beef', 'daging lembu', '牛肉'],
}

function nullableText(value: string | null): string {
  return value?.trim() ?? ''
}

function priceInput(value: number | string | null): string {
  if (value === null || value === '') return ''
  return String(value)
}

function readContainsFields(fields: Array<string | null>) {
  const contains = { ...EMPTY_CONTAINS }

  fields.forEach((field) => {
    const parts = (field ?? '').split(/[,;|]/).map((part) => part.trim()).filter(Boolean)
    for (const part of parts) {
      const normalized = part.toLowerCase()
      const match = (Object.keys(CONTAINS_ALIASES) as ContainsKey[]).find((key) =>
        CONTAINS_ALIASES[key].some((alias) => normalized === alias),
      )
      if (match) contains[match] = true
    }
  })

  return {
    contains,
    additionalBm: nullableText(fields[0]),
    additionalEn: nullableText(fields[1]),
    additionalZh: nullableText(fields[2]),
  }
}

export function toOwnerDishFormValues(row: MenuItemRow): OwnerDishFormValues {
  const metadata = readMenuItemMetadata(row.price_note)
  const allergenFields = readContainsFields([
    row.allergens_ingredients,
    row.allergens_en,
    row.allergens_zh,
  ])

  return {
    dishName: nullableText(row.dish_name_exact),
    nameEn: nullableText(row.name_en),
    nameZh: nullableText(row.name_zh),
    category: nullableText(row.category),
    price: priceInput(row.price),
    priceOption: priceInput(row.price_option),
    priceOptionLabelBm: nullableText(row.price_option_label) || 'Sejuk',
    priceOptionLabelEn: nullableText(row.price_option_label_en) || 'Cold',
    priceOptionLabelZh: nullableText(row.price_option_label_zh) || '冷',
    takeawayPrice: metadata.takeawayPrice === null ? '' : String(metadata.takeawayPrice),
    priceNote: metadata.priceNote ?? '',
    photoUrl: nullableText(row.photo_url),
    spiceLevel: metadata.spiceLevel,
    vegetarian: metadata.vegetarian,
    halalTag: nullableText(row.halal_tag),
    ...allergenFields,
    descriptionBm: nullableText(row.desc_bm),
    descriptionEn: nullableText(row.desc_en),
    descriptionZh: nullableText(row.desc_zh),
  }
}

function parsePrice(value: string, label: string): number | null {
  const normalized = value.trim()
  if (!normalized) return null

  const price = Number(normalized)
  if (!Number.isFinite(price) || price < 0) {
    throw new Error(`${label} must be a non-negative number`)
  }

  return price
}

function composeAllergens(
  key: 'bm' | 'en' | 'zh',
  contains: ContainsValues,
  additional: string,
): string | null {
  const selected = CONTAINS_OPTIONS.filter((option) => contains[option.key]).map((option) => option[key])
  const extra = additional
    .split(/[,;|]/)
    .map((part) => part.trim())
    .filter(
      (part) =>
        Boolean(part) &&
        !(Object.keys(CONTAINS_ALIASES) as ContainsKey[]).some((containsKey) =>
          CONTAINS_ALIASES[containsKey].some((alias) => part.toLowerCase() === alias),
        ),
    )
  const all = [...extra, ...selected]
  return all.length > 0 ? all.join(', ') : null
}

export function toOwnerDishPayload(
  values: OwnerDishFormValues,
  restaurant: string,
  soldOut = false,
): OwnerDishPayload {
  const price = parsePrice(values.price, 'Price')
  const priceOption = parsePrice(values.priceOption, 'Option price')
  const takeawayPrice = parsePrice(values.takeawayPrice, 'Takeaway price')

  return {
    restaurant,
    category: values.category.trim(),
    dish_name_exact: values.dishName.trim(),
    name_en: values.nameEn.trim() || null,
    name_zh: values.nameZh.trim() || null,
    price,
    price_option: priceOption,
    price_option_label: priceOption === null ? null : values.priceOptionLabelBm.trim() || null,
    price_option_label_en: priceOption === null ? null : values.priceOptionLabelEn.trim() || null,
    price_option_label_zh: priceOption === null ? null : values.priceOptionLabelZh.trim() || null,
    price_note: writeMenuItemMetadata(values.priceNote, {
      spiceLevel: values.spiceLevel,
      vegetarian: values.vegetarian,
      takeawayPrice,
    }),
    halal_tag: values.halalTag.trim() || null,
    allergens_ingredients: composeAllergens('bm', values.contains, values.additionalBm),
    allergens_en: composeAllergens('en', values.contains, values.additionalEn),
    allergens_zh: composeAllergens('zh', values.contains, values.additionalZh),
    desc_bm: values.descriptionBm.trim() || null,
    desc_en: values.descriptionEn.trim() || null,
    desc_zh: values.descriptionZh.trim() || null,
    photo_url: values.photoUrl.trim() || null,
    sold_out: soldOut,
  }
}
