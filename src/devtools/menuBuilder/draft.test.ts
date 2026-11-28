import type { MenuNode, ScreenSpec } from '../../spec/types'
import {
  addCategory,
  addGroup,
  addScreen,
  moveNode,
  readDraft,
  removeCategory,
  removeNode,
  setCategoryTitle,
  setGroupTitle,
  updateScreen,
  type Edited,
} from './draft'
import { emitGeneratedFile } from './emit'
import { loadModule } from './menuBuilder.testSupport'
import { aprLoadingExample, aprLoadingTwo, aprState } from './menuBuilder.fixtures'
import { screensOf, type BuilderState } from './model'

// The state that an edit gives, or a stop of the test when the edit said that it could not be made.
function must(edited: Edited): BuilderState {
  if (!edited.ok) throw new Error('The edit failed: ' + edited.error)
  return edited.state
}
const errorOf = (edited: Edited): string => (edited.ok ? '' : edited.error)
const titled = (en: string): { en: string; id: string } => ({ en, id: en + ' (id)' })
const idsOf = (state: BuilderState): string[] => screensOf(state).map((spec) => spec.id)
const snapshot = JSON.stringify(aprState)

describe('readDraft: the draft that the builder starts from', () => {
  it('reads what the builder wrote back into the draft that it was written from', () => {
    const source = emitGeneratedFile(aprState)
    const loaded = loadModule(source, {
      '../apr/loadingExample.screen': { aprLoadingExample },
      '../apr/loadingTwo.screen': { aprLoadingTwo },
    })
    const draft = readDraft(
      loaded.GENERATED_CATEGORIES as MenuNode[],
      loaded.GENERATED_SCREENS as ScreenSpec[],
    )
    expect(draft).toEqual(aprState)
  })

  it('reads the file that the builder has not written to yet as a draft with nothing in it', () => {
    const loaded = loadModule(emitGeneratedFile([]), {})
    expect(
      readDraft(
        loaded.GENERATED_CATEGORIES as MenuNode[],
        loaded.GENERATED_SCREENS as ScreenSpec[],
      ),
    ).toEqual([])
  })

  it('takes a screen from the list of screens, by the id that the menu node names', () => {
    const categories: MenuNode[] = [
      {
        id: 'apr',
        title: titled('APR'),
        children: [{ id: 'anything', title: aprLoadingTwo.title, screen: 'apr.loadingTwo' }],
      },
    ]
    const draft = readDraft(categories, [aprLoadingExample, aprLoadingTwo])
    expect(screensOf(draft)).toEqual([aprLoadingTwo])
  })

  it('reads a category with no children as a category with nothing in it', () => {
    expect(readDraft([{ id: 'apr', title: titled('APR') }], [])).toEqual([
      { id: 'apr', title: titled('APR'), children: [] },
    ])
  })

  it('refuses a node whose screen is not in the list, and says where', () => {
    const categories: MenuNode[] = [
      {
        id: 'apr',
        title: titled('APR'),
        children: [
          {
            id: 'more',
            title: titled('More'),
            children: [{ id: 'gone', title: titled('Gone'), screen: 'apr.gone' }],
          },
        ],
      },
    ]
    expect(() => readDraft(categories, [])).toThrow()
    try {
      readDraft(categories, [])
    } catch (error) {
      const text = error instanceof Error ? error.message : ''
      expect(text).toContain('apr / more / gone')
      expect(text).toContain('apr.gone')
    }
  })

  it('refuses a node with no screen and no children, which the builder never writes', () => {
    const categories: MenuNode[] = [
      {
        id: 'apr',
        title: titled('APR'),
        children: [{ id: 'soon', title: titled('Soon'), soon: true }],
      },
    ]
    expect(() => readDraft(categories, [])).toThrow()
  })
})

describe('the categories of a draft', () => {
  it('adds a category with nothing in it, at the end, and leaves the draft that came in as it was', () => {
    const next = addCategory(aprState, 'apy', titled('APY'))
    expect(next.map((category) => category.id)).toEqual(['apr', 'apy'])
    expect(next[1]?.children).toEqual([])
    expect(JSON.stringify(aprState)).toBe(snapshot)
  })

  it('changes the title of a category', () => {
    const next = must(setCategoryTitle(aprState, 'apr', titled('Receiving')))
    expect(next[0]?.title).toEqual(titled('Receiving'))
    expect(next[0]?.children).toEqual(aprState[0]?.children)
  })

  it('takes a category out, with everything in it', () => {
    const two = addCategory(aprState, 'apy', titled('APY'))
    const next = must(removeCategory(two, 'apr'))
    expect(next.map((category) => category.id)).toEqual(['apy'])
    expect(must(removeCategory(aprState, 'apr'))).toEqual([])
  })

  it('says that there is no such category', () => {
    expect(errorOf(setCategoryTitle(aprState, 'nope', titled('x')))).toContain(
      'There is no category nope',
    )
    expect(errorOf(removeCategory(aprState, 'nope'))).toContain('There is no category nope')
  })
})

