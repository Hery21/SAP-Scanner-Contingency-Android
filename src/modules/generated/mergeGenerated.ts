import type { MenuNode } from '../../spec/types'

// A category that the menu builder made takes the place of the node with its id in the hand-written menu (the "soon" nodes of APR, APY and the others),
// and a category that has no such node comes after them. The hand-written nodes that the builder did not replace are left as they are.
export function mergeGenerated(
  nodes: readonly MenuNode[],
  generated: readonly MenuNode[],
): readonly MenuNode[] {
  return [
    ...nodes.map((node) => generated.find((category) => category.id === node.id) ?? node),
    ...generated.filter((category) => !nodes.some((node) => node.id === category.id)),
  ]
}
