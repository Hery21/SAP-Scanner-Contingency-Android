import { useState } from 'react'
import { Pressable } from 'react-native'
import { useAppTheme } from '../../theme/useAppTheme'
import { Icon } from '../Icon/Icon'
import { TextField, type TextFieldProps } from '../TextField/TextField'

export type PasswordFieldProps = Omit<TextFieldProps, 'secureTextEntry' | 'endAdornment'> & {
  // The two names of the toggle, for the language of the moment. They are not drawn: the toggle is an eye. A screen reader says them.
  showLabel: string
  hideLabel: string
}

// A text field that hides its characters, with an eye inside it that shows them. The eye is crossed while they are hidden, as in
// the legacy page. The toggle gets the id testID plus -toggle.
export function PasswordField({ showLabel, hideLabel, ...field }: PasswordFieldProps) {
  const { theme } = useAppTheme()
  const [visible, setVisible] = useState(false)
  const toggleLabel = visible ? hideLabel : showLabel
  const toggle = (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={toggleLabel}
      disabled={field.disabled}
      onPress={() => setVisible((current) => !current)}
      testID={field.testID === undefined ? undefined : field.testID + '-toggle'}
      style={{
        width: theme.layout.touchTargetMinimum,
        height: theme.layout.touchTargetMinimum,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Icon
        name={visible ? 'eye' : 'eyeOff'}
        size={theme.layout.iconMedium}
        color={theme.colors.textSecondary}
      />
    </Pressable>
  )
  return <TextField {...field} secureTextEntry={!visible} endAdornment={toggle} />
}
