// The adapter for a device: one file for each draft, in a folder of the app's own documents.
import { Directory, File, Paths } from 'expo-file-system'
import type { DraftAdapter } from './draftStore'

const folder = () => new Directory(Paths.document, 'drafts')
const fileOf = (name: string) => new File(folder(), name + '.json')

export const fileDraftAdapter: DraftAdapter = {
  read: async (name) => {
    const file = fileOf(name)
    return file.exists ? file.text() : null
  },
  write: async (name, text) => {
    folder().create({ intermediates: true, idempotent: true })
    const file = fileOf(name)
    if (!file.exists) file.create()
    file.write(text)
  },
  remove: async (name) => {
    const file = fileOf(name)
    if (file.exists) file.delete()
  },
  removeStartingWith: async (prefix) => {
    const drafts = folder()
    if (!drafts.exists) return
    for (const entry of drafts.list()) {
      if (entry instanceof File && entry.name.startsWith(prefix)) entry.delete()
    }
  },
}
