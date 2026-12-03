import { useEffect, useState } from 'react'
import { collection, onSnapshot, orderBy, query, Timestamp } from 'firebase/firestore'
import { getDb } from '../lib/firebase'
import { parsePhrasePost, formatPostDate } from '../utils/parsePhrasePost'
import type { PhraseDay } from '../data/phraseDays'

const COLLECTION = 'phrases'

type FirestorePhraseDoc = {
  text?: string
  rawText?: string
  createdAt?: Timestamp
}

/**
 * Дар реҷаи зинда (агар .env пур шуда бошад) аз Firestore тавассути onSnapshot
 * гӯш мекунад — ҳар пости нав дар канал дарҳол дар сайт намоён мешавад.
 * Агар пайваст нашавад ё .env холӣ бошад, рӯйхат холӣ мемонад.
 */
export function usePhraseDays(): { days: PhraseDay[]; isLive: boolean; loading: boolean } {
  const [days, setDays] = useState<PhraseDay[]>([])
  const [isLive, setIsLive] = useState(false)
  const [loading, setLoading] = useState(() => getDb() !== null)

  useEffect(() => {
    const db = getDb()
    if (!db) return

    const q = query(collection(db, COLLECTION), orderBy('createdAt', 'asc'))

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const nextDays: PhraseDay[] = []

        snapshot.forEach((doc) => {
          const data = doc.data() as FirestorePhraseDoc
          const rawText = data.text || data.rawText || ''
          const { title, pairs } = parsePhrasePost(rawText)
          if (pairs.length === 0) return

          const createdAt = data.createdAt instanceof Timestamp ? data.createdAt.toDate() : new Date()

          nextDays.push({
            id: `day-${doc.id}`,
            date: formatPostDate(createdAt),
            title: title || 'Подборка слов',
            phrases: pairs.map((p, index) => ({ id: index + 1, ru: p.ru, tj: p.tj })),
          })
        })

        setDays(nextDays)
        setIsLive(true)
        setLoading(false)
      },
      (error) => {
        console.warn('Не удалось получить данные из Firestore:', error)
        setIsLive(false)
        setLoading(false)
      },
    )

    return () => unsubscribe()
  }, [])

  return { days, isLive, loading }
}
