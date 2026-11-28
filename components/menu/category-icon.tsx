import type { CategoryId } from '@/lib/menu-data'

export function CategoryIcon({ id, className = 'w-5 h-5' }: { id: CategoryId; className?: string }) {
  const common = {
    className,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 2.2,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true,
  }

  switch (id) {
    case 'all':
      return (
        <svg {...common}>
          <rect x="3" y="3" width="7" height="7" rx="1.5" />
          <rect x="14" y="3" width="7" height="7" rx="1.5" />
          <rect x="14" y="14" width="7" height="7" rx="1.5" />
          <rect x="3" y="14" width="7" height="7" rx="1.5" />
        </svg>
      )
    case 'roti':
      return (
        <svg {...common}>
          <ellipse cx="12" cy="13" rx="9" ry="6" />
          <path d="M7 12c1.5-1 3.5-1.5 5-1.5" />
          <path d="M10 15.5c2 .3 4-.2 6-1.5" />
          <path d="M12 4v2" />
          <path d="M9 5l.5 1.5" />
          <path d="M15 5l-.5 1.5" />
        </svg>
      )
    case 'rice':
      return (
        <svg {...common}>
          <path d="M4 11c0 4.4 3.6 8 8 8s8-3.6 8-8H4z" />
          <path d="M7 11c0-2.5 2.2-4.5 5-4.5s5 2 5 4.5" />
          <path d="M9 21h6" />
          <path d="M12 19v2" />
        </svg>
      )
    case 'noodles':
      return (
        <svg {...common}>
          <path d="M21 3L11 8" />
          <path d="M21 6L9 11" />
          <path d="M4 12c0 4.4 3.6 8 8 8s8-3.6 8-8H4z" />
          <path d="M8 12v3" />
          <path d="M11 12v4" />
          <path d="M14 12v3" />
          <path d="M8 20h8" />
        </svg>
      )
    case 'mains':
      return (
        <svg {...common}>
          <path d="M12 4v2" />
          <path d="M4 18h16" />
          <path d="M4 18a8 8 0 0 1 16 0" />
          <line x1="2" y1="21" x2="22" y2="21" />
        </svg>
      )
    case 'soups':
      return (
        <svg {...common}>
          <path d="M3 12h18" />
          <path d="M4 12c0 4.4 3.6 8 8 8s8-3.6 8-8" />
          <path d="M8 3c-1 1.2 1 2.3 0 3.5" />
          <path d="M12 3c-1 1.2 1 2.3 0 3.5" />
          <path d="M16 3c-1 1.2 1 2.3 0 3.5" />
        </svg>
      )
    case 'vegetables':
      return (
        <svg {...common}>
          <path d="M5 19c0-8 5-13 14-14-1 9-6 14-14 14z" />
          <path d="M5 19l8-8" />
        </svg>
      )
    case 'beverages':
      return (
        <svg {...common}>
          <path d="M6 8l1.5 12a2 2 0 0 0 2 1.8h5a2 2 0 0 0 2-1.8L18 8H6z" />
          <path d="M4 8h16" />
          <path d="M10 8L13 2" />
          <line x1="8" y1="13" x2="16" y2="13" />
        </svg>
      )
    default:
      return (
        <svg {...common}>
          <circle cx="6" cy="12" r="1.5" fill="currentColor" />
          <circle cx="12" cy="12" r="1.5" fill="currentColor" />
          <circle cx="18" cy="12" r="1.5" fill="currentColor" />
        </svg>
      )
  }
}
