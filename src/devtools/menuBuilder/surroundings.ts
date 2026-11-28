import type { MenuNode, ScreenSpec } from '../../spec/types'
import type { Surroundings } from './validate'

// What the check of a draft needs to know about the rest of the app: from the menu and the screens as the registry has them, and from what the builder wrote.
export type SurroundingsInput = {
  readonly menu: MenuNode
  readonly screens: readonly ScreenSpec[]
  readonly generatedScreens: readonly ScreenSpec[]
  readonly generatedCategories: readonly MenuNode[]
  readonly iconNames: readonly string[]
}

export function surroundingsOf(input: SurroundingsInput): Surroundings {
  const madeScreens = new Set(input.generatedScreens.map((spec) => spec.id))
  const madeCategories = new Set(input.generatedCategories.map((category) => category.id))
  return {
    handwrittenScreenIds: input.screens
      .filter((spec) => !madeScreens.has(spec.id))
      .map((spec) => spec.id),
    // A category that is written by hand and is not a "soon" place holder (those are taken over by a category of the builder with the same id).
    handwrittenCategoryIds: (input.menu.children ?? [])
      .filter((node) => node.soon !== true && !madeCategories.has(node.id))
      .map((node) => node.id),
    iconNames: input.iconNames,
  }
}

// The categories of the menu that a category of the builder may take over: the ones that say "not available yet".
export const soonCategoryIds = (menu: MenuNode): string[] =>
  (menu.children ?? []).filter((node) => node.soon === true).map((node) => node.id)
