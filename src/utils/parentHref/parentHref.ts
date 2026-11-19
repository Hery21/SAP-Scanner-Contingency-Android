import type { MenuNode } from '../../spec/types'

// The page above a page, decided by where the page sits in the menu and not by where the user came from, so that a reload, a link or a
// deep link still goes back to the right place.
export const parentOfMenu = (path: readonly string[]): string =>
  path.length <= 1 ? '/' : `/menu/${path.slice(0, -1).join('/')}`

const pathOfScreen = (node: MenuNode, screenId: string, path: string[]): string[] | null => {
  if (node.screen === screenId) return path
  for (const child of node.children ?? []) {
    const found = pathOfScreen(child, screenId, [...path, child.id])
    if (found !== null) return found
  }
  return null
}

export const parentOfScreen = (root: MenuNode, screenId: string): string => {
  const path = pathOfScreen(root, screenId, [])
  return path === null || path.length <= 1 ? '/' : `/menu/${path.slice(0, -1).join('/')}`
}
