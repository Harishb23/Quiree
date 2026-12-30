import { createElement } from 'react'
import { Briefcase, CakeSlice, Flower2, Footprints, Gem, GraduationCap, Scissors, Shirt, ShoppingBasket, Smartphone, Sofa, Stethoscope, Store, Utensils, type LucideIcon } from './icons'

const icons: Record<string, LucideIcon> = {
  footprints: Footprints,
  'flower-2': Flower2,
  shirt: Shirt,
  utensils: Utensils,
  'cake-slice': CakeSlice,
  gem: Gem,
  scissors: Scissors,
  smartphone: Smartphone,
  'shopping-basket': ShoppingBasket,
  sofa: Sofa,
  stethoscope: Stethoscope,
  'graduation-cap': GraduationCap,
  briefcase: Briefcase,
}

/** Icon of a business category, by the name the API sends. */
export const categoryIcon = (name: string | null | undefined): LucideIcon => icons[name ?? ''] ?? Store

export const CategoryIcon = ({ name, size, color }: { name: string | null | undefined; size: number; color: string }) => createElement(categoryIcon(name), { size, color })
