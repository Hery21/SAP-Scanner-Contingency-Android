import { fireEvent, render, screen } from '@testing-library/react-native'
import { freezeAnimations } from '../animationTestSupport'
import { Themed } from '../componentTestSupport'
import { TextField, type TextFieldProps } from './TextField'

const animations = freezeAnimations()
beforeEach(() => animations.hold())
afterEach(() => animations.release())

function setup(props: Partial<TextFieldProps> = {}) {
  const onBlur = jest.fn()
  render(
    <Themed>
      <TextField
        label="Quantity"
        value=""
        onChangeText={jest.fn()}
        onBlur={onBlur}
        testID="field"
        {...props}
      />
    </Themed>,
  )
  return { onBlur }
}

describe('TextField: the blur callback', () => {
  it('is called once when the field loses the focus, and not when it gets it', () => {
    const { onBlur } = setup()
    fireEvent(screen.getByTestId('field'), 'focus')
    expect(onBlur).not.toHaveBeenCalled()
    fireEvent(screen.getByTestId('field'), 'blur')
    expect(onBlur).toHaveBeenCalledTimes(1)
  })
  it('is called each time the focus is lost', () => {
    const { onBlur } = setup()
    for (let n = 0; n < 3; n += 1) {
      fireEvent(screen.getByTestId('field'), 'focus')
      fireEvent(screen.getByTestId('field'), 'blur')
    }
    expect(onBlur).toHaveBeenCalledTimes(3)
  })
  it('still moves the label up on focus and down on blur, as before, when the callback is there', () => {
    setup()
    fireEvent(screen.getByTestId('field'), 'focus')
    fireEvent(screen.getByTestId('field'), 'blur')
    expect(animations.timing).toHaveBeenCalledTimes(2)
    expect(animations.timing.mock.calls.at(-1)?.[1]).toEqual(
      expect.objectContaining({ toValue: 0 }),
    )
  })
  it('works without a callback', () => {
    setup({ onBlur: undefined })
    fireEvent(screen.getByTestId('field'), 'focus')
    expect(() => fireEvent(screen.getByTestId('field'), 'blur')).not.toThrow()
  })
})
