import { Pressable, Text, View } from 'react-native'
import { Button } from '../../components/Button/Button'
import type { Language } from '../../devtools/menuBuilder/builderReducer'
import type { Crumb, Target } from '../../devtools/menuBuilder/navigate'
import { useAppTheme } from '../../theme/useAppTheme'
import { Chip } from './parts'

type BreadcrumbsProps = {
  crumbs: readonly Crumb[]
  onGo: (target: Target) => void
  lang: Language
  onLang: (lang: Language) => void
  // How many things differ from what is saved.
  changes: number
  onReview: () => void
}

// The way from Home to where the developer is (every step of it can be pressed to go back), the language of the names that are drawn, and the button that goes to the review.
export function Breadcrumbs({ crumbs, onGo, lang, onLang, changes, onReview }: BreadcrumbsProps) {
  const { theme } = useAppTheme()
  return (
    <View
      testID="breadcrumbs"
      style={{
        flexDirection: 'row',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: theme.spacing.sm,
        padding: theme.spacing.md,
        borderBottomWidth: theme.layout.borderWidth,
        borderBottomColor: theme.colors.border,
        backgroundColor: theme.colors.surface,
      }}
    >
      <View
        style={{
          flexDirection: 'row',
          flexWrap: 'wrap',
          alignItems: 'center',
          gap: theme.spacing.xs,
          flexShrink: 1,
        }}
      >
        {crumbs.map((crumb, at) => {
          const last = at === crumbs.length - 1
          const label = (
            <Text
              testID={'crumb-label-' + String(at)}
              style={{
                color: last ? theme.colors.text : theme.colors.primary,
                fontFamily: last ? theme.typography.family.bold : theme.typography.family.medium,
                fontSize: theme.typography.size.bodyLarge,
                lineHeight: theme.typography.lineHeight.bodyLarge,
              }}
            >
              {crumb.label}
            </Text>
          )
          return (
            <View
              key={String(at)}
              style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.xs }}
            >
              {at === 0 ? null : <Text style={{ color: theme.colors.textSecondary }}>›</Text>}
              {last ? (
                <View
                  testID={'crumb-' + String(at)}
                  style={{ minHeight: theme.layout.touchTargetMinimum, justifyContent: 'center' }}
                >
                  {label}
                </View>
              ) : (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={'Go to ' + crumb.label}
                  onPress={() => onGo(crumb.target)}
                  testID={'crumb-' + String(at)}
                  style={{
                    minHeight: theme.layout.touchTargetMinimum,
                    justifyContent: 'center',
                    paddingHorizontal: theme.spacing.xs,
                  }}
                >
                  {label}
                </Pressable>
              )}
            </View>
          )
        })}
      </View>
      <View
        style={{
          flexDirection: 'row',
          flexWrap: 'wrap',
          alignItems: 'center',
          gap: theme.spacing.sm,
        }}
      >
        <Chip
          label="English"
          radio
          selected={lang === 'en'}
          onPress={() => onLang('en')}
          testID="lang-en"
        />
        <Chip
          label="Indonesian"
          radio
          selected={lang === 'id'}
          onPress={() => onLang('id')}
          testID="lang-id"
        />
        <View style={{ minWidth: 170 }}>
          <Button
            label={changes > 0 ? 'Review and save (' + String(changes) + ')' : 'Review and save'}
            onPress={onReview}
            testID="save-button"
          />
        </View>
      </View>
    </View>
  )
}
