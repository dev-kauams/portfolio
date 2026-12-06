/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        mono: ['"JetBrains Mono"', '"Fira Code"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        crt: {
          bg: 'var(--crt-bg)',
          surface: 'var(--crt-surface)',
          fg: 'var(--crt-fg)',
          dim: 'var(--crt-fg-dim)',
          accent: 'var(--crt-accent)',
          border: 'var(--crt-border)',
        },
      },
    },
  },
  plugins: [],
};
