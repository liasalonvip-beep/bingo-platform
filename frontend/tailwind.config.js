/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#fef7ee',
          100: '#fdedd3',
          200: '#fbd7a5',
          300: '#f8bb6d',
          400: '#f59532',
          500: '#f37b0a',
          600: '#e45f05',
          700: '#bd4708',
          800: '#96380e',
          900: '#792f0f',
        },
        bingo: {
          b: '#ff6b6b',
          i: '#4ecdc4', 
          n: '#45b7d1',
          g: '#96ceb4',
          o: '#feca57'
        }
      },
      animation: {
        'bounce-slow': 'bounce 2s infinite',
        'pulse-fast': 'pulse 1s infinite',
        'spin-slow': 'spin 3s linear infinite',
      }
    },
  },
  plugins: [],
}