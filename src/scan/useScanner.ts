// Web and iOS have no DataWedge, so nothing is listened to. Android uses useScanner.android.ts.
export function useScanner(_onScan: (text: string) => void): void {}
