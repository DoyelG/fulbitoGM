import type { Role } from '@fulbito/types'
import { normalizeRoles } from './roles'
import {
  applyActionCode,
  confirmPasswordReset,
  createUserWithEmailAndPassword,
  deleteUser as firebaseDeleteUser,
  onAuthStateChanged as firebaseOnAuthStateChanged,
  signOut as firebaseSignOut,
  getAuth,
  GoogleAuthProvider,
  reauthenticateWithPopup,
  signInWithEmailAndPassword,
  signInWithPopup,
  signInWithCredential,
  type User as FirebaseUser,
  verifyPasswordResetCode,
} from 'firebase/auth'
import { getFunctions, httpsCallable } from 'firebase/functions'
import { deleteDoc, doc, getDoc, getFirestore, setDoc, Timestamp } from 'firebase/firestore'
import { getMyTournaments, leaveTournament } from './tournaments'

function sendAuthEmail(
  name: 'sendVerificationEmail' | 'sendPasswordReset',
  data?: { email: string },
): Promise<unknown> {
  return httpsCallable(getFunctions(), name)(data)
}

export class AccountDeletionError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'AccountDeletionError'
    Object.setPrototypeOf(this, new.target.prototype)
  }
}

export type AppUser = {
  uid: string
  email: string
  emailVerified: boolean
  role: Role[]
  linkedPlayerId?: string
}

async function getUserProfile(uid: string): Promise<Pick<AppUser, 'role' | 'linkedPlayerId'>> {
  const db = getFirestore()
  const snap = await getDoc(doc(db, 'users', uid))
  const { role, linkedPlayerId } = snap.data() ?? {}
  return {
    role: normalizeRoles(role),
    linkedPlayerId: linkedPlayerId ?? undefined,
  }
}

async function ensureUserDoc(uid: string, email: string): Promise<void> {
  const db = getFirestore()
  const userRef = doc(db, 'users', uid)
  const snap = await getDoc(userRef)
  if (!snap.exists()) {
    const now = Timestamp.now()
    await setDoc(userRef, { email, role: ['USER'], createdAt: now, updatedAt: now })
  }
}

export async function signIn(email: string, password: string): Promise<AppUser> {
  const auth = getAuth()
  const cred = await signInWithEmailAndPassword(auth, email, password)
  const profile = await getUserProfile(cred.user.uid)
  return { uid: cred.user.uid, email: cred.user.email!, emailVerified: cred.user.emailVerified, ...profile }
}

export async function register(email: string, password: string): Promise<AppUser> {
  const auth = getAuth()
  const db = getFirestore()
  const cred = await createUserWithEmailAndPassword(auth, email, password)
  const now = Timestamp.now()
  await setDoc(doc(db, 'users', cred.user.uid), {
    email,
    role: ['USER'],
    createdAt: now,
    updatedAt: now,
  })
  await sendAuthEmail('sendVerificationEmail').catch(() => undefined)
  return { uid: cred.user.uid, email, emailVerified: false, role: ['USER'] }
}

async function toAppUserFromGoogle(user: FirebaseUser): Promise<AppUser> {
  if (!user.email) throw new Error('La cuenta de Google no tiene un email asociado')

  await ensureUserDoc(user.uid, user.email)
  const profile = await getUserProfile(user.uid)
  return { uid: user.uid, email: user.email, emailVerified: user.emailVerified, ...profile }
}

export async function signInWithGoogle(): Promise<AppUser> {
  const cred = await signInWithPopup(getAuth(), new GoogleAuthProvider())
  return toAppUserFromGoogle(cred.user)
}

export async function signInWithGoogleIdToken(idToken: string): Promise<AppUser> {
  const cred = await signInWithCredential(getAuth(), GoogleAuthProvider.credential(idToken))
  return toAppUserFromGoogle(cred.user)
}

export async function signOut(): Promise<void> {
  await firebaseSignOut(getAuth())
}

const RECENT_LOGIN_WINDOW_IN_MS = 5 * 60 * 1000

export async function deleteUser(): Promise<void> {
  const auth = getAuth()
  const user = auth.currentUser
  if (!user) throw new Error('No hay un usuario autenticado')

  if (user.providerData.some((p) => p.providerId === 'google.com')) {
    await reauthenticateWithPopup(user, new GoogleAuthProvider())
  } else if (Date.now() - Date.parse(user.metadata.lastSignInTime ?? '') > RECENT_LOGIN_WINDOW_IN_MS) {
    throw new AccountDeletionError('Volvé a iniciar sesión para eliminar tu cuenta')
  }

  const tournaments = await getMyTournaments(user.uid)
  if (tournaments.some(({ membership }) => membership.role === 'OWNER')) {
    throw new AccountDeletionError('Eliminá los torneos que creaste antes de eliminar tu cuenta')
  }
  for (const { tournament } of tournaments) await leaveTournament(tournament.id, user.uid)

  await deleteDoc(doc(getFirestore(), 'users', user.uid))
  await firebaseDeleteUser(user)
}

export function onAuthStateChanged(callback: (user: AppUser | null) => void): () => void {
  const auth = getAuth()
  return firebaseOnAuthStateChanged(auth, async (firebaseUser: FirebaseUser | null) => {
    if (!firebaseUser) {
      callback(null)
      return
    }
    const profile = await getUserProfile(firebaseUser.uid)
    callback({
      uid: firebaseUser.uid,
      email: firebaseUser.email!,
      emailVerified: firebaseUser.emailVerified,
      ...profile,
    })
  })
}

export async function resendVerificationEmail(): Promise<void> {
  const user = getAuth().currentUser
  if (!user) throw new Error('No hay un usuario autenticado')
  await sendAuthEmail('sendVerificationEmail')
}

export async function reloadCurrentUser(): Promise<AppUser | null> {
  const user = getAuth().currentUser
  if (!user) return null
  await user.reload()
  await user.getIdToken(true)
  const profile = await getUserProfile(user.uid)
  return { uid: user.uid, email: user.email!, emailVerified: user.emailVerified, ...profile }
}

export function isAdmin(user: AppUser | null): boolean {
  return user?.role.includes('ADMIN') ?? false
}

export async function resetPassword(email: string): Promise<void> {
  await sendAuthEmail('sendPasswordReset', { email })
}

export async function confirmEmail(oobCode: string): Promise<void> {
  await applyActionCode(getAuth(), oobCode)
}

export async function checkResetCode(oobCode: string): Promise<string> {
  return verifyPasswordResetCode(getAuth(), oobCode)
}

export async function confirmNewPassword(oobCode: string, password: string): Promise<void> {
  await confirmPasswordReset(getAuth(), oobCode, password)
}
