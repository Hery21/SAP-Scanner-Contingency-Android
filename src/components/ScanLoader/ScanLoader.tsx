import { useEffect, useState } from 'react'
import { Animated, Easing, Image, View } from 'react-native'
import { useI18n } from '../../i18n/useI18n'
import { useAppTheme } from '../../theme/useAppTheme'

// The picture is 224 x 100: the barcode with the word "loading" under it.
const WIDTH = 224
const HEIGHT = 100
const LASER = 3
const SWEEP_MS = 900

// A loading sign for the waits of the app: a barcode on a white box, and a red laser that sweeps over it, down and back up, for as long as
// it is on the screen. The laser is the error colour of the theme (red in both schemes) and the box is white in both.
export function ScanLoader({ testID }: { testID?: string }) {
  const { theme } = useAppTheme()
  const { messages } = useI18n()
  const [position] = useState(() => new Animated.Value(0))
  useEffect(() => {
    const sweep = Animated.loop(
      Animated.sequence([
        Animated.timing(position, {
          toValue: 1,
          duration: SWEEP_MS,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(position, {
          toValue: 0,
          duration: SWEEP_MS,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
      ]),
    )
    sweep.start()
    return () => sweep.stop()
  }, [position])
  return (
    <View
      testID={testID}
      accessibilityRole="progressbar"
      accessibilityLabel={messages.loading}
      style={{
        padding: theme.spacing.md,
        borderRadius: theme.radius.card,
        backgroundColor: theme.colors.onNavy,
        ...theme.shadow.card,
      }}
    >
      <View style={{ width: WIDTH, height: HEIGHT, overflow: 'hidden' }}>
        <Image
          accessible={false}
          source={require('../../../assets/images/loading-barcode.webp')}
          style={{ width: WIDTH, height: HEIGHT }}
        />
        <Animated.View
          testID={testID === undefined ? undefined : testID + '-laser'}
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: 0,
            height: LASER,
            borderRadius: LASER,
            backgroundColor: theme.colors.error,
            shadowColor: theme.colors.error,
            shadowOpacity: 0.9,
            shadowRadius: 6,
            transform: [
              {
                translateY: position.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0, HEIGHT - LASER],
                }),
              },
            ],
          }}
        />
      </View>
    </View>
  )
}
