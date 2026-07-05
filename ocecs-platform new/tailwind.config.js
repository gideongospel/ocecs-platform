/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html','./src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        teal:  { DEFAULT:'#007B83', dark:'#005F66', light:'#E8F7F8', mid:'#B2E0E3' },
        gold:  { DEFAULT:'#C49A28', dark:'#A07A1A', light:'#FBF3DC' },
      },
      fontFamily: {
        sans:    ['Inter','system-ui','sans-serif'],
        display: ['"Space Grotesk"','sans-serif'],
      },
    },
  },
  plugins: [],
}
