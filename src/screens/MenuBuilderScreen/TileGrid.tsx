import type { Language } from '../../devtools/menuBuilder/builderReducer'
import type { BaseTile } from '../../devtools/menuBuilder/guide'
import { Card, CardGrid, PlusCard, TileIcon } from './cards'

type TileGridProps = {
  tiles: readonly BaseTile[]
  lang: Language
  onTile: (tile: BaseTile) => void
  onAdd: () => void
}

const NOTE: Record<BaseTile['kind'], string> = {
  handwritten: 'Written by hand · tap to look',
  soon: 'Not available yet · tap to build it',
  builder: 'Built here · tap to open',
}

// The Home page of the app: every tile that it has, and at the end a dotted tile with a plus that adds a new one.
export function TileGrid({ tiles, lang, onTile, onAdd }: TileGridProps) {
  return (
    <CardGrid testID="tile-grid">
      {tiles.map((tile) => (
        <Card
          key={tile.id}
          icon={
            <TileIcon id={tile.id} title={tile.title[lang]} testID={'tile-noicon-' + tile.id} />
          }
          title={tile.title[lang]}
          note={NOTE[tile.kind]}
          label={'Open the tile ' + tile.title[lang]}
          onPress={() => onTile(tile)}
          testID={'tile-' + tile.id}
          titleTestID={'tile-title-' + tile.id}
          noteTestID={'tile-note-' + tile.id}
        />
      ))}
      <PlusCard
        label="Add a tile"
        note="A new button on the Home page"
        onPress={onAdd}
        testID="tile-plus"
      />
    </CardGrid>
  )
}
