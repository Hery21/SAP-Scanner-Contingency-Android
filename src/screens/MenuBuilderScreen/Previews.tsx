import { Pressable, Text, View } from 'react-native'
import { Icon, isIconName } from '../../components/Icon/Icon'
import type { Language } from '../../devtools/menuBuilder/builderReducer'
import { CARD_NAMES, describeField, type BaseTile } from '../../devtools/menuBuilder/guide'
import { accessOf } from '../../devtools/menuBuilder/treeRows'
import { groupBySection } from '../../spec/engine'
import type { FieldDef, Localized, ScreenSpec } from '../../spec/types'
import { useAppTheme } from '../../theme/useAppTheme'
import { Hint } from './parts'

// What the app will show, drawn from the draft. These are approximate: they use the theme of the app and the same icons and the same fields, but the real screens are the
// source of truth. They are there so that nobody has to guess what a tile, a submenu or a field does.

type Look = { lang: Language }

function Heading({ text, testID }: { text: string; testID?: string }) {
  const { theme } = useAppTheme()
  return (
    <Text
      testID={testID}
      style={{
        color: theme.colors.text,
        fontFamily: theme.typography.family.bold,
        fontSize: theme.typography.size.bodyLarge,
        lineHeight: theme.typography.lineHeight.bodyLarge,
      }}
    >
      {text}
    </Text>
  )
}

function Small({ text, testID }: { text: string; testID?: string }) {
  const { theme } = useAppTheme()
  return (
    <Text
      testID={testID}
      style={{
        color: theme.colors.textSecondary,
        fontFamily: theme.typography.family.regular,
        fontSize: theme.typography.size.caption,
        lineHeight: theme.typography.lineHeight.caption,
      }}
    >
      {text}
    </Text>
  )
}

// The icon of a tile when there is one with the name of its code name, and a round mark with its first letter when there is not.
function TileIcon({ id, title, prefix }: { id: string; title: string; prefix: string }) {
  const { theme } = useAppTheme()
  if (isIconName(id)) return <Icon name={id} size={28} />
  return (
    <View
      testID={prefix + '-noicon-' + id}
      style={{
        width: 28,
        height: 28,
        borderRadius: 14,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: theme.colors.fieldFill,
        borderWidth: theme.layout.borderWidth,
        borderColor: theme.colors.fieldBorder,
      }}
    >
      <Text
        style={{
          color: theme.colors.textSecondary,
          fontFamily: theme.typography.family.bold,
          fontSize: theme.typography.size.caption,
        }}
      >
        {title.charAt(0).toUpperCase()}
      </Text>
    </View>
  )
}

type TileBoxProps = Look & {
  tile: BaseTile
  annotate: boolean
  selected: boolean
  prefix: string
  onStart?: (id: string) => void
}

const NOTE: Record<BaseTile['kind'], string> = {
  handwritten: 'Written by hand · not editable here',
  soon: 'Not available yet',
  builder: 'Built here',
}

function TileBox({ tile, lang, annotate, selected, prefix, onStart }: TileBoxProps) {
  const { theme } = useAppTheme()
  const canStart = annotate && tile.kind === 'soon' && onStart !== undefined
  const title = tile.title[lang]
  const style = {
    width: '47%' as const,
    minHeight: 96,
    gap: theme.spacing.xs,
    padding: theme.spacing.md,
    borderRadius: theme.radius.large,
    borderWidth: selected ? 2 : theme.layout.borderWidth,
    borderStyle: annotate && tile.kind === 'soon' ? ('dashed' as const) : ('solid' as const),
    borderColor: selected ? theme.colors.primary : theme.colors.border,
    backgroundColor: theme.colors.surface,
  }
  const inside = (
    <>
      <TileIcon id={tile.id} title={title} prefix={prefix} />
      <Text
        testID={prefix + '-title-' + tile.id}
        style={{
          color: theme.colors.text,
          fontFamily: theme.typography.family.bold,
          fontSize: theme.typography.size.body,
          lineHeight: theme.typography.lineHeight.body,
        }}
      >
        {title}
      </Text>
      {annotate ? (
        <Small
          testID={prefix + '-note-' + tile.id}
          text={canStart ? NOTE[tile.kind] + ' · tap to build it' : NOTE[tile.kind]}
        />
      ) : null}
    </>
  )
  if (canStart) {
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={'Build the tile ' + title}
        onPress={() => onStart(tile.id)}
        testID={prefix + '-' + tile.id}
        style={style}
      >
        {inside}
      </Pressable>
    )
  }
  return (
    <View testID={prefix + '-' + tile.id} style={style}>
      {inside}
    </View>
  )
}

