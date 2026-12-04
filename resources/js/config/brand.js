// LUNAR logo system: the one place that knows where the logo files live.
// To swap the logo later, replace the files in public/assets/logos/ (or change
// the paths below). Components use <BrandLogo>, never these paths directly.
// app.blade.php also links favicon.svg and lunar-icon.svg / lunar-stacked.svg
// for the favicon and the boot splash, because Blade cannot import this file.

const BASE = '/assets/logos';

export const BRAND = {
    name: 'Lunar Vape',
    kana: 'ルナーベイプ',
};

// Per variant: one file per tone, plus the viewBox ratio (width / height)
// so <img> gets correct width/height attributes and the layout never jumps.
//   dark  -> neon version, for dark backgrounds (default)
//   light -> ink version with darker cyan/magenta, for light backgrounds
//   white -> one-colour white, for photos or coloured backgrounds
//   mono  -> one-colour near-black, for print, receipts and PDF exports
export const LOGOS = {
    icon: {
        ratio: 1,
        dark: `${BASE}/lunar-icon.svg`,
        light: `${BASE}/lunar-icon.svg`, // the icon carries its own dark disc
    },
    horizontal: {
        ratio: 1274 / 580,
        dark: `${BASE}/lunar-horizontal.svg`,
        light: `${BASE}/lunar-horizontal-dark.svg`,
        white: `${BASE}/lunar-horizontal-white.svg`,
        mono: `${BASE}/lunar-monochrome.svg`,
    },
    stacked: {
        ratio: 1274 / 700,
        dark: `${BASE}/lunar-stacked.svg`,
        light: `${BASE}/lunar-stacked-dark.svg`,
    },
    emblem: {
        ratio: 1,
        dark: `${BASE}/lunar-emblem.svg`,
        light: `${BASE}/lunar-emblem.svg`,
    },
};

// Rendered height in px for each size.
export const LOGO_HEIGHTS = {
    icon: { sm: 32, md: 40, lg: 64 },
    horizontal: { sm: 28, md: 36, lg: 48 },
    stacked: { sm: 72, md: 104, lg: 136 },
    emblem: { sm: 64, md: 96, lg: 160 },
};
