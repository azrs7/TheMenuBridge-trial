'use client'

import type { ReactNode } from 'react'

type Props = {
  title: string
  restaurantName: string
  signingOut: boolean
  onSignOut: () => void
  children: ReactNode
}

export function OwnerPageShell({
  title,
  restaurantName,
  signingOut,
  onSignOut,
  children,
}: Props) {
  return (
    <div className="min-h-screen bg-[#FFF4E6] text-[#023820]">
      <div className="min-h-screen flex flex-col items-center justify-start p-0 sm:p-4">
        <main className="w-full max-w-3xl overflow-hidden bg-[#FFF4E6] sm:rounded-3xl sm:border-4 sm:border-[#023820]/15 sm:shadow-2xl">
          <header className="flex flex-col gap-4 bg-[#EE3F24] px-4 py-4 text-[#FFEFCB] shadow-md sm:flex-row sm:items-center sm:justify-between sm:px-5">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border-2 border-[#F9A11B] bg-[#FFEFCB] p-2 shadow-sm">
                <svg className="h-8 w-8 text-[#EE3F24]" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M4 19h16v2H4zM4 15c0-4.42 3.58-8 8-8s8 3.58 8 8v2H4v-2zm8-6a5.98 5.98 0 00-5.66 4h11.32A5.98 5.98 0 0012 9zm0-5c.83 0 1.5-.67 1.5-1.5S12.83 1 12 1s-1.5.67-1.5 1.5S11.17 4 12 4z" />
                </svg>
              </div>
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-[#FFEFCB]/85">{restaurantName}</p>
                <h1 className="text-xl font-black leading-tight">{title}</h1>
              </div>
            </div>

            <button
              type="button"
              onClick={onSignOut}
              disabled={signingOut}
              className="flex min-h-11 shrink-0 items-center justify-center rounded-xl border border-[#F9A11B]/60 bg-[#FFEFCB] px-4 text-sm font-extrabold text-[#023820] shadow-sm transition hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white disabled:cursor-wait disabled:opacity-70"
            >
              {signingOut ? 'Sedang log keluar... / Logging out...' : 'Log Keluar / Log Out'}
            </button>
          </header>

          <div className="flex flex-col gap-4 p-4 sm:p-6">{children}</div>
        </main>
      </div>
    </div>
  )
}
