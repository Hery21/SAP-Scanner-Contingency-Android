import { useState } from 'react'
import { Pressable, Text, View } from 'react-native'
import { useAppTheme } from '../../theme/useAppTheme'
import { TextField, type TextFieldProps } from '../TextField/TextField'

export type PasswordFieldProps = Omit<TextFieldProps, 'secureTextEntry'> & {
  // The two texts of the toggle under the field, for the language of the moment.
  showLabel: string
  hideLabel: string
}

// A text field that hides its characters, with a toggle under it that shows them. The toggle gets the id testID plus -toggle.
export function PasswordField({ showLabel, hideLabel, ...field }: PasswordFieldProps) {
  const { theme } = useAppTheme()
  const [visible, setVisible] = useState(false)
  const toggleLabel = visible ? hideLabel : showLabel

  return (
    <View>
      <TextField {...field} secureTextEntry={!visible} />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={toggleLabel}
        disabled={field.disabled}
        onPress={() => setVisible((current) => !current)}
        testID={field.testID === undefined ? undefined : field.testID + '-toggle'}
        style={{
          minHeight: theme.layout.touchTargetMinimum,
          alignSelf: 'flex-end',
          justifyContent: 'center',
          opacity: field.disabled ? theme.opacity.disabled : 1,
        }}
      >
        <Text
          style={{
            color: theme.colors.primary,
            fontFamily: theme.typography.family.medium,
            fontSize: theme.typography.size.bodySmall,
            lineHeight: theme.typography.lineHeight.bodySmall,
          }}
        >
          {toggleLabel}
        </Text>
      </Pressable>
    </View>
  )
}
