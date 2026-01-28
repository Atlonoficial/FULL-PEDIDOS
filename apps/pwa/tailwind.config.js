/** @type {import('tailwindcss').Config} */
module.exports = {
    content: [
        './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
        './src/components/**/*.{js,ts,jsx,tsx,mdx}',
        './src/app/**/*.{js,ts,jsx,tsx,mdx}',
    ],
    theme: {
        extend: {
            colors: {
                // Cores dinâmicas - serão sobrescritas via CSS variables
                primary: {
                    50: 'var(--primary-50, #FFF5F0)',
                    100: 'var(--primary-100, #FFE6D9)',
                    200: 'var(--primary-200, #FFCDB3)',
                    300: 'var(--primary-300, #FFB18D)',
                    400: 'var(--primary-400, #FF9567)',
                    500: 'var(--primary-500, #FF6B35)',
                    600: 'var(--primary-600, #E55A2B)',
                    700: 'var(--primary-700, #CC4A21)',
                    800: 'var(--primary-800, #B33917)',
                    900: 'var(--primary-900, #99290D)',
                },
                secondary: {
                    500: 'var(--secondary-500, #004E89)',
                },
                accent: {
                    500: 'var(--accent-500, #F7931E)',
                },
            },
            fontFamily: {
                sans: ['var(--font-family, Inter)', 'system-ui', 'sans-serif'],
            },
        },
    },
    plugins: [],
};
