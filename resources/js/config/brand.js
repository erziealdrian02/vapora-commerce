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

// Store contact and location: About, Contact and the storefront footer read these.
// TODO(data asli): every value marked TODO is a placeholder. The map pin (lat/lng)
// must be the same place as `address`.
export const STORE = {
    name: 'Lunar Vape Jakarta', // TODO: real store name
    address: 'Jakarta Pusat, DKI Jakarta', // TODO: full street address
    lat: -6.1754, // TODO: the store's own pin (now central Jakarta)
    lng: 106.8272,
    hours: 'Setiap hari, 10.00–22.00', // TODO: real opening hours
    instagram: 'lunarvape.citraindah', // TODO: real handle, without @
    whatsapp: '', // TODO: number as 62812xxxxxxx; empty = WhatsApp button disabled
    email: 'halo@lunarvape.id', // TODO: real email
};

export const storeLinks = {
    instagram: `https://www.instagram.com/${STORE.instagram}/`,
    whatsapp: STORE.whatsapp ? `https://wa.me/${STORE.whatsapp}` : null,
    directions: `https://www.google.com/maps/dir/?api=1&destination=${STORE.lat},${STORE.lng}`,
    mapEmbed: `https://maps.google.com/maps?q=${STORE.lat},${STORE.lng}&z=16&output=embed`,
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
