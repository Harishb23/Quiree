/**
 * Photos on the home page. All from Unsplash (https://unsplash.com/license: free, also for businesses).
 * The person and the shop are examples only: wherever they appear, the page says "Sample".
 * To use a photo of your own, replace the file in src/assets/photos and keep its name and shape.
 */
import bakeries from '../assets/photos/bakeries.webp'
import beauty from '../assets/photos/beauty.webp'
import clothing from '../assets/photos/clothing.webp'
import coreContact from '../assets/photos/core-contact.webp'
import coreHome from '../assets/photos/core-home.webp'
import coreProfiles from '../assets/photos/core-profiles.webp'
import coreQr from '../assets/photos/core-qr.webp'
import electronics from '../assets/photos/electronics.webp'
import flowerShop from '../assets/photos/flower-shop.webp'
import flowers from '../assets/photos/flowers.webp'
import footwear from '../assets/photos/footwear.webp'
import grocery from '../assets/photos/grocery.webp'
import jewellery from '../assets/photos/jewellery.webp'
import orchid from '../assets/photos/orchid.webp'
import other from '../assets/photos/other.webp'
import person from '../assets/photos/person.webp'
import restaurants from '../assets/photos/restaurants.webp'
import rose from '../assets/photos/rose.webp'
import stepCreate from '../assets/photos/step-create.webp'
import sunflower from '../assets/photos/sunflower.webp'
import table from '../assets/photos/table.webp'
import type { BusinessCategoryKey } from './landingContent'

export const categoryPhotos: Record<BusinessCategoryKey, string> = {
  footwear,
  flowers,
  clothing,
  restaurants,
  jewellery,
  beauty,
  electronics,
  bakeries,
  grocery,
  other,
}

/** In the order of the first four features. */
export const corePhotos = [coreProfiles, coreQr, coreContact, coreHome]

/** In the order of all features on the Features page. */
export const featurePhotos = [...corePhotos, stepCreate, person, other, electronics]

export const contactPhoto = stepCreate

/** In the order of the three steps. */
export const stepPhotos = [stepCreate, flowerShop, coreProfiles]

/** Behind the sign-in pages. Neighbours in this list never look alike. */
export const photoWall = [
  person, coreQr, beauty, clothing, coreContact, jewellery, other, coreHome, footwear, stepCreate, restaurants, coreProfiles,
]

export const samplePhotos = { person, flowerShop, rose, orchid, sunflower, table }