type HomePreviewProps = Look & {
  tiles: readonly BaseTile[]
  // Show what each tile is (written by hand, not available yet, built here). The preview of the operator has none of that.
  annotate?: boolean
  // Called when a tile that says "not available yet" is pressed (annotated view only).
  onStartTile?: (id: string) => void
  selectedId?: string | null
  // The start of the test ids of the tiles, so that two lists of tiles on the same page do not share them.
  idPrefix?: string
  testID?: string
}

// The Home page: the tiles, two in a row.
export function HomePreview({
  tiles,
  lang,
  annotate = false,
  onStartTile,
  selectedId = null,
  idPrefix = 'home-tile',
  testID = 'home-preview',
}: HomePreviewProps) {
  const { theme } = useAppTheme()
  return (
    <View testID={testID} style={{ flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.md }}>
      {tiles.map((tile) => (
        <TileBox
          key={tile.id}
          tile={tile}
          lang={lang}
          annotate={annotate}
          selected={selectedId === tile.id}
          prefix={idPrefix}
          {...(onStartTile === undefined ? {} : { onStart: onStartTile })}
        />
      ))}
      {tiles.length === 0 ? <Hint testID="home-empty">There are no tiles yet.</Hint> : null}
    </View>
  )
}

export type SubmenuItem = {
  readonly key: string
  readonly kind: 'screen' | 'group'
  readonly title: Localized
}
type SubmenuPreviewProps = Look & { id: string; title: Localized; items: readonly SubmenuItem[] }

// What opens when a tile (or a submenu) is pressed: its name with the icon of the tile, and a row for each submenu and screen inside it.
export function SubmenuPreview({ id, title, items, lang }: SubmenuPreviewProps) {
  const { theme } = useAppTheme()
  return (
    <View testID="submenu-preview" style={{ gap: theme.spacing.md }}>
      <View
        style={{
          alignItems: 'center',
          gap: theme.spacing.xs,
          padding: theme.spacing.lg,
          borderRadius: theme.radius.large,
          backgroundColor: theme.colors.infoContainer,
        }}
      >
        {isIconName(id) ? <Icon name={id} size={32} /> : null}
        <Heading text={title[lang]} testID="submenu-title" />
        <Small text={lang === 'id' ? 'Pilih tugas' : 'Choose a task'} />
      </View>
      {items.length === 0 ? (
        <Hint testID="submenu-empty">
          Nothing inside yet, so operators would see an empty list.
        </Hint>
      ) : null}
      <View style={{ gap: theme.spacing.sm }}>
        {items.map((item) => (
          <View
            key={item.key}
            testID={'submenu-row-' + item.key}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: theme.spacing.md,
              minHeight: theme.layout.touchTargetMinimum,
              padding: theme.spacing.md,
              borderRadius: theme.radius.medium,
              borderWidth: theme.layout.borderWidth,
              borderColor: theme.colors.border,
              backgroundColor: theme.colors.surface,
            }}
          >
            <Icon name={item.kind === 'screen' ? 'truck' : 'chevronRight'} size={24} />
            <View style={{ flex: 1 }}>
              <Text
                style={{
                  color: theme.colors.text,
                  fontFamily: theme.typography.family.medium,
                  fontSize: theme.typography.size.body,
                  lineHeight: theme.typography.lineHeight.body,
                }}
              >
                {item.title[lang]}
              </Text>
              {item.kind === 'group' ? <Small text="Submenu: opens another list" /> : null}
            </View>
          </View>
        ))}
      </View>
    </View>
  )
}

function placeholderOf(field: FieldDef): string {
  if (field.default !== undefined) return field.default
  if (field.kind === 'select')
    return field.options.from === 'user' ? '(from your account)' : 'Choose…'
  return field.keyboard === 'numeric' ? '123' : ''
}

