/** Video player inside a profile (browser version). */
export function EmbedFrame({ uri, title }: { uri: string; title: string }) {
  return (
    <iframe
      src={uri}
      title={title}
      loading="lazy"
      allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen"
      referrerPolicy="strict-origin-when-cross-origin"
      style={{ width: '100%', height: '100%', border: 0 }}
    />
  )
}
