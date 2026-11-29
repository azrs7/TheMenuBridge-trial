export type Lang = 'en' | 'bm' | 'zh'

export type CategoryId =
  | 'all'
  | 'roti'
  | 'rice'
  | 'noodles'
  | 'mains'
  | 'soups'
  | 'vegetables'
  | 'beverages'
  | 'others'

export type Translation = {
  tableInfo: string
  tableInfoNoTable: string
  tagline: string
  searchPlaceholder: string
  bannerText: string
  categoriesHeader: string
  allMenu: string
  allMenuDesc: string
  itemsCount: string
  emptyTitle: string
  emptyDesc: string
  callStaff: string
  toastStaff: string
  toastStaffNoTable: string
  descHeading: string
  noDescription: string
  prepTitle: string
  prepVal: string
  categoryTitle: string
  allergensTitle: string
  soldOut: string
  priceTba: string
  viewDetails: string
  categories: Record<CategoryId, string>
  viewOrder: string
  cartTitle: string
  cartEmpty: string
  cartTotal: string
  cartClear: string
  cartClose: string
  cartAddButton: string
  cartAddedToast: string
}

export type MenuItem = {
  id: string
  categoryId: Exclude<CategoryId, 'all'>
  /** Original free-text category from Supabase, shown for context because dish names repeat across categories. */
  category: string
  //original name
  name: string
  //translated name
  name_en: string| null
  name_zh: string| null
  price: number | null
  priceOption: { label: string; price: number } | null
  priceNote: string | null
  descriptions: Record<Lang, string | null>
  halal: string | null
  allergens: string | null
  image: string
  soldOut: boolean
}

export type Restaurant = { slug: string; restaurant: string }

export const LANGUAGES: { code: Lang; label: string }[] = [
  { code: 'en', label: 'EN' },
  { code: 'bm', label: 'BM' },
  { code: 'zh', label: '中文' },
]

export const CATEGORY_ORDER: Exclude<CategoryId, 'all'>[] = [
  'roti',
  'rice',
  'noodles',
  'mains',
  'soups',
  'vegetables',
  'beverages',
  'others',
]

