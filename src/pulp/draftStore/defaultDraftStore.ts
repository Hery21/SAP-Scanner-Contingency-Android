// The draft store the app uses: files on a device, localStorage on the web (development only).
import { Platform } from 'react-native'
import { createDraftStore } from './draftStore'
import { fileDraftAdapter } from './fileDraftAdapter'
import { webDraftAdapter } from './webDraftAdapter'

export const defaultDraftStore = createDraftStore(
  Platform.OS === 'web' ? webDraftAdapter : fileDraftAdapter,
)
