import { fireEvent, render, screen } from '@testing-library/react-native'
import { BackHandler } from 'react-native'
import { Themed } from '../componentTestSupport'
import { I18nProvider } from '../../i18n/I18nProvider'
import { BackButton } from './BackButton'

const mockReplace = jest.fn()
jest.mock('expo-router', () => ({
  useRouter: () => ({ replace: mockReplace }),
  useFocusEffect: (effect: () => void | (() => void)) => {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    require('react').useEffect(effect, [])
  },
}))

function renderButton(href: string) {
  render(
    <Themed>
      <I18nProvider>
        <BackButton href={href} />
      </I18nProvider>
    </Themed>,
  )
}

beforeEach(() => mockReplace.mockClear())

describe('BackButton', () => {
  it('goes to the screen above, whatever page came before', () => {
    renderButton('/menu/pulp')
    fireEvent.press(screen.getByRole('button', { name: 'Kembali' }))
    expect(mockReplace).toHaveBeenCalledWith('/menu/pulp')
  })
  it('is at least 44 points square', () => {
    renderButton('/')
    const style = screen.getByRole('button', { name: 'Kembali' }).props.style
    expect(JSON.stringify(style)).toContain('44')
  })
  it('is also what the Android back button does', () => {
    const add = jest.spyOn(BackHandler, 'addEventListener')
    renderButton('/menu/pulp')
    const handler = add.mock.calls[0]?.[1]
    expect(handler?.(undefined as never)).toBe(true)
    expect(mockReplace).toHaveBeenCalledWith('/menu/pulp')
    add.mockRestore()
  })
})
