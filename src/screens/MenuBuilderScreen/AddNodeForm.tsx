import { useState } from 'react'
import { Pressable, Text, View } from 'react-native'
import { Button } from '../../components/Button/Button'
import { Icon, isIconName } from '../../components/Icon/Icon'
import { TextField } from '../../components/TextField/TextField'
import { idFromTitle } from '../../devtools/menuBuilder/guide'
import { useAppTheme } from '../../theme/useAppTheme'
import { Chip, FieldBlock, Hint, Section } from './parts'

// A tile of Home, a submenu (an entry of a tile that opens a form), or a folder (an entry that opens another list).
export type AddKind = 'tile' | 'screen' | 'group'
export type IconChoice = { readonly id: string; readonly takeOver: boolean }

type AddNodeFormProps = {
  kind: AddKind
  // The place that a submenu or a folder goes into, as words like "apr / more". A tile goes to Home and has none.
  into: string | null
  // The icons that can be picked (tiles only).
  icons?: readonly IconChoice[]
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
    title: 'Add a tile',
    intro: 'A tile is a big button on the Home page. Give it a name and pick an icon.',
    button: 'Add tile',
    nameHelp: 'The name written on the tile.',
    example: 'APR SMG',
    codeHelp:
      'Made from the English name, and used inside the files. It also picks the icon: a tile whose code name is the name of an icon shows that icon.',
  },
  screen: {
    title: 'Add a submenu',
    intro:
      'A submenu is an entry in the list of this tile. When an operator taps it, a form opens, and you add the fields of that form next.',
    button: 'Add submenu',
    nameHelp: 'The name of the entry, and of its form.',
    example: 'Loading IWI',
    codeHelp:
      'Made from the English name. It becomes the end of the code name of the form and the name of its file, and it cannot be changed later.',
  },
  group: {
    title: 'Add a folder',
    intro:
      'A folder is an entry that opens another list of submenus, instead of a form. It is optional: use it to keep a long list tidy.',
    button: 'Add folder',
    nameHelp: 'The name of the folder.',
    example: 'Receiving',
    codeHelp: 'Made from the English name, and used inside the files. It cannot be changed later.',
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

function AddNodeFields({ kind, into, icons = [], onAdd }: Omit<AddNodeFormProps, 'resetKey'>) {
  const { theme } = useAppTheme()
  const copy = COPY[kind]
  const [titleEn, setTitleEn] = useState('')
  const [titleId, setTitleId] = useState('')
  const [typedId, setTypedId] = useState('')
  const [idTyped, setIdTyped] = useState(false)
  const id = idTyped ? typedId : idFromTitle(titleEn)
  const noPlace = kind !== 'tile' && into === null
  const place =
    kind === 'tile'
      ? 'It will be added to the Home page.'
      : into === null
        ? 'Open a tile or a folder first: the new entry is added inside it.'
        : 'It will be added inside: ' + into + '.'
  return (
    <Section title={copy.title} intro={copy.intro} testID="add-panel">
      <Hint testID="add-into">{place}</Hint>
      <FieldBlock help={copy.nameHelp} example={copy.example}>
        <TextField
          label="Name in English"
          value={titleEn}
          onChangeText={setTitleEn}
          testID="add-title-en"
        />
      </FieldBlock>
      <FieldBlock help="Shown when the app is in Indonesian. Leave it empty to use the English name, which is right for names like Loading IWI.">
        <TextField
          label="Name in Indonesian (optional)"
          value={titleId}
          onChangeText={setTitleId}
          testID="add-title-id"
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
            Pick an icon for the tile, or skip this and let the name decide. Replaces a tile means
            that a tile of the Home page says not available yet and has this name: yours takes its
            place.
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
          testID="add-id"
        />
      </FieldBlock>
      {idTyped ? (
        <Chip
          label="Use the code name made for you"
          onPress={() => {
            setIdTyped(false)
            setTypedId('')
          }}
          testID="add-id-auto"
        />
      ) : null}
      <Button
        label={copy.button}
        onPress={() => onAdd(kind, id, titleEn, titleId.trim() === '' ? titleEn : titleId)}
        disabled={noPlace}
        testID="add-submit"
      />
    </Section>
  )
}
