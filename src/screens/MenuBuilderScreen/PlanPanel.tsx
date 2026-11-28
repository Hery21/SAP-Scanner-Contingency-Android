import { View } from 'react-native'
import { Button } from '../../components/Button/Button'
import { TextField } from '../../components/TextField/TextField'
import type { Problem } from '../../devtools/menuBuilder/validate'
import type { PlanAttempt } from '../../devtools/menuBuilder/planFor'
import type { Gate, RunState } from '../../devtools/menuBuilder/runControl'
import { useAppTheme } from '../../theme/useAppTheme'
import { Hint, MonoLines, NoticeBox, Section } from './parts'

type PlanPanelProps = {
  unit: string
  planTitle: string
  onUnit: (text: string) => void
  onPlanTitle: (text: string) => void
  problems: readonly Problem[]
  attempt: PlanAttempt | null
  gate: Gate
  run: RunState
  changed: boolean
  onCheck: () => void
  onApply: () => void
  onDiscard: () => void
  onRefresh: () => void
}

const SHOWN_LINES = 40
const line = (problem: Problem): string => problem.where + ': ' + problem.message
const plural = (count: number, word: string): string =>
  String(count) + ' ' + word + (count === 1 ? '' : 's')

// The last part of the page: the number and the title of the unit that the plan will record, the problems of the draft, what the plan does, and the buttons. "Check" runs
// the plan as a dry run, which writes nothing; "Apply" runs it for real, as `node .phase-runner/run.mjs <plan>` does by hand: tests first, the files, the four checks, and
// the commits. What the runner says is shown as it comes.
export function PlanPanel(props: PlanPanelProps) {
  const { theme } = useAppTheme()
  const errors = props.problems.filter((problem) => problem.level === 'error')
  const warnings = props.problems.filter((problem) => problem.level === 'warning')
  const working = props.run.status === 'working'
  const job = props.run.job
  const plan = props.attempt !== null && props.attempt.ok ? props.attempt.plan : null
  return (
    <Section title="Plan" testID="plan-panel">
      <TextField
        label="Unit number, like 11.5"
        value={props.unit}
        onChangeText={props.onUnit}
        autoCapitalize="none"
        autoCorrect={false}
        testID="plan-unit"
      />
      <TextField
        label="Title of the unit"
        value={props.planTitle}
        onChangeText={props.onPlanTitle}
        testID="plan-title"
      />

      <Hint testID="problems-count">
        {plural(errors.length, 'error') + ', ' + plural(warnings.length, 'warning')}
      </Hint>
      {errors.length > 0 ? (
        <NoticeBox kind="error" testID="problems-errors" text={errors.map(line).join('\n')} />
      ) : null}
      {warnings.length > 0 ? (
        <NoticeBox kind="info" testID="problems-warnings" text={warnings.map(line).join('\n')} />
      ) : null}

      {plan === null ? null : (
        <Hint testID="plan-summary">
          {plan.fileName +
            ': ' +
            plural(plan.created.length, 'screen') +
            ' created, ' +
            String(plan.edited.length) +
            ' rewritten, ' +
            String(plan.removed.length) +
            ' deleted.'}
        </Hint>
      )}
      {props.gate.reason === null ? null : <Hint testID="plan-gate">{props.gate.reason}</Hint>}

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.sm }}>
        <View style={{ minWidth: 140 }}>
          <Button
            label="Check"
            onPress={props.onCheck}
            disabled={!props.gate.allowed}
            loading={working && props.run.mode === 'check'}
            testID="plan-check"
          />
        </View>
        <View style={{ minWidth: 140 }}>
          <Button
            label="Apply"
            onPress={props.onApply}
            disabled={!props.gate.allowed}
            loading={working && props.run.mode === 'apply'}
            testID="plan-apply"
          />
        </View>
        <View style={{ minWidth: 140 }}>
          <Button
            label="Discard changes"
            variant="secondary"
            onPress={props.onDiscard}
            disabled={!props.changed || working}
            testID="plan-discard"
          />
        </View>
        <View style={{ minWidth: 140 }}>
          <Button
            label="Look again"
            variant="secondary"
            onPress={props.onRefresh}
            disabled={working}
            testID="plan-refresh"
          />
        </View>
      </View>

      {props.run.message === null ? null : (
        <NoticeBox kind="error" testID="run-message" text={props.run.message} />
      )}
      {job === null ? null : (
        <View style={{ gap: theme.spacing.sm }}>
          <Hint testID="run-status">
            {'Job ' +
              job.fileName +
              ': ' +
              job.status +
              ' (' +
              (job.dryRun ? 'check' : 'apply') +
              ', ' +
              job.phase +
              ')' +
              (job.error === null ? '' : ' ' + job.error)}
          </Hint>
          <MonoLines testID="run-lines" lines={job.lines.slice(-SHOWN_LINES)} />
          {job.status === 'done' && !job.dryRun ? (
            <View style={{ gap: theme.spacing.xs }}>
              <Hint testID="run-files">{'Files: ' + (job.files.join(', ') || 'none')}</Hint>
              <MonoLines testID="run-commits" lines={job.commits} />
            </View>
          ) : null}
        </View>
      )}
    </Section>
  )
}
