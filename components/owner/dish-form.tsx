'use client'

import { useState, type FormEvent } from 'react'
import Link from 'next/link'
import {
  CONTAINS_OPTIONS,
  DISH_CATEGORIES,
  EMPTY_OWNER_DISH,
  toOwnerDishFormValues,
  toOwnerDishPayload,
  type OwnerDishFormValues,
  type OwnerDishPayload,
  type OwnerDishUpdatePayload,
} from '@/lib/owner-dish-form'
import type { MenuItemRow } from '@/lib/menu-mapper'
import { DishImage } from '@/components/menu/dish-image'

type SharedProps = {
  restaurantName: string
}
type Props =
  | (SharedProps & {
      mode: 'add'
      onSave: (payload: OwnerDishPayload) => Promise<void>
    })
  | (SharedProps & {
      mode: 'edit'
      initialDish: MenuItemRow
      onSave: (payload: OwnerDishUpdatePayload) => Promise<void>
      onDelete?: () => Promise<void>
    })

const fieldClass =
  'min-h-11 w-full rounded-xl border border-[#F9A11B]/50 bg-white/80 px-3 py-2 text-sm font-medium outline-none transition placeholder:text-[#023820]/40 focus:border-[#EE3F24] focus:ring-2 focus:ring-[#F9A11B]/40'
const labelClass = 'text-sm font-bold text-[#023820]'
const sectionClass = 'flex flex-col gap-3 rounded-2xl border border-[#F9A11B]/40 bg-[#FFEFCB]/70 p-4'

function isInvalidPrice(value: string) {
  if (!value.trim()) return false
  const parsed = Number(value.trim())
  return !Number.isFinite(parsed) || parsed < 0
}

