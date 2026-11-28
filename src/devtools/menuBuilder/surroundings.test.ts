import type { MenuNode, ScreenSpec } from '../../spec/types'
import { aprLoadingExample, aprLoadingTwo } from './menuBuilder.fixtures'
import { soonCategoryIds, surroundingsOf } from './surroundings'

const title = (en: string): { en: string; id: string } => ({ en, id: en })
const pulpScreen: ScreenSpec = { ...aprLoadingTwo, id: 'pulp.loadingIwi' }
const MENU: MenuNode = {
  id: 'home',
  title: title('Home'),
  children: [
    {
      id: 'pulp',
      title: title('Pulp'),
      children: [{ id: 'loadingIwi', title: title('Loading IWI'), screen: 'pulp.loadingIwi' }],
    },
    { id: 'apr', title: title('APR'), soon: true },
    { id: 'aprSmg', title: title('APR SMG'), soon: true },
    {
      id: 'apy',
      title: title('APY'),
      children: [{ id: 'loadingExample', title: title('Example'), screen: 'apy.loadingExample' }],
    },
  ],
}
const ICONS = ['pulp', 'apr', 'truck']

describe('surroundingsOf', () => {
  it('tells the screens that are written by hand from the ones that the builder wrote', () => {
    const around = surroundingsOf({
      menu: MENU,
      screens: [pulpScreen, aprLoadingExample],
      generatedScreens: [aprLoadingExample],
      generatedCategories: [],
      iconNames: ICONS,
    })
    expect(around.handwrittenScreenIds).toEqual(['pulp.loadingIwi'])
  })

  it('counts a category as written by hand when it is not a place holder and the builder did not write it', () => {
    const around = surroundingsOf({
      menu: MENU,
      screens: [pulpScreen],
      generatedScreens: [],
      generatedCategories: [],
      iconNames: ICONS,
    })
    expect(around.handwrittenCategoryIds).toEqual(['pulp', 'apy'])
  })

  it('does not count a category of the builder, even when it took the place of a place holder', () => {
    const merged: MenuNode = {
      ...MENU,
      children: (MENU.children ?? []).map((node) =>
        node.id === 'apr'
          ? {
              id: 'apr',
              title: title('APR'),
              children: [{ id: 'x', title: title('x'), screen: 'apr.loadingExample' }],
            }
          : node,
      ),
    }
    const around = surroundingsOf({
      menu: merged,
      screens: [pulpScreen, aprLoadingExample],
      generatedScreens: [aprLoadingExample],
      generatedCategories: [{ id: 'apr', title: title('APR'), children: [] }],
      iconNames: ICONS,
    })
    expect(around.handwrittenCategoryIds).toEqual(['pulp', 'apy'])
    expect(around.handwrittenCategoryIds).not.toContain('apr')
  })

  it('passes the names of the icons on', () => {
    const around = surroundingsOf({
      menu: MENU,
      screens: [],
      generatedScreens: [],
      generatedCategories: [],
      iconNames: ICONS,
    })
    expect(around.iconNames).toEqual(ICONS)
  })

  it('has nothing written by hand in a menu with nothing in it', () => {
    const around = surroundingsOf({
      menu: { id: 'home', title: title('Home') },
      screens: [],
      generatedScreens: [],
      generatedCategories: [],
      iconNames: [],
    })
    expect(around).toEqual({ handwrittenScreenIds: [], handwrittenCategoryIds: [], iconNames: [] })
  })
})

describe('soonCategoryIds', () => {
  it('lists the categories that say "not available yet", in the order of the menu', () => {
    expect(soonCategoryIds(MENU)).toEqual(['apr', 'aprSmg'])
  })

  it('lists none for a menu with nothing in it', () => {
    expect(soonCategoryIds({ id: 'home', title: title('Home') })).toEqual([])
  })
})
