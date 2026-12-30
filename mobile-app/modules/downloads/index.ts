import { requireOptionalNativeModule } from 'expo'

interface Downloads {
  /** False on Android 9 and older. */
  available: boolean
  save: (uri: string, name: string, mimeType: string) => Promise<void>
}

/** Null on the iPhone (its share sheet has "Save to Files") and in the browser. */
export default requireOptionalNativeModule<Downloads>('QuireeDownloads')
