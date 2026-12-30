import { vi } from 'vitest'

// The tested helpers only pass icons along; the real ones need a phone or a browser to load.
vi.mock('@/components/ui/icons', () => new Proxy({}, { get: (_t, name) => (name === 'then' ? undefined : String(name)), has: () => true }))

const store = new Map<string, string>()
vi.mock('@react-native-async-storage/async-storage', () => ({
  default: {
    getItem: async (key: string) => store.get(key) ?? null,
    setItem: async (key: string, value: string) => void store.set(key, value),
    removeItem: async (key: string) => void store.delete(key),
    clear: async () => store.clear(),
    getAllKeys: async () => [...store.keys()],
    multiGet: async (keys: string[]) => keys.map((key) => [key, store.get(key) ?? null]),
    multiRemove: async (keys: string[]) => keys.forEach((key) => store.delete(key)),
  },
}))
