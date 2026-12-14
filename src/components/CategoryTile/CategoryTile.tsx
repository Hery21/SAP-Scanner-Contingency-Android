import { useState } from 'react'
import { Pressable, Text, View } from 'react-native'
import { useAppTheme } from '../../theme/useAppTheme'
import { Icon } from '../Icon/Icon'
import { Illustration } from '../Illustration/Illustration'
import type { IllustrationName } from '../Illustration/illustrations'

// Below this much height the art is left out and the band and the tint stay.
const MIN_ART_HEIGHT = 40

export type CategoryTileProps = {
  label: string
  // The art of the category. A category without any shows its colours only.
  art?: IllustrationName
  color: string
  tint: string
  onPress: () => void
  testID?: string
}

// A category of Home: the art on the tint above a band of the identity colour with the name. The whole tile is the button.
// Names never wrap, so a long one shrinks to fit.
export function CategoryTile({ label, art, color, tint, onPress, testID }: CategoryTileProps) {
  const { theme } = useAppTheme()
  const [artHeight, setArtHeight] = useState<number | null>(null)
  const showArt = art !== undefined && (artHeight === null || artHeight >= MIN_ART_HEIGHT)
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      testID={testID}
      android_ripple={{ color: theme.colors.onNavyButton }}
      style={{
        flex: 1,
        overflow: 'hidden',
        borderRadius: theme.radius.card,
        backgroundColor: tint,
        ...theme.shadow.card,
      }}
    >
      <View
        style={{
          flex: 1,
          minHeight: 0,
        }}
        onLayout={(event) => setArtHeight(event.nativeEvent.layout.height - 2 * theme.spacing.sm)}
      >
        {showArt ? (
          <View style={{ position: 'absolute', top: 8, bottom: 8, left: 8, right: 8 }}>
            <Illustration name={art} width="100%" height="100%" />
          </View>
        ) : null}
      </View>
      <View
        style={{
          minHeight: theme.layout.tileBand - theme.spacing.sm,
          flexDirection: 'row',
          alignItems: 'center',
          paddingLeft: theme.spacing.lg,
          paddingRight: theme.spacing.md,
          backgroundColor: color,
        }}
      >
        <Text
          numberOfLines={1}
          adjustsFontSizeToFit
          style={{
            flex: 1,
            color: theme.colors.onNavy,
            fontFamily: theme.typography.family.bold,
            fontSize: theme.typography.size.title,
            letterSpacing: theme.typography.tracking,
          }}
        >
          {label}
        </Text>
        <Icon name="chevronRight" size={theme.layout.iconLarge} color={theme.colors.onNavy} />
      </View>
    </Pressable>
  )
}
