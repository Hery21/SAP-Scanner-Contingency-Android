import { Icon } from '../../components/Icon/Icon'
import type { TileItem } from '../../devtools/menuBuilder/appContext'
import type { Language } from '../../devtools/menuBuilder/builderReducer'
import type { ItemCard } from '../../devtools/menuBuilder/navigate'
import { Card, CardGrid, PlusCard } from './cards'
import { Chip, Hint } from './parts'

type ItemGridProps = {
  cards: readonly ItemCard[]
  lang: Language
  onOpen: (card: ItemCard) => void
  onMove: (card: ItemCard, step: -1 | 1) => void
  onDelete: (card: ItemCard) => void
  onAdd: () => void
}

// What is inside a tile or a folder: a card for each submenu (it opens a form) and each folder (it opens another list), each with the buttons to put it earlier or later and to
// delete it, and at the end a dotted card with a plus that adds a submenu.
export function ItemGrid({ cards, lang, onOpen, onMove, onDelete, onAdd }: ItemGridProps) {
  return (
    <CardGrid testID="item-grid">
      {cards.map((card) => {
        const title = card.title[lang]
        return (
          <Card
            key={card.key}
            icon={<Icon name={card.kind === 'form' ? 'truck' : 'chevronRight'} size={28} />}
            title={title}
            note={(card.kind === 'form' ? 'Submenu · ' : 'Folder · ') + card.subtitle}
            label={'Open ' + title}
            onPress={() => onOpen(card)}
            testID={'item-' + card.key}
            titleTestID={'item-title-' + card.key}
            noteTestID={'item-sub-' + card.key}
            footer={
              <>
                <Chip
                  label="Earlier"
                  accessibilityLabel={'Move ' + title + ' earlier'}
                  disabled={card.first}
                  onPress={() => onMove(card, -1)}
                  testID={'item-earlier-' + card.key}
                />
                <Chip
                  label="Later"
                  accessibilityLabel={'Move ' + title + ' later'}
                  disabled={card.last}
                  onPress={() => onMove(card, 1)}
                  testID={'item-later-' + card.key}
                />
                <Chip
                  label="Delete"
                  accessibilityLabel={'Delete ' + title}
                  onPress={() => onDelete(card)}
                  testID={'item-delete-' + card.key}
                />
              </>
            }
          />
        )
      })}
      <PlusCard
        label="Add a submenu"
        note="A new entry in this list"
        onPress={onAdd}
        testID="item-plus"
      />
    </CardGrid>
  )
}

type HandwrittenGridProps = {
  items: readonly TileItem[]
  lang: Language
}

// What is inside a tile that is written by hand: the same cards, to be looked at (they cannot be pressed, moved or deleted, and there is no plus).
export function HandwrittenGrid({ items, lang }: HandwrittenGridProps) {
  return (
    <>
      <CardGrid testID="handwritten-grid">
        {items.map((item) => (
          <Card
            key={item.id}
            icon={<Icon name={item.kind === 'form' ? 'truck' : 'chevronRight'} size={28} />}
            title={item.title[lang]}
            note={item.kind === 'form' ? 'Submenu · written by hand' : 'Folder · written by hand'}
            label={item.title[lang]}
            testID={'hw-item-' + item.id}
            titleTestID={'hw-item-title-' + item.id}
            noteTestID={'hw-item-note-' + item.id}
          />
        ))}
      </CardGrid>
      {items.length === 0 ? (
        <Hint testID="handwritten-empty">Nothing is listed inside this tile in the menu.</Hint>
      ) : null}
    </>
  )
}
