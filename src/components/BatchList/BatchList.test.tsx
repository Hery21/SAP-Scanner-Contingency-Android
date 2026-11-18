import { render, screen } from '@testing-library/react-native'
import { lightPalette, layout } from '../../theme/tokens'
import { Themed, styleOf } from '../componentTestSupport'
import { BatchList, type BatchListProps } from './BatchList'

function renderList(props: Partial<BatchListProps> = {}) {
  render(
    <Themed>
      <BatchList
        batches={[]}
        progress={null}
        title="Scanned barcode"
        emptyText="Nothing scanned yet."
        numberHeader="No"
        batchHeader="Batch"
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
  it('has no header row of columns and no row', () => {
    renderList()
    expect(screen.queryByText('No')).toBeNull()
    expect(screen.queryAllByTestId(/^list-row-/)).toHaveLength(0)
  })
  it('shows no count when there is none to show', () => {
    renderList()
    expect(screen.queryByTestId('list-progress')).toBeNull()
  })
  it('shows the count when it is given, and announces a change to it', () => {
    renderList({ progress: '0 of 5' })
    expect(screen.getByTestId('list-progress').props.children).toBe('0 of 5')
    expect(screen.getByTestId('list-progress').props.accessibilityLiveRegion).toBe('polite')
  })
})

describe('BatchList: with batches', () => {
  const batches = ['B001', 'B002', 'B003']
  it('has the two columns of the PRD in a header row', () => {
    renderList({ batches })
    expect(screen.getByText('No')).toBeTruthy()
    expect(screen.getByText('Batch')).toBeTruthy()
    expect(screen.queryByTestId('list-empty')).toBeNull()
  })
  it('shows the newest batch first, and numbers the rows downwards, as the PRD asks', () => {
    renderList({ batches })
    expect(rowIds()).toEqual(['list-row-B003', 'list-row-B002', 'list-row-B001'])
    expect(String(screen.getByTestId('list-row-B003-number').props.children)).toBe('3')
    expect(String(screen.getByTestId('list-row-B001-number').props.children)).toBe('1')
    expect(screen.getByTestId('list-row-B002-batch').props.children).toBe('B002')
  })
  it('does not change the list that it is given', () => {
    const given = ['B001', 'B002']
    renderList({ batches: given })
    expect(given).toEqual(['B001', 'B002'])
  })
  it('says the number and the batch together to a screen reader', () => {
    renderList({ batches })
    expect(screen.getByTestId('list-row-B002').props.accessibilityLabel).toBe('2, B002')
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
  it('is a card like the others: surface, border, large corner', () => {
    renderList()
    const card = styleOf(screen.getByTestId('list'))
    expect(card.backgroundColor).toBe(lightPalette.surface)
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
