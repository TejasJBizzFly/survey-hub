export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: { sans: ['Inter', 'ui-sans-serif', 'system-ui'] },
      colors: { brand: { 50: '#eef2ff', 600: '#4f46e5', 700: '#4338ca' } }
    }
  },
  plugins: []
};
