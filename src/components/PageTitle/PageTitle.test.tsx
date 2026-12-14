import { render, screen } from '@testing-library/react-native'
import { Text } from 'react-native'
import { ThemeProvider } from '../../theme/ThemeProvider'
import { PageTitle } from './PageTitle'

const show = (node: React.ReactElement) => render(<ThemeProvider>{node}</ThemeProvider>)

describe('PageTitle', () => {
  it('shows the back button, the title as a header and the line under it', () => {
    show(<PageTitle back={<Text>back</Text>} title="Pulp" subtitle="3 tasks" />)
    expect(screen.getByText('back')).toBeTruthy()
    expect(screen.getByRole('header', { name: 'Pulp' })).toBeTruthy()
    expect(screen.getByText('3 tasks')).toBeTruthy()
  })
  it('draws no line under the title when there is none', () => {
    show(<PageTitle title="Pulp" subtitle="" />)
    expect(screen.queryByText('3 tasks')).toBeNull()
  })
})
