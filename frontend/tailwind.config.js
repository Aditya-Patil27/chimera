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
        // Cyberpunk color palette
        cyber: {
          // Deep midnight blues
          void: '#0a0e17',
          dark: '#0f1419',
          navy: '#141b2d',
          slate: '#1a2332',
          // Neon accents
          cyan: '#00f0ff',
          'cyan-glow': 'rgba(0, 240, 255, 0.5)',
          magenta: '#ff00ff',
          'magenta-glow': 'rgba(255, 0, 255, 0.3)',
          violet: '#7c3aed',
          'violet-glow': 'rgba(124, 58, 237, 0.4)',
          // UI colors
          surface: '#1e2a3a',
          'surface-light': '#243447',
          border: '#2a3a4d',
          'border-glow': 'rgba(0, 240, 255, 0.2)',
          text: {
            primary: '#e2e8f0',
            secondary: '#94a3b8',
            muted: '#64748b',
          },
        },
        // Urgency score colors
        urgency: {
          critical: '#ff3366',
          high: '#ff6b35',
          medium: '#ffc107',
          low: '#00d4aa',
          none: '#4a5568',
        },
        // Council agent colors
        council: {
          drafter: '#3b82f6',
          critic: '#ef4444',
          judge: '#8b5cf6',
        },
        // Legacy brand colors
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
          850: '#18202f',
          900: '#111827',
        }
      },
      borderRadius: {
        xl: '0.75rem',
        '2xl': '1rem',
        '3xl': '1.5rem',
      },
      boxShadow: {
        'glow-cyan': '0 0 20px rgba(0, 240, 255, 0.3), 0 0 40px rgba(0, 240, 255, 0.1)',
        'glow-magenta': '0 0 20px rgba(255, 0, 255, 0.3), 0 0 40px rgba(255, 0, 255, 0.1)',
        'glow-violet': '0 0 20px rgba(124, 58, 237, 0.3), 0 0 40px rgba(124, 58, 237, 0.1)',
        'glass': '0 8px 32px rgba(0, 0, 0, 0.3)',
        'glass-sm': '0 4px 16px rgba(0, 0, 0, 0.2)',
      },
      backdropBlur: {
        xs: '2px',
      },
      animation: {
        'pulse-glow': 'pulse-glow 2s ease-in-out infinite',
        'scan': 'scan 2s linear infinite',
        'flicker': 'flicker 3s ease-in-out infinite',
      },
      keyframes: {
        'pulse-glow': {
          '0%, 100%': { opacity: 1 },
          '50%': { opacity: 0.6 },
        },
        'scan': {
          '0%': { transform: 'translateY(-100%)' },
          '100%': { transform: 'translateY(100%)' },
        },
        'flicker': {
          '0%, 100%': { opacity: 1 },
          '50%': { opacity: 0.95 },
          '52%': { opacity: 1 },
          '54%': { opacity: 0.9 },
          '56%': { opacity: 1 },
        },
      },
      fontFamily: {
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
    },
  },
  plugins: [],
}
