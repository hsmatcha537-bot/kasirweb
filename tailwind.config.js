/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: '#0A3981',
          primary: '#0A3981',
          light: '#1565C0',
          dark: '#07265B',
          soft: '#E8F1FD',
          accent: '#1976D2',
        },
        surface: {
          bg: '#F5F7FA',
          card: '#FFFFFF',
          border: '#E2E8F0',
          borderDark: '#CBD5E1',
        },
        content: {
          primary: '#1E293B',
          secondary: '#64748B',
          muted: '#94A3B8',
        },
        status: {
          success: '#16A34A',
          successSoft: '#DCFCE7',
          warning: '#F59E0B',
          warningSoft: '#FEF3C7',
          danger: '#EF4444',
          dangerSoft: '#FEE2E2',
        }
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'brand-sm': '0 2px 6px rgba(10, 57, 129, 0.06)',
        'brand-md': '0 4px 12px rgba(10, 57, 129, 0.08)',
        'brand-lg': '0 8px 24px rgba(10, 57, 129, 0.12)',
      }
    },
  },
  plugins: [],
}
