import { useRouter, type Href } from 'expo-router'
import { HomeScreen } from '../../screens/HomeScreen/HomeScreen'

// The first tab. It is the old home page for now, with its development buttons. The cards of Phase 4 replace it.
// The development card has a button that opens the preview of a form (unit 7.2). The path is cast to Href, as elsewhere: Expo writes the types of the routes
// into an untracked file when the development server runs, and a plain path compiles only while that file lists it.
export default function DataRoute() {
  const router = useRouter()
  return <HomeScreen onPreview={() => router.push('/form-preview' as Href)} />
}
