import { View } from 'react-native'
import type { Language } from '../../devtools/menuBuilder/builderReducer'
import { childrenOf, type BaseTile } from '../../devtools/menuBuilder/guide'
import type { BuilderState } from '../../devtools/menuBuilder/model'
import {
  findCategory,
  findGroup,
  findScreen,
  screenIdOf,
  type Selection,
} from '../../devtools/menuBuilder/treeRows'
import { useAppTheme } from '../../theme/useAppTheme'
import { Chip, ChipRow, Hint, Section } from './parts'
import { HomePreview, ScreenPreview, SubmenuPreview, type SubmenuItem } from './Previews'

export type PreviewTab = 'home' | 'submenu' | 'screen'

type PreviewPanelProps = {
  draft: BuilderState
  tiles: readonly BaseTile[]
  selected: Selection | null
  lang: Language
  onLang: (lang: Language) => void
  // The tab that was chosen by hand, or null to follow what is selected.
  override: PreviewTab | null
  onTab: (tab: PreviewTab) => void
}

const TABS: readonly { tab: PreviewTab; label: string }[] = [
  { tab: 'home', label: 'Home page' },
  { tab: 'submenu', label: 'Tile or submenu' },
  { tab: 'screen', label: 'Screen' },
]

// The tab that follows what is selected: a screen shows its form, a tile or a submenu shows its list, and nothing shows the Home page.
export function autoTab(selected: Selection | null): PreviewTab {
  if (selected === null) return 'home'
  return selected.kind === 'screen' ? 'screen' : 'submenu'
}

// What operators will see, drawn from the draft as it is now: it changes as you type. The language is the one of the app, to see both texts of every name.
export function PreviewPanel({
  draft,
  tiles,
  selected,
  lang,
  onLang,
  override,
  onTab,
}: PreviewPanelProps) {
  const { theme } = useAppTheme()
  const tab = override ?? autoTab(selected)
  let body = <Hint testID="preview-hint">Nothing to show.</Hint>
  if (tab === 'home') {
    body = (
      <HomePreview
        tiles={tiles}
        lang={lang}
        selectedId={
          selected === null
            ? null
            : selected.kind === 'category'
              ? selected.id
              : (selected.path[0] ?? null)
        }
      />
    )
  } else if (tab === 'submenu') {
    if (selected !== null && selected.kind !== 'screen') {
      const path = selected.kind === 'category' ? [selected.id] : selected.path
      const found =
        selected.kind === 'category'
          ? findCategory(draft, selected.id)
          : findGroup(draft, selected.path)
      if (found !== null) {
        const items: SubmenuItem[] = childrenOf(draft, path).map((node) =>
          node.kind === 'group'
            ? { key: node.id, kind: 'group', title: node.title }
            : { key: node.spec.id, kind: 'screen', title: node.spec.title },
        )
        body = (
          <SubmenuPreview
            id={path[path.length - 1] ?? ''}
            title={found.title}
            items={items}
            lang={lang}
          />
        )
      }
    } else {
      body = (
        <Hint testID="preview-hint">
          Select a tile or a submenu in &quot;Your menu&quot; to see the list that it opens.
        </Hint>
      )
    }
  } else {
    const spec =
      selected !== null && selected.kind === 'screen' ? findScreen(draft, selected.path) : null
    body =
      spec === null ? (
        <Hint testID="preview-hint">Select a screen in &quot;Your menu&quot; to see its form.</Hint>
      ) : (
        <ScreenPreview spec={spec} lang={lang} />
      )
  }
  return (
    <Section
      title="Preview"
      intro="What operators will see, drawn from what you have built so far. It is approximate, but it is made from the same names, fields and icons."
      testID="preview-panel"
    >
      <View style={{ gap: theme.spacing.sm }}>
        <ChipRow>
          {TABS.map((item) => (
            <Chip
              key={item.tab}
              label={item.label}
              radio
              selected={tab === item.tab}
              onPress={() => onTab(item.tab)}
              testID={'preview-tab-' + item.tab}
            />
          ))}
        </ChipRow>
        <ChipRow>
          <Chip
            label="English"
            radio
            selected={lang === 'en'}
            onPress={() => onLang('en')}
            testID="preview-lang-en"
          />
          <Chip
            label="Indonesian"
            radio
            selected={lang === 'id'}
            onPress={() => onLang('id')}
            testID="preview-lang-id"
          />
        </ChipRow>
      </View>
      {body}
      {selected !== null && selected.kind === 'screen' ? (
        <Hint testID="preview-selected">{'Selected: ' + screenIdOf(selected.path)}</Hint>
      ) : null}
    </Section>
  )
}
