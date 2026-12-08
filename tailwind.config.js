/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ivory: '#FAF6F0',
        cream: '#F4ECE1',
        blush: {
          DEFAULT: '#F2DCDC',
          soft: '#F8EBEB',
          deep: '#E6C2C2',
        },
        rose: {
          dusty: '#C48B8E',
          deep: '#A56A6E',
        },
        champagne: {
          DEFAULT: '#C9A96E',
          light: '#DFC694',
          dark: '#A6874E',
        },
        burgundy: {
          DEFAULT: '#5C1E2B',
          deep: '#43121D',
          light: '#7B2D3D',
        },
        charcoal: {
          DEFAULT: '#161414',
          soft: '#221E1E',
          elevated: '#2C2626',
        },
        ink: {
          DEFAULT: '#2B2323',
          muted: '#6E5E5E',
          subtle: '#9A8B8B',
        },
      },
      fontFamily: {
        serif: ['"Playfair Display"', '"Cormorant Garamond"', 'Georgia', 'serif'],
        display: ['"Cormorant Garamond"', '"Playfair Display"', 'Georgia', 'serif'],
        sans: ['"Inter"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 10px 40px -12px rgba(43, 35, 35, 0.08)',
        editorial: '0 24px 60px -18px rgba(43, 35, 35, 0.14)',
        polaroid: '0 16px 36px -10px rgba(43, 35, 35, 0.16), 0 2px 6px rgba(43, 35, 35, 0.06)',
        cinema: '0 30px 90px -20px rgba(0, 0, 0, 0.65)',
      },
      borderRadius: {
        '4xl': '2rem',
      },
      animation: {
        'float-slow': 'floatSlow 9s ease-in-out infinite',
        'pulse-gentle': 'pulseGentle 3.5s ease-in-out infinite',
      },
      keyframes: {
        floatSlow: {
          '0%, 100%': { transform: 'translateY(0px) rotate(0deg)' },
          '50%': { transform: 'translateY(-12px) rotate(2deg)' },
        },
        pulseGentle: {
          '0%, 100%': { transform: 'scale(1)', opacity: '0.88' },
          '50%': { transform: 'scale(1.06)', opacity: '1' },
        },
      },
    },
  },
  plugins: [],
};
