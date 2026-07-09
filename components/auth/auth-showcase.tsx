import {
  MapPinIcon,
  StarIcon,
  StorefrontIcon,
  TrendUpIcon,
} from "@phosphor-icons/react/dist/ssr";

export function AuthShowcase() {
  return (
    <div className="relative flex h-full w-full flex-col justify-end overflow-hidden rounded-3xl bg-gradient-to-br from-neutral-700 via-neutral-900 to-black p-10 text-white">
      {/* Soft glows */}
      <div className="pointer-events-none absolute -top-20 -right-16 size-72 rounded-full bg-white/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -left-12 size-72 rounded-full bg-neutral-500/30 blur-3xl" />

      {/* Dotted grid */}
      <svg
        aria-hidden
        className="absolute top-40 right-10 text-white/25"
        width="132"
        height="96"
      >
        <defs>
          <pattern id="auth-dots" width="16" height="16" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="2" fill="currentColor" />
          </pattern>
        </defs>
        <rect width="132" height="96" fill="url(#auth-dots)" />
      </svg>

      {/* Floating cards + icon bubbles */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute top-12 left-[28%] flex size-16 items-center justify-center rounded-full bg-white text-neutral-900 shadow-xl">
          <StorefrontIcon size={26} weight="fill" />
        </div>
        <div className="absolute top-40 left-[14%] flex size-14 items-center justify-center rounded-full bg-white text-sky-500 shadow-xl">
          <MapPinIcon size={22} weight="fill" />
        </div>
        <div className="absolute top-[46%] right-[12%] flex size-14 items-center justify-center rounded-full bg-white text-neutral-900 shadow-xl">
          <StarIcon size={22} weight="fill" />
        </div>

        {/* Stats card */}
        <div className="absolute top-[38%] left-8 w-72 rounded-2xl bg-white p-5 text-neutral-900 shadow-2xl">
          <div className="flex items-baseline justify-between">
            <div>
              <p className="text-2xl font-bold tracking-tight">1,284</p>
              <p className="text-xs text-neutral-500">Shops nearby</p>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-1 text-xs font-semibold text-emerald-600">
              <TrendUpIcon size={13} weight="bold" /> +18%
            </span>
          </div>
          <svg viewBox="0 0 260 64" className="mt-4 w-full" preserveAspectRatio="none">
            <defs>
              <linearGradient id="auth-spark" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#171717" stopOpacity="0.28" />
                <stop offset="100%" stopColor="#171717" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path
              d="M0 46 L40 40 L80 44 L120 28 L160 32 L200 16 L260 22 L260 64 L0 64 Z"
              fill="url(#auth-spark)"
            />
            <path
              d="M0 46 L40 40 L80 44 L120 28 L160 32 L200 16 L260 22"
              fill="none"
              stroke="#171717"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        {/* Rating card */}
        <div className="absolute top-16 right-8 w-52 rounded-2xl bg-white p-5 text-neutral-900 shadow-2xl">
          <p className="text-sm font-semibold">Top rated</p>
          <div className="mt-3 flex flex-col items-center">
            <div className="flex size-20 items-center justify-center rounded-full bg-gradient-to-br from-neutral-700 to-black text-white shadow-inner">
              <StorefrontIcon size={34} weight="fill" />
            </div>
            <p className="mt-3 text-xs text-neutral-500">Average rating</p>
            <p className="text-xl font-bold">4.9 / 5</p>
          </div>
        </div>
      </div>

      {/* Tagline */}
      <div className="relative max-w-sm">
        <h2 className="text-3xl font-bold leading-tight tracking-tight">
          Put your shop <br /> on the map.
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-white/85">
          Register once with a verified address and let nearby customers discover
          you across the web.
        </p>

      </div>
    </div>
  );
}
