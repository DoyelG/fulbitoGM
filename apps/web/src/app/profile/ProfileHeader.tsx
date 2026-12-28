'use client'

import Image from 'next/image'
import { useTranslation } from 'react-i18next'
import GradientHeader from '@/components/GradientHeader'

type ProfileHeaderProps = {
  email: string
  badges: string[]
  photoUrl?: string | null
}

export default function ProfileHeader({ email, badges, photoUrl }: ProfileHeaderProps) {
  const { t } = useTranslation()
  const avatar = (
    <div className="relative flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white/20 text-4xl font-bold uppercase ring-4 ring-white/60 backdrop-blur">
      {photoUrl ? (
        <Image src={photoUrl} alt={t('Foto de perfil')} fill unoptimized className="object-cover" />
      ) : (
        <span aria-hidden>{email.charAt(0)}</span>
      )}
    </div>
  )

  return (
    <GradientHeader leading={avatar} title={email.split('@')[0]} subtitle={email} stackedOnMobile>
      <ul aria-label={t('Roles')} className="mt-3 flex flex-wrap justify-center gap-2 sm:justify-start">
        {badges.map((badge) => (
          <li key={badge} className="rounded-full bg-white/20 px-3 py-1 text-xs font-semibold backdrop-blur">
            {badge}
          </li>
        ))}
      </ul>
    </GradientHeader>
  )
}