function FieldBox({ field, lang }: Look & { field: FieldDef }) {
  const { theme } = useAppTheme()
  const placeholder = placeholderOf(field)
  return (
    <View testID={'screen-field-' + field.id} style={{ gap: 2 }}>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          minHeight: 48,
          paddingHorizontal: theme.spacing.md,
          borderRadius: theme.radius.medium,
          borderWidth: theme.layout.borderWidth,
          borderColor: theme.colors.fieldBorder,
          backgroundColor: theme.colors.surface,
        }}
      >
        <View style={{ flex: 1 }}>
          <Small text={field.label[lang]} testID={'screen-field-label-' + field.id} />
          <Text
            style={{
              color:
                placeholder === '' || field.default === undefined
                  ? theme.colors.textSecondary
                  : theme.colors.text,
              fontFamily: theme.typography.family.regular,
              fontSize: theme.typography.size.body,
              lineHeight: theme.typography.lineHeight.body,
            }}
          >
            {placeholder === '' ? ' ' : placeholder}
          </Text>
        </View>
        {field.kind === 'select' ? (
          <Text style={{ color: theme.colors.textSecondary }}>▾</Text>
        ) : null}
      </View>
      {field.lookup !== undefined ? (
        <Small text="The server checks this when it is filled" />
      ) : null}
    </View>
  )
}

type ScreenPreviewProps = Look & { spec: ScreenSpec }

const ACCESS_WORDS = {
  everyone: 'Everyone who is signed in can open it.',
  pulp: 'Only Pulp users (warehouse A01 with Loading X) can open it.',
  custom: 'Only users who match its own condition can open it.',
} as const

// A form screen: the fields in their cards, then the list of batches, then Save and Cancel; and under it what it sends and who sees it.
export function ScreenPreview({ spec, lang }: ScreenPreviewProps) {
  const { theme } = useAppTheme()
  const target =
    spec.scanList.mode === 'scan'
      ? spec.fields.find(
          (field) => field.id === (spec.scanList.mode === 'scan' ? spec.scanList.target : ''),
        )
      : undefined
  return (
    <View testID="screen-preview" style={{ gap: theme.spacing.md }}>
      <View
        style={{
          gap: theme.spacing.md,
          padding: theme.spacing.md,
          borderRadius: theme.radius.large,
          borderWidth: 2,
          borderColor: theme.colors.border,
          backgroundColor: theme.colors.background,
        }}
      >
        <Heading text={spec.title[lang]} testID="screen-title" />
        {groupBySection(spec.fields).map((group) => (
          <View
            key={group.section}
            testID={'screen-card-' + group.section}
            style={{
              gap: theme.spacing.sm,
              padding: theme.spacing.md,
              borderRadius: theme.radius.medium,
              backgroundColor: theme.colors.surface,
              borderWidth: theme.layout.borderWidth,
              borderColor: theme.colors.border,
            }}
          >
            <Small text={CARD_NAMES[group.section]} />
            {group.fields.map((field) => (
              <FieldBox key={field.id} field={field} lang={lang} />
            ))}
          </View>
        ))}
        <View
          testID="screen-list"
          style={{
            gap: theme.spacing.xs,
            padding: theme.spacing.md,
            borderRadius: theme.radius.medium,
            backgroundColor: theme.colors.surface,
            borderWidth: theme.layout.borderWidth,
            borderColor: theme.colors.border,
          }}
        >
          {spec.scanList.mode === 'scan' ? (
            <>
              <Small text={spec.scanList.input.label[lang] + ': the operator scans here'} />
              <Small
                testID="screen-list-count"
                text={'Scanned: 0' + (target === undefined ? '' : ' of ' + target.label[lang])}
              />
            </>
          ) : (
            <Small
              testID="screen-list-count"
              text="The batches are loaded from the server: the operator does not scan."
            />
          )}
        </View>
        <View style={{ flexDirection: 'row', gap: theme.spacing.sm }}>
          <Small text={lang === 'id' ? 'Batal' : 'Cancel'} />
          <Small text={lang === 'id' ? 'Simpan' : 'Save'} />
        </View>
      </View>
      <Hint testID="screen-info">
        {'It posts to ' +
          spec.post.path +
          ' with loading type ' +
          String(spec.post.loadingType) +
          '. ' +
          ACCESS_WORDS[accessOf(spec)]}
      </Hint>
      <Hint testID="screen-success">
        {'After saving the operator sees: "' +
          spec.post.success[lang].replace('{docId}', '4900123') +
          '"'}
      </Hint>
      <Hint testID="screen-fields-help">
        {spec.fields.length === 0
          ? 'The screen has no fields yet.'
          : 'Fields: ' +
            spec.fields
              .map((field) => field.label.en + ' (' + describeField(field) + ')')
              .join('; ')}
      </Hint>
    </View>
  )
}
