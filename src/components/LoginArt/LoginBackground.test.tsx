import { render, screen } from '@testing-library/react-native'
import { StyleSheet } from 'react-native'
import { SvgXml } from 'react-native-svg'
import { LOGIN_BACKGROUND_XML } from '../../art/loginBackground'
import { styleOf } from '../componentTestSupport'
import { LoginBackground } from './LoginBackground'

// The picture is hidden from a screen reader on purpose, so the lookup must ask for hidden elements.
const frame = () => screen.getByTestId('login-background', { includeHiddenElements: true })

describe('LoginBackground', () => {
  it('fills the whole screen, behind what comes after it', () => {
    render(<LoginBackground />)
    expect(styleOf(frame())).toMatchObject(StyleSheet.absoluteFill)
  })
  it('draws the background picture, cut to fill the box', () => {
    render(<LoginBackground />)
    const picture = screen.UNSAFE_getByType(SvgXml)
    expect(picture.props.xml).toBe(LOGIN_BACKGROUND_XML)
    expect(picture.props.preserveAspectRatio).toBe('xMidYMid slice')
    expect(picture.props.width).toBe('100%')
    expect(picture.props.height).toBe('100%')
  })
  it('is hidden from a screen reader, because it is only decoration', () => {
    render(<LoginBackground />)
    expect(frame().props.accessibilityElementsHidden).toBe(true)
    expect(frame().props.importantForAccessibility).toBe('no-hide-descendants')
  })
  it('does not take the touches that are meant for the form over it', () => {
    render(<LoginBackground />)
    // React Native may keep pointerEvents as a prop or move it into the style, so either is accepted.
    const found =
      frame().props.pointerEvents ?? (styleOf(frame()) as { pointerEvents?: string }).pointerEvents
    expect(found).toBe('none')
  })
})
