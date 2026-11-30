import { Text, View } from 'react-native'
import type { ProjectState } from '../../devtools/menuBuilder/builderClient'
import { Button } from '../../components/Button/Button'
import { useAppTheme } from '../../theme/useAppTheme'
import { Hint, NoticeBox, Section } from './parts'

type ServerBannerProps = {
  project: ProjectState | null
  // The words of the call that did not work, or null.
  error: string | null
  onRefresh: () => void
}

// Whether the page can reach the server that saves the menu. The page works without it (the draft and the previews are all in the page), and the server is needed only
// to Check and Apply. When it is not running, the page says how to start it, in the order that it is done.
export function ServerBanner({ project, error, onRefresh }: ServerBannerProps) {
  const { theme } = useAppTheme()
  if (project === null && error === null) {
    return <NoticeBox kind="info" testID="server-banner" text="Looking for the builder server…" />
  }
  if (project === null) {
    return (
      <Section
        title="The builder server is not running"
        intro="You can still design your menu here: the draft and the previews work without it. The server is needed only to save the menu in step 4."
        testID="server-banner"
      >
        <View style={{ gap: theme.spacing.xs }} testID="server-steps">
          <Hint>1. Open a second terminal in the project folder.</Hint>
          <Hint>2. Run this command:</Hint>
          <Text
            selectable
            testID="server-command"
            style={{
              padding: theme.spacing.sm,
              borderRadius: theme.radius.medium,
              backgroundColor: theme.colors.fieldFill,
              color: theme.colors.text,
              fontFamily: 'monospace',
              fontSize: theme.typography.size.body,
            }}
          >
            npm run builder
          </Text>
          <Hint>3. Come back here and press &quot;Look again&quot;.</Hint>
        </View>
        <Hint>
          Open this page in the web build (npm run web). The server runs on this computer, so the
          emulator and the scanner cannot reach it.
        </Hint>
        <Hint testID="server-error">{'What the page got: ' + error}</Hint>
        <Button
          label="Look again"
          variant="secondary"
          onPress={onRefresh}
          testID="server-refresh"
        />
      </Section>
    )
  }
  const dirty = project.dirty.length + project.moreDirty
  const warnings: string[] = []
  if (project.branch === 'main')
    warnings.push('You are on main. Switch to the branch that you work on before you Apply.')
  if (dirty > 0)
    warnings.push(
      String(dirty) +
        (dirty === 1 ? ' file has' : ' files have') +
        ' changes that are not committed. Commit or stash them before you Apply: the runner needs a clean working tree.',
    )
  if (project.busy) warnings.push('The server is running a plan now.')
  return (
    <Section title="Connected to the builder server" testID="server-banner">
      <Hint testID="server-state">
        {'Branch ' +
          project.branch +
          ' · ' +
          String(dirty) +
          (dirty === 1 ? ' file' : ' files') +
          ' changed'}
      </Hint>
      {warnings.map((warning, at) => (
        <NoticeBox
          key={String(at)}
          kind="info"
          testID={'server-warning-' + String(at)}
          text={warning}
        />
      ))}
      <Button label="Look again" variant="secondary" onPress={onRefresh} testID="server-refresh" />
    </Section>
  )
}
