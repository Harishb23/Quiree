import { useState } from 'react'
import { Platform, View } from 'react-native'
import { Button } from '@/components/ui/Button'
import { TextField } from '@/components/ui/Field'
import { Navigation } from '@/components/ui/icons'
import { useUi } from '@/context/UiContext'
import { currentPlace } from '@/lib/position'
import { Section, type StepProps } from './parts'

/** Typed text → number. Empty means "not set"; anything unreadable becomes NaN so it is reported as a mistake. */
const parse = (text: string): number | null => (text.trim() ? Number(text.trim().replace(',', '.')) : null)

export function AddressStep({ form, set, errors }: StepProps) {
  const ui = useUi()
  const [locating, setLocating] = useState(false)
  // Kept as typed, so a half-written "13." or "-" isn't thrown away.
  const [lat, setLat] = useState(form.latitude == null ? '' : String(form.latitude))
  const [lng, setLng] = useState(form.longitude == null ? '' : String(form.longitude))
  const text = (key: 'addressLine1' | 'addressLine2' | 'city' | 'state' | 'country' | 'postalCode') => ({ value: form[key] ?? '', error: errors[key], onChangeText: (v: string) => set({ [key]: v }) })

  async function locate() {
    setLocating(true)
    try {
      const place = await currentPlace()
      if (place === 'denied') {
        ui.toast.error('Allow location access to use this, or type the coordinates yourself.')
        return
      }
      // Can be kilometres off and would send customers to the wrong street.
      if (place === 'rough' || (place.accuracy ?? 0) > 500) {
        ui.toast.error('Your phone only shared a rough position. Allow precise location for Quiree, or type the coordinates yourself.')
        return
      }
      const latitude = Number(place.latitude.toFixed(6))
      const longitude = Number(place.longitude.toFixed(6))
      setLat(String(latitude))
      setLng(String(longitude))
      set({ latitude, longitude })
      ui.toast.success('Location added.')
    } catch {
      ui.toast.error('We couldn’t find your location. Turn on location services, or type the coordinates yourself.')
    } finally {
      setLocating(false)
    }
  }

  const number = { keyboardType: Platform.OS === 'ios' ? 'numbers-and-punctuation' : 'numeric', maxLength: 14 } as const
  return (
    <>
      <Section title="Business address" subtitle="Where customers can find you. Shown with a “Get directions” button.">
        <TextField label="Address line 1" maxLength={200} placeholder="Shop no., building, street" autoComplete="street-address" {...text('addressLine1')} />
        <TextField label="Address line 2" maxLength={200} placeholder="Area, landmark (optional)" {...text('addressLine2')} />
        <TextField label="City" maxLength={100} hint="Needed before your page can go online." {...text('city')} />
        <TextField label="State" maxLength={100} {...text('state')} />
        <View style={{ flexDirection: 'row', gap: 12 }}>
          <TextField label="Country" maxLength={100} style={{ flex: 1.3 }} {...text('country')} />
          <TextField label="Postal code" maxLength={20} style={{ flex: 1 }} {...text('postalCode')} />
        </View>
        <TextField
          label="Google Maps link"
          placeholder="maps.app.goo.gl/…"
          hint="Open your shop in Google Maps → Share → Copy link. Used for the “Get directions” button."
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="url"
          value={form.mapsUrl ?? ''}
          error={errors.mapsUrl}
          onChangeText={(mapsUrl) => set({ mapsUrl })}
        />
      </Section>
      <Section title="Map coordinates (optional)" subtitle="Pin your exact location. Use this while you’re at the shop.">
        <Button variant="secondary" icon={Navigation} loading={locating} onPress={() => void locate()}>
          Use my current location
        </Button>
        <View style={{ flexDirection: 'row', gap: 12 }}>
          <TextField
            label="Latitude"
            placeholder="13.0827"
            style={{ flex: 1 }}
            {...number}
            value={lat}
            error={errors.latitude}
            onChangeText={(v) => {
              setLat(v)
              set({ latitude: parse(v) })
            }}
          />
          <TextField
            label="Longitude"
            placeholder="80.2707"
            style={{ flex: 1 }}
            {...number}
            value={lng}
            error={errors.longitude}
            onChangeText={(v) => {
              setLng(v)
              set({ longitude: parse(v) })
            }}
          />
        </View>
      </Section>
    </>
  )
}
