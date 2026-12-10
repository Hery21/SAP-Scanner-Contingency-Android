import { renderHook } from '@testing-library/react-native'
import { useScanner } from './useScanner.android'

const mockRemove = jest.fn()
let mockSend: (event: { data: unknown }) => void

jest.mock('react-native-broadcast-receiver', () => ({
  BroadcastReceiver: {
    setIntentActionConfig: jest.fn(),
    addEventListner: (listener: typeof mockSend) => {
      mockSend = listener
      return { remove: mockRemove }
    },
  },
}))
jest.mock('expo-router', () => ({
  useFocusEffect: (effect: () => () => void) => jest.requireActual('react').useEffect(effect),
}))

it('passes on a scanned string, ignores anything else, and stops listening on leaving', () => {
  const onScan = jest.fn()
  const { unmount } = renderHook(() => useScanner(onScan))
  mockSend({ data: 'TEST123' })
  mockSend({ data: 'TEST123' }) // the echo of a receiver registered twice
  mockSend({ data: '' })
  mockSend({ data: { other: 'extra' } })
  expect(onScan.mock.calls).toEqual([['TEST123']])
  unmount()
  expect(mockRemove).toHaveBeenCalled()
})
