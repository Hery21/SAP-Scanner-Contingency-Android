import { pressTab } from './tabPress'

function press(options: { focused: boolean; prevented?: boolean }) {
  const emitPress = jest.fn(() => ({ defaultPrevented: options.prevented === true }))
  const open = jest.fn()
  pressTab({ focused: options.focused, emitPress, open })
  return { emitPress, open }
}

describe('pressTab', () => {
  it('tells the navigator, and goes to the tab, when another tab is pressed', () => {
    const { emitPress, open } = press({ focused: false })
    expect(emitPress).toHaveBeenCalledTimes(1)
    expect(open).toHaveBeenCalledTimes(1)
  })
  it('tells the navigator, and goes nowhere, when the tab that is showing is pressed', () => {
    const { emitPress, open } = press({ focused: true })
    expect(emitPress).toHaveBeenCalledTimes(1)
    expect(open).not.toHaveBeenCalled()
  })
  it('goes nowhere when a listener of the navigator prevented the press', () => {
    const { emitPress, open } = press({ focused: false, prevented: true })
    expect(emitPress).toHaveBeenCalledTimes(1)
    expect(open).not.toHaveBeenCalled()
  })
  it('tells the navigator before it goes', () => {
    const order: string[] = []
    pressTab({
      focused: false,
      emitPress: () => {
        order.push('emit')
        return {}
      },
      open: () => {
        order.push('open')
      },
    })
    expect(order).toEqual(['emit', 'open'])
  })
  it('goes when the answer says nothing about being prevented', () => {
    const open = jest.fn()
    pressTab({ focused: false, emitPress: () => ({}), open })
    expect(open).toHaveBeenCalledTimes(1)
  })
})
