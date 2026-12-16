export const OWNER_EMAILS = [
  'malabar@menubridge.com',
  'vargina@menubridge.com',
] as const

export type OwnerRestaurant = {
  email: (typeof OWNER_EMAILS)[number]
  name: string
}

export const OWNER_RESTAURANTS: Record<(typeof OWNER_EMAILS)[number], OwnerRestaurant> = {
  'malabar@menubridge.com': {
    email: OWNER_EMAILS[0],
    name: 'Malabar Cafe',
  },
  'vargina@menubridge.com': {
    email: OWNER_EMAILS[1],
    name: 'Restoran Vargina Corner',
  },
}

const OWNER_USERNAMES: Record<string, (typeof OWNER_EMAILS)[number]> = {
  malabar: OWNER_EMAILS[0],
  'malabar cafe': OWNER_EMAILS[0],
  vargina: OWNER_EMAILS[1],
  'vargina corner': OWNER_EMAILS[1],
}

export function resolveOwnerEmail(identifier: string): string {
  const normalized = identifier.trim().toLowerCase()
  if (normalized.includes('@')) return normalized
  return OWNER_USERNAMES[normalized] ?? normalized
}

export function isOwnerEmail(email: string | null | undefined): boolean {
  const normalized = email?.trim().toLowerCase()
  return OWNER_EMAILS.some((ownerEmail) => ownerEmail === normalized)
}

export function getOwnerRestaurant(email: string | null | undefined): OwnerRestaurant | null {
  const normalized = email?.trim().toLowerCase()
  const ownerEmail = OWNER_EMAILS.find((candidate) => candidate === normalized)
  return ownerEmail ? OWNER_RESTAURANTS[ownerEmail] : null
}
