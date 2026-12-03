export type Phrase = {
  id: number
  ru: string
  tj: string
}

export type PhraseDay = {
  id: string
  date: string
  title: string
  phrases: Phrase[]
}
