import { fireEvent, render, screen } from '@testing-library/react-native'
import { createRef } from 'react'
import type { TextInput } from 'react-native'
import { I18nProvider } from '../../i18n/I18nProvider'
import type { Language } from '../../i18n/languages'
import { enMessages } from '../../i18n/locales/en'
import { idMessages } from '../../i18n/locales/id'
import { darkPalette, layout, lightPalette, radius } from '../../theme/tokens'
import { TOGGLE_THEME, ThemeToggle, Themed, styleOf } from '../componentTestSupport'
import { ScanInput } from './ScanInput'

function renderInput(initialLanguage?: Language) {
  const onScan = jest.fn()
  const inputRef = createRef<TextInput>()
  render(
    <Themed>
      <ThemeToggle />
      <I18nProvider initialLanguage={initialLanguage}>
        <ScanInput onScan={onScan} inputRef={inputRef} />
      </I18nProvider>
    </Themed>,
  )
  return { onScan, inputRef }
}

const input = () => screen.getByTestId('scan-input')

// What a scanner does: it types the code, and then presses Enter.
function scan(text: string) {
  fireEvent.changeText(input(), text)
  fireEvent(input(), 'submitEditing')
}

describe('ScanInput: the field', () => {
  it('is named for a screen reader, in Indonesian at first', () => {
    renderInput()
    expect(screen.getByLabelText(idMessages.scan.inputLabel)).toBeTruthy()
  })
  it('is named in English when the language is English', () => {
    renderInput('en')
    expect(screen.getByLabelText(enMessages.scan.inputLabel)).toBeTruthy()
  })
  it('keeps the soft keyboard away, because a scanner types and a person does not', () => {
    renderInput()
    expect(input().props.showSoftInputOnFocus).toBe(false)
  })
  it('keeps the focus after Enter, so that the next scan has somewhere to go', () => {
    renderInput()
    expect(input().props.submitBehavior).toBe('submit')
  })
  it('does not correct, capitalise, complete or spell-check a code', () => {
    renderInput()
    expect(input().props.autoCapitalize).toBe('none')
    expect(input().props.autoCorrect).toBe(false)
    expect(input().props.autoComplete).toBe('off')
    expect(input().props.spellCheck).toBe(false)
  })
  it('is empty at first, and shows what is typed', () => {
    renderInput()
    expect(input().props.value).toBe('')
    fireEvent.changeText(input(), 'AB')
    expect(input().props.value).toBe('AB')
  })
})

describe('ScanInput: a scan', () => {
  it('reports the code when Enter comes, and empties the field for the next one', () => {
    const { onScan } = renderInput()
    scan('4006381333931')
    expect(onScan).toHaveBeenCalledTimes(1)
    expect(onScan).toHaveBeenCalledWith('4006381333931')
    expect(input().props.value).toBe('')
  })
  it('builds the code from the characters as the scanner types them', () => {
    const { onScan } = renderInput()
    fireEvent.changeText(input(), '4')
    fireEvent.changeText(input(), '40')
    fireEvent.changeText(input(), '400')
    fireEvent(input(), 'submitEditing')
    expect(onScan).toHaveBeenCalledWith('400')
  })
  it('reports nothing while the code is still being typed', () => {
    const { onScan } = renderInput()
    fireEvent.changeText(input(), '4006')
    expect(onScan).not.toHaveBeenCalled()
  })
  it('cleans the code: a scanner may end it with a carriage return or a tab', () => {
    const { onScan } = renderInput()
    scan('ABC\r')
    scan('DEF\t')
    expect(onScan).toHaveBeenNthCalledWith(1, 'ABC')
    expect(onScan).toHaveBeenNthCalledWith(2, 'DEF')
  })
  it('reports nothing for an Enter with nothing, or only white space, before it, and empties the field', () => {
    const { onScan } = renderInput()
    scan('')
    scan('  \r ')
    expect(onScan).not.toHaveBeenCalled()
    expect(input().props.value).toBe('')
  })
  it('takes scan after scan, each as its own code', () => {
    const { onScan } = renderInput()
    scan('A')
    scan('B')
    scan('A')
    expect(onScan.mock.calls).toEqual([['A'], ['B'], ['A']])
  })
})

