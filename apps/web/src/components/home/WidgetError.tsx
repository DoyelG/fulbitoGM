import { useTranslation } from 'react-i18next'

type Props = { onRetry: () => void; message?: string }

export default function WidgetError({ onRetry, message }: Props) {
  const { t } = useTranslation()
  return (
    <div role="alert" className="flex flex-wrap items-center justify-between gap-3">
      <p className="text-sm text-gray-700">{message ?? t('No pudimos cargar los datos.')}</p>
      <button
        type="button"
        onClick={onRetry}
        className="min-h-11 rounded-lg border border-gray-300 px-4 text-sm font-semibold text-gray-900 hover:bg-gray-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      >
        {t('Reintentar')}
      </button>
    </div>
  )
}
