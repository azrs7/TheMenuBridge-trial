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
  selection: string
  allMenu: string
  allMenuDesc: string
  itemsCount: string
  emptyTitle: string
  emptyDesc: string
  backToMenu: string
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
  cartGuide: string
  chooseNoodles: string
  chooseTemperature: string
  optionHot: string
  optionCold: string
  quantity: string
  addedToOrder: string
  chefPick: string
  resetFilter: string
  nettPriceNote: string
  waveStaffNote: string
}

export type MenuItem = {
  id: string
  categoryId: Exclude<CategoryId, 'all'>
  category: string
  name: string
  name_en: string| null
  name_zh: string| null
  price: number | null
  priceOption: {
    labels: Record<Lang, string>; 
    price: number 
  } | null
  priceNote: string | null
  spiceLevel?: number
  vegetarian?: boolean
  takeawayPrice?: number | null
  descriptions: Record<Lang, string | null>
  halal: string | null
  allergens: string | null
  allergens_en: string | null  
  allergens_zh: string | null
  image: string
  soldOut: boolean
}

export type Restaurant = { slug: string; name: string }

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
    selection: 'selection',
    allMenu: 'All Menu',
    allMenuDesc: 'Browse our full menu selections',
    itemsCount: '{count} items',
    emptyTitle: 'No matching dishes found',
    emptyDesc: 'Try searching with another keyword or pick a category on the left.',
    backToMenu: 'Back To Menu',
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
      soups: 'Soups',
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
    cartGuide: 'This does NOT send an order OR take payment. Please wave to the staff and show this order list.',
    chooseNoodles: 'Choose Noodles',
    chooseTemperature: 'Choose Temperature',
    optionHot: 'Hot',
    optionCold: 'Cold',
    quantity: 'Quantity',
    addedToOrder: 'Added to order!',
    chefPick: "Chef's Pick",
    resetFilter: 'Reset Filter',
    nettPriceNote: 'All prices are nett in Malaysian Ringgit (RM).',
    waveStaffNote: 'Need assistance? Please wave to our floor staff.',
  },
  bm: {
    tableInfo: 'Meja {table} • Makan Sini',
    tableInfoNoTable: 'Makan Sini',
    tagline: 'Imbas • Pilih • Nikmati Hidangan Asli',
    searchPlaceholder: 'Cari makanan atau minuman...',
    bannerText: 'Hidangan istimewa Malaysia segar setiap hari!',
    categoriesHeader: 'Kategori',
    selection:'Pilihan',
    allMenu: 'Semua Menu',
    allMenuDesc: 'Lihat pilihan menu lengkap kami',
    itemsCount: '{count} hidangan',
    emptyTitle: 'Tiada hidangan dijumpai',
    emptyDesc: 'Cuba kata kunci lain atau pilih kategori di sebelah kiri.',
    backToMenu: 'Balik ke Menu',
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
      soups: 'Sup',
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
    cartGuide: 'Ini TIDAK menghantar pesanan ATAU mengambil bayaran. Sila lamba pelayan dan tunjukkan senarai pesanan ini.',
    chooseNoodles: 'Pilih Mee',
    chooseTemperature: 'Pilih Suhu',
    optionHot: 'Panas',
    optionCold: 'Sejuk',
    quantity: 'Kuantiti',
    addedToOrder: 'Ditambah ke pesanan!',
    chefPick: 'Pilihan Chef',
    resetFilter: 'Set Semula',
    nettPriceNote: 'Semua harga adalah bersih dalam Ringgit Malaysia (RM).',
    waveStaffNote: 'Perlukan bantuan? Sila lamba pelayan kami.',
  },
  zh: {
    tableInfo: '{table}号桌 • 堂食',
    tableInfoNoTable: '堂食',
    tagline: '扫码点阅 • 品味地道大马风味',
    searchPlaceholder: '搜索美食或饮品...',
    bannerText: '每日现做正宗特色美食，热情呈献！',
    categoriesHeader: '菜品分类',
    selection: '选择',
    allMenu: '全部菜单',
    allMenuDesc: '浏览我们精心备办的完整菜单',
    itemsCount: '{count} 道餐品',
    emptyTitle: '未找到相关菜品',
    emptyDesc: '请尝试输入其他关键词，或在左侧选择对应分类。',
    backToMenu: '返回菜单',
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
      roti: '印度煎饼与面包',
      rice: '饭类',
      noodles: '面食',
      mains: '招牌主菜',
      soups: '汤类',
      vegetables: '蔬菜',
      beverages: '饮品',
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
    cartGuide: '此页面不会发送订单或进行付款。请向服务员挥手并出示此订单列表。',
    chooseNoodles: '选择面条种类',
    chooseTemperature: '选择温度',
    optionHot: '热',
    optionCold: '冷',
    quantity: '数量',
    addedToOrder: '已加入订单！',
    chefPick: '主厨推荐',
    resetFilter: '重置筛选',
    nettPriceNote: '所有价格均以马来西亚令吉 (RM) 净价计算。',
    waveStaffNote: '需要协助？请向我们的服务员挥手。',
  },
}

