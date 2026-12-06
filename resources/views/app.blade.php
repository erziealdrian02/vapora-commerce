<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">

        <title inertia>{{ config('app.name', 'Lunar Vape') }}</title>

        <!-- LUNAR brand: favicon and browser colour (files in public/assets/logos, see resources/js/config/brand.js) -->
        <link rel="icon" href="/assets/logos/favicon.svg" type="image/svg+xml">
        <meta name="theme-color" content="#101118">

        <!-- Boot splash: shown until React mounts (removed in app.jsx). Icon on desktop, stacked logo on phones. -->
        <style>
            #lunar-splash { position: fixed; inset: 0; z-index: 9999; display: flex; align-items: center; justify-content: center; background: #101118; transition: opacity .3s ease; }
            #lunar-splash.is-done { opacity: 0; pointer-events: none; }
            #lunar-splash img { display: block; }
            #lunar-splash .splash-icon { width: 88px; height: 88px; }
            #lunar-splash .splash-stacked { display: none; width: min(72vw, 300px); height: auto; }
            @media (max-width: 639px) {
                #lunar-splash .splash-icon { display: none; }
                #lunar-splash .splash-stacked { display: block; }
            }
            @media print { #lunar-splash { display: none !important; } }
        </style>

        <!-- Fonts -->
        <link rel="preconnect" href="https://fonts.bunny.net">
        <link href="https://fonts.bunny.net/css?family=figtree:400,500,600&display=swap" rel="stylesheet" />

        <!-- Scripts -->
        @routes
        @viteReactRefresh
        @vite(['resources/js/app.jsx', "resources/js/Pages/{$page['component']}.jsx"])
        @inertiaHead
    </head>
    <body class="font-sans antialiased">
        <div id="lunar-splash" aria-hidden="true">
            <img class="splash-icon" src="/assets/logos/lunar-icon.svg" width="88" height="88" alt="">
            <img class="splash-stacked" src="/assets/logos/lunar-stacked.svg" width="1274" height="700" alt="">
        </div>
        @inertia
    </body>
</html>
