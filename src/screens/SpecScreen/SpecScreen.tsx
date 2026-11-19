import { useEffect, useState } from 'react'
import { Alert, BackHandler, ScrollView, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Button } from '../../components/Button/Button'
import { BatchList } from '../../components/BatchList/BatchList'
import { FormField } from '../../components/FormField/FormField'
import { FormSection } from '../../components/FormSection/FormSection'
import { Icon } from '../../components/Icon/Icon'
import { ProgressBar } from '../../components/ProgressBar/ProgressBar'
import { StepIndicator } from '../../components/StepIndicator/StepIndicator'
import { ScanField } from '../../components/ScanField/ScanField'
import { format } from '../../i18n/format'
import { useI18n } from '../../i18n/useI18n'
import { useFocusWhenScreenFocused } from '../../scan/useFocusWhenScreenFocused'
import { groupBySection, localize, successText } from '../../spec/engine'
import type { Notice, LoadingDeps } from '../../pulp/loadingController'
import type { ScreenSpec } from '../../spec/types'
import { useAppTheme } from '../../theme/useAppTheme'
import { useLoadingForm } from './useLoadingForm'

export type SpecScreenProps = {
  spec: ScreenSpec
  // Replaces the real calls to the server. Only the tests give it.
  deps?: LoadingDeps
}

// One loading screen of the PRD, drawn from its spec: the fields, the scan field that waits for a complete and checked form, the table of the scanned
// barcodes, and Save. The behaviour is in src/pulp/loadingController.ts and the fields are FormField. The header with the title is the one of the route.
// The prompt to save, when the count is reached, and the question before a batch is removed, are native alerts. The ids: spec-screen, spec-notice,
// spec-batches (and its parts), and spec-save.
export function SpecScreen({ spec, deps }: SpecScreenProps) {
  const { theme } = useAppTheme()
  const { language, messages } = useI18n()
  const { controller, state, view, user } = useLoadingForm(spec, deps)
  const scanRef = useFocusWhenScreenFocused()
  const posting = state.phase === 'posting'
  const scan = spec.scanList.mode === 'scan' ? spec.scanList : null
  const count = state.batches.length
  // A screen that scans has two steps: the form, then the scan field with the table. A screen that retrieves its batches has one page.
  const [wantsScan, setWantsScan] = useState(false)
  const onScanStep = scan !== null && wantsScan && view.canScan
  const onFormStep = scan !== null && !onScanStep
  const sectionTitle = {
    warehouse: messages.form.sectionWarehouse,
    transaction: messages.form.sectionTransaction,
    storage: messages.form.sectionStorage,
  }

  // The count is reached, or the list of the IWI has come: ask to save.
  useEffect(() => {
    if (state.phase !== 'confirming') return
    Alert.alert(
      messages.form.saveTitle,
      format(messages.form.saveBody, { count }),
      [
        { text: messages.form.cancel, style: 'cancel', onPress: () => controller.cancel() },
        { text: messages.form.saveButton, onPress: () => void controller.save() },
      ],
      { cancelable: false },
    )
  }, [state.phase, count, controller, messages])

  // The scan step opens on a complete and checked form: the scanner types into the scan field, so it takes the focus.
  useEffect(() => {
    if (onScanStep) scanRef.current?.focus()
  }, [onScanStep, scanRef])

  // The back button of Android goes from the scan step to the form, and only from the form does it leave the screen.
  useEffect(() => {
    if (!onScanStep) return undefined
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      setWantsScan(false)
      return true
    })
    return () => subscription.remove()
  }, [onScanStep])

  function askToRemove(batch: string) {
    Alert.alert(messages.form.removeTitle, batch, [
      { text: messages.form.cancel, style: 'cancel' },
      {
        text: messages.form.remove,
        style: 'destructive',
        onPress: () => controller.removeBatch(batch),
      },
    ])
  }

  const barStyle = {
    gap: theme.spacing.sm,
    paddingHorizontal: theme.layout.screenPadding,
    paddingTop: theme.spacing.md,
    paddingBottom: theme.spacing.md,
    borderTopWidth: theme.layout.borderWidth,
    borderTopColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
  }

  return (
    <View testID="spec-screen" style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <ScrollView
        testID="spec-scroll"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          padding: theme.layout.screenPadding,
          paddingBottom: theme.spacing.xxxl,
          gap: theme.layout.sectionGap,
        }}
      >
        {scan === null ? null : (
          <StepIndicator
            step={onScanStep ? 2 : 1}
            total={2}
            caption={format(messages.form.stepOf, { step: onScanStep ? 2 : 1, total: 2 })}
          />
        )}
        {state.notice === null ? null : <NoticeBanner notice={state.notice} spec={spec} />}
        {onScanStep
          ? null
          : groupBySection(spec.fields).map((group) => (
              <FormSection
                key={group.section}
                title={sectionTitle[group.section]}
                testID={`spec-section-${group.section}`}
              >
                {group.fields.map((field) => (
                  <FormField
                    key={field.id}
                    field={field}
                    value={state.values[field.id] ?? ''}
                    onChange={(id, value) => controller.setValue(id, value)}
                    onBlur={(id) => void controller.blur(id)}
                    error={view.errors[field.id] ?? null}
                    user={user}
                    grades={state.grades}
                    disabled={posting}
                  />
                ))}
              </FormSection>
            ))}
        {onFormStep ? null : (
          <>
            {scan === null ? null : (
              <>
                <ScanField
                  label={localize(scan.input.label, language)}
                  ready={view.canScan && !posting}
                  lockedText={messages.form.scanLocked}
                  readyText={messages.form.scanReady}
                  onScan={(code) => void controller.scan(code)}
                  inputRef={scanRef}
                  testID="spec-scan"
                />
                {view.target === null ? null : (
                  <ProgressBar
                    label={format(messages.form.batchesProgress, { count, target: view.target })}
                    count={count}
                    target={view.target}
                    testID="spec-progress"
                  />
                )}
              </>
            )}
            <BatchList
              batches={state.batches}
              times={state.scannedAt}
              title={messages.form.batchesTitle}
              latestFirst={messages.form.latestFirst}
              emptyText={messages.form.batchesEmpty}
              onPressBatch={scan === null || posting ? undefined : askToRemove}
              pressHint={messages.form.removeHint}
              testID="spec-batches"
            />
            {scan === null ? (
              <Button
                label={messages.form.saveButton}
                onPress={() => void controller.save()}
                loading={posting}
                testID="spec-save"
              />
            ) : null}
          </>
        )}
      </ScrollView>
      {onScanStep ? (
        <SafeAreaView edges={['bottom']} testID="spec-actions" style={barStyle}>
          <View style={{ flexDirection: 'row', gap: theme.spacing.md }}>
            <View style={{ flex: 1 }}>
              <Button
                label={messages.form.back}
                variant="secondary"
                onPress={() => setWantsScan(false)}
                testID="spec-back"
              />
            </View>
            <View style={{ flex: 1 }}>
              <Button
                label={messages.form.saveButton}
                onPress={() => void controller.save()}
                loading={posting}
                testID="spec-save"
              />
            </View>
          </View>
        </SafeAreaView>
      ) : null}
      {onFormStep ? (
        <SafeAreaView edges={['bottom']} testID="spec-actions" style={barStyle}>
          {view.canScan ? null : (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.xs }}>
              <Icon name="warning" size={theme.layout.iconSmall} color={theme.colors.error} />
              <Text
                testID="spec-next-locked"
                style={{
                  flexShrink: 1,
                  color: theme.colors.error,
                  fontFamily: theme.typography.family.medium,
                  fontSize: theme.typography.size.caption,
                  lineHeight: theme.typography.lineHeight.caption,
                }}
              >
                {messages.form.scanLocked}
              </Text>
            </View>
          )}
          <Button
            label={messages.form.next}
            onPress={() => setWantsScan(true)}
            disabled={!view.canScan}
            testID="spec-next"
          />
        </SafeAreaView>
      ) : null}
    </View>
  )
}