export function formatPrice(price: number) {
  return `RM ${price.toFixed(2)}`
}

export function getPrimaryPrice(item: MenuItem, t: Translation) {
  if (item.price !== null) return formatPrice(item.price)
  return item.priceNote && item.priceNote.toUpperCase() !== 'TBA' ? item.priceNote : t.priceTba
}

export function getOptionPrice(item: MenuItem, lang: Lang) {
  if (!item.priceOption || item.priceOption.price === item.price) return null
  const label = item.priceOption.labels[lang] || item.priceOption.labels.bm
  return `${label} ${formatPrice(item.priceOption.price)}`
}

export function getDescription(item: MenuItem, lang: Lang) {
  const { en, bm, zh } = item.descriptions
  if (lang === 'zh') return zh || en || bm || ''
  if (lang === 'bm') return bm || en || ''
  return en || bm || ''
}

export type DishChoice = {
  value: string
  label: string
  price: number | null
}

export type DishChoiceGroup = {
  title: string
  choices: DishChoice[]
}

export function getDishChoiceGroup(item: MenuItem, lang: Lang): DishChoiceGroup | null {
  const name = item.name.toLowerCase()
  const category = item.category.toLowerCase()

  if (
    item.categoryId === 'noodles' &&
    !/\b(maggi|bee hoon|bihun|mihun)\b/i.test(name)
  ) {
    return {
      title: TRANSLATIONS[lang].chooseNoodles,
      choices: ['Maggi', 'Mee', 'Mihun', 'Kuey Teow'].map((label) => ({
        value: label,
        label,
        price: item.price,
      })),
    }
  }

  if (
    item.categoryId === 'mains' &&
    (name.includes('malabar') || (category.includes('daging') && category.includes('sotong') && category.includes('udang')))
  ) {
    return {
      title: lang === 'zh' ? '选择肉类' : lang === 'bm' ? 'Pilih pilihan' : 'Choose protein',
      choices: ['DAGING', 'SOTONG', 'UDANG'].map((label) => ({
        value: label,
        label,
        price: item.price,
      })),
    }
  }

  const excludedBeverage =
    /\b(canned|tin|juice|jus|shake|milkshake|smoothie|bungkus|takeaway)\b/i.test(
      `${name} ${category} ${item.priceNote ?? ''}`,
    )
  if (item.categoryId !== 'beverages' || excludedBeverage) return null

  const allOptionLabels = Object.values(item.priceOption?.labels ?? {}).map((label) => label.toLowerCase())
  const secondIsHot = allOptionLabels.some((label) => ['hot', 'panas', '热'].includes(label))
  const secondIsCold = allOptionLabels.some((label) => ['cold', 'sejuk', '冷'].includes(label))
  const baseLabel = secondIsHot
    ? lang === 'bm' ? 'Sejuk' : lang === 'zh' ? '冷' : 'Cold'
    : secondIsCold
      ? lang === 'bm' ? 'Panas' : lang === 'zh' ? '热' : 'Hot'
      : item.priceOption
        ? lang === 'bm' ? 'Biasa' : lang === 'zh' ? '普通' : 'Regular'
        : lang === 'bm' ? 'Panas' : lang === 'zh' ? '热' : 'Hot'
  const secondLabel = item.priceOption
    ? item.priceOption.labels[lang]?.trim() ||
      item.priceOption.labels.bm ||
      (lang === 'bm' ? 'Sejuk' : lang === 'zh' ? '冷' : 'Cold')
    : lang === 'bm' ? 'Sejuk' : lang === 'zh' ? '冷' : 'Cold'
  const secondPrice = item.priceOption?.price ?? null
  const choices: DishChoice[] = [
    { value: 'base', label: baseLabel, price: item.price },
  ]

  if (item.priceOption) {
    choices.push({ value: 'price-option', label: secondLabel, price: secondPrice })
  } else if (!item.priceOption) {
    choices.push({ value: 'cold', label: secondLabel, price: item.price })
  }

  return {
    title: lang === 'zh' ? '选择饮品选项' : lang === 'bm' ? 'Pilih pilihan minuman' : 'Choose drink option',
    choices,
  }
}

export function fillTemplate(template: string, values: Record<string, string>) {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => values[key] ?? '')
}
