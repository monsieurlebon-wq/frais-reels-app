/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        france: {
          blue: '#002654',
          white: '#FFFFFF',
          red: '#ED2939',
          lightBlue: '#F0F4F9',
        }
      }
    },
  },
  plugins: [],
}
