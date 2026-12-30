import {
  getStorage,
  ref,
  uploadBytes,
  uploadBytesResumable,
  getDownloadURL,
  deleteObject,
  type StorageReference,
  type UploadMetadata,
} from 'firebase/storage'

export const PLAYER_PHOTO_MAX_BYTES = 5 * 1024 * 1024

function uploadCancelable(
  storageRef: StorageReference,
  file: File | Blob,
  metadata: UploadMetadata,
  signal: AbortSignal,
): Promise<void> {
  return new Promise((resolve, reject) => {
    const task = uploadBytesResumable(storageRef, file, metadata)
    const cancel = () => task.cancel()
    signal.addEventListener('abort', cancel, { once: true })
    task.on(
      'state_changed',
      undefined,
      (error) => {
        signal.removeEventListener('abort', cancel)
        reject(error)
      },
      () => {
        signal.removeEventListener('abort', cancel)
        resolve()
      },
    )
  })
}

export async function uploadPlayerPhoto(
  file: File | Blob,
  tournamentId: string,
  playerId: string,
  signal?: AbortSignal,
): Promise<string> {
  const storage = getStorage()
  const storageRef = ref(storage, `players/${tournamentId}/${playerId}.jpg`)
  const metadata = { contentType: file.type.startsWith('image/') ? file.type : 'image/jpeg' }
  if (signal) await uploadCancelable(storageRef, file, metadata, signal)
  else await uploadBytes(storageRef, file, metadata)
  return getDownloadURL(storageRef)
}

export async function deletePlayerPhoto(photoUrl: string): Promise<void> {
  await deleteObject(ref(getStorage(), photoUrl)).catch(() => undefined)
}

export const TOURNAMENT_PHOTO_MAX_BYTES = 5 * 1024 * 1024

export async function uploadTournamentPhoto(file: File | Blob, tournamentId: string): Promise<string> {
  if (!file.type.startsWith('image/')) throw new Error('The tournament photo must be an image')
  if (file.size > TOURNAMENT_PHOTO_MAX_BYTES) throw new Error('The tournament photo must be at most 5 MB')
  const storage = getStorage()
  const fileName = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
  const storageRef = ref(storage, `tournaments/${tournamentId}/${fileName}`)
  await uploadBytes(storageRef, file, { contentType: file.type })
  return getDownloadURL(storageRef)
}

export async function deleteTournamentPhoto(photoUrl: string): Promise<void> {
  const storage = getStorage()
  await deleteObject(ref(storage, photoUrl)).catch(() => undefined)
}
