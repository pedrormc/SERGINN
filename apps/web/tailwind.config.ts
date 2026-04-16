import type { Config } from 'tailwindcss'

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        sidebar: '#0d1117',
        'sidebar-hover': '#1a2030',
        'sidebar-active': '#1e2d3d',
        accent: {
          DEFAULT: '#00b37e',
          dim: '#00b37e22',
          text: '#00d68f',
          hover: '#009e6d',
        },
        surface: '#ffffff',
        background: '#f0f2f5',
        border: '#e4e8ed',
        text: {
          primary: '#0d1117',
          secondary: '#5a6478',
          muted: '#8b95a7',
        },
        danger: { DEFAULT: '#e53e3e', bg: '#fff5f5' },
        warning: { DEFAULT: '#d97706', bg: '#fffbeb' },
        success: { DEFAULT: '#059669', bg: '#ecfdf5' },
        info: { DEFAULT: '#2563eb', bg: '#eff6ff' },
      },
      fontFamily: {
        sans: ['DM Sans', 'sans-serif'],
        mono: ['DM Mono', 'monospace'],
      },
      borderRadius: {
        card: '12px',
        input: '8px',
      },
      fontSize: {
        xxs: ['10px', '14px'],
      },
    },
  },
  plugins: [],
} satisfies Config
