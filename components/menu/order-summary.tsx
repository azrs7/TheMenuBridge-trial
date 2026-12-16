'use client'

import Link from 'next/link'
import { useEffect } from 'react'
import { ArrowLeft, Info, ShoppingBag, Trash2 } from 'lucide-react'
import { useCart, getCartItemUnitPrice } from './cart/cart-context'
import { LANGUAGES, type Lang, type MenuItem, type Restaurant } from '@/lib/menu-data'
import { useMenuLanguage } from './use-menu-language'
import { DishImage } from './dish-image'

type Props = {
  restaurant: Restaurant
  items: MenuItem[]
  initialLang?: Lang
  tableNumber?: string
}

const COPY: Record<Lang, {
  title: string
  table: string
  back: string
  showStaff: string
  item: string
  items: string
  loading: string
  notice: string
  emptyTitle: string
  emptyDescription: string
  remove: string
  unitPrice: string
  subtotal: string
  tba: string
  decrease: string
  increase: string
  quantity: string
  total: string
  excluded: string
}> = {
  en: {
    title: 'Order summary',
    table: 'Table',
    back: 'Back to menu',
    showStaff: 'Show this list to staff',
    item: 'item',
    items: 'items',
    loading: 'Loading items',
    notice: 'This list is for showing staff. It does not submit an order or process payment.',
    emptyTitle: 'Your cart is empty',
    emptyDescription: 'Choose items from the menu to add them here.',
    remove: 'Remove',
    unitPrice: 'Unit price',
    subtotal: 'Subtotal',
    tba: 'TBA',
    decrease: 'Decrease',
    increase: 'Increase',
    quantity: 'Quantity',
    total: 'Estimated total',
    excluded: 'TBA items are not included.',
  },
  bm: {
    title: 'Ringkasan pesanan',
    table: 'Meja',
    back: 'Kembali ke menu',
    showStaff: 'Tunjukkan senarai ini kepada kakitangan',
    item: 'hidangan',
    items: 'hidangan',
    loading: 'Memuatkan hidangan',
    notice: 'Senarai ini hanya untuk ditunjukkan kepada kakitangan. Ia tidak menghantar pesanan atau memproses pembayaran.',
    emptyTitle: 'Troli anda kosong',
    emptyDescription: 'Pilih hidangan daripada menu untuk menambahkannya di sini.',
    remove: 'Buang',
    unitPrice: 'Harga seunit',
    subtotal: 'Jumlah kecil',
    tba: 'Akan dimaklumkan',
    decrease: 'Kurangkan',
    increase: 'Tambah',
    quantity: 'Kuantiti',
    total: 'Anggaran jumlah',
    excluded: 'Item TBA tidak termasuk.',
  },
  zh: {
    title: '订单摘要',
    table: '桌号',
    back: '返回菜单',
    showStaff: '请将此清单出示给工作人员',
    item: '道餐品',
    items: '道餐品',
    loading: '正在加载餐品',
    notice: '此清单仅供向工作人员展示，不会提交订单或处理付款。',
    emptyTitle: '购物车是空的',
    emptyDescription: '请从菜单中选择菜品添加到这里。',
    remove: '删除',
    unitPrice: '单价',
    subtotal: '小计',
    tba: '待定',
    decrease: '减少',
    increase: '增加',
    quantity: '数量',
    total: '预计总计',
    excluded: '未包含待定价项目。',
  },
}

