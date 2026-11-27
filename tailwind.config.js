/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        darkSidebar: {
          DEFAULT: '#141518',
          card: '#1e2025',
          hover: '#272a31',
          border: '#2e323b',
          muted: '#8e94a0'
        },
        pastel: {
          yellow: {
            bg: '#FEEF72',
            light: '#FFF9D2',
            dark: '#854D0E',
            text: '#1C1917',
          },
          pink: {
            bg: '#F7C6D9',
            light: '#FDEBF2',
            dark: '#9D174D',
            text: '#1C1917',
          },
          green: {
            bg: '#C1E788',
            light: '#EBF8D5',
            dark: '#365314',
            text: '#1C1917',
          },
          blue: {
            bg: '#B8D8F8',
            light: '#E5F1FC',
            dark: '#1E3A8A',
            text: '#1C1917',
          },
          purple: {
            bg: '#DDC9F9',
            light: '#F4EDFD',
            dark: '#581C87',
            text: '#1C1917',
          }
        },
        brand: {
          pink: '#F43F85',
          rose: '#FB7185',
          dark: '#0F172A',
        }
      },
      fontFamily: {
        heading: ['Montserrat', 'system-ui', '-apple-system', 'sans-serif'],
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        galyon: ['Galyon', 'Montserrat', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      borderRadius: {
        '3xl': '1.5rem',
        '4xl': '2rem',
      },
      boxShadow: {
        'soft': '0 10px 25px -5px rgba(0, 0, 0, 0.05), 0 8px 10px -6px rgba(0, 0, 0, 0.01)',
        'card': '0 4px 20px -2px rgba(0, 0, 0, 0.06)',
        'hover': '0 14px 28px rgba(0,0,0,0.08), 0 10px 10px rgba(0,0,0,0.04)',
        'a4': '0 15px 35px -5px rgba(0, 0, 0, 0.12), 0 0 0 1px rgba(0, 0, 0, 0.05)',
      }
    },
  },
  plugins: [],
}
