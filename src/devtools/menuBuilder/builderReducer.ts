import type { Localized, ScreenSpec } from '../../spec/types'
import {
  addCategory,
  addGroup,
  addScreen,
  moveNode,
  removeCategory,
  removeNode,
  setCategoryTitle,
  setGroupTitle,
  updateScreen,
  type Edited,
} from './draft'
import { screensOf, type BuilderState } from './model'
import {
  LIBRARY_FIELDS,
  addField,
  freeLoadingType,
  moveField,
  newScreen,
  newSelectField,
  newTextField,
  removeField,
  setListMode,
  type LoadingType,
} from './screenEdit'
import {
  PULP_ACCESS,
  containerPath,
  findGroup,
  findScreen,
  namesAt,
  parseOptions,
  screenIdOf,
  type AccessMode,
  type Selection,
} from './treeRows'
import type { Surroundings } from './validate'

export type Language = 'en' | 'id'

// What the reducer knows about the rest of the app: the screens and categories that are written by hand, and the loading types that the hand-written screens use
// (the server tells a posting from another by its loading type, so a new screen takes one that nobody has).
export type BuilderEnv = {
  readonly around: Surroundings
  readonly handwrittenLoadingTypes: readonly number[]
}

export type BuilderUiState = {
  // What is on the disk, and what the developer is making from it.
  readonly base: BuilderState
  readonly draft: BuilderState
  readonly selected: Selection | null
  // The language that the texts are edited in.
  readonly language: Language
  readonly unit: string
  readonly planTitle: string
  // Why the last edit could not be made, or null.
  readonly notice: string | null
}

export type BuilderAction =
  | { readonly type: 'select'; readonly selection: Selection | null }
  | { readonly type: 'setLanguage'; readonly language: Language }
  | { readonly type: 'setUnit'; readonly text: string }
  | { readonly type: 'setPlanTitle'; readonly text: string }
  | { readonly type: 'clearNotice' }
  | {
      readonly type: 'addCategory'
      readonly id: string
      readonly titleEn: string
      readonly titleId: string
    }
  | {
      readonly type: 'addGroup'
      readonly id: string
      readonly titleEn: string
      readonly titleId: string
    }
  | {
      readonly type: 'addScreen'
      readonly name: string
      readonly titleEn: string
      readonly titleId: string
    }
  | { readonly type: 'remove' }
  | { readonly type: 'move'; readonly step: -1 | 1 }
  | { readonly type: 'setTitle'; readonly language: Language; readonly text: string }
  | { readonly type: 'setSuccess'; readonly language: Language; readonly text: string }
  | { readonly type: 'setLoadingType'; readonly value: LoadingType }
  | { readonly type: 'setListMode'; readonly mode: 'scan' | 'retrieve' }
  | { readonly type: 'setAccess'; readonly mode: Exclude<AccessMode, 'custom'> }
  | { readonly type: 'addLibraryField'; readonly key: string }
  | {
      readonly type: 'addTextField'
      readonly id: string
      readonly labelEn: string
      readonly labelId: string
      readonly numeric: boolean
    }
  | {
      readonly type: 'addSelectField'
      readonly id: string
      readonly labelEn: string
      readonly labelId: string
      readonly optionsText: string
    }
  | { readonly type: 'removeField'; readonly id: string }
  | { readonly type: 'moveField'; readonly id: string; readonly step: -1 | 1 }
  | { readonly type: 'applied' }
  | { readonly type: 'discard' }

export const initialState = (base: BuilderState): BuilderUiState => ({
  base,
  draft: base,
  selected: null,
  language: 'en',
  unit: '',
  planTitle: '',
  notice: null,
})

const NAME = /^[a-z][A-Za-z0-9]*$/
const NAME_RULE = 'start with a small letter and have letters and digits only'

const refuse = (state: BuilderUiState, notice: string): BuilderUiState => ({ ...state, notice })
// An edit of the draft: the new draft when it could be made, and the reason when it could not.
const edited = (
  state: BuilderUiState,
  result: Edited,
  keep: Partial<BuilderUiState> = {},
): BuilderUiState =>
  result.ok ? { ...state, ...keep, draft: result.state, notice: null } : refuse(state, result.error)

