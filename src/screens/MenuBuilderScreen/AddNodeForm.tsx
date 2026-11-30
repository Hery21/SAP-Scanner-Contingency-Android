import { useState } from 'react'
import { Pressable, Text, View } from 'react-native'
import { Button } from '../../components/Button/Button'
import { Icon, isIconName } from '../../components/Icon/Icon'
import { TextField } from '../../components/TextField/TextField'
import { idFromTitle } from '../../devtools/menuBuilder/guide'
import { useAppTheme } from '../../theme/useAppTheme'
import { Chip, FieldBlock, Hint, Section } from './parts'

export type AddKind = 'tile' | 'submenu' | 'screen'
export type IconChoice = { readonly id: string; readonly takeOver: boolean }
export type AddInitial = { readonly titleEn: string; readonly titleId: string; readonly id: string }

type AddNodeFormProps = {
  kind: AddKind
  // The place that a submenu or a screen goes into, as words like "apr / more", or null when nothing is selected.
  into: string | null
  // The icons that can be picked (tiles only).
  icons?: readonly IconChoice[]
  // What the inputs start as (a tile that says "not available yet" was pressed).
  initial?: AddInitial
  // The inputs start again from nothing when this changes: React gives a component with another key a new state, so no effect has to clear them.
  resetKey: string
  onAdd: (kind: AddKind, id: string, titleEn: string, titleId: string) => void
}

const COPY: Record<
  AddKind,
  {
    title: string
    intro: string
    button: string
    nameHelp: string
    example: string
    codeHelp: string
  }
> = {
  tile: {
    title: 'Add a tile to Home',
    intro:
      'A tile is a big button on the Home page. Give it a name and an icon, then add screens to it in step 2.',
    button: 'Add tile',
    nameHelp: 'The name written on the tile.',
    example: 'APR SMG',
    codeHelp:
      'Made from the English name, and used inside the files. It also picks the icon: a tile whose code name is the name of an icon shows that icon.',
  },
  submenu: {
    title: 'Add a submenu',
    intro: 'A submenu is a folder inside a tile. It is optional: use it to keep a long list tidy.',
    button: 'Add submenu',
    nameHelp: 'The name of the folder.',
    example: 'Receiving',
    codeHelp: 'Made from the English name, and used inside the files. It cannot be changed later.',
  },
  screen: {
    title: 'Add a screen',
    intro:
      'A screen is a form that operators fill in and save. It starts with the usual fields of a loading, and you change them in step 3.',
    button: 'Add screen',
    nameHelp: 'The name of the form.',
    example: 'Loading IWI',
    codeHelp:
      'Made from the English name. It becomes the end of the screen id and the name of its file, and it cannot be changed later.',
  },
}

function IconChip({
  icon,
  selected,
  onPress,
}: {
  icon: IconChoice
  selected: boolean
  onPress: () => void
}) {
  const { theme } = useAppTheme()
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityLabel={icon.id}
      accessibilityState={{ checked: selected }}
      onPress={onPress}
      testID={'add-icon-' + icon.id}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: theme.spacing.sm,
        minHeight: theme.layout.touchTargetMinimum,
        paddingHorizontal: theme.spacing.md,
        borderRadius: theme.radius.medium,
        borderWidth: theme.layout.borderWidth,
        borderColor: selected ? theme.colors.primary : theme.colors.fieldBorder,
        backgroundColor: selected ? theme.colors.infoContainer : theme.colors.fieldFill,
      }}
    >
      {isIconName(icon.id) ? <Icon name={icon.id} size={20} /> : null}
      <Text
        style={{
          color: theme.colors.text,
          fontFamily: theme.typography.family.regular,
          fontSize: theme.typography.size.body,
        }}
      >
        {icon.takeOver ? icon.id + ' (replaces a tile)' : icon.id}
      </Text>
    </Pressable>
  )
}

export function AddNodeForm({ resetKey, ...rest }: AddNodeFormProps) {
  return <AddNodeFields key={resetKey} {...rest} />
}

function AddNodeFields({
  kind,
  into,
  icons = [],
  initial,
  onAdd,
}: Omit<AddNodeFormProps, 'resetKey'>) {
  const { theme } = useAppTheme()
  const copy = COPY[kind]
  // The test ids of the submenu form start with add-submenu, so that it does not share them with the form of the tile on the same step.
  const p = kind === 'submenu' ? 'add-submenu' : 'add'
  const [titleEn, setTitleEn] = useState(initial?.titleEn ?? '')
  const [titleId, setTitleId] = useState(initial?.titleId ?? '')
  const [typedId, setTypedId] = useState(initial?.id ?? '')
  const [idTyped, setIdTyped] = useState(initial !== undefined)
  const id = idTyped ? typedId : idFromTitle(titleEn)
  const needsPlace = kind !== 'tile'
  const noPlace = needsPlace && into === null
  const place =
    kind === 'tile'
      ? 'A tile goes straight onto the Home page.'
      : into === null
        ? 'First select a tile or a submenu in "Your menu" above: the new ' +
          (kind === 'screen' ? 'screen' : 'submenu') +
          ' is added inside it.'
        : 'It will be added inside: ' + into + '.'
  return (
    <Section title={copy.title} intro={copy.intro} testID={'add-' + kind}>
      <Hint testID={p + '-into'}>{place}</Hint>
      <FieldBlock help={copy.nameHelp} example={copy.example}>
        <TextField
          label="Name in English"
          value={titleEn}
          onChangeText={setTitleEn}
          testID={p + '-title-en'}
        />
      </FieldBlock>
      <FieldBlock help="Shown when the app is in Indonesian. Leave it empty to use the English name, which is right for names like Loading IWI.">
        <TextField
          label="Name in Indonesian (optional)"
          value={titleId}
          onChangeText={setTitleId}
          testID={p + '-title-id'}
        />
      </FieldBlock>
      {kind === 'tile' ? (
        <View style={{ gap: theme.spacing.xs }}>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.sm }}>
            {icons.map((icon) => (
              <IconChip
                key={icon.id}
                icon={icon}
                selected={id === icon.id}
                onPress={() => {
                  setTypedId(icon.id)
                  setIdTyped(true)
                }}
              />
            ))}
          </View>
          <Hint testID="add-icons-help">
            Pick an icon for the tile, or skip this and let the name decide. &quot;Replaces a
            tile&quot; means that a tile of the Home page says &quot;not available yet&quot; and has
            this name: yours takes its place.
          </Hint>
        </View>
      ) : null}
      <FieldBlock help={copy.codeHelp}>
        <TextField
          label="Code name (made for you)"
          value={id}
          onChangeText={(text) => {
            setTypedId(text)
            setIdTyped(true)
          }}
          autoCapitalize="none"
          autoCorrect={false}
          testID={p + '-id'}
        />
      </FieldBlock>
      {idTyped && initial === undefined ? (
        <Chip
          label="Use the code name made for you"
          onPress={() => {
            setIdTyped(false)
            setTypedId('')
          }}
          testID={p + '-id-auto'}
        />
      ) : null}
      <Button
        label={copy.button}
        onPress={() => onAdd(kind, id, titleEn, titleId.trim() === '' ? titleEn : titleId)}
        disabled={noPlace}
        testID={p + '-submit'}
      />
    </Section>
  )
}
