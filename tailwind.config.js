/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        brand: {
          50:  '#eefff7',
          100: '#d7ffee',
          200: '#b2ffdd',
          300: '#76ffc2',
          400: '#33f59e',
          500: '#09de7c',
          600: '#00b862',
          700: '#009050',
          800: '#057142',
          900: '#065d38',
          950: '#01341e',
        },
      },
    },
  },
  plugins: [],
}
