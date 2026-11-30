import { ICON_NAMES } from '../../components/Icon/Icon'
import { GENERATED_CATEGORIES, GENERATED_SCREENS } from '../../modules/generated/generatedMenus'
import { MENU, SCREENS } from '../../modules/registry'
import type { Localized } from '../../spec/types'
import type { BuilderEnv } from './builderReducer'
import { readDraft } from './draft'
import type { BaseTile } from './guide'
import type { BuilderState } from './model'
import { soonCategoryIds, surroundingsOf } from './surroundings'

// One entry of a tile that is written by hand (Pulp): a form, or a folder that opens another list. It is shown, never changed.
export type TileItem = {
  readonly id: string
  readonly title: Localized
  readonly kind: 'form' | 'folder'
}

// What the page needs to know to start: the draft that is on the disk, what the check needs to know about the rest of the app, the icons that exist, the categories that still
// say "not available yet" (a category of the builder with the same id takes their place), the tiles of Home as the menu has them, and what is inside the tiles written by hand.
export type BuilderContext = {
  readonly base: BuilderState
  readonly env: BuilderEnv
  readonly iconNames: readonly string[]
  readonly soonIds: readonly string[]
  readonly homeTiles?: readonly BaseTile[]
  readonly handwrittenItems?: Readonly<Record<string, readonly TileItem[]>>
}
export type LoadedContext =
  | { readonly ok: true; readonly context: BuilderContext }
  | { readonly ok: false; readonly error: string }

// The draft is read from src/modules/generated/generatedMenus.ts, which only the builder writes. A file that was edited by hand so that its menu and its screens do not agree
// is refused here, with the place that is wrong, and the page says so and does not start.
export function loadAppContext(): LoadedContext {
  try {
    const base = readDraft(GENERATED_CATEGORIES, GENERATED_SCREENS)
    const made = new Set(GENERATED_SCREENS.map((spec) => spec.id))
    const madeCategories = new Set(GENERATED_CATEGORIES.map((category) => category.id))
    const around = surroundingsOf({
      menu: MENU,
      screens: SCREENS,
      generatedScreens: GENERATED_SCREENS,
      generatedCategories: GENERATED_CATEGORIES,
      iconNames: ICON_NAMES,
    })
    const handwrittenLoadingTypes = SCREENS.filter((spec) => !made.has(spec.id)).map(
      (spec) => spec.post.loadingType,
    )
    const nodes = MENU.children ?? []
    const homeTiles = nodes.map((node): BaseTile => ({
      id: node.id,
      title: node.title,
      kind: node.soon === true ? 'soon' : madeCategories.has(node.id) ? 'builder' : 'handwritten',
    }))
    const handwrittenItems: Record<string, readonly TileItem[]> = {}
    for (const node of nodes) {
      if (node.soon === true || madeCategories.has(node.id)) continue
      handwrittenItems[node.id] = (node.children ?? []).map((child): TileItem => ({
        id: child.id,
        title: child.title,
        kind: child.screen !== undefined ? 'form' : 'folder',
      }))
    }
    return {
      ok: true,
      context: {
        base,
        env: { around, handwrittenLoadingTypes },
        iconNames: ICON_NAMES,
        soonIds: soonCategoryIds(MENU),
        homeTiles,
        handwrittenItems,
      },
    }
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : String(error) }
  }
}
