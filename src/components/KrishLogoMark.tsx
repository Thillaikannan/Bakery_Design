interface KrishLogoMarkProps {
  className?: string
}

/**
 * Stylized curved wing-blade "K" emblem inspired by the Krish Bakery and Sweets box crest.
 */
export function KrishLogoMark({ className = 'h-7 w-7' }: KrishLogoMarkProps) {
  return (
    <svg
      viewBox="0 0 100 100"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      {/* Left curved vertical stem */}
      <path d="M36 12 C23 32, 23 68, 36 88 C31 66, 31 34, 42 15 Z" />
      {/* Upper sweeping wing */}
      <path d="M40 46 C48 28, 62 18, 78 14 C65 25, 55 35, 45 50 Z" />
      {/* Middle accent swoop */}
      <path d="M43 52 C56 44, 68 42, 82 43 C69 49, 57 52, 46 56 Z" />
      {/* Lower sweeping wing */}
      <path d="M41 56 C55 62, 68 72, 80 84 C65 77, 52 69, 40 60 Z" />
    </svg>
  )
}
