/** @type {import('tailwindcss').Config} */
module.exports = {
    content: [
        './src/**/*.{js,ts,jsx,tsx,mdx}',
    ],
    theme: {
        extend: {
            colors: {
                primary: {
                    50: '#fff5f0',
                    100: '#ffe8db',
                    200: '#ffd0b8',
                    300: '#ffb08a',
                    400: '#ff8a5c',
                    500: '#FF6B35', // Principal
                    600: '#e85a2a',
                    700: '#c4481f',
                    800: '#9f3a1a',
                    900: '#7d2f17',
                },
                secondary: {
                    50: '#e6f1f8',
                    100: '#cce3f1',
                    200: '#99c7e3',
                    300: '#66aad5',
                    400: '#338ec7',
                    500: '#004E89', // Principal
                    600: '#00426f',
                    700: '#003556',
                    800: '#00293e',
                    900: '#001c26',
                },
                accent: {
                    50: '#fef7e6',
                    100: '#fdefc0',
                    200: '#fce399',
                    300: '#fad773',
                    400: '#f9ca4d',
                    500: '#F7931E', // Principal
                    600: '#d67f19',
                    700: '#b36a14',
                    800: '#8f5510',
                    900: '#6c400c',
                },
                success: {
                    500: '#00C896',
                    600: '#00a87d',
                },
                error: {
                    500: '#FF4757',
                    600: '#e63946',
                },
                gray: {
                    50: '#f9fafb',
                    100: '#f3f4f6',
                    200: '#e5e7eb',
                    300: '#d1d5db',
                    400: '#9ca3af',
                    500: '#6b7280',
                    600: '#4b5563',
                    700: '#374151',
                    800: '#1f2937',
                    900: '#111827',
                },
            },
            fontFamily: {
                sans: ['Inter', 'sans-serif'],
                heading: ['Poppins', 'sans-serif'],
            },
            boxShadow: {
                'soft': '0 2px 15px -3px rgba(0, 0, 0, 0.07), 0 10px 20px -2px rgba(0, 0, 0, 0.04)',
                'card': '0 0 0 1px rgba(0, 0, 0, 0.05), 0 2px 8px rgba(0, 0, 0, 0.08)',
            },
            animation: {
                'slide-in': 'slideIn 0.3s ease-out',
                'fade-in': 'fadeIn 0.2s ease-out',
                'pulse-soft': 'pulseSoft 2s infinite',
            },
            keyframes: {
                slideIn: {
                    '0%': { transform: 'translateX(-100%)' },
                    '100%': { transform: 'translateX(0)' },
                },
                fadeIn: {
                    '0%': { opacity: '0' },
                    '100%': { opacity: '1' },
                },
                pulseSoft: {
                    '0%, 100%': { opacity: '1' },
                    '50%': { opacity: '0.7' },
                },
            },
        },
    },
    plugins: [],
};
