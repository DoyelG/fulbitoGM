import Image from 'next/image'
import type { ReactNode } from 'react'

type Props = {
  eyebrow: string
  title: string
  tabs?: ReactNode
  children: ReactNode
}

export default function AuthCard({ eyebrow, title, tabs, children }: Props) {
  return (
    <div className="flex min-h-[60vh] items-center justify-center px-4 py-8">
      <section
        aria-labelledby="action-title"
        className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-lg"
      >
        <header
          className={`bg-primary-gradient relative isolate overflow-hidden px-6 pt-6 text-white ${tabs ? '' : 'pb-8'}`}
        >
          <Image
            src="/scoreboard-ball.jpg"
            alt=""
            fill
            sizes="448px"
            className="pointer-events-none -z-10 object-cover object-right opacity-60 mix-blend-luminosity select-none [mask-image:linear-gradient(to_left,black_20%,transparent_70%)]"
          />
          <div className="flex items-center gap-3">
            <Image src="/logo-ball.png" alt="" width={36} height={36} unoptimized className="h-9 w-9" />
            <span className="text-xl font-extrabold">FulbitoApp</span>
          </div>
          <p className="mt-8 text-xs font-bold tracking-[0.14em] text-violet-200 uppercase">{eyebrow}</p>
          <h1 id="action-title" className="mt-2 text-2xl font-extrabold">
            {title}
          </h1>
          {tabs && <div className="-mx-6 mt-6">{tabs}</div>}
        </header>
        <div className="space-y-4 p-6 text-gray-700">{children}</div>
      </section>
    </div>
  )
}
