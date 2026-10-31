import { render, screen } from '@testing-library/react-native'
import Svg, { Path } from 'react-native-svg'
import { TAB_ICON_PATHS, type TabIconName } from '../../art/tabIcons'
import { layout } from '../../theme/tokens'
import { Themed, styleOf } from '../componentTestSupport'
import { TabIcon } from './TabIcon'

const NAMES: TabIconName[] = ['data', 'scan', 'settings']

// The icon is hidden from a screen reader on purpose (the tab around it carries the name), so the lookup must ask for hidden elements.
const frame = (name: string) =>
  screen.getByTestId('tab-icon-' + name, { includeHiddenElements: true })

describe('TabIcon', () => {
  it.each(NAMES)(
    'draws every path of the %s icon, stroked in the colour it is given and not filled',
    (name) => {
      render(
        <Themed>
          <TabIcon name={name} color="#123456" size={24} />
        </Themed>,
      )
      const paths = screen.UNSAFE_getAllByType(Path)
      expect(paths).toHaveLength(TAB_ICON_PATHS[name].length)
      paths.forEach((path, index) => {
        expect(path.props.d).toBe(TAB_ICON_PATHS[name][index])
        expect(path.props.stroke).toBe('#123456')
        expect(path.props.fill).toBe('none')
        expect(path.props.strokeWidth).toBe(layout.iconStroke)
        expect(path.props.strokeLinecap).toBe('round')
        expect(path.props.strokeLinejoin).toBe('round')
      })
    },
  )
  it('is as big as it is told, on the grid of the icons', () => {
    render(
      <Themed>
        <TabIcon name="scan" color="#ffffff" size={28} />
      </Themed>,
    )
    const svg = screen.UNSAFE_getByType(Svg)
    expect(svg.props.width).toBe(28)
    expect(svg.props.height).toBe(28)
    expect(svg.props.viewBox).toBe('0 0 24 24')
    expect(styleOf(frame('scan')).width).toBe(28)
    expect(styleOf(frame('scan')).height).toBe(28)
  })
  it('is hidden from a screen reader and takes no touches, because it is only decoration', () => {
    render(
      <Themed>
        <TabIcon name="data" color="#ffffff" size={24} />
      </Themed>,
    )
    expect(frame('data').props.accessibilityElementsHidden).toBe(true)
    expect(frame('data').props.importantForAccessibility).toBe('no-hide-descendants')
    // React Native may keep pointerEvents as a prop or move it into the style, so either is accepted.
    const found =
      frame('data').props.pointerEvents ??
      (styleOf(frame('data')) as { pointerEvents?: string }).pointerEvents
    expect(found).toBe('none')
  })
  it('changes colour when it is given another one', () => {
    const view = render(
      <Themed>
        <TabIcon name="settings" color="#111111" size={24} />
      </Themed>,
    )
    view.rerender(
      <Themed>
        <TabIcon name="settings" color="#222222" size={24} />
      </Themed>,
    )
    expect(screen.UNSAFE_getAllByType(Path)[0]?.props.stroke).toBe('#222222')
  })
})
