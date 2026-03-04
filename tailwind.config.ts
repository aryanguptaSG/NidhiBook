import type { Config } from 'tailwindcss';

export default {
    content: [
        './renderer/index.html',
        './renderer/src/**/*.{js,ts,jsx,tsx}',
    ],
    theme: {
        extend: {
            fontFamily: {
                sans: ['Inter', 'sans-serif'],
            },
            colors: {
                brand: {
                    50: '#f0fdfa',
                    100: '#ccfbf1',
                    500: '#14b8a6', // default, replaced dynamically if needed
                    600: '#0d9488',
                    900: '#134e4a',
                },
                dark: {
                    100: '#1e293b',
                    200: '#0f172a',
                    300: '#020617',
                }
            }
        },
    },
    plugins: [],
} satisfies Config;
