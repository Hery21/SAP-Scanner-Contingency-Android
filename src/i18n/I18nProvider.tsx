import { useCallback, useMemo, useState, type PropsWithChildren } from 'react'
import { MESSAGES } from './dictionaries'
import { I18nContext, type I18nContextValue } from './i18nContext'
import { DEFAULT_LANGUAGE, isLanguage, nextLanguage, type Language } from './languages'

type I18nProviderProps = PropsWithChildren<{
  // Only the first value is used. Without one, or with one that is not a language, the app starts in Indonesian.
  initialLanguage?: Language
}>

// The language is kept in memory and is not remembered after the app closes. The theme choice is the same: both wait for the
// storage decision of Phase 5.
export function I18nProvider({ children, initialLanguage }: I18nProviderProps) {
  const [language, setCurrent] = useState<Language>(() =>
    isLanguage(initialLanguage) ? initialLanguage : DEFAULT_LANGUAGE,
  )

  const setLanguage = useCallback((next: Language) => {
    if (isLanguage(next)) setCurrent(next)
  }, [])

  const toggleLanguage = useCallback(() => {
    setCurrent((current) => nextLanguage(current))
  }, [])

  const value = useMemo<I18nContextValue>(
    () => ({ language, messages: MESSAGES[language], setLanguage, toggleLanguage }),
    [language, setLanguage, toggleLanguage],
  )

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}
