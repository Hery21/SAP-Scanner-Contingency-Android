import { act, fireEvent, render, screen } from '@testing-library/react-native'
import { Modal } from 'react-native'
import { I18nProvider } from '../../i18n/I18nProvider'
import { format } from '../../i18n/format'
import type { Language } from '../../i18n/languages'
import { enMessages } from '../../i18n/locales/en'
import { idMessages } from '../../i18n/locales/id'
import { darkPalette, layout, lightPalette, radius, typography } from '../../theme/tokens'
import { TOGGLE_THEME, ThemeToggle, Themed, styleOf } from '../componentTestSupport'
import { DUPLICATE_DIALOG_MAX_WIDTH, DuplicateScanDialog } from './DuplicateScanDialog'

type Props = { visible?: boolean; code?: string; earlierTime?: string; initialLanguage?: Language }

// Things inside a modal, or hidden from a screen reader on purpose, are looked for with includeHiddenElements.
const hidden = { includeHiddenElements: true }
const byId = (id: string) => screen.getByTestId(id, hidden)

function renderDialog(props: Props = {}) {
  const onDismiss = jest.fn()
  render(
    <Themed>
      <ThemeToggle />
      <I18nProvider initialLanguage={props.initialLanguage}>
        <DuplicateScanDialog
          visible={props.visible ?? true}
          code={props.code ?? '4006381333931'}
          earlierTime={props.earlierTime ?? '09:05:07'}
          onDismiss={onDismiss}
        />
      </I18nProvider>
    </Themed>,
  )
  return { onDismiss }
}

describe('DuplicateScanDialog: when it is shown', () => {
  it('draws nothing when it is not visible', () => {
    renderDialog({ visible: false })
    expect(screen.queryByTestId('duplicate-dialog', hidden)).toBeNull()
    expect(screen.UNSAFE_queryByType(Modal)).toBeNull()
  })
  it('is a modal that is told to be visible, has a see-through background and no animation', () => {
    renderDialog()
    const modal = screen.UNSAFE_getByType(Modal)
    expect(modal.props.visible).toBe(true)
    expect(modal.props.transparent).toBe(true)
    expect(modal.props.animationType).toBe('none')
  })
  it('says what happened, in Indonesian at first', () => {
    renderDialog()
    expect(byId('duplicate-dialog-title').props.children).toBe(idMessages.scan.duplicateTitle)
    expect(byId('duplicate-dialog-code').props.children).toBe('4006381333931')
    expect(byId('duplicate-dialog-body').props.children).toBe(
      format(idMessages.scan.duplicateBody, { time: '09:05:07' }),
    )
    expect(screen.getByText(idMessages.scan.duplicateDismiss, hidden)).toBeTruthy()
  })
  it('says it in English when the language is English', () => {
    renderDialog({ initialLanguage: 'en', earlierTime: '23:59:01' })
    expect(byId('duplicate-dialog-title').props.children).toBe(enMessages.scan.duplicateTitle)
    expect(byId('duplicate-dialog-body').props.children).toBe(
      format(enMessages.scan.duplicateBody, { time: '23:59:01' }),
    )
  })
  it('shows a long code whole, and a code with special characters as it is', () => {
    const code = '<b>X&Y</b>' + 'Z'.repeat(300)
    renderDialog({ code })
    expect(byId('duplicate-dialog-code').props.children).toBe(code)
  })
})

describe('DuplicateScanDialog: closing it', () => {
  it('closes with its button', () => {
    const { onDismiss } = renderDialog()
    fireEvent.press(byId('duplicate-dialog-dismiss'))
    expect(onDismiss).toHaveBeenCalledTimes(1)
  })
  it('closes with the back button of Android, which the modal reports', () => {
    const { onDismiss } = renderDialog()
    act(() => {
      screen.UNSAFE_getByType(Modal).props.onRequestClose()
    })
    expect(onDismiss).toHaveBeenCalledTimes(1)
  })
  it('does not close with a press next to it: a stray press must not dismiss a warning', () => {
    const { onDismiss } = renderDialog()
    const backdrop = byId('duplicate-dialog-backdrop')
    expect(backdrop.props.onPress).toBeUndefined()
    fireEvent.press(backdrop)
    expect(onDismiss).not.toHaveBeenCalled()
  })
})

