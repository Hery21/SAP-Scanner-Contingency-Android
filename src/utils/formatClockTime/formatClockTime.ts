const two = (value: number): string => String(value).padStart(2, '0')

// A time of day as HH:mm:ss, on the clock of the device.
export function formatClockTime(ms: number): string {
  const time = new Date(ms)
  return `${two(time.getHours())}:${two(time.getMinutes())}:${two(time.getSeconds())}`
}
