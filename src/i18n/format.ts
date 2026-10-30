export type FormatValues = Record<string, string | number>

// Fills the placeholders of a text: format('Mencoba lagi ({attempt} dari {maxAttempts})', { attempt: 2, maxAttempts: 3 }).
// A placeholder without a value is left as it is, so a mistake is visible and the app does not crash. The values are put in
// as they are, and a placeholder inside a value is not filled in.
export function format(template: string, values: FormatValues): string {
  return template.replace(/\{(\w+)\}/g, (placeholder, name: string) => {
    if (!Object.prototype.hasOwnProperty.call(values, name)) return placeholder
    return String(values[name])
  })
}
