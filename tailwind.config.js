/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{html,ts}'],
  theme: {
    extend: {
      colors: {
        cl: {
          cream:        '#FAF6F0',
          'cream-dark': '#F0E8DC',
          white:        '#FFFFFF',
          amber:        '#C8813A',
          'amber-light':'#F0C080',
          'amber-dark': '#8B5E3C',
          brown:        '#3D2314',
          'brown-mid':  '#6B4C32',
          'brown-light':'#A08060',
          sage:         '#5B8A62',
          'sage-light': '#EBF4EC',
          rose:         '#C0616A',
          'rose-light': '#FDECEA',
        },
      },
      fontFamily: {
        display: ['"Playfair Display"', 'Georgia', 'serif'],
        sans:    ['Inter', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        card: '12px',
        xl2: '16px',
        xl3: '24px',
      },
      boxShadow: {
        card:       '0 2px 8px rgba(61,35,20,0.08), 0 1px 2px rgba(61,35,20,0.04)',
        'card-hover':'0 8px 24px rgba(61,35,20,0.14)',
        modal:      '0 20px 60px rgba(61,35,20,0.22)',
        glow:       '0 0 0 3px rgba(200,129,58,0.25)',
      },
      transitionTimingFunction: {
        smooth: 'cubic-bezier(0.4,0,0.2,1)',
      },
    },
  },
  plugins: [],
};
