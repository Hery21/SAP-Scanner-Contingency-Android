import { fireEvent, render, screen } from '@testing-library/react-native'
import { Pressable, Text } from 'react-native'
import { I18nProvider } from './I18nProvider'
import { format } from './format'
import type { Language } from './languages'
import { enMessages } from './locales/en'
import { idMessages } from './locales/id'
import { useI18n } from './useI18n'

function Probe() {
  const { language, messages, setLanguage, toggleLanguage } = useI18n()
  return (
    <>
      <Text>{'language:' + language}</Text>
      <Text>{messages.signIn.submit}</Text>
      <Text>{messages.errors.NETWORK_ERROR}</Text>
      <Text>{format(messages.signIn.retrying, { attempt: 2, maxAttempts: 3 })}</Text>
      <Pressable onPress={() => setLanguage('en')}>
        <Text>choose english</Text>
      </Pressable>
      <Pressable onPress={() => setLanguage('id')}>
        <Text>choose indonesian</Text>
      </Pressable>
      <Pressable onPress={() => setLanguage('fr' as unknown as Language)}>
        <Text>choose french</Text>
      </Pressable>
      <Pressable onPress={toggleLanguage}>
        <Text>toggle</Text>
      </Pressable>
    </>
  )
}

function renderProbe(initialLanguage?: Language) {
  return render(
    <I18nProvider initialLanguage={initialLanguage}>
      <Probe />
    </I18nProvider>,
  )
}

describe('I18nProvider and useI18n', () => {
  it('throws an error that names I18nProvider when it is used outside the provider', () => {
    const quiet = jest.spyOn(console, 'error').mockImplementation(() => undefined)
    expect(() => render(<Probe />)).toThrow('I18nProvider')
    quiet.mockRestore()
  })

  it('starts in Indonesian', () => {
    renderProbe()
    expect(screen.getByText('language:id')).toBeTruthy()
    expect(screen.getByText('Masuk')).toBeTruthy()
    expect(screen.getByText(idMessages.errors.NETWORK_ERROR)).toBeTruthy()
  })

  it('starts in the language it is told to', () => {
    renderProbe('en')
    expect(screen.getByText('language:en')).toBeTruthy()
    expect(screen.getByText('Sign in')).toBeTruthy()
  })

  it('starts in Indonesian when it is told a language that does not exist', () => {
    renderProbe('fr' as unknown as Language)
    expect(screen.getByText('language:id')).toBeTruthy()
  })

  it('changes every text when the language is set', () => {
    renderProbe()
    fireEvent.press(screen.getByText('choose english'))
    expect(screen.getByText('language:en')).toBeTruthy()
    expect(screen.getByText('Sign in')).toBeTruthy()
    expect(screen.getByText(enMessages.errors.NETWORK_ERROR)).toBeTruthy()
    fireEvent.press(screen.getByText('choose indonesian'))
    expect(screen.getByText('language:id')).toBeTruthy()
    expect(screen.getByText('Masuk')).toBeTruthy()
  })

  it('toggles between the two languages', () => {
    renderProbe()
    fireEvent.press(screen.getByText('toggle'))
    expect(screen.getByText('language:en')).toBeTruthy()
    fireEvent.press(screen.getByText('toggle'))
    expect(screen.getByText('language:id')).toBeTruthy()
  })

  it('ignores a language that does not exist, and keeps the current one', () => {
    renderProbe()
    fireEvent.press(screen.getByText('choose french'))
    expect(screen.getByText('language:id')).toBeTruthy()
    expect(screen.getByText('Masuk')).toBeTruthy()
  })

  it('fills in the numbers of the retry text, in both languages', () => {
    renderProbe()
    expect(screen.getByText(/\(2 \w+ 3\)/)).toBeTruthy()
    fireEvent.press(screen.getByText('toggle'))
    expect(screen.getByText(/\(2 \w+ 3\)/)).toBeTruthy()
  })
})
