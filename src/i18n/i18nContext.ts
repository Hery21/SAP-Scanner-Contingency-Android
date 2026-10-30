import { createContext } from 'react'
import type { Language } from './languages'
import type { Messages } from './messages'

export type I18nContextValue = {
  language: Language
  // The dictionary of the current language.
  messages: Messages
  // A value that is not a language is ignored.
  setLanguage(next: Language): void
  toggleLanguage(): void
}

export const I18nContext = createContext<I18nContextValue | null>(null)
