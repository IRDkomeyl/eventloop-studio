/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'Vazirmatn', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        persian: ['Vazirmatn', 'Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['Doran', 'Inter', 'Vazirmatn', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', '"Fira Code"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        canvas: 'rgb(var(--bg-canvas) / <alpha-value>)',
        surface: 'rgb(var(--bg-surface) / <alpha-value>)',
        elevated: 'rgb(var(--bg-elevated) / <alpha-value>)',
        codebg: 'rgb(var(--bg-code) / <alpha-value>)',
        ink: 'rgb(var(--text-primary) / <alpha-value>)',
        inkmuted: 'rgb(var(--text-secondary) / <alpha-value>)',
        inkfaint: 'rgb(var(--text-muted) / <alpha-value>)',
        accent: 'rgb(var(--accent-primary) / <alpha-value>)',
        cobalt: 'rgb(var(--accent-secondary) / <alpha-value>)',
        ochre: 'rgb(var(--accent-ochre) / <alpha-value>)',
      },
      opacity: {
        8: '0.08',
        12: '0.12',
        14: '0.14',
        16: '0.16',
        18: '0.18',
        22: '0.22',
        42: '0.42',
        65: '0.65',
        88: '0.88',
        92: '0.92',
      },
      boxShadow: {
        'panel-soft': '0 8px 26px -14px rgba(5, 8, 16, 0.22)',
        'panel-lift': '0 18px 42px -16px rgba(5, 8, 16, 0.34)',
        'accent-ring': '0 0 0 1px rgb(var(--accent-primary) / 0.36), 0 12px 30px -14px rgb(var(--accent-primary) / 0.26)',
        'cobalt-ring': '0 0 0 1px rgb(var(--accent-secondary) / 0.36), 0 12px 30px -14px rgb(var(--accent-secondary) / 0.24)',
      },
    },
  },
  plugins: [],
};
