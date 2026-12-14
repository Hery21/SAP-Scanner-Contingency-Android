import { useEffect, useRef, useState, type ReactNode } from 'react'
import {
  ActivityIndicator,
  Alert,
  BackHandler,
  Pressable,
  ScrollView,
  Text,
  useWindowDimensions,
  Vibration,
  View,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Button } from '../../components/Button/Button'
import { FeedbackBanner } from '../../components/FeedbackBanner/FeedbackBanner'
import { BatchList } from '../../components/BatchList/BatchList'
import { FormField } from '../../components/FormField/FormField'
import { FormSection } from '../../components/FormSection/FormSection'
import { Icon } from '../../components/Icon/Icon'
import { HeaderButton } from '../../components/HeaderButton/HeaderButton'
import { LoadingFloor, MAX_FLOOR_BATCHES } from '../../components/LoadingFloor/LoadingFloor'
import { UserHeader } from '../../components/UserHeader/UserHeader'
import { ProgressSegments } from '../../components/ProgressSegments/ProgressSegments'
import { ReadyBanner } from '../../components/ReadyBanner/ReadyBanner'
import { StepIndicator } from '../../components/StepIndicator/StepIndicator'
import { ScanField } from '../../components/ScanField/ScanField'
import { format } from '../../i18n/format'
import { useI18n } from '../../i18n/useI18n'
import { useAuth } from '../../auth/useAuth'
import { useFocusWhenScreenFocused } from '../../scan/useFocusWhenScreenFocused'
import { MENU } from '../../modules/registry'
import { groupBySection, localize, resolvePath, successText } from '../../spec/engine'
import { pathOfScreen } from '../../utils/parentHref/parentHref'
import type { Notice, LoadingDeps } from '../../pulp/loadingController'
import type { ScreenSpec } from '../../spec/types'
import { useAppTheme } from '../../theme/useAppTheme'
import { useLoadingForm } from './useLoadingForm'

export type SpecScreenProps = {
  spec: ScreenSpec
  // Replaces the real calls to the server. Only the tests give it.
  deps?: LoadingDeps
  // The arrow of the header on the form step: the route knows where "up" is. On the scan step the arrow goes back to the form.
  back?: ReactNode
}

// One loading screen of the PRD, drawn from its spec: the fields, the scan field that waits for a complete and checked form, the table of the scanned
// barcodes, and Save. The behaviour is in src/pulp/loadingController.ts and the fields are FormField. The header with the title is the one of the route.
// The prompt to save, when the count is reached, and the question before a batch is removed, are native alerts. The ids: spec-screen, spec-notice,
// spec-batches (and its parts), and spec-save.
export function SpecScreen(props: SpecScreenProps) {
  const { session } = useAuth()
  const { theme } = useAppTheme()
  const { messages } = useI18n()
  if (session !== null && !session.user.contingencyActive) {
    return (
      <Text
        style={{
          padding: theme.layout.screenPadding,
          color: theme.colors.error,
          fontSize: theme.typography.size.bodyLarge,
        }}
      >
        {messages.home.contingencyInactive}
      </Text>
    )
  }
  return <LoadingForm {...props} />
}

// Under this height (dp) the loading floor is left out so that the banner, the list and Save stay in view.
const SHORT_SCREEN = 700

