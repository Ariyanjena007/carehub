/** @type {import('tailwindcss').Config} */
export default {
    darkMode: 'class',
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                primary: '#2563EB', // Medical Blue
                secondary: '#06B6D4', // Cyan
                accent: '#8B5CF6', // Purple (for futuristic touch)
                success: '#10B981',
                warning: '#F59E0B',
                danger: '#EF4444',
                dark: '#1F2937',
                light: '#F3F4F6',
            },
            fontFamily: {
                sans: ['Inter', 'system-ui', 'sans-serif'],
            },
            animation: {
                'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
            },
        },
    },
    plugins: [],
}
