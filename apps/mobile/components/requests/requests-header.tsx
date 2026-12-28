import Feather from '@expo/vector-icons/Feather'
import { View } from 'react-native'

import { PrimaryColors } from '@/constants/theme'
import GradientHeader from '@/components/ui/gradient-header/gradient-header'

import { styles } from './requests-header.styles'
import { useTranslation } from 'react-i18next'

type Props = {
  pendingCount: number
  tournamentName?: string
}

export function RequestsHeader({ pendingCount, tournamentName }: Props) {
  const { t } = useTranslation()
  const status =
    pendingCount === 0 ? t('Estás al día') : `${pendingCount} ${pendingCount === 1 ? 'pendiente' : 'pendientes'}`
  const subtitle = tournamentName ? `${status} · ${tournamentName}` : status

  return (
    <GradientHeader
      leading={
        <View style={styles.iconWrap}>
          <Feather name="inbox" size={28} color={PrimaryColors.onPrimary} />
        </View>
      }
      title={t('Solicitudes')}
      subtitle={subtitle}
    />
  )
}
