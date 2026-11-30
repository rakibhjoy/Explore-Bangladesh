/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ['class'],
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    container: {
      center: true,
      padding: '1rem',
      screens: {
        '2xl': '1360px',
      },
    },
    extend: {
      colors: {
        forest: {
          DEFAULT: '#123B2A',
          50: '#ECF5F1',
          100: '#D3E8DF',
          200: '#A8D1C0',
          300: '#76B79D',
          400: '#429B7B',
          500: '#16845B',
          600: '#126A49',
          700: '#123B2A',
          800: '#0D2C1F',
          900: '#081D15',
        },
        emeraldBrand: '#16845B',
        warmOrange: {
          DEFAULT: '#F49B38',
          50: '#FEF6EB',
          100: '#FDE8CC',
          200: '#FBD099',
          300: '#F8B666',
          400: '#F49B38',
          500: '#E57F15',
          600: '#C0630D',
        },
        offwhite: '#F7F8F5',
        charcoal: '#202820',
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', '"Hind Siliguri"', '"Noto Sans Bengali"', '"Noto Sans Devanagari"', 'system-ui', 'sans-serif'],
        display: ['"Outfit"', '"Hind Siliguri"', '"Noto Sans Bengali"', 'sans-serif'],
        bengali: ['"Hind Siliguri"', '"Noto Sans Bengali"', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 4px 24px -4px rgba(18, 59, 42, 0.08)',
        card: '0 8px 30px -6px rgba(18, 59, 42, 0.10)',
        float: '0 16px 40px -10px rgba(18, 59, 42, 0.18)',
      },
      borderRadius: {
        xl: '1rem',
        '2xl': '1.25rem',
        '3xl': '1.75rem',
      },
    },
  },
  plugins: [],
};

