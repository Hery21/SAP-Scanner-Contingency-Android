// A new key for a posting: a random UUID (version 4). The backend keeps it for a day and answers the same key with the same body from what it stored, so a
// Save that is pressed twice, or sent again after a timeout, makes one document. The key only has to be different for each document, and it is not a
// secret, so Math.random is enough and no native module is needed.
export function makeIdempotencyKey(random: () => number = Math.random): string {
  const digit = (): string => Math.min(15, Math.floor(random() * 16)).toString(16)
  const digits = (count: number): string => Array.from({ length: count }, digit).join('')
  // The variant of a UUID is one of 8, 9, a or b.
  const variant = (8 + Math.min(3, Math.floor(random() * 4))).toString(16)
  return (
    digits(8) + '-' + digits(4) + '-4' + digits(3) + '-' + variant + digits(3) + '-' + digits(12)
  )
}
