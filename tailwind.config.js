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
            colors: {
                'dark': '#070C1A',
                'surface': '#0C1430',
                'border': '#17224A',
                'primary': '#7C3AED',
                'primary-hover': '#9A5BFF',
                'accent': '#22D3EE',
                'text-primary': '#E9EEFF',
                'text-secondary': '#AAB3D6',
            },
            fontFamily: {
                sans: ['Inter', ...defaultTheme.fontFamily.sans],
            },
            keyframes: {
                'slide-in-right': {
                    '0%': { transform: 'translateX(100%)', opacity: '0' },
                    '100%': { transform: 'translateX(0)', opacity: '1' },
                }
            },
            animation: {
                'slide-in-right': 'slide-in-right 0.4s ease-out forwards',
            }
        },
    },

    plugins: [forms],
};
