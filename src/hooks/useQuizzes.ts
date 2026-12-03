import { useEffect, useState } from 'react'
import { collection, onSnapshot, orderBy, query, Timestamp } from 'firebase/firestore'
import { getDb } from '../lib/firebase'

const COLLECTION = 'quizzes'

export type Quiz = {
  id: string
  question: string
  options: string[]
  type: 'regular' | 'quiz'
  isAnonymous: boolean
  allowsMultipleAnswers: boolean
  isClosed: boolean
  totalVoterCount: number
  correctOptionId: number | null
  createdAt: Date
}

type FirestoreQuizDoc = {
  question?: string
  options?: string[]
  type?: 'regular' | 'quiz'
  isAnonymous?: boolean
  allowsMultipleAnswers?: boolean
  isClosed?: boolean
  totalVoterCount?: number
  correctOptionId?: number | null
  createdAt?: Timestamp
}

/**
 * Дар реҷаи зинда ба коллексияи "quizzes" гӯш мекунад — ҳар викторинаи нав
 * дар канал дарҳол дар сайт намоён мешавад.
 */
export function useQuizzes(): { quizzes: Quiz[]; loading: boolean } {
  const [quizzes, setQuizzes] = useState<Quiz[]>([])
  const [loading, setLoading] = useState(() => getDb() !== null)

  useEffect(() => {
    const db = getDb()
    if (!db) return

    const q = query(collection(db, COLLECTION), orderBy('createdAt', 'desc'))

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const next: Quiz[] = []

        snapshot.forEach((doc) => {
          const data = doc.data() as FirestoreQuizDoc
          if (!data.question || !data.options?.length) return

          next.push({
            id: doc.id,
            question: data.question,
            options: data.options,
            type: data.type ?? 'regular',
            isAnonymous: data.isAnonymous ?? true,
            allowsMultipleAnswers: data.allowsMultipleAnswers ?? false,
            isClosed: data.isClosed ?? false,
            totalVoterCount: data.totalVoterCount ?? 0,
            correctOptionId: data.correctOptionId ?? null,
            createdAt: data.createdAt instanceof Timestamp ? data.createdAt.toDate() : new Date(),
          })
        })

        setQuizzes(next)
        setLoading(false)
      },
      (error) => {
        console.warn('Не удалось получить викторины из Firestore:', error)
        setLoading(false)
      },
    )

    return () => unsubscribe()
  }, [])

  return { quizzes, loading }
}
