import { Text, View } from 'react-native'
import { useAppTheme } from '../../theme/useAppTheme'
import { Icon } from '../Icon/Icon'
import { createStyles, type FeedbackKind } from './FeedbackBanner.styles'

// What happened last: the colour and the icon say which kind, and the words say it again, so colour is never the only message.
export function FeedbackBanner({
  kind,
  text,
  detail,
  testID,
}: {
  kind: FeedbackKind
  text: string
  detail?: string
  testID: string
}) {
  const { theme } = useAppTheme()
  const styles = createStyles(theme, kind)
  return (
    <View
      testID={testID}
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
      style={styles.banner}
    >
      <Icon name={kind} color={theme.colors[kind]} />
      <View style={styles.words}>
        <Text testID={testID + '-text'} style={styles.text}>
          {text}
        </Text>
        {detail === undefined ? null : (
          <Text testID={testID + '-detail'} style={styles.detail}>
            {detail}
          </Text>
        )}
      </View>
    </View>
  )
}
