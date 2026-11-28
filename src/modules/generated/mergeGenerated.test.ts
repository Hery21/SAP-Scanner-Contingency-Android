import type { MenuNode } from '../../spec/types'
import { mergeGenerated } from './mergeGenerated'

const soon = (id: string): MenuNode => ({ id, title: { en: id, id }, soon: true })
const made = (id: string): MenuNode => ({
  id,
  title: { en: id, id },
  children: [{ id: 'screen', title: { en: 's', id: 's' }, screen: id + '.screen' }],
})

describe('mergeGenerated', () => {
  it('leaves the hand-written menu as it is when the builder made nothing', () => {
    const nodes = [soon('apr'), soon('apy')]
    expect(mergeGenerated(nodes, [])).toEqual(nodes)
  })

  it('puts a category of the builder in the place of the hand-written node with the same id', () => {
    const merged = mergeGenerated([soon('pulp'), soon('apr'), soon('apy')], [made('apr')])
    expect(merged.map((node) => node.id)).toEqual(['pulp', 'apr', 'apy'])
    expect(merged[1]?.soon).toBeUndefined()
    expect(merged[1]?.children).toHaveLength(1)
  })

  it('puts a category that has no node of the same id after the hand-written ones', () => {
    const merged = mergeGenerated([soon('apr')], [made('newOne')])
    expect(merged.map((node) => node.id)).toEqual(['apr', 'newOne'])
  })

  it('does not change what comes in', () => {
    const nodes = [soon('apr')]
    const generated = [made('apr')]
    mergeGenerated(nodes, generated)
    expect(nodes[0]?.soon).toBe(true)
    expect(generated).toHaveLength(1)
  })
})