export function DishForm(props: Props) {
  const { mode, restaurantName } = props
  const initialDish = props.mode === 'edit' ? props.initialDish : undefined
  const [values, setValues] = useState<OwnerDishFormValues>(() =>
    initialDish ? { ...EMPTY_OWNER_DISH, ...toOwnerDishFormValues(initialDish) } : { ...EMPTY_OWNER_DISH },
  )
  const [touched, setTouched] = useState<Set<keyof OwnerDishFormValues>>(() => new Set())
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  function update<K extends keyof OwnerDishFormValues>(key: K, value: OwnerDishFormValues[K]) {
    setValues((current) => ({ ...current, [key]: value }))
    setTouched((current) => new Set(current).add(key))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setErrorMessage('')

    if (!values.dishName.trim() || !values.category.trim()) {
      setErrorMessage('Sila isi nama hidangan dan kategori. / Enter a dish name and category.')
      return
    }

    if ([values.price, values.priceOption, values.takeawayPrice].some(isInvalidPrice)) {
      setErrorMessage('Masukkan harga sifar atau lebih dalam format nombor. / Enter a non-negative price as a number.')
      return
    }

    setSaving(true)
    try {
      const payload = toOwnerDishPayload(values, restaurantName, initialDish?.sold_out === true)
      if (props.mode === 'edit') {
        const updatePayload: OwnerDishUpdatePayload = {}
        const include = (formKey: keyof OwnerDishFormValues, column: keyof OwnerDishPayload) => {
          if (touched.has(formKey)) Object.assign(updatePayload, { [column]: payload[column] })
        }

        include('dishName', 'dish_name_exact')
        include('nameEn', 'name_en')
        include('nameZh', 'name_zh')
        include('category', 'category')
        include('price', 'price')
        include('priceOption', 'price_option')
        include('priceOptionLabelBm', 'price_option_label')
        include('priceOptionLabelEn', 'price_option_label_en')
        include('priceOptionLabelZh', 'price_option_label_zh')
        include('photoUrl', 'photo_url')
        include('halalTag', 'halal_tag')
        include('descriptionBm', 'desc_bm')
        include('descriptionEn', 'desc_en')
        include('descriptionZh', 'desc_zh')

        if (
          ['priceNote', 'spiceLevel', 'vegetarian', 'takeawayPrice'].some((key) =>
            touched.has(key as keyof OwnerDishFormValues),
          )
        ) {
          updatePayload.price_note = payload.price_note
        }
        if (touched.has('contains') || touched.has('additionalBm')) {
          updatePayload.allergens_ingredients = payload.allergens_ingredients
        }
        if (touched.has('contains') || touched.has('additionalEn')) {
          updatePayload.allergens_en = payload.allergens_en
        }
        if (touched.has('contains') || touched.has('additionalZh')) {
          updatePayload.allergens_zh = payload.allergens_zh
        }

        await props.onSave(updatePayload)
      } else {
        await props.onSave(payload)
      }
    } catch (error) {
      console.error('[owner] Failed to save dish:', error)
      setErrorMessage('Hidangan tidak dapat disimpan. Semak maklumat dan cuba lagi. / The dish could not be saved. Check the details and try again.')
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete() {
    if (props.mode !== 'edit' || !props.onDelete) return
    const confirmed = window.confirm(
      'Padam hidangan ini? Tindakan ini tidak boleh dibatalkan. / Delete this dish? This action cannot be undone.',
    )
    if (!confirmed) return

    setErrorMessage('')
    setDeleting(true)
    try {
      await props.onDelete()
    } catch (error) {
      console.error('[owner] Failed to delete dish:', error)
      setErrorMessage('Hidangan tidak dapat dipadam. / The dish could not be deleted.')
    } finally {
      setDeleting(false)
    }
  }

  return (
    <form className="flex flex-col gap-4" onSubmit={handleSubmit} noValidate>
      <section className={sectionClass}>
        <h2 className="text-base font-black">Maklumat asas / Basic information</h2>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="dish-name-bm" className={labelClass}>Nama hidangan (BM) / Dish name</label>
          <input
            id="dish-name-bm"
            className={fieldClass}
            value={values.dishName}
            onChange={(event) => update('dishName', event.target.value)}
            placeholder="Contoh: Nasi Lemak / e.g. Nasi Lemak"
            required
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="dish-category" className={labelClass}>Kategori / Category</label>
          <select
            id="dish-category"
            className={fieldClass}
            value={values.category}
            onChange={(event) => update('category', event.target.value)}
            required
          >
            <option value="">Pilih kategori / Select a category</option>
            {values.category &&
              !DISH_CATEGORIES.some((category) => category.value.toLowerCase() === values.category.toLowerCase()) && (
              <option value={values.category}>{values.category} / Kategori sedia ada / Existing category</option>
              )}
            {DISH_CATEGORIES.map((category) => (
              <option key={category.value} value={category.value}>{category.label}</option>
            ))}
          </select>
        </div>
      </section>

      <section className={sectionClass}>
        <h2 className="text-base font-black">Harga / Price</h2>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="dish-price" className={labelClass}>Harga biasa (RM) / Base price (RM)</label>
          <input
            id="dish-price"
            className={fieldClass}
            type="number"
            min="0"
            step="0.01"
            value={values.price}
            onChange={(event) => update('price', event.target.value)}
            placeholder="Kosong jika TBA / Leave blank for TBA"
          />
        </div>
      </section>

      <details className="rounded-2xl border border-[#F9A11B]/40 bg-white/40 p-4">
        <summary className="min-h-11 cursor-pointer py-2 text-sm font-extrabold text-[#023820]">
          Lagi / More
        </summary>
        <div className="mt-4 flex flex-col gap-4">
          <section className={sectionClass}>
            <h2 className="text-base font-black">Terjemahan & foto / Translations & photo</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="dish-name-en" className={labelClass}>Nama hidangan (EN) / Dish name (EN)</label>
                <input
                  id="dish-name-en"
                  className={fieldClass}
                  value={values.nameEn}
                  onChange={(event) => update('nameEn', event.target.value)}
                  placeholder="Nama Inggeris / English name"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="dish-name-zh" className={labelClass}>Nama hidangan (中文) / Dish name (Chinese)</label>
                <input
                  id="dish-name-zh"
                  className={fieldClass}
                  value={values.nameZh}
                  onChange={(event) => update('nameZh', event.target.value)}
                  placeholder="Nama Cina / Chinese name"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="dish-photo-url" className={labelClass}>URL foto / Photo URL</label>
              <input
                id="dish-photo-url"
                className={fieldClass}
                value={values.photoUrl}
                onChange={(event) => update('photoUrl', event.target.value)}
                placeholder="https://... / URL foto"
              />
            </div>

            <div className="flex items-center gap-3 rounded-xl border border-[#023820]/10 bg-white/60 p-2.5">
              <DishImage
                imageUrl={values.photoUrl}
                alt="Pratonton hidangan / Dish preview"
                className="h-14 w-14"
              />
              <span className="break-all text-xs text-[#023820]/70">Pratonton foto / Photo preview</span>
            </div>
          </section>

          <section className={sectionClass}>
            <h2 className="text-base font-black">Harga / Pricing</h2>
            <div className="flex flex-col gap-3">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="dish-option-price" className={labelClass}>Harga pilihan Hot/Cold (RM) / Hot/Cold option price (RM)</label>
            <input
              id="dish-option-price"
              className={fieldClass}
              type="number"
              min="0"
              step="0.01"
              value={values.priceOption}
              onChange={(event) => update('priceOption', event.target.value)}
              placeholder="Pilihan / Optional"
            />
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="option-label-bm" className={labelClass}>Label pilihan (BM) / Option label (BM)</label>
            <input
              id="option-label-bm"
              className={fieldClass}
              value={values.priceOptionLabelBm}
              onChange={(event) => update('priceOptionLabelBm', event.target.value)}
              placeholder="Sejuk / Cold"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="option-label-en" className={labelClass}>Label pilihan (EN) / Option label (EN)</label>
            <input
              id="option-label-en"
              className={fieldClass}
              value={values.priceOptionLabelEn}
              onChange={(event) => update('priceOptionLabelEn', event.target.value)}
              placeholder="Cold / Sejuk"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="option-label-zh" className={labelClass}>Label pilihan (中文) / Option label (Chinese)</label>
            <input
              id="option-label-zh"
              className={fieldClass}
              value={values.priceOptionLabelZh}
              onChange={(event) => update('priceOptionLabelZh', event.target.value)}
              placeholder="冷 / Sejuk"
            />
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="takeaway-price" className={labelClass}>Harga bungkus (RM) / Takeaway price (RM)</label>
            <input
              id="takeaway-price"
              className={fieldClass}
              type="number"
              min="0"
              step="0.01"
              value={values.takeawayPrice}
              onChange={(event) => update('takeawayPrice', event.target.value)}
              placeholder="Kosong jika sama / Leave blank if unchanged"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="price-note" className={labelClass}>Nota harga (jika ada) / Price note (if any)</label>
            <input
              id="price-note"
              className={fieldClass}
              value={values.priceNote}
              onChange={(event) => update('priceNote', event.target.value)}
              placeholder="Contoh: Harga pasaran / e.g. Market price"
            />
          </div>
        </div>
      </section>

      <section className={sectionClass}>
        <h2 className="text-base font-black">Tag hidangan / Dish tags</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="spice-level" className={labelClass}>Tahap pedas (0–3) / Spice level (0–3)</label>
            <select
              id="spice-level"
              className={fieldClass}
              value={values.spiceLevel}
              onChange={(event) => update('spiceLevel', Number(event.target.value) as OwnerDishFormValues['spiceLevel'])}
            >
              <option value={0}>0 — Tiada / None</option>
              <option value={1}>1 — Ringan / Mild</option>
              <option value={2}>2 — Sederhana / Medium</option>
              <option value={3}>3 — Pedas / Hot</option>
            </select>
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="halal-tag" className={labelClass}>Maklumat halal / Halal info</label>
            <input
              id="halal-tag"
              className={fieldClass}
              value={values.halalTag}
              onChange={(event) => update('halalTag', event.target.value)}
              placeholder="Contoh: Halal / e.g. Halal"
            />
          </div>
        </div>

        <label className="flex min-h-11 items-center gap-2 rounded-xl border border-[#023820]/10 bg-white/60 px-3 py-2 text-sm font-bold">
          <input
            type="checkbox"
            checked={values.vegetarian}
            onChange={(event) => update('vegetarian', event.target.checked)}
            className="h-4 w-4 accent-[#EE3F24]"
          />
          Sayur / Vegetarian
        </label>

        <fieldset className="flex flex-col gap-2">
          <legend className={labelClass}>Mengandungi / Contains</legend>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {CONTAINS_OPTIONS.map((option) => (
              <label
                key={option.key}
                className="flex min-h-11 items-center gap-2 rounded-xl border border-[#023820]/10 bg-white/60 px-3 py-2 text-sm font-semibold"
              >
                <input
                  type="checkbox"
                  checked={values.contains[option.key]}
                  onChange={(event) =>
                    update('contains', { ...values.contains, [option.key]: event.target.checked })
                  }
                  className="h-4 w-4 accent-[#EE3F24]"
                />
                {option.bm} / {option.en}
              </label>
            ))}
          </div>
        </fieldset>

        <div className="grid gap-3">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="additional-contains-bm" className={labelClass}>Bahan & alergen (BM) / Ingredients & allergens (BM)</label>
            <input
              id="additional-contains-bm"
              className={fieldClass}
              value={values.additionalBm}
              onChange={(event) => update('additionalBm', event.target.value)}
              placeholder="Bahan lain / Other contents"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="additional-contains-en" className={labelClass}>Bahan & alergen (EN) / Ingredients & allergens (EN)</label>
            <input
              id="additional-contains-en"
              className={fieldClass}
              value={values.additionalEn}
              onChange={(event) => update('additionalEn', event.target.value)}
              placeholder="Bahan lain dalam Bahasa Inggeris / Other contents in English"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="additional-contains-zh" className={labelClass}>食材与过敏原 / Ingredients & allergens (Chinese)</label>
            <input
              id="additional-contains-zh"
              className={fieldClass}
              value={values.additionalZh}
              onChange={(event) => update('additionalZh', event.target.value)}
              placeholder="其他食材 / Bahan lain"
            />
          </div>
        </div>
      </section>

      <section className={sectionClass}>
        <h2 className="text-base font-black">Penerangan / Descriptions</h2>
        <p className="rounded-xl border border-[#F9A11B]/40 bg-white/60 p-3 text-xs leading-relaxed text-[#023820]/75">
          Tampal terjemahan secara manual (contohnya daripada Google Translate). Jika EN atau 中文 kosong, menu pelanggan akan menggunakan BM.
          {' / '}
          Paste translations manually (for example, from Google Translate). If EN or 中文 is empty, the customer menu falls back to BM.
        </p>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="description-bm" className={labelClass}>Penerangan (BM) / Description (BM)</label>
          <textarea
            id="description-bm"
            rows={3}
            className={fieldClass}
            value={values.descriptionBm}
            onChange={(event) => update('descriptionBm', event.target.value)}
            placeholder="Penerangan Bahasa Melayu / Malay description"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="description-en" className={labelClass}>Penerangan (EN) / Description (EN)</label>
          <textarea
            id="description-en"
            rows={3}
            className={fieldClass}
            value={values.descriptionEn}
            onChange={(event) => update('descriptionEn', event.target.value)}
            placeholder="Penerangan Bahasa Inggeris / English description"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="description-zh" className={labelClass}>Penerangan (中文) / Description (Chinese)</label>
          <textarea
            id="description-zh"
            rows={3}
            className={fieldClass}
            value={values.descriptionZh}
            onChange={(event) => update('descriptionZh', event.target.value)}
            placeholder="中文描述 / Penerangan Cina"
          />
        </div>
      </section>

        </div>
      </details>

      {errorMessage && (
        <p role="alert" className="rounded-xl border border-[#EE3F24]/30 bg-[#EE3F24]/10 px-3 py-2.5 text-sm font-semibold text-[#A52715]">
          {errorMessage}
        </p>
      )}

      <div className="grid gap-2 sm:grid-cols-2">
        <button
          type="submit"
          disabled={saving || deleting}
          className="flex min-h-12 items-center justify-center rounded-xl bg-[#EE3F24] px-4 py-3 text-sm font-extrabold text-[#FFEFCB] shadow-md transition hover:bg-[#D9341D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F9A11B] disabled:cursor-wait disabled:opacity-70"
        >
          {saving ? 'Menyimpan... / Saving...' : 'Simpan / Save'}
        </button>

        {mode === 'edit' ? (
          <button
            type="button"
            onClick={() => void handleDelete()}
            disabled={saving || deleting}
            className="flex min-h-12 items-center justify-center rounded-xl border border-[#EE3F24]/35 bg-white/70 px-4 py-3 text-sm font-extrabold text-[#A52715] transition hover:bg-[#EE3F24]/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EE3F24] disabled:cursor-wait disabled:opacity-70"
          >
            {deleting ? 'Memadam... / Deleting...' : 'Padam / Delete'}
          </button>
        ) : (
          <Link
            href="/owner/dishes"
            className="flex min-h-12 items-center justify-center rounded-xl border border-[#023820]/15 bg-white/65 px-4 py-3 text-sm font-bold text-[#023820] transition hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F9A11B]"
          >
            Batal / Cancel
          </Link>
        )}
      </div>

      {mode === 'edit' && (
        <Link
          href="/owner/dishes"
          className="self-center rounded-lg px-3 py-2 text-sm font-bold text-[#023820]/70 underline-offset-4 transition hover:text-[#EE3F24] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F9A11B]"
        >
          Kembali / Back
        </Link>
      )}
    </form>
  )
}
