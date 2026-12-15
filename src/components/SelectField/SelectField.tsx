import { useState } from 'react'
import { Modal, Pressable, ScrollView, Text, View, useWindowDimensions } from 'react-native'
import { SMALL_SCREEN_WIDTH } from '../../theme/theme'
import { useAppTheme } from '../../theme/useAppTheme'
import { Button } from '../Button/Button'

export type SelectRow = {
  readonly value: string
  readonly label: string
  readonly selected: boolean
}

export type SelectFieldProps = {
  label: string
  // What the field shows as its value: the label of the chosen choice. Empty when nothing is chosen.
  valueText: string
  rows: readonly SelectRow[]
  onChange: (value: string) => void
  // Called when the list closes, with a choice or without, so that a form can check the field then.
  onBlur?: () => void
  // The value comes from the account of the user and cannot be changed. It is shown, with a line that says so.
  locked?: boolean
  // The label at the left and the box at the right, in one row of the height of a touch target, as in the form of the mockup.
  inline?: boolean
  error?: string
  // The texts: the field holds none of its own.
  placeholder: string
  title: string
  closeLabel: string
  lockedHint: string
  noOptionsText: string
  // The ids: testID is the field, and the parts add -label, -value, -chevron, -hint, -error, -backdrop, -sheet, -option-<value> and -close.
  testID?: string
}

