import defaultTheme from 'tailwindcss/defaultTheme';
import forms from '@tailwindcss/forms';

/** @type {import('tailwindcss').Config} */
// Force full Tailwind recompile to pick up new React files
export default {
    content: [
        './vendor/laravel/framework/src/Illuminate/Pagination/resources/views/*.blade.php',
        './storage/framework/views/*.php',
        './resources/views/**/*.blade.php',
        './resources/js/**/*.jsx',
    ],

    theme: {
        extend: {
            // Lunar Vape: ink neutrals from the logo's night backdrop,
            // cyan (wordmark neon) = actions, magenta (moon) = discounts only
            colors: {
                'dark': '#101118',
                'deep': '#0B0C12',
                'surface': '#161722',
                'raised': '#1E2030',
                'border': '#262838',
                'primary': '#4FD8EB',
                'primary-hover': '#7BE3F1',
                'on-primary': '#061317',
                'accent': '#E255C4',
                'text-primary': '#ECEEF5',
                'text-secondary': '#A3A7B8',
                'text-muted': '#7C8196',
            },
            fontFamily: {
                sans: ['Inter', ...defaultTheme.fontFamily.sans],
                mono: ['"JetBrains Mono"', ...defaultTheme.fontFamily.mono],
            },
            transitionTimingFunction: {
                DEFAULT: 'cubic-bezier(0.22, 1, 0.36, 1)',
            },
            keyframes: {
                'slide-in-right': {
                    '0%': { transform: 'translateX(100%)', opacity: '0' },
                    '100%': { transform: 'translateX(0)', opacity: '1' },
                },
                'bar-grow': {
                    '0%': { transform: 'scaleY(0)' },
                },
                'fade-in': {
                    '0%': { opacity: '0' },
                },
            },
            animation: {
                'slide-in-right': 'slide-in-right 0.4s ease-out forwards',
                'bar-grow': 'bar-grow 0.3s cubic-bezier(0.22, 1, 0.36, 1) both',
                'fade-in': 'fade-in 0.3s ease-out both',
            }
        },
    },

    plugins: [forms],
};