const withTitle = (current: Localized, language: Language, text: string): Localized => ({
  ...current,
  [language]: text,
})

export function createReducer(env: BuilderEnv) {
  const takenLoadingTypes = (draft: BuilderState): number[] => [
    ...env.handwrittenLoadingTypes,
    ...screensOf(draft).map((spec) => spec.post.loadingType),
  ]

  // The two names and the title that every add needs: all are required, and the name is an id.
  function checkNew(kind: string, name: string, titleEn: string, titleId: string): string | null {
    if (!NAME.test(name))
      return 'The id of a ' + kind + ' must ' + NAME_RULE + ': ' + (name === '' ? '(empty)' : name)
    if (titleEn.trim() === '' || titleId.trim() === '')
      return 'Give the ' + kind + ' a title in English and in Indonesian.'
    return null
  }

  function screenAction(
    state: BuilderUiState,
    change: (spec: ScreenSpec) => ScreenSpec,
  ): BuilderUiState {
    const sel = state.selected
    if (sel === null || sel.kind !== 'screen') return refuse(state, 'Select a screen first.')
    return edited(state, updateScreen(state.draft, screenIdOf(sel.path), change))
  }

  return function reduce(state: BuilderUiState, action: BuilderAction): BuilderUiState {
    switch (action.type) {
      case 'select':
        return { ...state, selected: action.selection, notice: null }
      case 'setLanguage':
        return { ...state, language: action.language }
      case 'setUnit':
        return { ...state, unit: action.text }
      case 'setPlanTitle':
        return { ...state, planTitle: action.text }
      case 'clearNotice':
        return { ...state, notice: null }
      case 'applied':
        return { ...state, base: state.draft, notice: null }
      case 'discard':
        return { ...state, draft: state.base, selected: null, notice: null }

      case 'addCategory': {
        const bad = checkNew('category', action.id, action.titleEn, action.titleId)
        if (bad !== null) return refuse(state, bad)
        if (state.draft.some((category) => category.id === action.id))
          return refuse(state, 'There is a category ' + action.id + ' already.')
        if (env.around.handwrittenCategoryIds.includes(action.id))
          return refuse(
            state,
            'The category ' + action.id + ' is written by hand: the builder cannot take its place.',
          )
        return {
          ...state,
          draft: addCategory(state.draft, action.id, {
            en: action.titleEn.trim(),
            id: action.titleId.trim(),
          }),
          selected: { kind: 'category', id: action.id },
          notice: null,
        }
      }

      case 'addGroup': {
        const place = containerPath(state.selected)
        if (place === null)
          return refuse(state, 'Select a category or a group to add the group to.')
        const bad = checkNew('group', action.id, action.titleEn, action.titleId)
        if (bad !== null) return refuse(state, bad)
        if (namesAt(state.draft, place).includes(action.id))
          return refuse(
            state,
            'There is an item ' + action.id + ' in ' + place.join(' / ') + ' already.',
          )
        return edited(
          state,
          addGroup(state.draft, place, action.id, {
            en: action.titleEn.trim(),
            id: action.titleId.trim(),
          }),
          {
            selected: { kind: 'group', path: [...place, action.id] },
          },
        )
      }

      case 'addScreen': {
        const place = containerPath(state.selected)
        if (place === null)
          return refuse(state, 'Select a category or a group to add the screen to.')
        const bad = checkNew('screen', action.name, action.titleEn, action.titleId)
        if (bad !== null) return refuse(state, bad)
        const id = (place[0] ?? '') + '.' + action.name
        if (namesAt(state.draft, place).includes(action.name))
          return refuse(
            state,
            'There is an item ' + action.name + ' in ' + place.join(' / ') + ' already.',
          )
        if (
          screensOf(state.draft).some((spec) => spec.id === id) ||
          env.around.handwrittenScreenIds.includes(id)
        )
          return refuse(state, 'There is a screen ' + id + ' already.')
        const spec = newScreen(
          place[0] ?? '',
          action.name,
          { en: action.titleEn.trim(), id: action.titleId.trim() },
          freeLoadingType(takenLoadingTypes(state.draft)),
        )
        return edited(state, addScreen(state.draft, place, spec), {
          selected: { kind: 'screen', path: [...place, action.name] },
        })
      }

      case 'remove': {
        const sel = state.selected
        if (sel === null) return refuse(state, 'Select what to delete first.')
        const result =
          sel.kind === 'category'
            ? removeCategory(state.draft, sel.id)
            : removeNode(state.draft, sel.path)
        return edited(state, result, { selected: null })
      }

      case 'move': {
        const sel = state.selected
        if (sel === null) return refuse(state, 'Select what to move first.')
        if (sel.kind === 'category')
          return refuse(state, 'A category keeps its place: the menu puts it where its tile is.')
        return edited(state, moveNode(state.draft, sel.path, action.step))
      }

      case 'setTitle': {
        const sel = state.selected
        if (sel === null) return refuse(state, 'Select something first.')
        if (sel.kind === 'category') {
          const category = state.draft.find((item) => item.id === sel.id)
          return category === undefined
            ? refuse(state, 'There is no category ' + sel.id + '.')
            : edited(
                state,
                setCategoryTitle(
                  state.draft,
                  sel.id,
                  withTitle(category.title, action.language, action.text),
                ),
              )
        }
        if (sel.kind === 'group') {
          const group = findGroup(state.draft, sel.path)
          return group === null
            ? refuse(state, 'There is no group ' + sel.path.join(' / ') + '.')
            : edited(
                state,
                setGroupTitle(
                  state.draft,
                  sel.path,
                  withTitle(group.title, action.language, action.text),
                ),
              )
        }
        return screenAction(state, (spec) => ({
          ...spec,
          title: withTitle(spec.title, action.language, action.text),
        }))
      }

      case 'setSuccess':
        return screenAction(state, (spec) => ({
          ...spec,
          post: {
            ...spec.post,
            success: withTitle(spec.post.success, action.language, action.text),
          },
        }))
      case 'setLoadingType':
        return screenAction(state, (spec) => ({
          ...spec,
          post: { ...spec.post, loadingType: action.value },
        }))
      case 'setListMode':
        return screenAction(state, (spec) => setListMode(spec, action.mode))
      case 'setAccess':
        // "everyone" takes the condition away: a screen that has none is seen by every user that is signed in.
        return screenAction(state, (spec) => ({
          ...spec,
          visibleWhen: action.mode === 'pulp' ? PULP_ACCESS : undefined,
        }))

      case 'addLibraryField': {
        const sel = state.selected
        if (sel === null || sel.kind !== 'screen') return refuse(state, 'Select a screen first.')
        const entry = LIBRARY_FIELDS.find((item) => item.key === action.key)
        if (entry === undefined)
          return refuse(state, 'There is no field ' + action.key + ' in the library.')
        const spec = findScreen(state.draft, sel.path)
        if (spec?.fields.some((field) => field.id === entry.field.id) === true)
          return refuse(state, 'The screen has the field ' + entry.field.id + ' already.')
        return screenAction(state, (current) => addField(current, entry.field))
      }

      case 'addTextField':
      case 'addSelectField': {
        const sel = state.selected
        if (sel === null || sel.kind !== 'screen') return refuse(state, 'Select a screen first.')
        const bad = checkNew('field', action.id, action.labelEn, action.labelId)
        if (bad !== null) return refuse(state, bad)
        const spec = findScreen(state.draft, sel.path)
        if (spec?.fields.some((field) => field.id === action.id) === true)
          return refuse(state, 'The screen has the field ' + action.id + ' already.')
        const label = { en: action.labelEn.trim(), id: action.labelId.trim() }
        if (action.type === 'addTextField') {
          const field = action.numeric
            ? { ...newTextField(action.id, label), keyboard: 'numeric' as const }
            : newTextField(action.id, label)
          return screenAction(state, (current) => addField(current, field))
        }
        const parsed = parseOptions(action.optionsText)
        if (!parsed.ok) return refuse(state, parsed.error)
        return screenAction(state, (current) =>
          addField(current, newSelectField(action.id, label, parsed.options)),
        )
      }

      case 'removeField':
        return screenAction(state, (spec) => removeField(spec, action.id))
      case 'moveField':
        return screenAction(state, (spec) => moveField(spec, action.id, action.step))
    }
  }
}