describe('ScanInput: focus and readiness', () => {
  it('focuses the field when the area around it is pressed, so that a lost focus is one press away', () => {
    const { inputRef } = renderInput()
    const focus = jest.fn()
    inputRef.current = { focus } as unknown as TextInput
    fireEvent.press(screen.getByTestId('scan-input-area'))
    expect(focus).toHaveBeenCalledTimes(1)
  })
  it('keeps the area out of what a screen reader reads, so that the field itself is the one that is found', () => {
    renderInput()
    expect(screen.getByTestId('scan-input-area').props.accessible).toBe(false)
  })
  it('says that it is not ready until the field has the focus, and that it is ready while it has', () => {
    renderInput()
    expect(screen.getByTestId('scan-status').props.children).toBe(idMessages.scan.notReady)
    fireEvent(input(), 'focus')
    expect(screen.getByTestId('scan-status').props.children).toBe(idMessages.scan.ready)
    fireEvent(input(), 'blur')
    expect(screen.getByTestId('scan-status').props.children).toBe(idMessages.scan.notReady)
  })
  it('says it in English when the language is English', () => {
    renderInput('en')
    expect(screen.getByTestId('scan-status').props.children).toBe(enMessages.scan.notReady)
    fireEvent(input(), 'focus')
    expect(screen.getByTestId('scan-status').props.children).toBe(enMessages.scan.ready)
  })
})

describe('ScanInput: the look comes from the theme, in both colour schemes', () => {
  it('is a field in the look of the other fields: pale fill, border, 8 point corner, as high as a floating field', () => {
    renderInput()
    const box = styleOf(screen.getByTestId('scan-input-box'))
    expect(box.height).toBe(layout.floatingFieldHeight)
    expect(box.borderRadius).toBe(radius.medium)
    expect(box.borderWidth).toBe(layout.borderWidth)
    expect(box.backgroundColor).toBe(lightPalette.fieldFill)
    expect(box.borderColor).toBe(lightPalette.fieldBorder)
  })
  it('turns the border to the primary colour while it has the focus, in light and in dark', () => {
    renderInput()
    const border = () => styleOf(screen.getByTestId('scan-input-box')).borderColor
    fireEvent(input(), 'focus')
    expect(border()).toBe(lightPalette.primary)
    fireEvent.press(screen.getByText(TOGGLE_THEME))
    expect(border()).toBe(darkPalette.primary)
    fireEvent(input(), 'blur')
    expect(border()).toBe(darkPalette.fieldBorder)
  })
  it('shows the status in the success colour when ready and in the warning colour when not, in light and in dark', () => {
    renderInput()
    const dot = () => styleOf(screen.getByTestId('scan-status-dot')).backgroundColor
    expect(dot()).toBe(lightPalette.warning)
    fireEvent(input(), 'focus')
    expect(dot()).toBe(lightPalette.success)
    fireEvent.press(screen.getByText(TOGGLE_THEME))
    expect(dot()).toBe(darkPalette.success)
    fireEvent(input(), 'blur')
    expect(dot()).toBe(darkPalette.warning)
  })
  it('writes the code in the text colour and the status in the secondary text colour, in light and in dark', () => {
    renderInput()
    expect(styleOf(input()).color).toBe(lightPalette.text)
    expect(styleOf(screen.getByTestId('scan-status')).color).toBe(lightPalette.textSecondary)
    fireEvent.press(screen.getByText(TOGGLE_THEME))
    expect(styleOf(input()).color).toBe(darkPalette.text)
    expect(styleOf(screen.getByTestId('scan-status')).color).toBe(darkPalette.textSecondary)
  })
  it('uses the theme font', () => {
    renderInput()
    expect(styleOf(input()).fontFamily).toBe('Inter_400Regular')
  })
})
