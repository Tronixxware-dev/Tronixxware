// Official Apple finishes for every iPhone model, taken from Apple's
// "Identify your iPhone model" support page. A product that has no colours
// typed into the admin form gets its swatches from here automatically, based
// on the model named in the product title (e.g. "iPhone 14 Pro Max 1TB").
import { parseColors } from './colorSwatches';

const PRO_18 = ['Black', 'Silver', 'Glacier', 'Burgundy'];
const PRO_17 = ['Silver', 'Cosmic Orange', 'Deep Blue'];
const TITANIUM_16 = ['Black Titanium', 'White Titanium', 'Natural Titanium', 'Desert Titanium'];
const TITANIUM_15 = ['Black Titanium', 'White Titanium', 'Blue Titanium', 'Natural Titanium'];
const BASE_16 = ['Black', 'White', 'Pink', 'Teal', 'Ultramarine'];
const BASE_15 = ['Black', 'Blue', 'Green', 'Yellow', 'Pink'];
const PRO_14 = ['Space Black', 'Silver', 'Gold', 'Deep Purple'];
const BASE_14 = ['Midnight', 'Starlight', 'Red', 'Blue', 'Purple', 'Yellow'];
const PRO_13 = ['Graphite', 'Gold', 'Silver', 'Sierra Blue', 'Alpine Green'];
const BASE_13 = ['Midnight', 'Starlight', 'Red', 'Blue', 'Pink', 'Green'];
const PRO_12 = ['Graphite', 'Silver', 'Gold', 'Pacific Blue'];
const BASE_12 = ['Black', 'White', 'Red', 'Green', 'Blue', 'Purple'];
const PRO_11 = ['Midnight Green', 'Space Gray', 'Silver', 'Gold'];
const XS = ['Space Gray', 'Silver', 'Gold'];
const IPHONE_8 = ['Space Gray', 'Silver', 'Gold', 'Red'];
const IPHONE_7 = ['Black', 'Jet Black', 'Silver', 'Gold', 'Rose Gold', 'Red'];
const IPHONE_6S = ['Space Gray', 'Silver', 'Gold', 'Rose Gold'];

// More specific models come first, so "iPhone 14 Pro Max" is never read as a
// plain "iPhone 14". The (?![a-z0-9]) guard stops "iPhone 17" matching "17e".
const m = (pattern) => new RegExp(`^iphone\\s*${pattern}(?![a-z0-9])`);
const IPHONE_COLORS = [
  [m('18\\s*pro(\\s*max)?'), PRO_18],
  [m('duo'), ['Night Sky', 'Star White']],
  [m('17e'), ['Black', 'White', 'Soft Pink']],
  [m('17\\s*pro(\\s*max)?'), PRO_17],
  [m('17'), ['Black', 'White', 'Mist Blue', 'Sage', 'Lavender']],
  [m('air'), ['Space Black', 'Cloud White', 'Light Gold', 'Sky Blue']],
  [m('16e'), ['Black', 'White']],
  [m('16\\s*pro(\\s*max)?'), TITANIUM_16],
  [m('16(\\s*plus)?'), BASE_16],
  [m('15\\s*pro(\\s*max)?'), TITANIUM_15],
  [m('15(\\s*plus)?'), BASE_15],
  [m('14\\s*pro(\\s*max)?'), PRO_14],
  [m('14(\\s*plus)?'), BASE_14],
  [m('se\\s*(3rd\\s*gen(eration)?|3|2022|third)'), ['Midnight', 'Starlight', 'Red']],
  [m('se\\s*(2nd\\s*gen(eration)?|2|2020|second)'), ['White', 'Black', 'Red']],
  [m('se\\s*(1st\\s*gen(eration)?|1|2016|first)'), IPHONE_6S],
  [m('13\\s*pro(\\s*max)?'), PRO_13],
  [m('13(\\s*mini)?'), BASE_13],
  [m('12\\s*pro(\\s*max)?'), PRO_12],
  [m('12(\\s*mini)?'), BASE_12],
  [m('11\\s*pro(\\s*max)?'), PRO_11],
  [m('11'), ['Purple', 'Green', 'Yellow', 'Black', 'White', 'Red']],
  [m('xs(\\s*max)?'), XS],
  [m('xr'), ['Black', 'White', 'Blue', 'Yellow', 'Coral', 'Red']],
  [m('x'), ['Silver', 'Space Gray']],
  [m('8(\\s*plus)?'), IPHONE_8],
  [m('7(\\s*plus)?'), IPHONE_7],
  [m('6s(\\s*plus)?'), IPHONE_6S],
];

// Colours Apple offers for the iPhone named in a product title, or [].
export function appleColorsFor(name) {
  const clean = String(name || '')
    .toLowerCase()
    .replace(/^apple\s+/, '')
    .replace(/[()]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!clean.startsWith('iphone')) return [];
  const hit = IPHONE_COLORS.find(([re]) => re.test(clean));
  return hit ? hit[1] : [];
}

// Colours to show for a product: whatever was typed into the admin form wins;
// otherwise iPhones fall back to Apple's official finishes for that model.
export function getProductColors(product) {
  const typed = parseColors(product.colorOption);
  if (typed.length > 0) return typed;
  return appleColorsFor(product.name);
}
