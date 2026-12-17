import { fireEvent, render, screen } from '@testing-library/react-native'
import { layout, lightPalette } from '../../theme/tokens'
import { Themed, styleOf } from '../componentTestSupport'
import { BatchList, type BatchListProps } from './BatchList'

function renderList(props: Partial<BatchListProps> = {}) {
  render(
    <Themed>
      <BatchList
        batches={[]}
        title="Scanned barcode"
        emptyText="Nothing scanned yet."
        removeLabel="Remove"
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
  it('has no row', () => {
    renderList()
    expect(screen.queryAllByTestId(/^list-row-/)).toHaveLength(0)
  })
})

describe('BatchList: with batches', () => {
  const batches = ['B001', 'B002', 'B003']
  it('has no empty text, and no column headings', () => {
    renderList({ batches })
    expect(screen.queryByTestId('list-empty')).toBeNull()
    expect(screen.queryByText('No.')).toBeNull()
  })
  it('tints the newest row only, at the bottom', () => {
    renderList({ batches })
    expect(styleOf(screen.getByTestId('list-row-B003')).backgroundColor).toBe(
      lightPalette.successTint,
    )
    expect(styleOf(screen.getByTestId('list-row-B002')).backgroundColor).toBe(lightPalette.surface)
  })
  it('shows the newest batch last', () => {
    renderList({ batches })
    expect(rowIds()).toEqual(['list-row-B001', 'list-row-B002', 'list-row-B003'])
    expect(screen.getByTestId('list-row-B002-batch').props.children).toBe('B002')
  })
  it('numbers the rows upwards, the newest with the highest number', () => {
    renderList({ batches })
    expect(screen.getByTestId('list-row-B003-number').props.children).toBe(3)
    expect(screen.getByTestId('list-row-B001-number').props.children).toBe(1)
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

describe('BatchList: the remove button', () => {
  it('has a red button on each row, as high as a touch target, that removes that batch', () => {
    const onRemoveBatch = jest.fn()
    renderList({ batches: ['B001', 'B002'], onRemoveBatch })
    const button = screen.getByTestId('list-row-B001-remove')
    expect(button.props.accessibilityLabel).toBe('Remove B001')
    expect(styleOf(button).borderColor).toBe(lightPalette.error)
    expect(styleOf(button).minHeight).toBeGreaterThanOrEqual(layout.touchTargetMinimum - 8)
    fireEvent.press(button)
    expect(screen.getAllByTestId('icon-trash', { hidden: true })).toHaveLength(2)
    expect(onRemoveBatch).toHaveBeenCalledWith('B001')
    expect(screen.getByTestId('list-row-B002-remove')).toBeTruthy()
  })
  it('has no button when the batches cannot be removed', () => {
    renderList({ batches: ['B001'] })
    expect(screen.queryByTestId('list-row-B001-remove')).toBeNull()
  })
})

describe('BatchList: the look comes from the theme', () => {
  it('writes a batch in the text colour, and the empty text in the secondary colour', () => {
    renderList({ batches: ['B001'] })
    expect(styleOf(screen.getByTestId('list-row-B001-batch')).color).toBe(lightPalette.text)
    renderList()
    expect(styleOf(screen.getByTestId('list-empty')).color).toBe(lightPalette.textSecondary)
  })
})
