import { Fragment } from 'react'
import { Text, View } from 'react-native'
import { useAppTheme } from '../../theme/useAppTheme'
import { Icon } from '../Icon/Icon'
import { createStyles } from './StepIndicator.styles'

// Numbered circles joined by a line, each with its name under it: a done step has a check, the current one is filled, a later one is
// outlined. Not a control; a screen reader reads the name of the current step only.
export function StepIndicator({ step, labels }: { step: number; labels: readonly string[] }) {
  const { theme } = useAppTheme()
  const styles = createStyles(theme)
  return (
    <View accessible accessibilityLabel={labels[step - 1]} style={styles.root}>
      <View style={styles.row}>
        {labels.map((label, index) => {
          const number = index + 1
          return (
            <Fragment key={number}>
              {number > 1 ? <View style={styles.line} /> : null}
              <View style={styles.step}>
                <View
                  testID={`step-${number}`}
                  style={[styles.circle, number <= step ? styles.filled : null]}
                >
                  {number < step ? (
                    <Icon
                      name="check"
                      size={theme.layout.iconSmall}
                      color={theme.colors.onPrimary}
                    />
                  ) : (
                    <Text style={[styles.number, number === step ? styles.numberOnFill : null]}>
                      {number}
                    </Text>
                  )}
                </View>
                <Text style={[styles.label, number === step ? styles.labelCurrent : null]}>
                  {label}
                </Text>
              </View>
            </Fragment>
          )
        })}
      </View>
    </View>
  )
}
