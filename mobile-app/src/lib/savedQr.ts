import { useEffect, useState } from 'react'
import AsyncStorage from '@react-native-async-storage/async-storage'

const KEY = 'quiree.my-qr'

export interface SavedQr {
  url: string
  slug: string
  name: string
}

/** Remembers the owner's QR code on the phone, so it can still be shown without internet. */
export const saveQr = (qr: SavedQr) => void AsyncStorage.setItem(KEY, JSON.stringify(qr)).catch(() => {})

export const clearSavedQr = () => void AsyncStorage.removeItem(KEY).catch(() => {})

async function load(): Promise<SavedQr | null> {
  try {
    const value = JSON.parse((await AsyncStorage.getItem(KEY)) ?? 'null') as SavedQr | null
    return value?.url && value.slug ? value : null
  } catch {
    return null
  }
}

/** The code kept on this phone; with a `slug`, only if it belongs to that profile. */
export function useSavedQr(slug?: string): SavedQr | null {
  const [qr, setQr] = useState<SavedQr | null>(null)
  useEffect(() => {
    void load().then(setQr)
  }, [])
  return qr && (!slug || qr.slug === slug) ? qr : null
}
