/**
 * Demo data for Julia until real profiles exist (onboarding M4, wardrobe M5, outfits M7).
 * Only colours, ids and numbers live here; every visible text is in the i18n files.
 */
import type { Undertone } from '@/scanner/engine';

export const DEMO_NAME = 'Julia';
export const DEMO_UNDERTONE: Undertone = 'cool';

export const OCCASIONS = [
  { id: 'Court', icon: '⚖️' },
  { id: 'Work', icon: '💼' },
  { id: 'Meeting', icon: '☕' },
  { id: 'Theatre', icon: '🎭' },
  { id: 'Date', icon: '❤️' },
  { id: 'Sport', icon: '🏃' },
] as const;
export type Occasion = (typeof OCCASIONS)[number]['id'];

/** Outfit colours per occasion: [top, bottom, ...piece swatches]. Texts: looks.<id>. */
export const LOOK_COLORS: Record<Occasion, { top: string; bottom: string; pieces: string[] }> = {
  Court: { top: '#33406b', bottom: '#33406b', pieces: ['#33406b', '#F2ECE4', '#E9E3DA', '#2a2a2a'] },
  Work: { top: '#7F9CB8', bottom: '#2B203B', pieces: ['#7F9CB8', '#2B203B', '#CFC4BC', '#3B3240'] },
  Meeting: { top: '#B48CA8', bottom: '#5E6478', pieces: ['#B48CA8', '#5E6478', '#4B3A69', '#2B203B'] },
  Theatre: { top: '#5B3A6E', bottom: '#5B3A6E', pieces: ['#5B3A6E', '#2B203B', '#C8C8D0', '#2a2a2a'] },
  Date: { top: '#B87A95', bottom: '#B87A95', pieces: ['#B87A95', '#E8DDE6', '#D6D6DC', '#4B3A69'] },
  Sport: { top: '#7D5BA6', bottom: '#2B203B', pieces: ['#7D5BA6', '#2B203B', '#C9C2D6', '#F4F2F0'] },
};

export const SHADES = [
  { id: 'plum', color: '#5B3A6E' },
  { id: 'dustyBlue', color: '#7F9CB8' },
  { id: 'mauve', color: '#B48CA8' },
  { id: 'navyInk', color: '#33406b' },
  { id: 'roseSmoke', color: '#B87A95' },
  { id: 'lavenderGrey', color: '#A9A3C2' },
  { id: 'sageMist', color: '#9FB3A8' },
  { id: 'softIvory', color: '#EFE8DE' },
] as const;

export const AVOID_COLORS = ['#E07B2E', '#C9A227', '#9A6A35', '#1C1C1C'];

export const FASHION_DNA = [
  { id: 'classic', pct: 82 },
  { id: 'minimal', pct: 68 },
  { id: 'romantic', pct: 46 },
  { id: 'bold', pct: 21 },
] as const;

export const CATEGORIES = ['All', 'Jackets', 'Shoes', 'Dresses', 'Pants', 'Accessories'] as const;
export type Category = Exclude<(typeof CATEGORIES)[number], 'All'>;

export interface WardrobeItem {
  /** Item name as the user named it (user data, not UI text). */
  name: string;
  category: Category;
  color: string;
  bg: string;
  /** Times worn; 0 + unused = not worn in 90 days. */
  worn: number;
  unused: boolean;
}

export const WARDROBE: WardrobeItem[] = [
  { name: 'Belted wool trench', category: 'Jackets', color: '#CFC4BC', bg: '#F2EDE7', worn: 18, unused: false },
  { name: 'Ink cropped blazer', category: 'Jackets', color: '#2B203B', bg: '#ECE7F0', worn: 26, unused: false },
  { name: 'Plum leather jacket', category: 'Jackets', color: '#5B3A6E', bg: '#F2ECF4', worn: 0, unused: true },
  { name: 'Classic suede pumps', category: 'Shoes', color: '#2a2a2a', bg: '#EFECE8', worn: 31, unused: false },
  { name: 'Mauve loafers', category: 'Shoes', color: '#B48CA8', bg: '#F5EEF3', worn: 9, unused: false },
  { name: 'Ivory trainers', category: 'Shoes', color: '#E4DFD8', bg: '#F5F2EE', worn: 40, unused: false },
  { name: 'Velvet wrap midi', category: 'Dresses', color: '#5B3A6E', bg: '#F2ECF3', worn: 4, unused: false },
  { name: 'Rose silk slip', category: 'Dresses', color: '#B87A95', bg: '#F7EEF1', worn: 0, unused: true },
  { name: 'Dusty blue shirt dress', category: 'Dresses', color: '#7F9CB8', bg: '#EDF1F5', worn: 7, unused: false },
  { name: 'High-waist trousers', category: 'Pants', color: '#2B203B', bg: '#EEEAF1', worn: 22, unused: false },
  { name: 'Wide-leg linen', category: 'Pants', color: '#D9D2C8', bg: '#F6F2EC', worn: 0, unused: true },
  { name: 'Slate cigarette pants', category: 'Pants', color: '#5E6478', bg: '#EEF0F3', worn: 12, unused: false },
  { name: 'Structured tote', category: 'Accessories', color: '#4B3A69', bg: '#F0ECF4', worn: 50, unused: false },
  { name: 'Champagne clutch', category: 'Accessories', color: '#D6C3A5', bg: '#F7F2EA', worn: 3, unused: false },
];

export const PROFILE_STATS = { outfits: 148, outfitsDelta: 12, saved: 640, unused: 7 } as const;
export const SPARK = [30, 55, 40, 70, 48, 85, 62, 90, 58, 76, 95, 68];
export const FAVOURITE_COLORS = [
  { id: 'plum', color: '#5B3A6E' },
  { id: 'dustyBlue', color: '#7F9CB8' },
  { id: 'mauve', color: '#B48CA8' },
  { id: 'champagne', color: '#D6C3A5' },
] as const;

export const TRY_ON_SCORE = 87;

export function greetingKey(hour: number): 'morning' | 'afternoon' | 'evening' {
  return hour < 12 ? 'morning' : hour < 18 ? 'afternoon' : 'evening';
}
