import { useEffect, useState, type ReactNode } from 'react'

const PLACEHOLDER_IMAGE = '/images/menu/placeholder.svg'

function getImageSource(imageUrl?: string | null) {
  return imageUrl?.trim() || PLACEHOLDER_IMAGE
}

type Props = {
  imageUrl?: string | null
  alt: string
  className?: string
  imageClassName?: string
  children?: ReactNode
}

export function DishImage({ imageUrl, alt, className = '', imageClassName = '', children }: Props) {
  const [source, setSource] = useState(() => getImageSource(imageUrl))
  const [placeholderFailed, setPlaceholderFailed] = useState(false)

  useEffect(() => {
    setSource(getImageSource(imageUrl))
    setPlaceholderFailed(false)
  }, [imageUrl])

  return (
    <div className={`relative shrink-0 overflow-hidden rounded-xl bg-[#023820]/10 shadow-inner ${className}`}>
      {placeholderFailed ? (
        <div
          role="img"
          aria-label={`${alt} placeholder`}
          className="flex h-full w-full flex-col items-center justify-center gap-1 bg-[#FFEFCB] p-1 text-[#023820]"
        >
          <svg className="h-1/2 w-1/2 text-[#EE3F24]" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M4 19h16v2H4zM4 15c0-4.42 3.58-8 8-8s8 3.58 8 8v2H4v-2zm8-6a5.98 5.98 0 00-5.66 4h11.32A5.98 5.98 0 0012 9zm0-5c.83 0 1.5-.67 1.5-1.5S12.83 1 12 1s-1.5.67-1.5 1.5S11.17 4 12 4z" />
          </svg>
          <span className="text-center text-[7px] font-black tracking-[0.12em]">MENU BRIDGE</span>
        </div>
      ) : (
        <img
          src={source}
          alt={alt}
          loading="lazy"
          onError={() => {
            if (source !== PLACEHOLDER_IMAGE) setSource(PLACEHOLDER_IMAGE)
            else setPlaceholderFailed(true)
          }}
          className={`h-full w-full object-cover ${imageClassName}`}
        />
      )}
      {children}
    </div>
  )
}
