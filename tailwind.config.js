/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        'wta-blue': '#1E40AF',
        'wta-sage': '#BFCC94',
        'wta-lavender': '#E3DBE6',
        'wta-coral': '#ED6A5A',
        'wta-black': '#161118',
        'wta-mauve': '#887880',
        'wta-white': '#FFFCFC',
      },
      fontFamily: {
        'serif': ['DM Serif Display', 'Georgia', 'serif'],
        'sans': ['Open Sans', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
