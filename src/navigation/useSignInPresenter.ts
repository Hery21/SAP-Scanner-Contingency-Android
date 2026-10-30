import { usePathname, useRouter, type Href } from 'expo-router'
import { useEffect, useState } from 'react'
import type { SignInPresenter } from '../auth/authController'
import { createPathStore, createSignInPresenter } from './signInPresenter'

// The presenter of the sign-in modal over expo-router. It is made once and is the same on every render. The path that the
// router reports is copied into a store, so that close() can see whether the sign-in route is still on screen.
export function useSignInPresenter(): SignInPresenter {
  const router = useRouter()
  const pathname = usePathname()
  const [paths] = useState(() => createPathStore(pathname))
  const [presenter] = useState(() =>
    createSignInPresenter({
      paths,
      push: (path) => router.push(path as Href),
      back: () => router.back(),
    }),
  )
  useEffect(() => {
    paths.set(pathname)
  }, [paths, pathname])
  return presenter
}