export function OrderSummary({ restaurant, items, initialLang = 'en', tableNumber }: Props) {
  const [lang, setLang] = useMenuLanguage(initialLang)
  const { cart, hydrated, updateQty, removeFromCart, refreshCartImages } = useCart()
  const t = COPY[lang]
  const tableText = tableNumber ? `${t.table} ${tableNumber}` : ''
  const total = cart.reduce((sum, item) => {
    const unitPrice = getCartItemUnitPrice(item)
    return sum + (unitPrice ?? 0) * item.qty
  }, 0)
  const totalQty = cart.reduce((sum, item) => sum + item.qty, 0)
  const backParams = new URLSearchParams({ restaurant: restaurant.slug, lang })
  if (tableNumber) backParams.set('table', tableNumber)
  const backHref = `/?${backParams.toString()}`

  useEffect(() => {
    if (hydrated) refreshCartImages(items)
  }, [hydrated, items, refreshCartImages])

  return (
    <div className="min-h-screen bg-[#FFF4E6] text-[#023820]">
      <div className="min-h-screen flex flex-col items-center justify-start p-0 sm:p-4">
        <main className="w-full max-w-md bg-[#FFF4E6] sm:rounded-3xl sm:shadow-2xl overflow-hidden h-dvh sm:h-[844px] flex flex-col border-0 sm:border-4 sm:border-[#023820]/15">
          <header className="shrink-0 bg-[#EE3F24] px-4 pt-4 pb-4 text-[#FFEFCB] shadow-md">
            <div className="flex items-start justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border-2 border-[#F9A11B] bg-[#FFEFCB] p-2 shadow-sm">
                  <svg className="h-8 w-8 text-[#EE3F24]" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M4 19h16v2H4zM4 15c0-4.42 3.58-8 8-8s8 3.58 8 8v2H4v-2zm8-6a5.98 5.98 0 00-5.66 4h11.32A5.98 5.98 0 0012 9zm0-5c.83 0 1.5-.67 1.5-1.5S12.83 1 12 1s-1.5.67-1.5 1.5S11.17 4 12 4z" />
                  </svg>
                </div>
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-[#FFEFCB]/85">{restaurant.name}</p>
                  <h1 className="text-xl font-black leading-tight tracking-tight">{t.title}</h1>
                </div>
              </div>

              <div
                role="group"
                aria-label="Language"
                className="flex shrink-0 items-center bg-[#FFEFCB] rounded-full p-0.5 border border-[#F9A11B]/40 shadow-inner"
              >
                {LANGUAGES.map((language) => {
                  const active = language.code === lang
                  return (
                    <button
                      key={language.code}
                      type="button"
                      onClick={() => setLang(language.code)}
                      aria-pressed={active}
                      className={`px-2 py-0.5 rounded-full text-xs transition-all ${
                        active
                          ? 'bg-[#023820] text-[#FFEFCB] font-bold'
                          : 'text-[#023820] font-medium hover:text-[#EE3F24]'
                      }`}
                    >
                      {language.label}
                    </button>
                  )
                })}
              </div>
            </div>

            <Link
              href={backHref}
              className="mt-3 inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-[#F9A11B]/60 bg-[#FFEFCB] px-3 text-xs font-extrabold text-[#023820] shadow-sm transition hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>{t.back}</span>
            </Link>

            <div className="mt-4 flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#F9A11B]/60 bg-[#FFEFCB] px-3 py-1 text-xs font-bold text-[#023820]">
                <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
                {hydrated
                  ? `${totalQty} ${lang === 'en' && totalQty === 1 ? t.item : t.items}`
                  : t.loading}
              </span>
              {tableNumber && (
                <span className="inline-flex min-h-7 items-center rounded-full border border-[#F9A11B]/60 bg-[#023820] px-3 py-1 text-xs font-extrabold text-[#FFEFCB]">
                  {tableText}
                </span>
              )}
              <span className="text-xs font-medium text-[#FFEFCB]/85">{t.showStaff}</span>
            </div>
          </header>

          <section className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-3 py-4">
            <aside className="flex gap-3 rounded-2xl border border-[#F9A11B]/50 bg-[#FFEFCB] p-3.5 shadow-sm">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F9A11B]/30 text-[#023820]">
                <Info className="h-5 w-5" aria-hidden="true" />
              </span>
              <p className="self-center text-sm font-medium leading-relaxed text-[#023820]/90">
                {t.notice}
              </p>
            </aside>

            {!hydrated ? (
              <div className="flex flex-col gap-3" aria-hidden="true">
                {[0, 1].map((index) => (
                  <div key={index} className="h-36 animate-pulse rounded-2xl border border-[#023820]/10 bg-[#FFEFCB]" />
                ))}
              </div>
            ) : cart.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#023820]/20 bg-white/40 px-6 py-10 text-center">
                <span className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FFEFCB] text-[#EE3F24]">
                  <ShoppingBag className="h-7 w-7" aria-hidden="true" />
                </span>
                <p className="text-base font-extrabold">{t.emptyTitle}</p>
                <p className="mt-1 text-sm text-[#023820]/65">{t.emptyDescription}</p>
                <Link
                  href={backHref}
                  className="mt-4 inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-[#EE3F24] px-4 text-sm font-extrabold text-white shadow-sm transition hover:bg-[#D9341D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F9A11B]"
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  {t.back}
                </Link>
              </div>
            ) : (
              <ul className="flex flex-col gap-3">
                {cart.map((item) => {
                  const unitPrice = getCartItemUnitPrice(item)
                  const translatedName = lang === 'en' ? item.name_en : lang === 'zh' ? item.name_zh : null
                  const showTranslatedName =
                    translatedName?.trim() &&
                    translatedName.trim() !== '-' &&
                    translatedName.trim() !== item.name.trim()
                  const option = item.option.toLowerCase() === 'hot'
                    ? lang === 'bm' ? 'Panas' : lang === 'zh' ? '热' : item.option
                    : item.option.toLowerCase() === 'cold'
                      ? lang === 'bm' ? 'Sejuk' : lang === 'zh' ? '冷' : item.option
                      : item.option
                  const displayPrice =
                    unitPrice === null && /tba|belum ditetapkan|akan dimaklumkan|待定/i.test(item.price)
                      ? t.tba
                      : item.price
                  return (
                    <li
                      key={item.id}
                      className="rounded-2xl border border-[#F9A11B]/45 bg-[#FFEFCB] p-3.5 shadow-sm"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex min-w-0 items-start gap-3">
                          <DishImage imageUrl={item.image_url} alt={item.name} className="h-14 w-14" />
                          <div className="min-w-0">
                            <h2 className="break-words text-lg font-black leading-snug text-[#023820]">{item.name}</h2>
                            {showTranslatedName && (
                              <p className="mt-0.5 break-words text-sm font-bold text-[#EE3F24]">{translatedName}</p>
                            )}
                            {item.option && item.option !== 'Normal' && (
                              <span className="mt-2 inline-flex rounded-lg border border-[#F9A11B]/50 bg-white/60 px-2.5 py-1 text-xs font-extrabold text-[#EE3F24]">
                                {option}
                              </span>
                            )}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.id)}
                          className="flex min-h-11 shrink-0 items-center gap-1.5 rounded-xl border border-[#EE3F24]/25 bg-white/65 px-2.5 text-xs font-bold text-[#C4311B] transition hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EE3F24]"
                          aria-label={`${t.remove} ${item.name}`}
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                          {t.remove}
                        </button>
                      </div>

                      <div className="mt-3 flex items-end justify-between gap-3 border-t border-[#023820]/10 pt-3">
                        <div className="min-w-0">
                          <p className="text-[10px] font-bold uppercase tracking-wider text-[#023820]/55">{t.unitPrice}</p>
                          <p className="font-extrabold text-[#EE3F24]">{displayPrice}</p>
                          <p className="mt-1 text-xs font-semibold text-[#023820]/75">
                            {t.subtotal}:{' '}
                            {unitPrice === null ? (
                              <span className="font-extrabold text-[#EE3F24]">{t.tba}</span>
                            ) : (
                              `RM ${(unitPrice * item.qty).toFixed(2)}`
                            )}
                          </p>
                        </div>

                        <div className="flex shrink-0 items-center gap-1.5 rounded-xl border border-[#023820]/10 bg-white/60 p-1">
                          <button
                            type="button"
                            onClick={() => updateQty(item.id, -1)}
                            className="h-10 w-10 rounded-lg bg-[#FFF4E6] text-lg font-black text-[#023820] transition hover:bg-[#F9A11B]/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EE3F24]"
                            aria-label={`${t.decrease} ${item.name} ${t.quantity}`}
                          >
                            -
                          </button>
                          <span className="min-w-7 text-center text-base font-black" aria-label={`${t.quantity} ${item.qty}`}>
                            {item.qty}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQty(item.id, 1)}
                            className="h-10 w-10 rounded-lg bg-[#EE3F24] text-lg font-black text-white transition hover:bg-[#D9341D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F9A11B]"
                            aria-label={`${t.increase} ${item.name} ${t.quantity}`}
                          >
                            +
                          </button>
                        </div>
                      </div>
                    </li>
                  )
                })}
              </ul>
            )}
          </section>

          <footer className="shrink-0 border-t border-[#023820]/10 bg-[#FFF4E6] px-3 pb-3 pt-2">
            <div className="rounded-2xl border border-[#F9A11B]/55 bg-[#FFEFCB] p-4 shadow-sm">
              <div className="flex items-end justify-between gap-3">
                <div>
                  <p className="text-sm font-extrabold text-[#023820]">{t.total}</p>
                  <p className="mt-1 text-xs font-medium text-[#023820]/65">{t.excluded}</p>
                </div>
                <p className="shrink-0 text-2xl font-black tabular-nums text-[#EE3F24]">
                  {hydrated ? `RM ${total.toFixed(2)}` : 'RM —'}
                </p>
              </div>
            </div>
          </footer>
        </main>
      </div>
    </div>
  )
}
