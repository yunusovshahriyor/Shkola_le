const RU_FLAG = '🇷🇺'
const TJ_FLAG = '🇹🇯'

const PAIR_LINE_RE = new RegExp(`^${RU_FLAG}\\s*(.+?)\\s*[—\\-–]\\s*${TJ_FLAG}\\s*(.+)$`, 'u')

function cleanText(s: string): string {
  return s.replace(/\s+/g, ' ').trim()
}

export type ParsedPair = { ru: string; tj: string }

/**
 * Ду формати паёмҳои канал дастгирӣ мешавад:
 * 1. Ҷуфти якасатра: "🇷🇺 RU — 🇹🇯 TJ"
 * 2. Ҷуфти дусатра: сатри 🇷🇺 пас аз он сатри 🇹🇯
 */
export function parsePhrasePost(rawText: string): { title: string | null; pairs: ParsedPair[] } {
  const lines = rawText.split('\n').map((l) => l.trim())
  const pairs: ParsedPair[] = []
  let pendingRu: string | null = null
  let titleLine: string | null = null

  for (const line of lines) {
    if (!line) continue

    const pairMatch = line.match(PAIR_LINE_RE)
    if (pairMatch) {
      pairs.push({ ru: cleanText(pairMatch[1]), tj: cleanText(pairMatch[2]) })
      pendingRu = null
      continue
    }

    if (line.startsWith(RU_FLAG)) {
      pendingRu = cleanText(line.slice(RU_FLAG.length))
      continue
    }

    if (line.startsWith(TJ_FLAG) && pendingRu !== null) {
      pairs.push({ ru: pendingRu, tj: cleanText(line.slice(TJ_FLAG.length)) })
      pendingRu = null
      continue
    }

    if (titleLine === null && pairs.length === 0) {
      titleLine = line
    }
  }

  return { title: titleLine, pairs }
}

export function formatPostDate(date: Date): string {
  return new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long' }).format(date)
}
