/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#f5fbfc',
          100: '#e6f4f6',
          200: '#ccebf0',
          300: '#99d7e1',
          400: '#66c2d1',
          500: '#339eb0',
          600: '#2b8a98',
          700: '#1f6a72',
          800: '#174f58',
          900: '#0f353b',
        },
        neutral: {
          DEFAULT: '#6b7280',
          50: '#fafafa',
          100: '#f3f4f6',
          200: '#e5e7eb',
          300: '#d1d5db',
          400: '#9ca3af',
          500: '#6b7280',
          600: '#4b5563',
          700: '#374151',
          800: '#1f2937',
          900: '#111827',
        }
      },
      borderRadius: {
        xl: '0.75rem'
      }
    },
  },
  plugins: [],
}
