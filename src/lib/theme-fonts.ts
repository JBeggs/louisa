import { DM_Sans, Inter, Playfair_Display } from 'next/font/google'
import type { Theme } from '@/contexts/theme-config'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' })
const playfair = Playfair_Display({ subsets: ['latin'], variable: '--font-playfair', display: 'swap' })
const dmSans = DM_Sans({ subsets: ['latin'], variable: '--font-dm-sans', display: 'swap' })

export function themeFontClasses(theme: Theme): { htmlVariables: string; bodyClassName: string } {
  switch (theme) {
    case 'township-diner':
      return { htmlVariables: inter.variable, bodyClassName: inter.className }
    case 'modern-plate':
      return { htmlVariables: dmSans.variable, bodyClassName: dmSans.className }
    case 'sunday-lunch':
    default:
      return { htmlVariables: `${inter.variable} ${playfair.variable}`, bodyClassName: inter.className }
  }
}
