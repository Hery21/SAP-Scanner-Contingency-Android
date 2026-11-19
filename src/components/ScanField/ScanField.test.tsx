import { render, screen } from '@testing-library/react-native'
import { createRef } from 'react'
import type { TextInput } from 'react-native'
import { I18nProvider } from '../../i18n/I18nProvider'
import { layout, lightPalette, radius } from '../../theme/tokens'
import { Themed, styleOf } from '../componentTestSupport'
import { ScanField, type ScanFieldProps } from './ScanField'

function renderScan(props: Partial<ScanFieldProps> = {}) {
  render(
    <Themed>
      <I18nProvider>
        <ScanField
          label="Batch"
          ready={false}
          lockedText="Complete the form before scanning."
          readyText="Ready"
          onScan={jest.fn()}
          inputRef={createRef<TextInput>()}
          testID="scan"
          {...props}
        />
      </I18nProvider>
    </Themed>,
  )
}

describe('ScanField: when it is ready', () => {
  it('is a card with the scan symbol and the instruction for the device button, above the field', () => {
    renderScan({ ready: true, readyText: 'Ready to scan, press the scan button on the device' })
    expect(screen.getByTestId('icon-scan')).toBeTruthy()
    expect(screen.getByText('Ready to scan, press the scan button on the device')).toBeTruthy()
    expect(screen.getByTestId('scan-input')).toBeTruthy()
    expect(styleOf(screen.getByTestId('scan-card')).backgroundColor).toBe(
      lightPalette.primaryContainer,
    )
  })

  it('is at least 190 high and keeps its content in the middle, as the spec asks (180 to 210)', () => {
    renderScan({ ready: true, readyText: 'Ready' })
    const style = styleOf(screen.getByTestId('scan-card'))
    expect(style.minHeight).toBe(layout.scanCardMinHeight)
    expect(layout.scanCardMinHeight).toBe(190)
    expect(style.justifyContent).toBe('center')
  })
})

describe('ScanField: before the form is complete', () => {
  it('says why a scan cannot be taken, instead of the field', () => {
    renderScan()
    expect(screen.getByText('Complete the form before scanning.')).toBeTruthy()
    expect(screen.queryByTestId('scan-input')).toBeNull()
    expect(screen.queryByTestId('scan-status')).toBeNull()
  })
  it('shows the label of the field, as a heading for a screen reader', () => {
    renderScan()
    expect(screen.getByTestId('scan-label').props.children).toBe('Batch')
    expect(screen.getByTestId('scan-label').props.accessibilityRole).toBe('header')
  })
  it('is one thing for a screen reader: the label and the reason', () => {
    renderScan()
    const locked = screen.getByTestId('scan-locked')
    expect(locked.props.accessible).toBe(true)
    expect(locked.props.accessibilityLabel).toBe('Batch, Complete the form before scanning.')
  })
  it('is a box in the look of a field, in the quiet colours of a field that cannot be used', () => {
    renderScan()
    const box = styleOf(screen.getByTestId('scan-locked'))
    expect(box.minHeight).toBe(layout.floatingFieldHeight)
    expect(box.borderRadius).toBe(radius.medium)
    expect(box.borderWidth).toBe(layout.borderWidth)
    expect(box.borderColor).toBe(lightPalette.border)
    expect(box.backgroundColor).toBe(lightPalette.fieldFill)
  })
  it('writes the reason in the secondary colour, which is dark enough to read', () => {
    renderScan()
    expect(styleOf(screen.getByText('Complete the form before scanning.')).color).toBe(
      lightPalette.textSecondary,
    )
  })
  it('leaves the reference of the field empty, because there is no field to focus', () => {
    const inputRef = createRef<TextInput>()
    renderScan({ inputRef })
    expect(inputRef.current).toBeNull()
  })
})

describe('ScanField: once the form is complete', () => {
  it('draws the field that the scanner types into, under its label', () => {
    renderScan({ ready: true })
    expect(screen.getByTestId('scan-input')).toBeTruthy()
    expect(screen.getByTestId('scan-label').props.children).toBe('Batch')
  })
  it('says that it is not ready to scan until the field has the focus, as the scan screen does', () => {
    renderScan({ ready: true })
    expect(screen.getByTestId('scan-status').props.children).toBe(
      'Belum siap. Ketuk di sini untuk memindai.',
    )
  })
  it('does not draw the reason any more', () => {
    renderScan({ ready: true })
    expect(screen.queryByTestId('scan-locked')).toBeNull()
    expect(screen.queryByText('Complete the form before scanning.')).toBeNull()
  })
  it('works without an id', () => {
    renderScan({ testID: undefined, ready: true })
    expect(screen.getByText('Batch')).toBeTruthy()
    expect(screen.getByTestId('scan-input')).toBeTruthy()
  })
})
