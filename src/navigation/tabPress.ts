export type TabPress = {
  // The tab that is pressed is the one that is showing.
  focused: boolean
  // Tells the navigator that the tab was pressed. A listener of the navigator may prevent the default.
  emitPress: () => { defaultPrevented?: boolean }
  // Goes to the tab.
  open: () => void
}

// What a press on a tab does, as the tab bar of React Navigation does it: tell the navigator first, and go to the tab only when it is
// not the one that is showing and nobody prevented it.
export function pressTab({ focused, emitPress, open }: TabPress): void {
  const event = emitPress()
  if (!focused && !event.defaultPrevented) open()
}
