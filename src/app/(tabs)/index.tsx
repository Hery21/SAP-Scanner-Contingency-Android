import { useRouter, type Href } from 'expo-router'
import { HomeScreen } from '../../screens/HomeScreen/HomeScreen'

// The first tab. It is the old home page for now, with its development buttons. The cards of Phase 4 replace it.
// The development card opens the preview of a form (unit 7.2) and the loading screens (unit 7.3). The paths are cast to Href, as elsewhere: Expo writes the
// types of the routes into an untracked file when the development server runs, and a plain path compiles only while that file lists it.
export default function DataRoute() {
  const router = useRouter()
  return (
    <HomeScreen
      onPreview={() => router.push('/form-preview' as Href)}
      onOpenScreen={(id) => router.push(('/loading/' + id) as Href)}
    />
  )
}