describe('the groups and screens of a draft', () => {
  const empty = addCategory([], 'apr', titled('APR'))

  it('adds a group to a category, and a group to a group, and a screen to each', () => {
    let state = must(addGroup(empty, ['apr'], 'receiving', titled('Receiving')))
    state = must(addGroup(state, ['apr', 'receiving'], 'inner', titled('Inner')))
    state = must(addScreen(state, ['apr', 'receiving'], aprLoadingExample))
    state = must(addScreen(state, ['apr', 'receiving', 'inner'], aprLoadingTwo))
    state = must(addScreen(state, ['apr'], { ...aprLoadingTwo, id: 'apr.top' }))
    // The screens come in the order of the menu: what is in a group first, then the screens that are next to it.
    expect(idsOf(state)).toEqual(['apr.loadingTwo', 'apr.loadingExample', 'apr.top'])
    expect(state[0]?.children.map((node) => node.kind)).toEqual(['group', 'screen'])
  })

  it('says that there is no such place to add to', () => {
    expect(errorOf(addGroup(empty, ['nope'], 'g', titled('G')))).toContain('There is no place nope')
    expect(errorOf(addScreen(aprState, ['apr', 'nope'], aprLoadingTwo))).toContain(
      'There is no place apr / nope',
    )
    expect(errorOf(addScreen(aprState, ['apr', 'loadingExample'], aprLoadingTwo))).toContain(
      'There is no place',
    )
  })

  it('takes a screen out by its name, and a group with the screens in it', () => {
    expect(idsOf(must(removeNode(aprState, ['apr', 'loadingExample'])))).toEqual(['apr.loadingTwo'])
    expect(idsOf(must(removeNode(aprState, ['apr', 'more'])))).toEqual(['apr.loadingExample'])
    expect(idsOf(must(removeNode(aprState, ['apr', 'more', 'loadingTwo'])))).toEqual([
      'apr.loadingExample',
    ])
  })

  it('says what it could not take out', () => {
    expect(errorOf(removeNode(aprState, ['apr']))).toContain('removeCategory')
    expect(errorOf(removeNode(aprState, ['apr', 'nope']))).toContain(
      'There is nothing at apr / nope',
    )
    expect(errorOf(removeNode(aprState, ['nope', 'x']))).toContain('There is nothing at')
  })

  it('moves an item one place down and up among the items next to it', () => {
    const down = must(moveNode(aprState, ['apr', 'loadingExample'], 1))
    expect(down[0]?.children.map((node) => node.kind)).toEqual(['group', 'screen'])
    const up = must(moveNode(down, ['apr', 'loadingExample'], -1))
    expect(up).toEqual(aprState)
  })

  it('leaves the draft as it is when the first item goes up and the last goes down', () => {
    expect(must(moveNode(aprState, ['apr', 'loadingExample'], -1))).toEqual(aprState)
    expect(must(moveNode(aprState, ['apr', 'more'], 1))).toEqual(aprState)
  })

  it('moves an item inside a group, and says that there is nothing to move', () => {
    const state = must(addScreen(aprState, ['apr', 'more'], { ...aprLoadingTwo, id: 'apr.third' }))
    const moved = must(moveNode(state, ['apr', 'more', 'third'], -1))
    const group = moved[0]?.children[1]
    expect(
      group?.kind === 'group'
        ? group.children.map((node) => (node.kind === 'screen' ? node.spec.id : node.id))
        : [],
    ).toEqual(['apr.third', 'apr.loadingTwo'])
    expect(errorOf(moveNode(aprState, ['apr', 'nope'], 1))).toContain('There is nothing at')
    expect(errorOf(moveNode(aprState, ['apr'], 1))).toContain('Only a group or a screen')
  })

  it('changes the title of a group, and says when there is no such group', () => {
    const next = must(setGroupTitle(aprState, ['apr', 'more'], titled('Other')))
    const group = next[0]?.children[1]
    expect(group?.kind === 'group' ? group.title : null).toEqual(titled('Other'))
    expect(idsOf(next)).toEqual(idsOf(aprState))
    expect(errorOf(setGroupTitle(aprState, ['apr', 'nope'], titled('x')))).toContain(
      'There is no group at apr / nope',
    )
    expect(errorOf(setGroupTitle(aprState, ['apr', 'loadingExample'], titled('x')))).toContain(
      'There is no group at',
    )
    expect(errorOf(setGroupTitle(aprState, ['apr'], titled('x')))).toContain('at least two names')
  })

  it('changes a screen wherever it is, and leaves the others as they are', () => {
    const next = must(
      updateScreen(aprState, 'apr.loadingTwo', (spec) => ({
        ...spec,
        title: titled('Two changed'),
      })),
    )
    expect(screensOf(next).map((spec) => spec.title.en)).toEqual(['Loading Example', 'Two changed'])
    expect(screensOf(next)[0]).toEqual(aprLoadingExample)
  })

  it('does not let a change give a screen another id', () => {
    const next = must(
      updateScreen(aprState, 'apr.loadingTwo', (spec) => ({ ...spec, id: 'apr.other' })),
    )
    expect(idsOf(next)).toEqual(['apr.loadingExample', 'apr.loadingTwo'])
  })

  it('says that there is no such screen', () => {
    expect(errorOf(updateScreen(aprState, 'apr.nope', (spec) => spec))).toContain(
      'There is no screen apr.nope',
    )
  })

  it('never changes the draft that came in', () => {
    addCategory(aprState, 'apy', titled('APY'))
    removeNode(aprState, ['apr', 'more'])
    moveNode(aprState, ['apr', 'loadingExample'], 1)
    updateScreen(aprState, 'apr.loadingTwo', (spec) => ({ ...spec, title: titled('x') }))
    expect(JSON.stringify(aprState)).toBe(snapshot)
  })
})
