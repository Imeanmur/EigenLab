/* =====================================================
   EigenLab — config.js
   Tailwind configuration & global constants
   ===================================================== */

// Tailwind dark mode + custom theme
tailwind.config = {
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans:  ['Plus Jakarta Sans', 'sans-serif'],
        serif: ['DM Serif Display', 'serif'],
        mono:  ['JetBrains Mono', 'monospace'],
      },
      colors: {
        primary: {
          DEFAULT: '#6366f1',
          50:  '#eef2ff',
          100: '#e0e7ff',
          200: '#c7d2fe',
          400: '#818cf8',
          500: '#6366f1',
          600: '#4f46e5',
          700: '#4338ca',
        },
        accent: {
          DEFAULT: '#8b5cf6',
          light:   '#ede9fe',
        }
      }
    }
  }
};

/* =====================================================
   Global Constants & Shared State
   ===================================================== */

// Matrix size tracking per calculator
window.matrixData   = { eigen: 2, diag: 2, sym: 2 };
// Stored values so switching size retains data
window.matrixValues = { eigen: {}, diag: {}, sym: {} };

// Default example matrices
window.EXAMPLES = {
  eigen: {
    '2x2': [[4, 2], [1, 3]],
    '3x3': [[2, 0, 0], [0, 3, 1], [0, 1, 3]],
    '3x3b': [[3, 1, 0], [1, 3, 0], [0, 0, 2]],
  },
  diag: {
    symmetric:    [[3, 1], [1, 3]],
    nonsymmetric: [[4, 2], [1, 3]],
  },
  sym: {
    symmetric3: [[1, 2, 3], [2, 4, 5], [3, 5, 6]],
    nonsymmetric: [[1, 2], [3, 4]],
  }
};
