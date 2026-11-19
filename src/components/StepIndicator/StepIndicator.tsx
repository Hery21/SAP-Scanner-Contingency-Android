import { Fragment } from 'react'
import { Text, View } from 'react-native'
import { useAppTheme } from '../../theme/useAppTheme'
import { Icon } from '../Icon/Icon'
import { createStyles } from './StepIndicator.styles'

// Numbered circles joined by a line: a done step has a check, the current one is filled, a later one is outlined. Not a control; a screen reader reads
// the caption only.
export function StepIndicator({
  step,
  total,
  caption,
}: {
  step: number
  total: number
  caption: string
}) {
  const { theme } = useAppTheme()
  const styles = createStyles(theme)
  return (
    <View accessible accessibilityLabel={caption} style={styles.root}>
      <View style={styles.row}>
        {Array.from({ length: total }, (_, index) => {
          const number = index + 1
          return (
            <Fragment key={number}>
              {number > 1 ? <View style={styles.line} /> : null}
              <View
                testID={`step-${number}`}
                style={[styles.circle, number <= step ? styles.filled : null]}
              >
                {number < step ? (
                  <Icon name="check" size={theme.layout.iconSmall} color={theme.colors.onPrimary} />
                ) : (
                  <Text style={[styles.number, number === step ? styles.numberOnFill : null]}>
                    {number}
                  </Text>
                )}
              </View>
            </Fragment>
          )
        })}
      </View>
      <Text style={styles.caption}>{caption}</Text>
    </View>
  )
}
