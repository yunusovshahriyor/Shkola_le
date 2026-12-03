export type ExamType = 'patent' | 'rvp' | 'vnz'

export type ExamAnswer = { text: string; isCorrect: boolean }
export type ExamGroup = { label: string | null; answers: ExamAnswer[] }
export type ExamImage = { src: string; isCorrect: boolean }

export type ExamQuestion = {
  id: string
  type: 'text' | 'audio' | 'image' | 'input'
  title: string
  text: string
  audioUrl?: string
  correctInputAnswer?: string
  images?: ExamImage[]
  groups?: ExamGroup[]
}

export type ExamVariant = { id: number; questions: ExamQuestion[] }

export const examTypes: ExamType[] = ['patent', 'rvp', 'vnz']

export const examMeta: Record<ExamType, { tab: string; title: string; intro: string }> = {
  patent: {
    tab: 'Патент',
    title: 'Тест на патент',
    intro:
      'Тренировочные варианты экзамена по русскому языку, истории России и основам законодательства для получения патента.',
  },
  rvp: {
    tab: 'РВП',
    title: 'Тест на РВП',
    intro:
      'Тренировочные варианты комплексного экзамена для разрешения на временное проживание: чтение, аудирование, письмо и говорение.',
  },
  vnz: {
    tab: 'ВНЖ',
    title: 'Тест на ВНЖ',
    intro:
      'Тренировочные варианты комплексного экзамена для вида на жительство: чтение, аудирование, письмо, говорение, история и право.',
  },
}

const loaders: Record<ExamType, () => Promise<unknown>> = {
  patent: () => import('./exam/patent.json'),
  rvp: () => import('./exam/rvp.json'),
  vnz: () => import('./exam/vnz.json'),
}

type ExamModule = { default: { variants: ExamVariant[] } }

/** Вариантҳои иловагӣ (масалан, Патент 12–16), ки бо скрипти ҷудогона ворид шудаанд. */
const extraLoaders: Partial<Record<ExamType, () => Promise<unknown>>> = {
  patent: () => import('./exam/patent-extra.json'),
}

export async function loadExam(type: ExamType): Promise<ExamVariant[]> {
  const base = ((await loaders[type]()) as ExamModule).default.variants
  const extra = extraLoaders[type] ? ((await extraLoaders[type]!()) as ExamModule).default.variants : []
  return [...base, ...extra].sort((a, b) => a.id - b.id)
}

export function isOpenQuestion(q: ExamQuestion): boolean {
  return q.type === 'input' && !q.correctInputAnswer
}

/** Саволе, ки дар он ҳама вариантҳо «дуруст» ишора шудаанд — калиди ҷавоб пур нашудааст. */
export function isUnkeyedQuestion(q: ExamQuestion): boolean {
  if (q.type === 'image' && q.images?.length && q.images.every((img) => img.isCorrect)) return true
  return (q.groups ?? []).some((g) => g.answers.every((a) => a.isCorrect))
}

export function isGradable(q: ExamQuestion): boolean {
  return !isOpenQuestion(q) && !isUnkeyedQuestion(q)
}
