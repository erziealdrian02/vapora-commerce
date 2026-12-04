import { BRAND, LOGOS, LOGO_HEIGHTS } from '@/config/brand';

/**
 * LUNAR logo. All files are pure SVG (public/assets/logos), paths come from config/brand.js.
 *
 * variant:    'icon' | 'horizontal' | 'stacked' | 'emblem'
 * size:       'sm' | 'md' | 'lg'   (heights in LOGO_HEIGHTS)
 * background: 'dark' | 'light'     picks the neon or the ink version
 * tone:       optional override, 'white' | 'mono' (horizontal only)
 * alt:        pass "" when the logo sits inside a link or next to text that already names the brand
 *
 * Width follows the SVG's own ratio, so the logo is never stretched or cropped.
 * A Tailwind height in className (e.g. "h-10 w-auto") overrides the size.
 */
export default function BrandLogo({
    variant = 'horizontal',
    size = 'md',
    background = 'dark',
    tone,
    alt = BRAND.name,
    className = '',
    ...props
}) {
    const set = LOGOS[variant] ?? LOGOS.horizontal;
    const src = (tone && set[tone]) || set[background] || set.dark;
    const height = (LOGO_HEIGHTS[variant] ?? LOGO_HEIGHTS.horizontal)[size] ?? LOGO_HEIGHTS.horizontal.md;
    const width = Math.round(height * set.ratio);

    return (
        <img
            src={src}
            alt={alt}
            width={width}
            height={height}
            decoding="async"
            draggable={false}
            className={`block max-w-full object-contain shrink-0 select-none ${className}`}
            {...props}
        />
    );
}
