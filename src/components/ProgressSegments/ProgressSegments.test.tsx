import { render, screen } from '@testing-library/react-native'
import { Themed } from '../componentTestSupport'
import { ProgressSegments } from './ProgressSegments'

const hidden = { includeHiddenElements: true }
const draw = (count: number, target: number) =>
  render(
    <Themed>
      <ProgressSegments
        count={count}
        target={target}
        fill="#f00"
        track="#ccc"
        height={8}
        testID="bar"
      />
    </Themed>,
  )

describe('ProgressSegments', () => {
  it('has one segment for each batch, the scanned ones filled', () => {
    draw(7, 20)
    expect(screen.getAllByTestId('bar-filled', hidden)).toHaveLength(7)
    expect(screen.getAllByTestId('bar-empty', hidden)).toHaveLength(13)
  })
  it('never fills more than the target, nor less than nothing', () => {
    draw(9, 3)
    expect(screen.getAllByTestId('bar-filled', hidden)).toHaveLength(3)
  })
  it('is one continuous bar above 40 batches', () => {
    draw(10, 60)
    expect(screen.queryAllByTestId('bar-empty', hidden)).toHaveLength(0)
    expect(screen.getByTestId('bar-fill', hidden).props.style.flex).toBe(10)
  })
})
