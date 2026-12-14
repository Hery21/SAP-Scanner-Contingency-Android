import { fireEvent, render, screen } from '@testing-library/react-native'
import { Themed, styleOf } from '../componentTestSupport'
import { CategoryTile } from './CategoryTile'

const draw = (label: string) =>
  render(
    <Themed>
      <CategoryTile label={label} color="#123456" tint="#abcdef" onPress={jest.fn()} />
    </Themed>,
  )
const band = (label: string) => screen.getByText(label).parent!
const resize = (label: string, width: number) =>
  fireEvent(band(label), 'layout', { nativeEvent: { layout: { width, height: 44 } } })

describe('CategoryTile: the name', () => {
  it('is set at the full size while the width is not known, and when it fits', () => {
    draw('APR')
    expect(styleOf(screen.getByText('APR')).fontSize).toBe(20)
    resize('APR', 190)
    expect(styleOf(screen.getByText('APR')).fontSize).toBe(20)
  })
  it('gets smaller, and is never cut, when a long name does not fit', () => {
    draw('Intercompany')
    resize('Intercompany', 150)
    const text = screen.getByText('Intercompany')
    expect(styleOf(text).fontSize).toBeLessThan(20)
    expect(styleOf(text).fontSize).toBeGreaterThanOrEqual(16)
    expect(text.props.numberOfLines).toBeUndefined()
  })
  it('wraps, and is not cut, when even the smallest size does not fit', () => {
    draw('Intercompany')
    resize('Intercompany', 60)
    expect(styleOf(screen.getByText('Intercompany')).fontSize).toBe(16)
    expect(screen.getByText('Intercompany').props.numberOfLines).toBeUndefined()
  })
})
