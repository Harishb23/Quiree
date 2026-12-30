import homeScreen from '../../modules/home-screen'

/** Empties the QR widget on the phone's home screen when its owner signs out. */
export const clearHomeWidget = () => void homeScreen?.clearWidget().catch(() => {})
