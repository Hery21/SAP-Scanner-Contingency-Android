import type { Language } from './languages'
import { enMessages } from './locales/en'
import { idMessages } from './locales/id'
import type { Messages } from './messages'

// Record makes a language without a dictionary a TypeScript error.
export const MESSAGES: Record<Language, Messages> = {
  id: idMessages,
  en: enMessages,
}
