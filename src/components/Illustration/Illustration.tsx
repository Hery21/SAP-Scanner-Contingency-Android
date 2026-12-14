import { View, type DimensionValue } from 'react-native'
import { SvgXml } from 'react-native-svg'
import { ILLUSTRATIONS, type IllustrationName } from './illustrations'

export const isIllustrationName = (value: string): value is IllustrationName =>
  value in ILLUSTRATIONS

// Decorative art of Konsep C: it keeps its aspect ratio inside the box, is never tinted and is hidden from a screen reader.
export function Illustration({
  name,
  width,
  height,
}: {
  name: IllustrationName
  width: DimensionValue
  height: DimensionValue
}) {
  return (
    <View
      accessible={false}
      testID={'ill-' + name}
      importantForAccessibility="no-hide-descendants"
      style={{ width, height }}
    >
      <SvgXml xml={ILLUSTRATIONS[name]} width="100%" height="100%" />
    </View>
  )
}
