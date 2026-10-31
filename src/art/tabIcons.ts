// The icons of the three tabs, drawn on a 24 by 24 grid and stroked, not filled, so that one colour paints them and a tab can be
// selected or not by changing the colour. Plain paths (move, line, arc, close), which react-native-svg draws without surprises.
// data: two cards, one above the other. scan: four corners and a line through the middle. settings: three sliders.
export const TAB_ICON_VIEW_BOX = '0 0 24 24'

export const TAB_ICON_PATHS = {
  data: [
    'M6 4h12a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z',
    'M6 13h12a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2z',
  ],
  scan: [
    'M4 8V6a2 2 0 0 1 2-2h2',
    'M16 4h2a2 2 0 0 1 2 2v2',
    'M20 16v2a2 2 0 0 1-2 2h-2',
    'M8 20H6a2 2 0 0 1-2-2v-2',
    'M4 12h16',
  ],
  settings: [
    'M4 6h9',
    'M17 6h3',
    'M15 4a2 2 0 1 0 0 4 2 2 0 0 0 0-4z',
    'M4 12h3',
    'M11 12h9',
    'M9 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4z',
    'M4 18h11',
    'M19 18h1',
    'M17 16a2 2 0 1 0 0 4 2 2 0 0 0 0-4z',
  ],
} as const

export type TabIconName = keyof typeof TAB_ICON_PATHS
