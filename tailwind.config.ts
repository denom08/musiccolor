import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // Pastel segment palette for circle of fifths
        cof: {
          'g-major': '#FFE5B4',
          'd-major': '#FFDAB9',
          'a-major': '#FFD1DC',
          'e-major': '#FFB6C1',
          'b-major': '#E6E6FA',
          'f-sharp-major': '#D8BFD8',
          'c-sharp-major': '#DDA0DD',
          'g-sharp-major': '#EE82EE',
          'c-major': '#FFFACD',
          'f-major': '#E0FFFF',
          'b-flat-major': '#B0E0E6',
          'e-flat-major': '#B0C4DE',
          'a-flat-major': '#ADD8E6',
          'd-flat-major': '#87CEEB',
          'g-flat-major': '#87CEFA',
          'c-flat-major': '#ADD8E6',
          // Relative minors share colors with majors
        },
      },
      boxShadow: {
        circle: '0 4px 24px rgba(0, 0, 0, 0.08)',
      },
    },
  },
  plugins: [],
} satisfies Config;
