import { requireOptionalNativeModule } from 'expo'

/** What the widget shows at the moment. `placed` counts how often it is on the home screen. */
export interface HomeWidget {
  placed: number
  code: string | null
  title: string | null
  link: string | null
}

interface HomeScreen {
  /** False on Android 7 and with the few home screens that don't take part. */
  canAddWidget: () => boolean
  widget: () => HomeWidget
  /** `picture` is a PNG file on this phone, `link` what a tap on the widget opens. */
  setWidget: (picture: string, code: string, title: string, link: string) => Promise<void>
  /** The phone asks the person before it is really added. */
  addWidget: () => Promise<boolean>
  clearWidget: () => Promise<void>
  /** False on Android 7 and with the few home screens that don't take part. */
  canAddIcon: () => boolean
  /** An icon that opens `link`. `picture` is a file on this phone; without one it is the app's own icon. The phone asks first. */
  addIcon: (id: string, name: string, link: string, picture: string | null) => Promise<boolean>
}

/** Null on the iPhone and in the browser. */
export default requireOptionalNativeModule<HomeScreen>('QuireeHomeScreen')
