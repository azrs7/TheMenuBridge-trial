import Link from 'next/link'
import type { Restaurant } from '@/lib/menu-data'

type Props = {
  title: string
  message: string
  restaurants?: Restaurant[]
  table?: string | null
  retryHref?: string
}

export function MenuStatus({ title, message, restaurants = [], table, retryHref }: Props) {
  return (
    <div className="min-h-screen flex items-start justify-center p-0 sm:p-4">
      <main className="w-full max-w-md bg-[#FFF4E6] sm:rounded-3xl sm:shadow-2xl overflow-hidden min-h-dvh sm:min-h-0 flex flex-col border-0 sm:border-4 sm:border-[#023820]/15">
        <header className="bg-[#EE3F24] px-4 py-5 flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-[#FFEFCB] flex items-center justify-center p-2 border-2 border-[#F9A11B] flex-shrink-0">
            <svg className="w-8 h-8 text-[#EE3F24]" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M4 19h16v2H4zM4 15c0-4.42 3.58-8 8-8s8 3.58 8 8v2H4v-2zm8-6a5.98 5.98 0 00-5.66 4h11.32A5.98 5.98 0 0012 9zm0-5c.83 0 1.5-.67 1.5-1.5S12.83 1 12 1s-1.5.67-1.5 1.5S11.17 4 12 4z" />
            </svg>
          </div>
          <p className="text-xl font-black text-[#FFEFCB]">Menu Bridge</p>
        </header>

        <section className="p-5 flex flex-col gap-3 text-[#023820]">
          <h1 className="text-lg font-extrabold">{title}</h1>
          <p className="text-sm text-[#023820]/75 leading-relaxed">{message}</p>

          {restaurants.length > 0 && (
            <ul className="flex flex-col gap-2 mt-1">
              {restaurants.map((r) => {
                const params = new URLSearchParams({ restaurant: r.slug })
                if (table) params.set('table', table)
                return (
                  <li key={r.slug}>
                    <Link
                      href={`/?${params.toString()}`}
                      className="flex items-center justify-between bg-[#FFEFCB] border border-[#023820]/10 hover:border-[#F9A11B] rounded-xl px-3 py-2.5 text-sm font-bold"
                    >
                      <span>{r.name}</span>
                      <span className="text-xs font-semibold text-[#023820]/60">{r.slug}</span>
                    </Link>
                  </li>
                )
              })}
            </ul>
          )}

          {retryHref && (
            <a
              href={retryHref}
              className="self-start mt-2 px-4 py-2 rounded-xl bg-[#EE3F24] hover:bg-[#EE3F24]/90 text-white text-sm font-extrabold"
            >
              Try again
            </a>
          )}
        </section>
      </main>
    </div>
  )
}
