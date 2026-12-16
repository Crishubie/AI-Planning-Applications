export default {
    content: ['./index.html', './src/**/*.js'],
    darkMode: 'class',
    theme: {
        extend: {
            fontFamily: {
                sans: ['Inter Variable', 'Inter', 'sans-serif'],
                mono: ['JetBrains Mono Variable', 'JetBrains Mono', 'monospace']
            },
            colors: {
                obsidian: '#070B14',
                cockpit: '#0D1322',
                panel: '#121B2E',
                borderline: '#1E2D4A'
            }
        }
    }
};
