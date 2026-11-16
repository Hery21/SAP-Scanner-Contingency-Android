import { FlatList, Text, View } from 'react-native'
import { useI18n } from '../../i18n/useI18n'
import { formatScanTime, type ScanEntry } from '../../scan/recentScans'
import type { ScanStore } from '../../scan/scanStore'
import { useScans } from '../../scan/useScans'
import { useAppTheme } from '../../theme/useAppTheme'
import { ScanCard } from '../ScanCard/ScanCard'

export type ScanCardListProps = {
  // The store that the list shows. The store of the app unless it is given another (a test gives its own).
  store?: ScanStore
}

// The title and the note above the cards. They are there with no scan too.
function ScanListHeader() {
  const { theme } = useAppTheme()
  const { messages } = useI18n()
  return (
    <View style={{ gap: theme.spacing.xs }}>
      <Text
        testID="scan-list-title"
        accessibilityRole="header"
        style={{
          color: theme.colors.text,
          fontFamily: theme.typography.family.semibold,
          fontSize: theme.typography.size.bodyLarge,
          lineHeight: theme.typography.lineHeight.bodyLarge,
        }}
      >
        {messages.data.scansTitle}
      </Text>
      <Text
        testID="scan-list-note"
        style={{
          color: theme.colors.textSecondary,
          fontFamily: theme.typography.family.regular,
          fontSize: theme.typography.size.bodySmall,
          lineHeight: theme.typography.lineHeight.bodySmall,
        }}
      >
        {messages.data.scansNote}
      </Text>
    </View>
  )
}

function ScanListEmpty() {
  const { theme } = useAppTheme()
  const { messages } = useI18n()
  return (
    <Text
      testID="scan-list-empty"
      style={{
        color: theme.colors.textSecondary,
        fontFamily: theme.typography.family.regular,
        fontSize: theme.typography.size.body,
        lineHeight: theme.typography.lineHeight.body,
      }}
    >
      {messages.data.scansEmpty}
    </Text>
  )
}

function renderScan({ item }: { item: ScanEntry }) {
  return (
    <ScanCard
      code={item.code}
      time={formatScanTime(item.scannedAt)}
      testID={'scan-card-' + item.id}
    />
  )
}

const keyOf = (item: ScanEntry): string => String(item.id)

// The scans as cards, newest first, with a title and a note above them and an empty text when there are none. It fills the room that it is given
// and scrolls. There is no loading state and no error state yet: the scans are in memory, so nothing loads and nothing fails. They come with
// storage on the device (Phase 5). The ids: scan-card-list, scan-list-title, scan-list-note, scan-list-empty and scan-card-<number> for a card.
export function ScanCardList({ store }: ScanCardListProps) {
  const { theme } = useAppTheme()
  const scans = useScans(store)
  return (
    <FlatList
      testID="scan-card-list"
      data={scans}
      keyExtractor={keyOf}
      renderItem={renderScan}
      ListHeaderComponent={ScanListHeader}
      ListEmptyComponent={ScanListEmpty}
      style={{ flex: 1 }}
      contentContainerStyle={{ gap: theme.spacing.md }}
    />
  )
}
