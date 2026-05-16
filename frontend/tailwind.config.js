/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#E8F4FF',
          100: '#D0E9FF',
          200: '#A1D3FF',
          300: '#72BDFF',
          400: '#43A7FF',
          500: '#1677FF',
          600: '#125FCC',
          700: '#0D4799',
          800: '#092F66',
          900: '#041833',
        },
        success: '#52C41A',
        danger: '#FF4D4F',
        warning: '#FAAD14',
      },
      borderRadius: {
        card: '12px',
      },
    },
  },
  plugins: [],
};
