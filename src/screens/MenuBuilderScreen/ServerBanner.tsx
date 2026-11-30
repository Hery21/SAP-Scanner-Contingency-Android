import { useState } from 'react'
import { Text, View } from 'react-native'
import type { ProjectState } from '../../devtools/menuBuilder/builderClient'
import { useAppTheme } from '../../theme/useAppTheme'
import { Chip, Hint, NoticeBox } from './parts'

type ServerBannerProps = {
  project: ProjectState | null
  // The words of the call that did not work, or null.
  error: string | null
  onRefresh: () => void
}

// Whether the page can reach the server that saves the menu, in one line. The page works without it (everything is drawn here), and the server is needed only to Check and
// Apply. When it is not running, one press shows how to start it, in the order that it is done.
export function ServerBanner({ project, error, onRefresh }: ServerBannerProps) {
  const { theme } = useAppTheme()
  const [open, setOpen] = useState(false)
  if (project === null && error === null)
    return <Hint testID="server-strip">Looking for the builder server…</Hint>
  const dirty = project === null ? 0 : project.dirty.length + project.moreDirty
  const warnings: string[] = []
  if (project !== null) {
    if (project.branch === 'main')
      warnings.push('You are on main. Switch to the branch that you work on before you Apply.')
    if (dirty > 0)
      warnings.push(
        String(dirty) +
          (dirty === 1 ? ' file has' : ' files have') +
          ' changes that are not committed. Commit or stash them before you Apply: the runner needs a clean working tree.',
      )
    if (project.busy) warnings.push('The server is running a plan now.')
  }
  return (
    <View testID="server-strip" style={{ gap: theme.spacing.sm }}>
      <View
        style={{
          flexDirection: 'row',
          flexWrap: 'wrap',
          alignItems: 'center',
          gap: theme.spacing.sm,
        }}
      >
        {project === null ? (
          <Text
            testID="server-down"
            style={{
              flexShrink: 1,
              color: theme.colors.text,
              fontFamily: theme.typography.family.medium,
              fontSize: theme.typography.size.bodySmall,
            }}
          >
            The builder server is not running. You can still design here: it is needed only to save.
          </Text>
        ) : (
          <>
            <Text
              style={{
                color: theme.colors.text,
                fontFamily: theme.typography.family.medium,
                fontSize: theme.typography.size.bodySmall,
              }}
            >
              ● Connected to the builder server
            </Text>
            <Text
              testID="server-state"
              style={{
                color: theme.colors.textSecondary,
                fontFamily: theme.typography.family.regular,
                fontSize: theme.typography.size.bodySmall,
              }}
            >
              {'Branch ' +
                project.branch +
                ' · ' +
                String(dirty) +
                (dirty === 1 ? ' file' : ' files') +
                ' changed'}
            </Text>
          </>
        )}
        {project === null ? (
          <Chip
            label={open ? 'Hide how to start it' : 'How to start it'}
            onPress={() => setOpen(!open)}
            testID="server-help-toggle"
          />
        ) : null}
        <Chip label="Look again" onPress={onRefresh} testID="server-refresh" />
      </View>
      {warnings.map((warning, at) => (
        <NoticeBox
          key={String(at)}
          kind="info"
          testID={'server-warning-' + String(at)}
          text={warning}
        />
      ))}
      {project === null && open ? (
        <View
          style={{
            gap: theme.spacing.xs,
            padding: theme.spacing.md,
            borderRadius: theme.radius.medium,
            backgroundColor: theme.colors.fieldFill,
          }}
          testID="server-steps"
        >
          <Hint>1. Open a second terminal in the project folder.</Hint>
          <Hint>2. Run this command:</Hint>
          <Text
            selectable
            testID="server-command"
            style={{
              color: theme.colors.text,
              fontFamily: 'monospace',
              fontSize: theme.typography.size.body,
            }}
          >
            npm run builder
          </Text>
          <Hint>3. Come back here and press Look again.</Hint>
          <Hint>
            Open this page in the web build (npm run web). The server runs on this computer, so the
            emulator and the scanner cannot reach it.
          </Hint>
          <Hint testID="server-error">{'What the page got: ' + String(error)}</Hint>
        </View>
      ) : null}
    </View>
  )
}
