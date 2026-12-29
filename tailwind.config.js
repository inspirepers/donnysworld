/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        donnyCoral: '#FF4747',
        donnyTeal: '#00BCB4',
        donnyLime: '#C4E86B',
        donnyAmber: '#FFB547',
        donnyDark: '#1B2A30',
        donnyMuted: '#55666E',
      },
    },
  },
  plugins: [],
}
