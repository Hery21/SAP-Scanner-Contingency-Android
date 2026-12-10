// The adapter for the web, which is for development only: localStorage.
import type { DraftAdapter } from './draftStore'

const PREFIX = 'hana_contigency.draft.'

export const webDraftAdapter: DraftAdapter = {
  read: async (name) => localStorage.getItem(PREFIX + name),
  write: async (name, text) => localStorage.setItem(PREFIX + name, text),
  remove: async (name) => localStorage.removeItem(PREFIX + name),
  removeStartingWith: async (prefix) => {
    for (const key of Object.keys(localStorage)) {
      if (key.startsWith(PREFIX + prefix)) localStorage.removeItem(key)
    }
  },
}