// A dropdown for a phone: a field that shows its label and its value, and opens a list from the bottom of the screen when it is pressed. The list is a
// sheet with rows as big as a touch target, the chosen row marked with a tick as well as a colour, and a Close button. A press next to the sheet closes it
// (it holds no warning, so a stray press does no harm). The Modal of React Native draws it, so it covers the tab bar. The field looks like a TextField with
// its label up, so that a form of both kinds is one column.
// shortcut: the list is a ScrollView and not a FlatList. The lists of the PRD have at most a few dozen choices. Change it when a list is long.
export function SelectField({
  label,
  valueText,
  rows,
  onChange,
  onBlur,
  locked = false,
  inline = false,
  error,
  placeholder,
  title,
  closeLabel,
  lockedHint,
  noOptionsText,
  testID,
}: SelectFieldProps) {
  const { theme } = useAppTheme()
  const { width } = useWindowDimensions()
  // On a small handheld the label goes above the box, so that both have the room that the bigger text needs.
  const stacked = inline && width <= SMALL_SCREEN_WIDTH
  const [open, setOpen] = useState(false)
  const hasError = error !== undefined && error !== ''
  const empty = valueText === ''
  const part = (suffix: string) => (testID === undefined ? undefined : testID + suffix)

  function close() {
    setOpen(false)
    onBlur?.()
  }
  function pick(value: string) {
    onChange(value)
    close()
  }

  const borderColor = hasError
    ? theme.colors.error
    : open
      ? theme.colors.primary
      : locked
        ? theme.colors.border
        : theme.colors.fieldBorder
  const spoken =
    label + ', ' + (empty ? placeholder : valueText) + (locked ? ', ' + lockedHint : '')

  return (
    <View
      style={
        inline
          ? stacked
            ? { gap: theme.spacing.xs }
            : { flexDirection: 'row', alignItems: 'center', gap: theme.spacing.md }
          : { gap: theme.spacing.xs }
      }
    >
      {inline ? (
        <Text
          numberOfLines={stacked ? undefined : 2}
          testID={part('-label')}
          style={{
            flexBasis: stacked ? undefined : '38%',
            color: hasError ? theme.colors.error : theme.colors.text,
            fontFamily: theme.typography.family.medium,
            fontSize: theme.typography.size.body,
            lineHeight: theme.typography.lineHeight.body,
          }}
        >
          {label}
        </Text>
      ) : null}
      <View
        style={inline && !stacked ? { flex: 1, gap: theme.spacing.xs } : { gap: theme.spacing.xs }}
      >
        <Pressable
          accessibilityRole={locked ? 'text' : 'button'}
          accessibilityLabel={spoken}
          accessibilityState={{ disabled: locked, expanded: open }}
          disabled={locked}
          onPress={() => setOpen(true)}
          testID={testID}
          style={{
            height: inline ? theme.layout.touchTargetMinimum : theme.layout.floatingFieldHeight,
            minHeight: theme.layout.touchTargetMinimum,
            flexDirection: 'row',
            alignItems: 'center',
            paddingLeft: theme.spacing.md,
            paddingRight: theme.spacing.sm,
            borderRadius: theme.radius.medium,
            borderWidth: theme.layout.borderWidth,
            borderColor,
            backgroundColor: theme.colors.fieldFill,
          }}
        >
          <View style={{ flex: 1, justifyContent: 'center' }}>
            {inline ? null : (
              <Text
                numberOfLines={1}
                testID={part('-label')}
                style={{
                  color: hasError ? theme.colors.error : theme.colors.textSecondary,
                  fontFamily: theme.typography.family.regular,
                  fontSize: theme.typography.size.caption,
                  lineHeight: theme.typography.lineHeight.caption,
                }}
              >
                {label}
              </Text>
            )}
            <Text
              numberOfLines={1}
              testID={part('-value')}
              style={{
                // A locked value is read, not chosen: the secondary colour, and still dark enough to read (4.5 to 1).
                color: empty || locked ? theme.colors.textSecondary : theme.colors.text,
                fontFamily: theme.typography.family.regular,
                fontSize: theme.typography.size.bodyLarge,
                lineHeight: theme.typography.lineHeight.bodyLarge,
              }}
            >
              {empty ? placeholder : valueText}
            </Text>
          </View>
          {locked && inline ? (
            <Text
              numberOfLines={1}
              testID={part('-hint')}
              style={{
                color: theme.colors.textSecondary,
                fontFamily: theme.typography.family.regular,
                fontSize: theme.typography.size.caption,
                lineHeight: theme.typography.lineHeight.caption,
              }}
            >
              {lockedHint}
            </Text>
          ) : null}
          {locked ? null : (
            <View
              testID={part('-chevron')}
              accessibilityElementsHidden
              importantForAccessibility="no-hide-descendants"
              style={{
                width: theme.layout.touchTargetMinimum / 2,
                height: theme.layout.touchTargetMinimum / 2,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <View
                style={{
                  width: theme.layout.iconSmall / 2,
                  height: theme.layout.iconSmall / 2,
                  borderRightWidth: theme.layout.iconStroke,
                  borderBottomWidth: theme.layout.iconStroke,
                  borderColor: theme.colors.textSecondary,
                  // A turned square: the corner points down.
                  marginTop: -theme.spacing.xs,
                  transform: [{ rotate: '45deg' }],
                }}
              />
            </View>
          )}
        </Pressable>
        {locked && !inline ? (
          <Text
            testID={part('-hint')}
            style={{
              color: theme.colors.textSecondary,
              fontFamily: theme.typography.family.regular,
              fontSize: theme.typography.size.bodySmall,
              lineHeight: theme.typography.lineHeight.bodySmall,
            }}
          >
            {lockedHint}
          </Text>
        ) : null}
        {hasError ? (
          <Text
            accessibilityRole="alert"
            accessibilityLiveRegion="polite"
            testID={part('-error')}
            style={{
              color: theme.colors.error,
              fontFamily: theme.typography.family.regular,
              fontSize: theme.typography.size.bodySmall,
              lineHeight: theme.typography.lineHeight.bodySmall,
            }}
          >
            {error}
          </Text>
        ) : null}
      </View>
      {open ? (
        <Modal visible transparent animationType="none" onRequestClose={close}>
          <View
            style={{ flex: 1, justifyContent: 'flex-end', backgroundColor: theme.colors.overlay }}
          >
            <Pressable
              accessible={false}
              onPress={close}
              testID={part('-backdrop')}
              style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
            />
            <View
              testID={part('-sheet')}
              style={{
                maxHeight: '75%',
                gap: theme.spacing.md,
                padding: theme.layout.screenPadding,
                borderTopLeftRadius: theme.radius.large,
                borderTopRightRadius: theme.radius.large,
                borderWidth: theme.layout.borderWidth,
                borderColor: theme.colors.border,
                backgroundColor: theme.colors.surfaceRaised,
              }}
            >
              <Text
                accessibilityRole="header"
                testID={part('-title')}
                style={{
                  color: theme.colors.text,
                  fontFamily: theme.typography.family.bold,
                  fontSize: theme.typography.size.titleSmall,
                  lineHeight: theme.typography.lineHeight.titleSmall,
                }}
              >
                {title}
              </Text>
              {rows.length === 0 ? (
                <Text
                  testID={part('-none')}
                  style={{
                    color: theme.colors.textSecondary,
                    fontFamily: theme.typography.family.regular,
                    fontSize: theme.typography.size.body,
                    lineHeight: theme.typography.lineHeight.body,
                  }}
                >
                  {noOptionsText}
                </Text>
              ) : (
                <ScrollView
                  accessibilityRole="radiogroup"
                  accessibilityLabel={title}
                  contentContainerStyle={{ gap: theme.spacing.xs }}
                >
                  {rows.map((row) => (
                    <Pressable
                      key={row.value}
                      accessibilityRole="radio"
                      accessibilityLabel={row.label}
                      accessibilityState={{ checked: row.selected }}
                      onPress={() => pick(row.value)}
                      testID={part('-option-' + row.value)}
                      style={({ pressed }) => ({
                        minHeight: theme.layout.touchTargetMinimum,
                        flexDirection: 'row',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: theme.spacing.md,
                        paddingHorizontal: theme.spacing.md,
                        borderRadius: theme.radius.medium,
                        backgroundColor: row.selected
                          ? theme.colors.infoContainer
                          : pressed
                            ? theme.colors.fieldFill
                            : 'transparent',
                      })}
                    >
                      <Text
                        style={{
                          flex: 1,
                          color: theme.colors.text,
                          fontFamily: row.selected
                            ? theme.typography.family.semibold
                            : theme.typography.family.regular,
                          fontSize: theme.typography.size.bodyLarge,
                          lineHeight: theme.typography.lineHeight.bodyLarge,
                        }}
                      >
                        {row.label}
                      </Text>
                      {row.selected ? (
                        <Text
                          accessibilityElementsHidden
                          importantForAccessibility="no-hide-descendants"
                          style={{
                            color: theme.colors.primary,
                            fontFamily: theme.typography.family.bold,
                            fontSize: theme.typography.size.bodyLarge,
                            lineHeight: theme.typography.lineHeight.bodyLarge,
                          }}
                        >
                          {'\u2713'}
                        </Text>
                      ) : null}
                    </Pressable>
                  ))}
                </ScrollView>
              )}
              <Button
                label={closeLabel}
                onPress={close}
                variant="secondary"
                testID={part('-close')}
              />
            </View>
          </View>
        </Modal>
      ) : null}
    </View>
  )
}
