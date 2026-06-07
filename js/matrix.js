/* =====================================================
   EigenLab — matrix.js
   Matrix builder, input management, helper utilities
   ===================================================== */

/* ==================== MATRIX BUILDER ==================== */

function buildMatrix(name, n) {
  const container = document.getElementById('matrix-' + name);
  if (!container) return;
  container.innerHTML = '';

  // Wrapper with bracket visuals
  const wrapper = document.createElement('div');
  wrapper.className = 'flex items-center gap-2';

  // Left bracket
  const lBracket = document.createElement('div');
  lBracket.innerHTML = `<svg width="10" height="${n * 54}" viewBox="0 0 10 ${n * 54}" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M8 2 L2 2 L2 ${n * 54 - 2} L8 ${n * 54 - 2}" stroke="#6366f1" stroke-width="2" stroke-linecap="round" fill="none"/>
  </svg>`;

  const grid = document.createElement('div');
  grid.style.display = 'grid';
  grid.style.gridTemplateColumns = `repeat(${n}, 56px)`;
  grid.style.gap = '6px';

  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      const inp = document.createElement('input');
      inp.type      = 'number';
      inp.id        = `m-${name}-${i}-${j}`;
      inp.title     = `Baris ${i + 1}, Kolom ${j + 1}`;
      inp.step      = 'any';
      inp.setAttribute('aria-label', `Elemen baris ${i+1} kolom ${j+1}`);

      // Restore saved value or default (identity diagonal)
      const saved = window.matrixValues[name]?.[`${i},${j}`];
      inp.value = (saved !== undefined) ? saved : (i === j ? 1 : 0);

      inp.addEventListener('input', () => {
        if (!window.matrixValues[name]) window.matrixValues[name] = {};
        window.matrixValues[name][`${i},${j}`] = parseFloat(inp.value) || 0;
      });
      // Keyboard: Tab/Enter moves to next cell naturally
      grid.appendChild(inp);
    }
  }

  // Right bracket
  const rBracket = document.createElement('div');
  rBracket.innerHTML = `<svg width="10" height="${n * 54}" viewBox="0 0 10 ${n * 54}" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M2 2 L8 2 L8 ${n * 54 - 2} L2 ${n * 54 - 2}" stroke="#6366f1" stroke-width="2" stroke-linecap="round" fill="none"/>
  </svg>`;

  wrapper.appendChild(lBracket);
  wrapper.appendChild(grid);
  wrapper.appendChild(rBracket);
  container.appendChild(wrapper);
}

function setMatrixSize(name, n) {
  window.matrixData[name] = n;

  // Update size toggle buttons styling
  [2, 3, 4].forEach(s => {
    const btn = document.getElementById(`size-${name}-${s}`);
    if (!btn) return;
    if (s === n) {
      btn.className = 'sizeBtn px-3 py-1.5 rounded-lg text-sm font-bold border-2 border-indigo-300 dark:border-indigo-700 bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400';
    } else {
      btn.className = 'sizeBtn px-3 py-1.5 rounded-lg text-sm font-bold border-2 border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400';
    }
  });

  buildMatrix(name, n);
}

function loadExample(name, data) {
  const n = data.length;
  setMatrixSize(name, n);
  if (!window.matrixValues[name]) window.matrixValues[name] = {};
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      const inp = document.getElementById(`m-${name}-${i}-${j}`);
      if (inp) {
        inp.value = data[i][j];
        window.matrixValues[name][`${i},${j}`] = data[i][j];
        // Brief flash animation to indicate change
        inp.style.transition = 'background 0.3s';
        inp.style.background = '#ede9fe';
        setTimeout(() => { inp.style.background = ''; }, 500);
      }
    }
  }
}

function getMatrix(name) {
  const n = window.matrixData[name] || 2;
  const A = [];
  for (let i = 0; i < n; i++) {
    A.push([]);
    for (let j = 0; j < n; j++) {
      const el  = document.getElementById(`m-${name}-${i}-${j}`);
      const val = parseFloat(el?.value);
      A[i].push(isNaN(val) ? 0 : val);
    }
  }
  return A;
}

function initMatrices() {
  // Build initial matrix grids with default examples
  buildMatrix('eigen', 2);
  buildMatrix('diag',  2);
  buildMatrix('sym',   2);

  loadExample('eigen', window.EXAMPLES.eigen['2x2']);
  loadExample('diag',  window.EXAMPLES.diag.symmetric);
  loadExample('sym',   [[1, 2], [2, 4]]);
}
