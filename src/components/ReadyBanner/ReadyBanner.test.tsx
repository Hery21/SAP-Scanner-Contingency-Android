import { render, screen } from '@testing-library/react-native'
import { lightPalette } from '../../theme/tokens'
import { Themed, styleOf } from '../componentTestSupport'
import { ReadyBanner } from './ReadyBanner'

const draw = (state: 'ready' | 'notReady' | 'done', caption?: string) =>
  render(
    <Themed>
      <ReadyBanner testID="banner" state={state} title="Siap memindai" caption={caption} />
    </Themed>,
  )

describe('ReadyBanner', () => {
  it('is green only when a scan will be taken', () => {
    draw('ready', 'Arahkan pemindai ke barcode')
    expect(styleOf(screen.getByTestId('banner')).backgroundColor).toBe(lightPalette.deepSuccess)
    expect(screen.getByTestId('banner').props.accessibilityLabel).toBe(
      'Siap memindai, Arahkan pemindai ke barcode',
    )
  })
  it('is grey when the scanner cannot take a scan', () => {
    draw('notReady')
    expect(styleOf(screen.getByTestId('banner')).backgroundColor).toBe(lightPalette.textSecondary)
  })
  it('shows a tick instead of the scan symbol when everything is in', () => {
    draw('done')
    expect(screen.getByTestId('icon-check', { includeHiddenElements: true })).toBeTruthy()
  })
})
