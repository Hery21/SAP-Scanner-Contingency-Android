import { fireEvent, render, screen } from '@testing-library/react-native'
import { darkPalette, layout, lightPalette } from '../../theme/tokens'
import { TOGGLE_THEME, ThemeToggle, Themed } from '../componentTestSupport'
import { ICON_NAMES, Icon, type IconName } from './Icon'

function renderIcon(name: IconName, props: { size?: number; color?: string } = {}) {
  render(
    <Themed>
      <ThemeToggle />
      <Icon name={name} {...props} />
    </Themed>,
  )
}

describe('Icon', () => {
  it.each(ICON_NAMES)('draws the %s icon', (name) => {
    renderIcon(name)
    expect(screen.getByTestId('icon-' + name)).toBeTruthy()
  })

  it('is the large icon size of the theme by default, and takes another size', () => {
    renderIcon('pulp')
    expect(screen.getByTestId('icon-pulp').props.width).toBe(layout.iconLarge)
    screen.unmount()
    renderIcon('pulp', { size: 40 })
    expect(screen.getByTestId('icon-pulp').props.width).toBe(40)
  })

  it('is drawn in the primary colour of the active theme, and takes another colour', () => {
    renderIcon('apr')
    expect(screen.getByTestId('icon-apr').props.stroke).toBe(lightPalette.primary)
    fireEvent.press(screen.getByText(TOGGLE_THEME))
    expect(screen.getByTestId('icon-apr').props.stroke).toBe(darkPalette.primary)
    screen.unmount()
    renderIcon('apr', { color: '#123456' })
    expect(screen.getByTestId('icon-apr').props.stroke).toBe('#123456')
  })

  it('is hidden from a screen reader, because the label next to it says what it is', () => {
    renderIcon('ihp')
    let node = screen.getByTestId('icon-ihp').parent
    while (node && node.props.accessible === undefined) node = node.parent
    expect(node?.props.accessible).toBe(false)
  })
})
