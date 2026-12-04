import '../css/app.css';
import './bootstrap';

import { createInertiaApp } from '@inertiajs/react';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';
import { createRoot } from 'react-dom/client';
import { CartProvider } from './Contexts/CartContext';
import { AlertProvider } from './Contexts/AlertContext';
import { BRAND } from './config/brand';

const appName = import.meta.env.VITE_APP_NAME || BRAND.name;

createInertiaApp({
    title: (title) => `${title} - ${appName}`,
    resolve: (name) =>
        resolvePageComponent(
            `./Pages/${name}.jsx`,
            import.meta.glob('./Pages/**/*.jsx'),
        ),
    setup({ el, App, props }) {
        const root = createRoot(el);

        root.render(
            <AlertProvider>
                <CartProvider>
                    <App {...props} />
                </CartProvider>
            </AlertProvider>
        );

        // Fade out the boot splash from app.blade.php once React has mounted.
        const splash = document.getElementById('lunar-splash');
        if (splash) {
            requestAnimationFrame(() => {
                splash.classList.add('is-done');
                setTimeout(() => splash.remove(), 300);
            });
        }
    },
    progress: {
        color: '#4FD8EB',
    },
});
