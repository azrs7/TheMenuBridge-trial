// The exposed menu_items columns have no dedicated fields for these owner-managed values.
const METADATA_PREFIX = '[[MENU_BRIDGE_V1]]'

export type MenuItemMetadata = {
  spiceLevel: 0 | 1 | 2 | 3
  vegetarian: boolean
  takeawayPrice: number | null
}

export type DecodedMenuItemMetadata = MenuItemMetadata & {
  priceNote: string | null
}

const DEFAULT_METADATA: MenuItemMetadata = {
  spiceLevel: 0,
  vegetarian: false,
  takeawayPrice: null,
}

export function readMenuItemMetadata(value: string | null): DecodedMenuItemMetadata {
  if (!value?.startsWith(METADATA_PREFIX)) {
    return { ...DEFAULT_METADATA, priceNote: value }
  }

  const newlineIndex = value.indexOf('\n')
  const metadataText = value.slice(METADATA_PREFIX.length, newlineIndex === -1 ? undefined : newlineIndex)
  const priceNote = newlineIndex === -1 ? null : value.slice(newlineIndex + 1).trim() || null

  try {
    const parsed: unknown = JSON.parse(metadataText)
    if (!parsed || typeof parsed !== 'object') throw new Error('Invalid menu item metadata')

    const record = parsed as Record<string, unknown>
    const spiceLevel = record.spiceLevel
    const vegetarian = record.vegetarian
    const takeawayPrice = record.bungkusPrice ?? record.takeawayPrice

    return {
      spiceLevel: spiceLevel === 1 || spiceLevel === 2 || spiceLevel === 3 ? spiceLevel : 0,
      vegetarian: vegetarian === true,
      takeawayPrice:
        typeof takeawayPrice === 'number' && Number.isFinite(takeawayPrice) && takeawayPrice >= 0
          ? takeawayPrice
          : null,
      priceNote,
    }
  } catch {
    return { ...DEFAULT_METADATA, priceNote: value }
  }
}

export function writeMenuItemMetadata(
  priceNote: string,
  metadata: MenuItemMetadata,
): string | null {
  const note = priceNote.trim()
  const hasMetadata =
    metadata.spiceLevel !== DEFAULT_METADATA.spiceLevel ||
    metadata.vegetarian ||
    metadata.takeawayPrice !== null

  if (!hasMetadata) return note || null

  const serialized = `${METADATA_PREFIX}${JSON.stringify({
    spiceLevel: metadata.spiceLevel,
    vegetarian: metadata.vegetarian,
    bungkusPrice: metadata.takeawayPrice,
  })}`
  return note ? `${serialized}\n${note}` : serialized
}