// What happened last, in words: the document that was made, a scan that was refused, or something that failed. A success is green, a refusal is amber, a
// failure is red, and the words say which, so that the colour is not the only message.
function NoticeBanner({ notice, spec }: { notice: Notice; spec: ScreenSpec }) {
  const { theme } = useAppTheme()
  const { language, messages } = useI18n()
  const tone =
    notice.kind === 'posted'
      ? { text: theme.colors.success, fill: theme.colors.successContainer }
      : notice.kind === 'refused'
        ? { text: theme.colors.warning, fill: theme.colors.warningContainer }
        : { text: theme.colors.error, fill: theme.colors.errorContainer }
  const words =
    notice.kind === 'posted'
      ? localize(successText(spec.post.success, notice.docId), language)
      : notice.kind === 'refused'
        ? localize(notice.message, language)
        : messages.errors[notice.code]
  return (
    <View
      testID="spec-notice"
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
      style={{
        padding: theme.spacing.md,
        borderRadius: theme.radius.medium,
        borderWidth: theme.layout.borderWidth,
        borderColor: tone.text,
        backgroundColor: tone.fill,
      }}
    >
      <Text
        testID="spec-notice-text"
        style={{
          color: tone.text,
          fontFamily: theme.typography.family.medium,
          fontSize: theme.typography.size.body,
          lineHeight: theme.typography.lineHeight.body,
        }}
      >
        {words}
      </Text>
    </View>
  )
}
