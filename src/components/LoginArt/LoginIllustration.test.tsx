import { render, screen } from '@testing-library/react-native'
import { SvgXml } from 'react-native-svg'
import {
  LOGIN_ILLUSTRATION_ASPECT_RATIO,
  LOGIN_ILLUSTRATION_XML,
} from '../../art/loginIllustration'
import { styleOf } from '../componentTestSupport'
import { LoginIllustration } from './LoginIllustration'

// The picture is hidden from a screen reader on purpose, so the lookup must ask for hidden elements.
const frame = () => screen.getByTestId('login-illustration', { includeHiddenElements: true })

describe('LoginIllustration', () => {
  it('draws the illustration', () => {
    render(<LoginIllustration />)
    const picture = screen.UNSAFE_getByType(SvgXml)
    expect(picture.props.xml).toBe(LOGIN_ILLUSTRATION_XML)
    expect(picture.props.width).toBe('100%')
    expect(picture.props.height).toBe('100%')
  })
  it('is 60 percent of the width of the box it is in, with the shape of the picture', () => {
    render(<LoginIllustration />)
    const style = styleOf(frame())
    expect(style.width).toBe('60%')
    expect(style.aspectRatio).toBe(LOGIN_ILLUSTRATION_ASPECT_RATIO)
  })
  it('is hidden from a screen reader, because it is only decoration', () => {
    render(<LoginIllustration />)
    expect(frame().props.accessibilityElementsHidden).toBe(true)
    expect(frame().props.importantForAccessibility).toBe('no-hide-descendants')
  })
  it('does not take touches', () => {
    render(<LoginIllustration />)
    // React Native may keep pointerEvents as a prop or move it into the style, so either is accepted.
    const found =
      frame().props.pointerEvents ?? (styleOf(frame()) as { pointerEvents?: string }).pointerEvents
    expect(found).toBe('none')
  })
})