describe('DuplicateScanDialog: for a screen reader', () => {
  it('is an alert, with a heading, so that it is read out when it opens', () => {
    renderDialog()
    expect(byId('duplicate-dialog').props.accessibilityRole).toBe('alert')
    expect(byId('duplicate-dialog-title').props.accessibilityRole).toBe('header')
  })
  it('keeps the warning mark away from a screen reader, because the title already says it', () => {
    renderDialog()
    expect(byId('duplicate-dialog-icon').props.accessibilityElementsHidden).toBe(true)
    expect(byId('duplicate-dialog-icon').props.importantForAccessibility).toBe(
      'no-hide-descendants',
    )
  })
})

describe('DuplicateScanDialog: the look comes from the theme, in both colour schemes', () => {
  it('covers the screen with the overlay colour, in light and in dark', () => {
    renderDialog()
    expect(styleOf(byId('duplicate-dialog-backdrop')).flex).toBe(1)
    expect(styleOf(byId('duplicate-dialog-backdrop')).backgroundColor).toBe(lightPalette.overlay)
    fireEvent.press(screen.getByText(TOGGLE_THEME))
    expect(styleOf(byId('duplicate-dialog-backdrop')).backgroundColor).toBe(darkPalette.overlay)
  })
  it('draws the card on the raised surface with a border and a large corner, in light and in dark', () => {
    renderDialog()
    const card = () => styleOf(byId('duplicate-dialog'))
    expect(card().backgroundColor).toBe(lightPalette.surfaceRaised)
    expect(card().borderColor).toBe(lightPalette.border)
    expect(card().borderWidth).toBe(layout.borderWidth)
    expect(card().borderRadius).toBe(radius.large)
    fireEvent.press(screen.getByText(TOGGLE_THEME))
    expect(card().backgroundColor).toBe(darkPalette.surfaceRaised)
    expect(card().borderColor).toBe(darkPalette.border)
  })
  it('is as wide as the screen allows, up to a limit, so that it does not stretch over a tablet', () => {
    renderDialog()
    expect(styleOf(byId('duplicate-dialog')).width).toBe('100%')
    expect(styleOf(byId('duplicate-dialog')).maxWidth).toBe(DUPLICATE_DIALOG_MAX_WIDTH)
  })
  it('draws the warning mark as a round disc in the warning container, in light and in dark', () => {
    renderDialog()
    const disc = () => styleOf(byId('duplicate-dialog-icon'))
    expect(disc().borderRadius).toBe(radius.pill)
    expect(disc().width).toBe(layout.touchTargetMinimum)
    expect(disc().backgroundColor).toBe(lightPalette.warningContainer)
    fireEvent.press(screen.getByText(TOGGLE_THEME))
    expect(disc().backgroundColor).toBe(darkPalette.warningContainer)
  })
  it('writes the title and the code in the text colour and the line in the secondary colour, in light and in dark', () => {
    renderDialog()
    const color = (id: string) => styleOf(byId(id)).color
    expect(color('duplicate-dialog-title')).toBe(lightPalette.text)
    expect(color('duplicate-dialog-code')).toBe(lightPalette.text)
    expect(color('duplicate-dialog-body')).toBe(lightPalette.textSecondary)
    fireEvent.press(screen.getByText(TOGGLE_THEME))
    expect(color('duplicate-dialog-title')).toBe(darkPalette.text)
    expect(color('duplicate-dialog-body')).toBe(darkPalette.textSecondary)
  })
  it('uses the theme fonts', () => {
    renderDialog()
    expect(styleOf(byId('duplicate-dialog-title')).fontFamily).toBe(typography.family.bold)
    expect(styleOf(byId('duplicate-dialog-body')).fontFamily).toBe(typography.family.regular)
  })
})
