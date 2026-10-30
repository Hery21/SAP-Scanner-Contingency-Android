// The languages of the app. The app starts in Indonesian, whatever the language of the device (decided with the owner).
export const LANGUAGES = ['id', 'en'] as const

export type Language = (typeof LANGUAGES)[number]

export const DEFAULT_LANGUAGE: Language = 'id'

// Each language is named in itself, so that a person can find theirs without reading the current one.
export const LANGUAGE_NAMES: Record<Language, string> = {
  id: 'Bahasa Indonesia',
  en: 'English',
}

export function isLanguage(value: unknown): value is Language {
  return typeof value === 'string' && (LANGUAGES as readonly string[]).includes(value)
}

// The language after this one, going round. With two languages this is the switch.
export function nextLanguage(current: Language): Language {
  const index = LANGUAGES.indexOf(current)
  return LANGUAGES[(index + 1) % LANGUAGES.length] ?? DEFAULT_LANGUAGE
}
