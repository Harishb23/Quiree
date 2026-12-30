import { Platform } from 'react-native'
import * as ImagePicker from 'expo-image-picker'
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator'
import { File } from 'expo-file-system'
import type { UploadFile } from '@/api/client'

export const MAX_IMAGE_MB = 5
const MAX_EDGE = 1600
const QUALITY = 0.85

export type ImageSource = 'camera' | 'gallery'

interface PickOptions {
  source?: ImageSource
  /** How many pictures may be chosen (gallery only). */
  limit?: number
  /** Lets the user crop to this shape after choosing (single picture only). */
  aspect?: [number, number]
  maxMb?: number
}

/**
 * Opens the camera or gallery and returns pictures ready to upload: sized down to at most 1600px, in a format the
 * server accepts (iPhone HEIC photos become JPEG). Empty when the user cancelled.
 */
export async function pickImages({ source = 'gallery', limit = 1, aspect, maxMb = MAX_IMAGE_MB }: PickOptions = {}): Promise<UploadFile[]> {
  if (source === 'camera') {
    const permission = await ImagePicker.requestCameraPermissionsAsync()
    if (!permission.granted) throw new Error('Allow camera access in your phone’s settings to take a photo.')
  }
  const crop = aspect ? { allowsEditing: true, aspect } : {}
  const result =
    source === 'camera'
      ? await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], ...crop })
      : await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ['images'],
          ...(limit > 1 ? { allowsMultipleSelection: true, selectionLimit: limit, orderedSelection: true } : crop),
        })
  if (result.canceled) return []
  const files: UploadFile[] = []
  for (const asset of result.assets.slice(0, limit)) files.push(await prepare(asset, maxMb))
  return files
}

async function prepare(asset: ImagePicker.ImagePickerAsset, maxMb: number): Promise<UploadFile> {
  // PNG and WebP may be logos with a see-through background, so they stay PNG; photos become JPEG.
  const keepAlpha = /png|webp/i.test(asset.mimeType ?? asset.uri.split('.').pop() ?? '')
  let file = await render(asset, keepAlpha ? SaveFormat.PNG : SaveFormat.JPEG)
  if (keepAlpha && (await sizeMb(file.uri)) > maxMb) file = await render(asset, SaveFormat.JPEG)
  if ((await sizeMb(file.uri)) > maxMb) throw new Error(`That picture is too large. Choose one under ${maxMb} MB.`)
  return file
}

async function render(asset: ImagePicker.ImagePickerAsset, format: SaveFormat): Promise<UploadFile> {
  const context = ImageManipulator.manipulate(asset.uri)
  const edge = Math.max(asset.width, asset.height)
  if (edge > MAX_EDGE) context.resize(asset.width >= asset.height ? { width: MAX_EDGE } : { height: MAX_EDGE })
  let saved
  try {
    saved = await (await context.renderAsync()).saveAsync({ format, compress: QUALITY })
  } catch {
    throw new Error('That file couldn’t be opened as a picture. Choose a JPG, PNG or WEBP image.')
  }
  const ext = format === SaveFormat.PNG ? 'png' : 'jpg'
  const base = (asset.fileName ?? 'photo').replace(/\.[^.]+$/, '').replace(/[^\w-]+/g, '-') || 'photo'
  return { uri: saved.uri, name: `${base}.${ext}`, type: ext === 'png' ? 'image/png' : 'image/jpeg' }
}

async function sizeMb(uri: string): Promise<number> {
  const bytes = Platform.OS === 'web' ? (await (await fetch(uri)).blob()).size : (new File(uri).size ?? 0)
  return bytes / 1024 / 1024
}
