import { browserFocusReset } from './webFocus'

describe('browserFocusReset', () => {
  it('takes the outline of the browser away on the web', () => {
    expect(browserFocusReset('web')).toEqual({ outlineStyle: 'none', outlineWidth: 0 })
  })
  it('adds nothing on a phone', () => {
    expect(browserFocusReset('ios')).toBeNull()
    expect(browserFocusReset('android')).toBeNull()
  })
})
