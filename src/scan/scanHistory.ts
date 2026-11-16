// What was scanned before in this run of the app. The history maps a code to the time of its most recent scan. A code is the same code only when
// it is exactly the same text (the scan field has already cleaned the two ends of it): ab and AB are two codes, 007 and 7 are two codes.
// It is not limited: a run of the app holds the codes of one shift, and a code and a number are small. It is lost when the app closes. What a
// duplicate is across days or across users needs stored scans and the server (Phase 5).

// The time of the earlier scan of this code, or null when the code is new. The history holds the new time afterwards, so that the next scan of
// the code finds this one. The history that it is given is the one that it changes.
export function rememberScan(
  history: Map<string, number>,
  code: string,
  now: number,
): number | null {
  const earlier = history.get(code)
  history.set(code, now)
  return earlier === undefined ? null : earlier
}