function LoadingForm({ spec, deps, back }: SpecScreenProps) {
  const { theme } = useAppTheme()
  const { height } = useWindowDimensions()
  const { language, messages } = useI18n()
  const { controller, state, view, user } = useLoadingForm(spec, deps)
  const scanRef = useFocusWhenScreenFocused()
  const scrollRef = useRef<ScrollView>(null)
  const posting = state.phase === 'posting'
  const scan = spec.scanList.mode === 'scan' ? spec.scanList : null
  const count = state.batches.length
  // With no target the operator says when the list is finished: Save asks first, and needs a batch.
  const open = scan !== null && scan.target === undefined
  // A screen that scans has two steps: the form, then the scan field with the table. A screen that retrieves its batches has one page.
  const [wantsScan, setWantsScan] = useState(false)
  const onScanStep = scan !== null && wantsScan && view.canScan
  const onFormStep = scan !== null && !onScanStep
  const sectionTitle = {
    warehouse: messages.form.sectionWarehouse,
    transaction: messages.form.sectionTransaction,
    storage: messages.form.sectionStorage,
  }

  // A result that is felt on a noisy floor: two short buzzes for a document, a long one for a refusal or a failure.
  useEffect(() => {
    if (state.notice === null) return
    Vibration.vibrate(state.notice.kind === 'posted' ? [0, 80, 80, 80] : 600)
  }, [state.notice])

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

  // The form may have been scrolled down to reach Next; the scan step starts at the top.
  useEffect(() => {
    if (onScanStep) scrollRef.current?.scrollTo({ y: 0, animated: false })
  }, [onScanStep])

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
    backgroundColor: theme.colors.background,
  }
  const { family, tracking } = theme.typography
  const category = resolvePath(MENU, (pathOfScreen(MENU, spec.id, []) ?? []).slice(0, 1))
  const subtitle = [
    category === null || category.node === MENU ? null : localize(category.node.title, language),
  ]
    .filter((part) => part !== null)
    .join(', ')
  const target = view.target
  const remaining = target === null ? 0 : Math.max(target - count, 0)
  const allIn = target !== null && count >= target
  const showFloor =
    onScanStep && target !== null && target <= MAX_FLOOR_BATCHES && height >= SHORT_SCREEN
  const scannerReady = view.canScan && !posting && !allIn
  const saveLabel = format(messages.form.saveBatches, { count })
  const saveDisabled = posting || (open && count === 0)

  return (
    <View testID="spec-screen" style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <UserHeader />
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: theme.spacing.md,
          padding: theme.layout.screenPadding,
          paddingBottom: 0,
        }}
      >
        {onScanStep ? (
          <HeaderButton
            icon="back"
            label={messages.form.backToForm}
            onPress={() => setWantsScan(false)}
            testID="spec-back"
          />
        ) : (
          back
        )}
        <View style={{ flex: 1 }}>
          <Text
            accessibilityRole="header"
            numberOfLines={1}
            style={{
              color: theme.colors.text,
              fontFamily: family.bold,
              fontSize: theme.typography.screenTitleSize - 3,
              letterSpacing: tracking,
            }}
          >
            {localize(spec.title, language)}
          </Text>
          <Text
            numberOfLines={1}
            style={{
              color: theme.colors.textSecondary,
              fontFamily: family.medium,
              fontSize: theme.typography.size.bodySmall,
            }}
          >
            {subtitle}
          </Text>
        </View>
      </View>
      {onScanStep && scan !== null ? (
        <View
          style={{
            margin: theme.layout.screenPadding,
            marginBottom: 0,
            padding: theme.layout.screenPadding,
            gap: theme.spacing.md,
            borderRadius: theme.layout.sheetRadius,
            backgroundColor: theme.colors.navy,
          }}
        >
          <>
            <View
              accessible
              testID="spec-progress"
              accessibilityLiveRegion="polite"
              accessibilityLabel={
                target === null
                  ? format(messages.form.batchesCount, { count })
                  : format(messages.form.batchesProgress, { count, target })
              }
              style={{ flexDirection: 'row', alignItems: 'baseline', gap: theme.spacing.md }}
            >
              <Text
                testID="spec-count"
                style={{
                  color: theme.colors.onNavy,
                  fontFamily: family.bold,
                  fontSize: height < SHORT_SCREEN ? 44 : theme.typography.countSize,
                  letterSpacing: tracking,
                  fontVariant: ['tabular-nums'],
                }}
              >
                {count}
              </Text>
              <Text
                style={{
                  flex: 1,
                  color: theme.colors.onNavy,
                  fontFamily: family.bold,
                  fontSize: theme.typography.size.title,
                  letterSpacing: tracking,
                }}
              >
                {target === null
                  ? messages.form.batchUnit
                  : format(messages.form.ofBatches, { target })}
              </Text>
              {target === null || remaining === 0 ? null : (
                <Text
                  style={{
                    color: theme.colors.onNavyMuted,
                    fontFamily: family.semibold,
                    fontSize: theme.typography.size.bodyLarge - 1,
                  }}
                >
                  {format(messages.form.remaining, { count: remaining })}
                </Text>
              )}
            </View>
            {target === null ? null : (
              <ProgressSegments
                count={count}
                target={target}
                fill={theme.colors.warning}
                track={theme.colors.onNavyTrack}
                height={theme.layout.progressHeight}
                testID="spec-segments"
              />
            )}
          </>
        </View>
      ) : null}
      <ScrollView
        ref={scrollRef}
        testID="spec-scroll"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          padding: theme.layout.screenPadding,
          paddingBottom: theme.spacing.xxxl,
          gap: onScanStep ? theme.spacing.md : theme.layout.sectionGap,
        }}
      >
        {scan === null || onScanStep ? null : (
          <StepIndicator
            step={1}
            total={2}
            caption={format(messages.form.stepOf, { step: 1, total: 2 })}
          />
        )}
        {state.notice === null ? null : (
          <NoticeBanner notice={state.notice} spec={spec} onRetry={() => void controller.save()} />
        )}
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
            {showFloor && target !== null ? (
              <View
                style={{
                  height: 206,
                  padding: theme.spacing.xs,
                  borderRadius: theme.radius.card,
                  backgroundColor: theme.colors.surface,
                  ...theme.shadow.card,
                }}
              >
                <LoadingFloor testID="spec-floor" total={target} scanned={count} />
              </View>
            ) : null}
            {scan === null ? null : (
              <>
                <ReadyBanner
                  testID="spec-ready"
                  state={allIn ? 'done' : scannerReady ? 'ready' : 'notReady'}
                  title={
                    allIn
                      ? messages.form.allScanned
                      : scannerReady
                        ? messages.form.readyToScan
                        : messages.form.scannerNotReady
                  }
                  caption={scannerReady ? messages.form.pointScanner : undefined}
                />
                <ScanField
                  label={localize(scan.input.label, language)}
                  ready={view.canScan && !posting}
                  lockedText={messages.form.scanLocked}
                  readyText={messages.form.scanReady}
                  onScan={(code) => void controller.scan(code)}
                  inputRef={scanRef}
                  testID="spec-scan"
                />
              </>
            )}
            <BatchList
              batches={state.batches}
              title={messages.form.batchesTitle}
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
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={saveLabel}
            accessibilityState={{ disabled: saveDisabled, busy: posting }}
            disabled={saveDisabled}
            onPress={() => void (open ? controller.askToSave() : controller.save())}
            testID="spec-save"
            android_ripple={{ color: theme.colors.onNavyTrack }}
            style={{
              height: theme.layout.saveButtonHeight,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              gap: theme.spacing.md,
              borderRadius: theme.radius.button,
              backgroundColor: allIn ? theme.colors.deepSuccess : theme.colors.navy,
              opacity: saveDisabled ? theme.opacity.disabled : 1,
            }}
          >
            {posting ? (
              <ActivityIndicator color={theme.colors.onNavy} />
            ) : (
              <Icon name="save" size={theme.layout.iconXLarge} color={theme.colors.onNavy} />
            )}
            <Text
              style={{
                color: theme.colors.onNavy,
                fontFamily: family.bold,
                fontSize: theme.typography.size.title,
                letterSpacing: tracking,
              }}
            >
              {saveLabel}
            </Text>
          </Pressable>
        </SafeAreaView>
      ) : null}
      {onFormStep ? (
        <SafeAreaView edges={['bottom']} testID="spec-actions" style={barStyle}>
          <Button
            label={messages.form.next}
            onPress={() => setWantsScan(true)}
            disabled={!view.canScan}
            testID="spec-next"
          />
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
        </SafeAreaView>
      ) : null}
    </View>
  )
}

// What happened last, in words: the document that was made, a scan that was refused, or something that failed.
function NoticeBanner({
  notice,
  spec,
  onRetry,
}: {
  notice: Notice
  spec: ScreenSpec
  onRetry: () => void
}) {
  const { language, messages } = useI18n()
  const kind =
    notice.kind === 'posted' ? 'success' : notice.kind === 'refused' ? 'warning' : 'error'
  const words =
    notice.kind === 'posted'
      ? localize(successText(spec.post.success, notice.docId), language)
      : notice.kind === 'refused'
        ? localize(notice.message, language)
        : messages.errors[notice.code]
  // A posted text is "<sentence>. <Name># <number>": the sentence is the title, the document number is the line under it.
  const split = notice.kind === 'posted' ? words.indexOf('. ') : -1
  const action =
    notice.kind === 'failed' && notice.retryable
      ? { label: messages.form.retry, onPress: onRetry }
      : undefined
  return split < 0 ? (
    <FeedbackBanner kind={kind} text={words} action={action} testID="spec-notice" />
  ) : (
    <FeedbackBanner
      kind={kind}
      text={words.slice(0, split + 1)}
      detail={words.slice(split + 2)}
      testID="spec-notice"
    />
  )
}
