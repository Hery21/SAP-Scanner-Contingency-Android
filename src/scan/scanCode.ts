// What a scan is, and how it is cleaned. A hardware scanner in keyboard mode types the code into the focused field and adds a key at the end,
// usually Enter. Some add a tab or a line feed as well. Only the two ends are cleaned: white space and control characters. What is inside a
// code is never touched, because a code can hold a control character on purpose (the group separator of a GS1 barcode is one).
const isEdge = (code: number): boolean => code <= 0x20 || code === 0x7f

// The code without its two ends, or null when nothing is left.
export function cleanScan(raw: string): string | null {
  let start = 0
  let end = raw.length
  while (start < end && isEdge(raw.charCodeAt(start))) start += 1
  while (end > start && isEdge(raw.charCodeAt(end - 1))) end -= 1
  return start === end ? null : raw.slice(start, end)
}
