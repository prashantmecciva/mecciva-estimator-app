/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        teal: '#00D4FF',
        amber: '#FF9500',
        navy: '#0B1628',
        card: '#132040',
        surface: '#1A2E50',
        green: '#00D46A',
        red: '#FF3D5A',
        purple: '#8B5FFF',
        lgray: '#A8BCCC',
        dgray: '#2E4060',
      },
      fontFamily: {
        syne: ['Syne', 'sans-serif'],
        dm: ['DM Sans', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      borderRadius: {
        btn: '24px',
      },
    },
  },
  plugins: [],
};
