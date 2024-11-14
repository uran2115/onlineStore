/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                white: '#ffffff', // Biały tło i tekst
                black: '#000000', // Czarny dla ikon i tekstu
                gray: {
                    light: '#f9fafb', // Jasny szary (tło)
                    DEFAULT: '#e5e7eb', // Szary
                    dark: '#6b7280', // Ciemniejszy szary dla tekstu
                },
                primary: {
                    light: '#f3f4f6',   // Jasny szary na tle
                    DEFAULT: '#f9fafb', // Jasny biały szary
                    dark: '#1f2937',    // Ciemny szary/czarny (nagłówki)
                },
                secondary: {
                    light: '#fffbeb',   // Jasny żółty
                    DEFAULT: '#fbbf24', // Żółty (ikony przycisków)
                    dark: '#f59e0b',    // Ciemniejszy żółty
                },
                accent: {
                    light: '#34d399',   // Zielony przycisk
                    DEFAULT: '#10b981', // Zielony akcentowy
                    dark: '#065f46',    // Ciemny zielony
                },
                neutral: {
                    light: '#e5e7eb',   // Neutralny szary dla tła produktów
                    DEFAULT: '#d1d5db', // Szary akcent
                    dark: '#9ca3af',    // Ciemniejszy neutralny szary
                },
                
                background: '#E3E1E8',  // Kolor tła
                cardWhite: '#ffffff',   // Kafle/białe tło
                navbar: '#352F44',      // Kolor nawigacji
                accentNew: '#5C5470',   // Nowy akcent
                navbarhover: '#494356',
                textdrop: '#FAF0E6',
            },
        },
    },
    plugins: [],
}
