import '@/lib/firebase'

import {
  deleteUser as firebaseDeleteUser,
  register as firebaseRegister,
  signIn as firebaseSignIn,
  signOut as firebaseSignOut,
  isAdmin as checkIsAdmin,
  onAuthStateChanged,
  reloadCurrentUser,
  type AppUser,
} from '@fulbito/firebase'
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'

import { cancelAllMatchReminders } from '@/lib/notifications/match-local-reminders'
import { unregisterPushToken } from '@/lib/notifications/push-token'
import { GoogleSignin } from '@react-native-google-signin/google-signin'

type AuthContextValue = {
  user: AppUser | null
  loading: boolean
  isAdmin: boolean
  signIn: (email: string, password: string) => Promise<void>
  register: (email: string, password: string) => Promise<void>
  signOut: () => Promise<void>
  deleteUser: () => Promise<void>
  refreshUser: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function FirebaseAuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const unsub = onAuthStateChanged((appUser) => {
      setUser(appUser)
      setLoading(false)
    })
    return unsub
  }, [])

  const signIn = async (email: string, password: string) => {
    const appUser = await firebaseSignIn(email.trim(), password.trim())
    setUser(appUser)
  }

  const register = async (email: string, password: string) => {
    const appUser = await firebaseRegister(email.trim(), password.trim())
    setUser(appUser)
  }

  const cleanUpNotifications = async () => {
    await cancelAllMatchReminders().catch(() => undefined)
    if (user) await unregisterPushToken(user.uid)
  }

  const signOut = async () => {
    await cleanUpNotifications()
    await firebaseSignOut()
    await GoogleSignin.signOut().catch(() => undefined)
    setUser(null)
  }

  const deleteUser = async () => {
    await cleanUpNotifications()
    await firebaseDeleteUser()
    setUser(null)
  }

  const refreshUser = async () => {
    setUser(await reloadCurrentUser())
  }

  return (
    <AuthContext.Provider
      value={{ user, loading, isAdmin: checkIsAdmin(user), signIn, register, signOut, deleteUser, refreshUser }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useFirebaseAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useFirebaseAuth must be used inside FirebaseAuthProvider')
  return ctx
}
