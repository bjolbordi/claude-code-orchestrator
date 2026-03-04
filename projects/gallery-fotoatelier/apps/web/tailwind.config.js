const config = {
    content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
    darkMode: 'class',
    theme: {
        extend: {
            fontFamily: {
                syncopate: ['Syncopate', "'Noto Serif Georgian'", 'sans-serif'],
                outfit: ['Outfit', "'Noto Sans Georgian'", 'sans-serif'],
                georgian: ["'Noto Sans Georgian'", 'Outfit', 'sans-serif'],
                'georgian-display': ["'BPG Nino Mtavruli'", "'BPG ExtraSquare'", "'Noto Serif Georgian'", 'sans-serif'],
            },
            keyframes: {
                shimmer: {
                    '0%': { transform: 'translateX(-100%)' },
                    '100%': { transform: 'translateX(100%)' },
                },
            },
            animation: {
                shimmer: 'shimmer 2s infinite',
            },
        },
    },
    plugins: [],
};
export default config;
