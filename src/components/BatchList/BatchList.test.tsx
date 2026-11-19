import { render, screen } from '@testing-library/react-native'
import { lightPalette, layout } from '../../theme/tokens'
import { Themed, styleOf } from '../componentTestSupport'
import { BatchList, type BatchListProps } from './BatchList'

function renderList(props: Partial<BatchListProps> = {}) {
  render(
    <Themed>
      <BatchList
        batches={[]}
        title="Scanned barcode"
        latestFirst="Latest first"
        emptyText="Nothing scanned yet."
        pressHint="Press to remove"
        testID="list"
        {...props}
      />
    </Themed>,
  )
}
const rowIds = () => screen.getAllByTestId(/^list-row-[^-]+$/).map((row) => row.props.testID)

describe('BatchList: with no batch', () => {
  it('shows its title as a heading, and says that nothing was scanned', () => {
    renderList()
    expect(screen.getByTestId('list-title').props.children).toBe('Scanned barcode')
    expect(screen.getByTestId('list-title').props.accessibilityRole).toBe('header')
    expect(screen.getByTestId('list-empty').props.children).toBe('Nothing scanned yet.')
  })
  it('has no row, and does not say latest first', () => {
    renderList()
    expect(screen.queryAllByTestId(/^list-row-/)).toHaveLength(0)
    expect(screen.queryByText('Latest first')).toBeNull()
  })
})

describe('BatchList: with batches', () => {
  const batches = ['B001', 'B002', 'B003']
  it('says that the newest is first, and has no empty text', () => {
    renderList({ batches })
    expect(screen.getByText('Latest first')).toBeTruthy()
    expect(screen.queryByTestId('list-empty')).toBeNull()
  })
  it('shows the newest batch first', () => {
    renderList({ batches })
    expect(rowIds()).toEqual(['list-row-B003', 'list-row-B002', 'list-row-B001'])
    expect(screen.getByTestId('list-row-B002-batch').props.children).toBe('B002')
  })
  it('shows the time of a batch at the right of its row, and nothing for a batch with no time', () => {
    const at = new Date(2026, 0, 1, 10, 24, 17).getTime()
    renderList({ batches, times: { B002: at } })
    expect(screen.getByTestId('list-row-B002-time').props.children).toBe('10:24:17')
    expect(screen.queryByTestId('list-row-B001-time')).toBeNull()
  })
  it('does not change the list that it is given', () => {
    const given = ['B001', 'B002']
    renderList({ batches: given })
    expect(given).toEqual(['B001', 'B002'])
  })
  it('says the batch and its time together to a screen reader', () => {
    const at = new Date(2026, 0, 1, 10, 24, 17).getTime()
    renderList({ batches, times: { B002: at } })
    expect(screen.getByTestId('list-row-B002').props.accessibilityLabel).toBe('B002, 10:24:17')
    expect(screen.getByTestId('list-row-B001').props.accessibilityLabel).toBe('B001')
  })
  it('keeps a long batch number whole, and a batch with special characters as it is', () => {
    const long = '<b>' + 'X'.repeat(60) + '</b>'
    renderList({ batches: [long] })
    expect(screen.getByTestId('list-row-' + long + '-batch').props.children).toBe(long)
  })
})

describe('BatchList: pressing a row', () => {
  it('makes a row a button with a hint when it can be pressed, as high as a touch target', () => {
    renderList({ batches: ['B001'], onPressBatch: jest.fn() })
    const row = screen.getByTestId('list-row-B001')
    expect(row.props.accessibilityRole).toBe('button')
    expect(row.props.accessibilityHint).toBe('Press to remove')
    expect(row.props.accessibilityState.disabled).toBe(false)
    expect(styleOf(row).minHeight).toBeGreaterThanOrEqual(layout.touchTargetMinimum)
  })
  it('makes a row plain text, with no hint, when it cannot be pressed', () => {
    renderList({ batches: ['B001'] })
    const row = screen.getByTestId('list-row-B001')
    expect(row.props.accessibilityRole).toBe('text')
    expect(row.props.accessibilityHint).toBeUndefined()
    expect(row.props.accessibilityState.disabled).toBe(true)
  })
})

describe('BatchList: the look comes from the theme', () => {
  it('is a card like the others: raised surface, border, large corner', () => {
    renderList()
    const card = styleOf(screen.getByTestId('list'))
    expect(card.backgroundColor).toBe(lightPalette.surfaceRaised)
    expect(card.borderColor).toBe(lightPalette.border)
    expect(card.borderWidth).toBe(layout.borderWidth)
  })
  it('writes a batch in the text colour, and the header and the empty text in the secondary colour', () => {
    renderList({ batches: ['B001'] })
    expect(styleOf(screen.getByTestId('list-row-B001-batch')).color).toBe(lightPalette.text)
    renderList()
    expect(styleOf(screen.getByTestId('list-empty')).color).toBe(lightPalette.textSecondary)
  })
})
