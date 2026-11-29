import type { Mode } from '@/scanner/engine';

/** Sample labels from the prototype. Names are translated (scanner.samples.<mode>[i]); label text is data. */
export const SAMPLE_TEXTS: Record<Mode, readonly [string, string]> = {
  cosmetics: [
    'Aqua, Cyclopentasiloxane, Alcohol Denat., Isopropyl Myristate, Glycerin, Titanium Dioxide, Parfum, Linalool, Limonene, Dimethicone, Methylparaben, Tocopherol, CI 77491',
    'Aqua, Zinc Oxide, Squalane, Niacinamide, Glycerin, Sodium Hyaluronate, Panthenol, Ceramide NP, Allantoin, Tocopherol, CI 77492',
  ],
  fabrics: ['60% Acrylic, 30% Wool, 10% Polyamide', '70% Lyocell, 30% Linen'],
};
