import { usePathname, useRouter, type Href } from 'expo-router'
import { useEffect, useState } from 'react'
import type { LogInPresenter } from '../auth/authController'
import { createPathStore, createLogInPresenter } from './logInPresenter'

// The presenter of the log-in modal over expo-router. It is made once and is the same on every render. The path that the
// router reports is copied into a store, so that close() can see whether the log-in route is still on screen.
export function useLogInPresenter(): LogInPresenter {
  const router = useRouter()
  const pathname = usePathname()
  const [paths] = useState(() => createPathStore(pathname))
  const [presenter] = useState(() =>
    createLogInPresenter({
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
