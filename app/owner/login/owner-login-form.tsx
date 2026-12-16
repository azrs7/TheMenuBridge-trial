'use client'

import { useState, type FormEvent } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Eye, EyeOff } from 'lucide-react'
import { createBrowserSupabase } from '@/lib/supabase/client'
import { isOwnerEmail, resolveOwnerEmail } from '@/lib/owner-auth'

type Props = {
  restaurantSlug: string
}

const loginError = 'Log masuk tidak berjaya. Semak nama pengguna/emel dan kata laluan anda. / Login failed. Check your username/email and password.'
const ownerOnlyError = 'Akaun ini bukan akaun pemilik yang dibenarkan. / This account is not an authorized owner account.'
const serviceError = 'Log masuk tidak tersedia buat masa ini. Sila cuba lagi. / Login is unavailable right now. Please try again.'
const requiredError = 'Sila masukkan nama pengguna/emel dan kata laluan. / Enter your username/email and password.'

export function OwnerLoginForm({ restaurantSlug }: Props) {
  const router = useRouter()
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const backHref = restaurantSlug
    ? `/?restaurant=${encodeURIComponent(restaurantSlug)}`
    : '/'

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setErrorMessage('')

    if (!identifier.trim() || !password) {
      setErrorMessage(requiredError)
      return
    }

    setSubmitting(true)

    try {
      const supabase = createBrowserSupabase()
      const { data, error } = await supabase.auth.signInWithPassword({
        email: resolveOwnerEmail(identifier),
        password,
      })

      if (error) {
        setErrorMessage(loginError)
        return
      }

      if (!isOwnerEmail(data.user?.email)) {
        await supabase.auth.signOut()
        setErrorMessage(ownerOnlyError)
        return
      }

      router.replace('/owner/dishes')
      router.refresh()
    } catch {
      setErrorMessage(serviceError)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#FFF4E6] text-[#023820]">
      <div className="min-h-screen flex flex-col items-center justify-start p-0 sm:justify-center sm:p-4">
        <main className="w-full max-w-md overflow-hidden bg-[#FFF4E6] sm:rounded-3xl sm:border-4 sm:border-[#023820]/15 sm:shadow-2xl">
          <header className="bg-[#EE3F24] px-5 py-5 text-[#FFEFCB] shadow-md">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border-2 border-[#F9A11B] bg-[#FFEFCB] p-2 shadow-sm">
                <svg className="h-8 w-8 text-[#EE3F24]" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M4 19h16v2H4zM4 15c0-4.42 3.58-8 8-8s8 3.58 8 8v2H4v-2zm8-6a5.98 5.98 0 00-5.66 4h11.32A5.98 5.98 0 0012 9zm0-5c.83 0 1.5-.67 1.5-1.5S12.83 1 12 1s-1.5.67-1.5 1.5S11.17 4 12 4z" />
                </svg>
              </div>
              <div>
                <p className="text-xs font-semibold text-[#FFEFCB]/85">Menu Bridge</p>
                <h1 className="text-xl font-black leading-tight">Log Masuk Pemilik / Owner Login</h1>
              </div>
            </div>
          </header>

          <section className="flex flex-col gap-5 p-5 sm:p-6">
            <p className="text-sm leading-relaxed text-[#023820]/75">
              Akses pengurusan menu pemilik / Owner access to menu management.
            </p>

            <form className="flex flex-col gap-4" onSubmit={handleSubmit} noValidate>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="owner-identifier" className="text-sm font-bold">
                  Nama Pengguna atau Emel / Username or Email
                </label>
                <input
                  id="owner-identifier"
                  name="username"
                  type="text"
                  autoComplete="username"
                  required
                  value={identifier}
                  onChange={(event) => setIdentifier(event.target.value)}
                  placeholder="Nama pengguna atau emel / Username or email"
                  className="h-12 rounded-xl border border-[#F9A11B]/50 bg-white/80 px-3 text-sm font-medium outline-none transition placeholder:text-[#023820]/45 focus:border-[#EE3F24] focus:ring-2 focus:ring-[#F9A11B]/50"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="owner-password" className="text-sm font-bold">
                  Kata Laluan / Password
                </label>
                <div className="relative">
                  <input
                    id="owner-password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder="Kata laluan / Password"
                    className="h-12 w-full rounded-xl border border-[#F9A11B]/50 bg-white/80 px-3 pr-24 text-sm font-medium outline-none transition placeholder:text-[#023820]/45 focus:border-[#EE3F24] focus:ring-2 focus:ring-[#F9A11B]/50"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((visible) => !visible)}
                    aria-label={showPassword ? 'Sembunyikan kata laluan / Hide password' : 'Papar kata laluan / Show password'}
                    className="absolute inset-y-0 right-2 flex items-center gap-1 rounded-lg px-2 text-xs font-bold text-[#023820]/70 hover:text-[#EE3F24] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EE3F24]"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Eye className="h-4 w-4" aria-hidden="true" />
                    )}
                    {showPassword ? 'Sembunyi / Hide' : 'Papar / Show'}
                  </button>
                </div>
              </div>

              {errorMessage && (
                <p role="alert" className="rounded-xl border border-[#EE3F24]/30 bg-[#EE3F24]/10 px-3 py-2.5 text-sm font-semibold text-[#A52715]">
                  {errorMessage}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="flex min-h-12 items-center justify-center rounded-xl bg-[#EE3F24] px-4 py-3 text-sm font-extrabold text-[#FFEFCB] shadow-md transition hover:bg-[#D9341D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F9A11B] disabled:cursor-wait disabled:opacity-70"
              >
                {submitting ? 'Sedang log masuk... / Logging in...' : 'Log Masuk / Login'}
              </button>
            </form>

            <Link
              href={backHref}
              className="self-center rounded-lg px-3 py-2 text-sm font-bold text-[#023820]/70 underline-offset-4 transition hover:text-[#EE3F24] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F9A11B]"
            >
              Kembali ke Menu / Back to Menu
            </Link>
          </section>
        </main>
      </div>
    </div>
  )
}
