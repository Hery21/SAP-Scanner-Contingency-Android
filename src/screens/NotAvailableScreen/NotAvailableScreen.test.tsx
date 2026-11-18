import { render, screen } from '@testing-library/react-native'
import { Themed } from '../../components/componentTestSupport'
import { I18nProvider } from '../../i18n/I18nProvider'
import { enMessages } from '../../i18n/locales/en'
import { idMessages } from '../../i18n/locales/id'
import { NotAvailableScreen } from './NotAvailableScreen'

const renderPage = (initialLanguage?: 'en' | 'id') =>
  render(
    <Themed>
      <I18nProvider initialLanguage={initialLanguage}>
        <NotAvailableScreen />
      </I18nProvider>
    </Themed>,
  )

describe('NotAvailableScreen', () => {
  it('says that the menu is not available yet, in Indonesian first', () => {
    renderPage()
    expect(screen.getByRole('header').props.children).toBe(idMessages.home.notAvailableTitle)
    expect(screen.getByText(idMessages.home.notAvailableBody)).toBeTruthy()
  })
  it('says it in English too', () => {
    renderPage('en')
    expect(screen.getByRole('header').props.children).toBe(enMessages.home.notAvailableTitle)
    expect(screen.getByText(enMessages.home.notAvailableBody)).toBeTruthy()
  })
})
