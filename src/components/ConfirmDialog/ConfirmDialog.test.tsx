import { fireEvent, render, screen } from '@testing-library/react-native'
import { Themed } from '../componentTestSupport'
import { ConfirmDialog } from './ConfirmDialog'

function renderDialog(visible: boolean, onCancel = jest.fn(), onConfirm = jest.fn()) {
  render(
    <Themed>
      <ConfirmDialog
        visible={visible}
        title="Save?"
        body="3 batches will be sent."
        cancelLabel="Cancel"
        confirmLabel="Save"
        onCancel={onCancel}
        onConfirm={onConfirm}
        testID="dialog"
      />
    </Themed>,
  )
  return { onCancel, onConfirm }
}

describe('ConfirmDialog', () => {
  it('shows the question and both answers, and answers with the button that is pressed', () => {
    const { onCancel, onConfirm } = renderDialog(true)
    expect(screen.getByText('Save?')).toBeTruthy()
    expect(screen.getByText('3 batches will be sent.')).toBeTruthy()
    fireEvent.press(screen.getByText('Save'))
    expect(onConfirm).toHaveBeenCalledTimes(1)
    fireEvent.press(screen.getByText('Cancel'))
    expect(onCancel).toHaveBeenCalledTimes(1)
  })
  it('draws nothing while it is not visible', () => {
    renderDialog(false)
    expect(screen.queryByTestId('dialog')).toBeNull()
  })
})
