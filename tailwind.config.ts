import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#1d1a17',
        muted: '#6c635a',
        line: '#e9e1d6',
        teal: '#0f6b58',
        sand: '#f7f2ea',
        surface: '#fffdf9',
        brand: {
          DEFAULT: '#0f6b58',
          deep: '#0a4a3d',
          soft: '#e4f1ec',
        },
        amber: {
          DEFAULT: '#e0912f',
          soft: '#fdf0dc',
        },
        clay: '#b8503f',
      },
      fontFamily: {
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(29,26,23,0.04), 0 10px 30px -18px rgba(29,26,23,0.35)',
        lift: '0 2px 4px rgba(29,26,23,0.05), 0 18px 40px -20px rgba(29,26,23,0.45)',
      },
      borderRadius: {
        '4xl': '1.75rem',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        shimmer: {
          '0%': { backgroundPosition: '200% 0' },
          '100%': { backgroundPosition: '-200% 0' },
        },
        'pop-in': {
          '0%': { opacity: '0', transform: 'scale(.96)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
      },
      animation: {
        'fade-up': 'fade-up .42s cubic-bezier(.22,.61,.36,1) both',
        'fade-in': 'fade-in .35s ease-out both',
        shimmer: 'shimmer 1.6s linear infinite',
        'pop-in': 'pop-in .3s cubic-bezier(.22,.61,.36,1) both',
      },
    },
  },
  plugins: [],
};

export default config;
