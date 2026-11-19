import { MENU } from '../../modules/registry'
import { parentOfMenu, parentOfScreen } from './parentHref'

describe('parentOfMenu', () => {
  it('goes from a submenu to Home', () => {
    expect(parentOfMenu(['pulp'])).toBe('/')
  })
  it('goes from a deeper menu to the menu above it', () => {
    expect(parentOfMenu(['pulp', 'sub'])).toBe('/menu/pulp')
  })
})

describe('parentOfScreen', () => {
  it('is the menu that lists the screen, however the screen was opened', () => {
    expect(parentOfScreen(MENU, 'pulp.loadingIwi')).toBe('/menu/pulp')
    expect(parentOfScreen(MENU, 'pulp.loadingLcrContainer')).toBe('/menu/pulp')
  })
  it('is Home for a screen that Home lists, and for an unknown screen', () => {
    expect(
      parentOfScreen({ ...MENU, children: [{ ...MENU, id: 'x', screen: 'direct' }] }, 'direct'),
    ).toBe('/')
    expect(parentOfScreen(MENU, 'nothing')).toBe('/')
  })
})
