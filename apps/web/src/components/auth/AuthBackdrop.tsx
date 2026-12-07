import Image from 'next/image'
import type { ReactNode } from 'react'

export default function AuthBackdrop({ children }: { children: ReactNode }) {
  return (
    <div className="bg-primary-gradient relative isolate flex min-h-[calc(100vh-var(--site-header-height,0px))] flex-col justify-center overflow-hidden">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <Image
          src="/scoreboard-ball.jpg"
          alt=""
          fill
          priority
          sizes="100vw"
          className="origin-right scale-100 object-cover object-right opacity-70 mix-blend-luminosity blur-[6px] select-none"
        />
        <div className="absolute inset-0 bg-[radial-gradient(55%_60%_at_50%_45%,color-mix(in_srgb,var(--color-violet-400)_40%,transparent),transparent_70%)]" />
        <div className="absolute inset-0 bg-gradient-to-b from-violet-200/20 via-transparent to-transparent" />
      </div>
      {children}
    </div>
  )
}