export const TRANSLATIONS: Record<Lang, Translation> = {
  en: {
    tableInfo: 'Table {table} • Dine-in',
    tableInfoNoTable: 'Dine-in',
    tagline: 'Scan • Browse • Savour Authentic Delights',
    searchPlaceholder: 'Search food or beverage...',
    bannerText: 'Fresh Malaysian specialties served daily with love!',
    categoriesHeader: 'Categories',
    allMenu: 'All Menu',
    allMenuDesc: 'Browse our full menu selections',
    itemsCount: '{count} items',
    emptyTitle: 'No matching dishes found',
    emptyDesc: 'Try searching with another keyword or pick a category on the left.',
    callStaff: 'Call Staff',
    toastStaff: 'Staff has been notified for Table {table}!',
    toastStaffNoTable: 'Staff has been notified!',
    descHeading: 'Dish Description',
    noDescription: 'Description not available yet.',
    prepTitle: 'Preparation',
    prepVal: 'Cooked Fresh to Order',
    categoryTitle: 'Category',
    allergensTitle: 'Allergens & Ingredients',
    soldOut: 'Sold Out',
    priceTba: 'Price TBA',
    viewDetails: 'Tap for details',
    categories: {
      all: 'All Menu',
      roti: 'Roti & Breads',
      rice: 'Rice',
      noodles: 'Noodles',
      mains: 'Mains',
      soups: 'Soups & Tomyam',
      vegetables: 'Vegetables',
      beverages: 'Beverages',
      others: 'Others',
    },
    viewOrder: 'View Order',
    cartTitle: 'My Order',
    cartEmpty: 'Your cart is empty',
    cartTotal: 'Total',
    cartClear: 'Clear',
    cartClose: 'Close & Show Staff',
    cartAddButton: 'Add to Cart',
    cartAddedToast: 'Added to cart!',
  },
  bm: {
    tableInfo: 'Meja {table} • Makan Sini',
    tableInfoNoTable: 'Makan Sini',
    tagline: 'Imbas • Pilih • Nikmati Hidangan Asli',
    searchPlaceholder: 'Cari makanan atau minuman...',
    bannerText: 'Hidangan istimewa Malaysia segar setiap hari!',
    categoriesHeader: 'Kategori',
    allMenu: 'Semua Menu',
    allMenuDesc: 'Lihat pilihan menu lengkap kami',
    itemsCount: '{count} hidangan',
    emptyTitle: 'Tiada hidangan dijumpai',
    emptyDesc: 'Cuba kata kunci lain atau pilih kategori di sebelah kiri.',
    callStaff: 'Panggil Pelayan',
    toastStaff: 'Pelayan telah dimaklumkan untuk Meja {table}!',
    toastStaffNoTable: 'Pelayan telah dimaklumkan!',
    descHeading: 'Penerangan Hidangan',
    noDescription: 'Penerangan belum tersedia.',
    prepTitle: 'Penyediaan',
    prepVal: 'Dimasak Segar Mengikut Pesanan',
    categoryTitle: 'Kategori',
    allergensTitle: 'Alergen & Bahan',
    soldOut: 'Habis Dijual',
    priceTba: 'Harga Belum Ditetapkan',
    viewDetails: 'Sentuh untuk butiran',
    categories: {
      all: 'Semua Menu',
      roti: 'Roti',
      rice: 'Nasi',
      noodles: 'Mee',
      mains: 'Lauk Utama',
      soups: 'Sup & Tomyam',
      vegetables: 'Sayur',
      beverages: 'Minuman',
      others: 'Lain-lain',
    },
    viewOrder: 'Lihat Pesanan',
    cartTitle: 'Pesanan Saya',
    cartEmpty: 'Troli anda kosong',
    cartTotal: 'Jumlah',
    cartClear: 'Kosongkan',
    cartClose: 'Tutup & Tunjuk Pelayan',
    cartAddButton: 'Tambah ke Troli',
    cartAddedToast: 'Ditambah ke troli!',
  },
  zh: {
    tableInfo: '{table}号桌 • 堂食',
    tableInfoNoTable: '堂食',
    tagline: '扫码点阅 • 品味地道大马风味',
    searchPlaceholder: '搜索美食或饮品...',
    bannerText: '每日现做正宗特色美食，热情呈献！',
    categoriesHeader: '菜品分类',
    allMenu: '全部菜单',
    allMenuDesc: '浏览我们精心备办的完整菜单',
    itemsCount: '{count} 道餐品',
    emptyTitle: '未找到相关菜品',
    emptyDesc: '请尝试输入其他关键词，或在左侧选择对应分类。',
    callStaff: '呼叫服务员',
    toastStaff: '已为您通知服务员前往 {table}号桌！',
    toastStaffNoTable: '已为您通知服务员！',
    descHeading: '菜品介绍',
    noDescription: '暂无菜品介绍。',
    prepTitle: '制作方式',
    prepVal: '现点现做 • 热腾出炉',
    categoryTitle: '分类',
    allergensTitle: '过敏原与成分',
    soldOut: '已售罄',
    priceTba: '价格待定',
    viewDetails: '点击查看详情',
    categories: {
      all: '全部菜单',
      roti: '印度煎饼',
      rice: '饭类精选',
      noodles: '面食特选',
      mains: '招牌主菜',
      soups: '汤类与冬阴功',
      vegetables: '蔬菜',
      beverages: '特色饮品',
      others: '其他',
    },
    viewOrder: '查看订单',
    cartTitle: '我的订单',
    cartEmpty: '购物车是空的',
    cartTotal: '总计',
    cartClear: '清空',
    cartClose: '关闭并展示给服务员',
    cartAddButton: '加入订单',
    cartAddedToast: '已加入订单！',
  },
}

export function formatPrice(price: number) {
  return `RM ${price.toFixed(2)}`
}

export function getPrimaryPrice(item: MenuItem, t: Translation) {
  if (item.price !== null) return formatPrice(item.price)
  return item.priceNote && item.priceNote.toUpperCase() !== 'TBA' ? item.priceNote : t.priceTba
}

export function getOptionPrice(item: MenuItem) {
  if (!item.priceOption || item.priceOption.price === item.price) return null
  return `${item.priceOption.label} ${formatPrice(item.priceOption.price)}`
}

/** Chinese falls back to English (then BM) until `desc_zh` is populated in Supabase. */
export function getDescription(item: MenuItem, lang: Lang) {
  const { en, bm, zh } = item.descriptions
  if (lang === 'zh') return zh || en || bm || ''
  if (lang === 'bm') return bm || en || ''
  return en || bm || ''
}

export function fillTemplate(template: string, values: Record<string, string>) {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => values[key] ?? '')
}
