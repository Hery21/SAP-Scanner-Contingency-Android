import { View } from 'react-native'
import { Button } from '../../components/Button/Button'
import { TextField } from '../../components/TextField/TextField'
import { locateProblem } from '../../devtools/menuBuilder/guide'
import { describePlace } from '../../devtools/menuBuilder/navigate'
import type { Selection } from '../../devtools/menuBuilder/treeRows'
import type { MenuBuilder } from '../../devtools/menuBuilder/useMenuBuilder'
import { useAppTheme } from '../../theme/useAppTheme'
import { Chip, FieldBlock, Hint, MonoLines, NoticeBox, Section } from './parts'

type ReviewViewProps = {
  builder: MenuBuilder
  // A title that fits what changed.
  suggestion: string
  // Go to the place of a problem.
  onGo: (selection: Selection) => void
}

const SHOWN_LINES = 40
const plural = (count: number, word: string): string =>
  String(count) + ' ' + word + (count === 1 ? '' : 's')

// Review and save: what will change, what is wrong (each problem can be gone to), the number and the name of this piece of work, and the two buttons. Check tries the plan and
// changes nothing, and Apply does it.
export function ReviewView({ builder, suggestion, onGo }: ReviewViewProps) {
  const { theme } = useAppTheme()
  const { ui, dispatch, problems, attempt, run, gate, changed, rows } = builder
  const errors = problems.filter((problem) => problem.level === 'error')
  const warnings = problems.filter((problem) => problem.level === 'warning')
  const plan = attempt !== null && attempt.ok ? attempt.plan : null
  const working = run.status === 'working'
  const job = run.job
  const summary =
    plan !== null
      ? plan.fileName +
        ': ' +
        plural(plan.created.length, 'submenu') +
        ' created, ' +
        String(plan.edited.length) +
        ' rewritten, ' +
        String(plan.removed.length) +
        ' deleted.'
      : !changed
        ? 'Nothing has changed yet. Go back to the menu and build something, then come here to save it.'
        : attempt === null
          ? 'You have changes. Type the unit number and a title below to see what the plan will do.'
          : 'The plan cannot be made yet. The message below says why.'
  return (
    <View style={{ gap: theme.layout.sectionGap }} testID="review-view">
      <Section
        title="What will change"
        intro="Nothing is saved until you press Apply. Check tries everything and changes nothing."
        testID="review-changes"
      >
        <Hint testID="review-summary">{summary}</Hint>
      </Section>
      <Section
        title="Problems"
        intro="An error stops the plan, so put it right first. A warning is good to know and does not stop it."
        testID="problems-panel"
      >
        <Hint testID="problems-count">
          {plural(errors.length, 'error') + ', ' + plural(warnings.length, 'warning')}
        </Hint>
        {errors.length === 0 && warnings.length === 0 ? (
          <Hint testID="problems-none">Nothing to put right.</Hint>
        ) : null}
        {errors.map((problem, at) => {
          const place = locateProblem(problem.where, rows)
          return (
            <View key={'e' + String(at)} style={{ gap: theme.spacing.xs }}>
              <NoticeBox
                kind="error"
                testID={'problem-error-' + String(at)}
                text={describePlace(problem.where) + ': ' + problem.message}
              />
              {place === null ? null : (
                <Chip
                  label="Go there"
                  accessibilityLabel={'Go to the problem ' + String(at + 1)}
                  onPress={() => onGo(place.selection)}
                  testID={'problem-go-' + String(at)}
                />
              )}
            </View>
          )
        })}
        {warnings.map((problem, at) => (
          <NoticeBox
            key={'w' + String(at)}
            kind="info"
            testID={'problem-warning-' + String(at)}
            text={describePlace(problem.where) + ': ' + problem.message}
          />
        ))}
      </Section>
      <Section
        title="Plan"
        intro="The number and the name of this piece of work, then Check and Apply."
        testID="plan-panel"
      >
        <FieldBlock
          help="The number of this piece of work in docs/PROGRESS.md. It names the plan file and goes into the commit messages."
          example="11.5"
        >
          <TextField
            label="Unit number"
            value={ui.unit}
            onChangeText={(text) => dispatch({ type: 'setUnit', text })}
            autoCapitalize="none"
            autoCorrect={false}
            testID="plan-unit"
          />
        </FieldBlock>
        <FieldBlock
          help="One line that says what the change is. It goes into the commit messages and the progress notes."
          example={suggestion}
        >
          <TextField
            label="Title of the unit"
            value={ui.planTitle}
            onChangeText={(text) => dispatch({ type: 'setPlanTitle', text })}
            testID="plan-title"
          />
        </FieldBlock>
        {changed && ui.planTitle.trim() === '' ? (
          <Chip
            label={'Use "' + suggestion + '"'}
            onPress={() => dispatch({ type: 'setPlanTitle', text: suggestion })}
            testID="plan-suggest"
          />
        ) : null}
        {gate.reason === null ? null : <Hint testID="plan-gate">{gate.reason}</Hint>}
        <View style={{ gap: theme.spacing.sm }}>
          <Button
            label="Check"
            onPress={builder.check}
            disabled={!gate.allowed}
            loading={working && run.mode === 'check'}
            testID="plan-check"
          />
          <Hint testID="plan-check-help">
            Try it: runs the plan as a dry run. Nothing is written.
          </Hint>
          <Button
            label="Apply"
            onPress={builder.apply}
            disabled={!gate.allowed}
            loading={working && run.mode === 'apply'}
            testID="plan-apply"
          />
          <Hint testID="plan-apply-help">
            Do it: writes the files, runs the checks and saves the commits. If a check fails, the
            files are put back.
          </Hint>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.sm }}>
            <View style={{ minWidth: 160 }}>
              <Button
                label="Discard changes"
                variant="secondary"
                onPress={() => dispatch({ type: 'discard' })}
                disabled={!changed || working}
                testID="plan-discard"
              />
            </View>
            <View style={{ minWidth: 160 }}>
              <Button
                label="Look again"
                variant="secondary"
                onPress={builder.refresh}
                disabled={working}
                testID="plan-refresh"
              />
            </View>
          </View>
          <Hint testID="plan-discard-help">
            Discard changes throws away what you built here and goes back to what is saved. Look
            again checks the server and the project once more.
          </Hint>
        </View>
        {run.message === null ? null : (
          <NoticeBox kind="error" testID="run-message" text={run.message} />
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
    </View>
  )
}
