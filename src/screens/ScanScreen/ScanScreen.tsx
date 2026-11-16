import { ScrollView, Text, View } from 'react-native'
import { ScanInput } from '../../components/ScanInput/ScanInput'
import { useI18n } from '../../i18n/useI18n'
import { formatScanTime } from '../../scan/recentScans'
import { useFocusWhenScreenFocused } from '../../scan/useFocusWhenScreenFocused'
import { useRecentScans } from '../../scan/useRecentScans'
import { useAppTheme } from '../../theme/useAppTheme'
import { scanFeedback } from '../../scan/scanFeedback'
import { DuplicateScanDialog } from '../../components/DuplicateScanDialog/DuplicateScanDialog'
import { useScanHistory } from '../../scan/useScanHistory'
import { useState } from 'react'
import { scanStore } from '../../scan/scanStore'

export type ScanScreenProps = {
  // What time it is. A test gives its own.
  now?: () => number
  // What the device does when a scan is taken. The short vibration is the default. A test gives its own.
  feedback?: () => void
  // Where every scan is kept, for the Data tab. The store of the app is the default. A test gives its own.
  store?: typeof scanStore
}

// The scan tab. A hardware scanner types each code into the field and presses Enter (src/scan/README.md). The screen shows the last scan and
// the earlier ones. The scans are only in memory: storing them is Phase 5, and what to do about a duplicate is open question Q4.
export function ScanScreen({
  now = Date.now,
  feedback = scanFeedback,
  store = scanStore,
}: ScanScreenProps) {
  const { theme } = useAppTheme()
  const { messages } = useI18n()
  const inputRef = useFocusWhenScreenFocused()
  const { scans, add } = useRecentScans(now)
  const { remember } = useScanHistory()
  // The code that is shown in the pop-up and the time of its earlier scan, or null while there is no pop-up.
  const [duplicate, setDuplicate] = useState<{ code: string; earlierAt: number } | null>(null)
  // Closing the pop-up gives the focus back to the scan field: a scanner types into whatever has the focus.
  function dismissDuplicate() {
    setDuplicate(null)
    inputRef.current?.focus()
  }
  // A scan that the field reports is added to the list, and then the device gives its pulse. The field reports nothing for an Enter with
  // nothing before it, so that gives no pulse. The pulse cannot throw (scanFeedback), so it cannot stop a scan.
  function takeScan(code: string) {
    // A code that was scanned before in this run of the app is taken like any other, and a warning says so (unit 3.2).
    const earlierAt = remember(code, now())
    add(code)
    store.add(code, now())
    feedback()
    if (earlierAt !== null) setDuplicate({ code, earlierAt })
  }
  const last = scans[0]
  const earlier = scans.slice(1)
  const card = {
    padding: theme.spacing.lg,
    gap: theme.spacing.md,
    borderRadius: theme.radius.large,
    borderWidth: theme.layout.borderWidth,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
  }
  const heading = {
    color: theme.colors.textSecondary,
    fontFamily: theme.typography.family.medium,
    fontSize: theme.typography.size.bodySmall,
    lineHeight: theme.typography.lineHeight.bodySmall,
  }
  const time = {
    color: theme.colors.textSecondary,
    fontFamily: theme.typography.family.regular,
    fontSize: theme.typography.size.bodySmall,
    lineHeight: theme.typography.lineHeight.bodySmall,
  }
  return (
    <View testID="scan-screen" style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <ScrollView
        keyboardShouldPersistTaps="always"
        contentContainerStyle={{
          padding: theme.layout.screenPadding,
          gap: theme.layout.sectionGap,
        }}
      >
        <ScanInput onScan={takeScan} inputRef={inputRef} />
        {last === undefined ? (
          <Text
            testID="scan-empty"
            style={{
              color: theme.colors.textSecondary,
              fontFamily: theme.typography.family.regular,
              fontSize: theme.typography.size.body,
              lineHeight: theme.typography.lineHeight.body,
              textAlign: 'center',
            }}
          >
            {messages.scan.nothingYet}
          </Text>
        ) : (
          <View testID="scan-last-card" style={card}>
            <Text style={heading}>{messages.scan.lastScan}</Text>
            <Text
              testID="scan-last-code"
              accessibilityLiveRegion="polite"
              style={{
                color: theme.colors.text,
                fontFamily: theme.typography.family.bold,
                fontSize: theme.typography.size.heading,
                lineHeight: theme.typography.lineHeight.heading,
              }}
            >
              {last.code}
            </Text>
            <Text testID="scan-last-time" style={time}>
              {formatScanTime(last.scannedAt)}
            </Text>
          </View>
        )}
        {earlier.length === 0 ? null : (
          <View testID="scan-recent" style={card}>
            <Text style={heading}>{messages.scan.recent}</Text>
            {earlier.map((entry) => (
              <View
                key={entry.id}
                testID={'scan-recent-row-' + entry.id}
                style={{
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: theme.spacing.md,
                }}
              >
                <Text
                  style={{
                    flex: 1,
                    color: theme.colors.text,
                    fontFamily: theme.typography.family.medium,
                    fontSize: theme.typography.size.body,
                    lineHeight: theme.typography.lineHeight.body,
                  }}
                >
                  {entry.code}
                </Text>
                <Text style={time}>{formatScanTime(entry.scannedAt)}</Text>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
      <DuplicateScanDialog
        visible={duplicate !== null}
        code={duplicate === null ? '' : duplicate.code}
        earlierTime={duplicate === null ? '' : formatScanTime(duplicate.earlierAt)}
        onDismiss={dismissDuplicate}
      />
    </View>
  )
}
