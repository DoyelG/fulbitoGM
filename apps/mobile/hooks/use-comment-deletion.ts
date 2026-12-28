import { useState } from 'react'
import { Alert } from 'react-native'
import { useTranslation } from 'react-i18next'

export function useCommentDeletion(removeComment: (commentId: string) => Promise<void>) {
  const { t } = useTranslation()
  const [error, setError] = useState<string | null>(null)

  const confirmDelete = (commentId: string) => {
    Alert.alert(t('Borrar comentario'), t('¿Borrar este comentario?'), [
      { text: t('Cancelar'), style: 'cancel' },
      {
        text: t('Borrar'),
        style: 'destructive',
        onPress: () => {
          setError(null)
          removeComment(commentId).catch(() => setError(t('No se pudo borrar el comentario. Intentá de nuevo.')))
        },
      },
    ])
  }

  return { error, confirmDelete }
}
