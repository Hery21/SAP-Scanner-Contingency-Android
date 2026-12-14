// The geometry of the loading floor: an isometric platform of 5 columns, one slot for each batch that is expected. Pure, so it is tested without drawing.
export const COLUMNS = 5
const PITCH = 47
const CELL = 40
const BALE_HEIGHT = 28
const PLATFORM_HEIGHT = 12
const PLATFORM_MARGIN = 12

type Point3 = readonly [x: number, y: number, z: number]
export type Point = readonly [x: number, y: number]

// screenX = (x - y) * 0.866, screenY = (x + y) * 0.5 - z
export const project = ([x, y, z]: Point3): Point => [(x - y) * 0.866, (x + y) * 0.5 - z]

export const toPoints = (points: readonly Point3[]) =>
  points
    .map(project)
    .map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`)
    .join(' ')

// The three faces of a box that can be seen: top, front-left (the plane y = oy + d) and front-right (the plane x = ox + w).
export function boxFaces(ox: number, oy: number, oz: number, w: number, d: number, h: number) {
  return {
    top: [
      [ox, oy, oz + h],
      [ox + w, oy, oz + h],
      [ox + w, oy + d, oz + h],
      [ox, oy + d, oz + h],
    ] as Point3[],
    left: [
      [ox, oy + d, oz],
      [ox + w, oy + d, oz],
      [ox + w, oy + d, oz + h],
      [ox, oy + d, oz + h],
    ] as Point3[],
    right: [
      [ox + w, oy, oz],
      [ox + w, oy + d, oz],
      [ox + w, oy + d, oz + h],
      [ox + w, oy, oz + h],
    ] as Point3[],
  }
}

export type Slot = { index: number; state: 'bale' | 'next' | 'empty'; col: number; row: number }

export const rowsOf = (total: number) => Math.ceil(total / COLUMNS)

// Slot i is a bale while i < scanned, the next one is marked, the rest are empty. With everything scanned there is no next slot.
export function slotsOf(total: number, scanned: number): Slot[] {
  return Array.from({ length: total }, (_, index) => ({
    index,
    col: index % COLUMNS,
    row: Math.floor(index / COLUMNS),
    state: index < scanned ? 'bale' : index === scanned ? 'next' : 'empty',
  }))
}

export const slotOrigin = (slot: Pick<Slot, 'col' | 'row'>): Point3 => [
  slot.col * PITCH,
  slot.row * PITCH,
  0,
]

export const platformFaces = (total: number) =>
  boxFaces(
    -PLATFORM_MARGIN,
    -PLATFORM_MARGIN,
    -PLATFORM_MARGIN,
    COLUMNS * PITCH + 17,
    rowsOf(total) * PITCH + 17,
    PLATFORM_HEIGHT,
  )

export const baleFaces = (slot: Slot) => {
  const [ox, oy] = slotOrigin(slot)
  return boxFaces(ox, oy, 0, CELL, CELL, BALE_HEIGHT)
}

export const flatSquare = (slot: Slot): Point3[] => {
  const [ox, oy] = slotOrigin(slot)
  return [
    [ox, oy, 0],
    [ox + CELL, oy, 0],
    [ox + CELL, oy + CELL, 0],
    [ox, oy + CELL, 0],
  ]
}

export const squareCentre = (slot: Slot): Point =>
  project([
    ...slotOrigin(slot)
      .slice(0, 2)
      .map((v) => v + CELL / 2),
    0,
  ] as unknown as Point3)

// Two straps at 30% and 70% of x, over the top and down the front-left face; two layer lines on both front faces at 1/3 and 2/3 of the height.
export function baleLines(slot: Slot) {
  const [ox, oy] = slotOrigin(slot)
  const straps = [0.3, 0.7].map((share) => {
    const x = ox + CELL * share
    return [
      [x, oy, BALE_HEIGHT],
      [x, oy + CELL, BALE_HEIGHT],
      [x, oy + CELL, 0],
    ] as Point3[]
  })
  const layers = [1 / 3, 2 / 3].flatMap((share) => {
    const z = BALE_HEIGHT * share
    return [
      [
        [ox, oy + CELL, z],
        [ox + CELL, oy + CELL, z],
      ],
      [
        [ox + CELL, oy, z],
        [ox + CELL, oy + CELL, z],
      ],
    ] as Point3[][]
  })
  return { straps, layers }
}

// The viewBox that holds the platform, every bale at its tallest, and 4 of padding.
export function floorBounds(total: number) {
  const platform = platformFaces(total)
  const points = [...platform.top, ...platform.left, ...platform.right].map(project)
  const rows = rowsOf(total)
  const topCorner = project([0, 0, BALE_HEIGHT])
  points.push(topCorner, project([(COLUMNS - 1) * PITCH + CELL, (rows - 1) * PITCH, BALE_HEIGHT]))
  const xs = points.map(([x]) => x)
  const ys = points.map(([, y]) => y)
  const pad = 4
  const minX = Math.min(...xs) - pad
  const minY = Math.min(...ys) - pad
  return {
    minX,
    minY,
    width: Math.max(...xs) + pad - minX,
    height: Math.max(...ys) + pad - minY,
  }
}
