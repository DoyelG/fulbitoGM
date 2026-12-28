import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import Chevron from '../shared/Icons/Chevron'

type Props = {
  text: string
}

const PADDING = 5
const LINE_HEIGHT = 20 + PADDING

export function MatchDescription({ text }: Props) {
  const { t } = useTranslation()
  const [isExpanded, setExpanded] = useState<boolean>(false)
  const [textHeight, setTextHeight] = useState(0)
  const textRef = useRef<HTMLParagraphElement>(null)

  useEffect(() => {
    if (textRef.current) {
      setTextHeight(textRef.current.scrollHeight)
    }
  }, [])

  const isTruncatable = textHeight > LINE_HEIGHT

  return (
    <div className="flex flex-wrap items-start gap-3">
      <button
        type="button"
        onClick={() => setExpanded((e) => !e)}
        disabled={!isTruncatable}
        aria-expanded={isExpanded}
        aria-label={isExpanded ? t('Contraer descripción') : t('Expandir descripción')}
        className="flex flex-1 min-w-0 items-start gap-1.5 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 rounded disabled:cursor-default"
      >
        <p
          ref={textRef}
          className={`flex-1 min-w-0 text-sm font-light text-gray-700 break-words whitespace-pre-wrap ${
            isExpanded ? '' : 'line-clamp-1'
          }`}
        >
          {text}
        </p>
        {isTruncatable && (
          <Chevron direction={isExpanded ? 'up' : 'down'} className="shrink-0 cursor-pointer text-gray-400" />
        )}
      </button>
    </div>
  )
}
