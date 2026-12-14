import { render, screen } from '@testing-library/react-native'
import { Themed } from '../componentTestSupport'
import { LoadingFloor } from './LoadingFloor'

const hidden = { includeHiddenElements: true }
const count = (kind: string) => screen.queryAllByTestId('floor-' + kind, hidden).length

describe('LoadingFloor', () => {
  it('draws a bale for each scan, the next slot, and the empty ones', () => {
    render(
      <Themed>
        <LoadingFloor testID="floor" total={7} scanned={3} />
      </Themed>,
    )
    expect([count('bale'), count('next'), count('empty')]).toEqual([3, 1, 3])
  })
  it('has no next slot when everything is scanned', () => {
    render(
      <Themed>
        <LoadingFloor testID="floor" total={4} scanned={4} />
      </Themed>,
    )
    expect([count('bale'), count('next'), count('empty')]).toEqual([4, 0, 0])
  })
  it('is decoration: the count is said in words elsewhere', () => {
    render(
      <Themed>
        <LoadingFloor testID="floor" total={4} scanned={1} />
      </Themed>,
    )
    expect(screen.getByTestId('floor', hidden).props.importantForAccessibility).toBe(
      'no-hide-descendants',
    )
  })
})
