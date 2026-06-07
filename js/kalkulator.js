/* =====================================================
   EigenLab — kalkulator.js
   All calculator logic: Eigen, Diagonalization, Symmetric
   ===================================================== */

let currentKalkulator = 'eigenvalues';

/* ==================== TAB SWITCHING ==================== */
function showKalkulator(id) {
  currentKalkulator = id;
  document.querySelectorAll('.kalk-panel').forEach(p => p.classList.add('hidden'));
  document.querySelectorAll('.kalkulatorTab').forEach(t => {
    t.classList.remove('bg-white', 'dark:bg-gray-800', 'text-gray-900', 'dark:text-white', 'shadow-sm');
    t.classList.add('text-gray-500', 'dark:text-gray-400');
  });
  const panel    = document.getElementById('kalk-' + id);
  const activeTab = document.getElementById('tab-'  + id);
  panel?.classList.remove('hidden');
  if (activeTab) {
    activeTab.classList.add('bg-white', 'dark:bg-gray-800', 'text-gray-900', 'dark:text-white', 'shadow-sm');
    activeTab.classList.remove('text-gray-500', 'dark:text-gray-400');
  }
}

/* ==================== FORMAT HELPERS ==================== */
function fmt(x, dec = 4) {
  if (typeof x !== 'number') return String(x);
  const r = Math.round(x * 1e9) / 1e9;
  if (Math.abs(r) < 1e-9) return '0';
  const f = Math.round(r * 1e4) / 1e4;
  if (Number.isInteger(f)) return String(f);
  return f.toFixed(dec).replace(/\.?0+$/, '');
}

function matrixToLatex(M) {
  const rows = M.map(row => row.map(v => fmt(v, 3)).join(' & ')).join(' \\\\ ');
  return `\\begin{pmatrix} ${rows} \\end{pmatrix}`;
}

function vecToLatex(v) {
  return `\\begin{pmatrix} ${v.map(x => fmt(x, 3)).join(' \\\\ ')} \\end{pmatrix}`;
}

function renderLatexBlock(tex) {
  try {
    return katex.renderToString(tex, { throwOnError: false, displayMode: true });
  } catch (e) {
    return `<code class="text-xs">${tex}</code>`;
  }
}

function renderLatexInline(tex) {
  try {
    return katex.renderToString(tex, { throwOnError: false, displayMode: false });
  } catch (e) {
    return `<code>${tex}</code>`;
  }
}

/* ==================== MATH HELPERS ==================== */
function gramSchmidt(vecs) {
  const result = [];
  for (let v of vecs) {
    let u = [...v];
    for (let r of result) {
      const proj = dot(u, r) / dot(r, r);
      u = u.map((x, i) => x - proj * r[i]);
    }
    const n = Math.sqrt(dot(u, u));
    result.push(n > 1e-10 ? u.map(x => x / n) : u);
  }
  return result;
}

function dot(a, b) { return a.reduce((s, x, i) => s + x * b[i], 0); }

function matMul(A, B) {
  const nr = A.length, nc = B[0].length, ni = B.length;
  return Array.from({ length: nr }, (_, i) =>
    Array.from({ length: nc }, (_, j) =>
      Array.from({ length: ni }, (_, k) => A[i][k] * B[k][j]).reduce((s, x) => s + x, 0)
    )
  );
}

function parseEigResult(eigResult) {
  // math.js v12: eigenvectors is array of { value, vector }
  const pairs = eigResult.eigenvectors || [];
  const n = pairs.length;
  const eigenvalues = pairs.map(ep => {
    const v = ep.value;
    return (v && typeof v === 'object' && 're' in v)
      ? v.re
      : (typeof v === 'number' ? v : Number(v));
  });
  // Build 2D array: evMatrix[row][col] = component
  const evMatrix = (n > 0 && pairs[0].vector)
    ? Array.from({ length: n }, (_, row) =>
        pairs.map(ep => {
          const arr = ep.vector.toArray ? ep.vector.toArray() : ep.vector;
          const c   = arr[row];
          return (c && typeof c === 'object' && 're' in c) ? c.re : (typeof c === 'number' ? c : Number(c));
        })
      )
    : [];
  return { eigenvalues, evMatrix, pairs };
}

/* ==================== EIGEN CALCULATOR ==================== */
function calculateEigen() {
  const A = getMatrix('eigen');
  const resultEl  = document.getElementById('eigen-result');
  const contentEl = document.getElementById('eigen-result-content');
  contentEl.innerHTML = '<div class="flex items-center gap-2 text-sm text-indigo-500"><span class="spinner"></span> Menghitung…</div>';
  resultEl.classList.remove('hidden');

  setTimeout(() => {
    try {
      const mathA = math.matrix(A);
      const { eigenvalues, evMatrix } = parseEigResult(math.eigs(mathA));
      const n = A.length;

      let html = '';

      // ── Step 1: Show A ──
      html += stepCard(1, 'Matriks Input', renderLatexBlock('A = ' + matrixToLatex(A)));

      // ── Step 2: Characteristic equation ──
      html += stepCard(2, 'Persamaan Karakteristik',
        renderLatexBlock('\\det(A - \\lambda I) = 0') +
        `<p class="text-xs text-gray-400 mt-1 text-center">Solusi persamaan ini menghasilkan nilai eigen</p>`
      );

      // ── Step 3: Eigenvalues ──
      const eigenVals = eigenvalues.map(v => {
        const re = (v && typeof v === 'object' && 're' in v) ? v.re : (typeof v === 'number' ? v : Number(v));
        const im = (v && typeof v === 'object' && 'im' in v) ? v.im : 0;
        return { re, im };
      });

      const evList = eigenVals.map((ev, i) =>
        Math.abs(ev.im) < 1e-8
          ? `\\lambda_{${i+1}} = ${fmt(ev.re)}`
          : `\\lambda_{${i+1}} = ${fmt(ev.re)} ${ev.im >= 0 ? '+' : '-'} ${fmt(Math.abs(ev.im))}i`
      ).join(', \\quad ');

      html += stepCard(3, 'Nilai Eigen (Eigenvalues)', renderLatexBlock(evList));

      // ── Step 4: Eigenvectors ──
      let evHtml = '';
      eigenVals.forEach((ev, i) => {
        const vec  = evMatrix.map(row => row[i] ?? 0);
        const norm = Math.sqrt(vec.reduce((s, v) => s + v * v, 0));
        const nvec = norm > 1e-10 ? vec.map(v => v / norm) : vec;
        const lStr = Math.abs(ev.im) < 1e-8 ? fmt(ev.re) : `${fmt(ev.re)}+${fmt(ev.im)}i`;
        evHtml += `<div class="formula-box text-sm mb-1">${renderLatexBlock(`\\mathbf{v}_{${i+1}}\\;(\\lambda=${lStr}) = ${vecToLatex(nvec)}`)}</div>`;
      });
      html += stepCard(4, 'Vektor Eigen (Eigenvectors)', evHtml);

      // ── Verification ──
      const trA   = A.reduce((s, row, i) => s + row[i], 0);
      const detA  = math.det(mathA);
      const sumEig  = eigenVals.reduce((s, ev) => s + ev.re, 0);
      const prodEig = eigenVals.reduce((p, ev) => p * ev.re, 1);
      const trOK  = Math.abs(trA - sumEig)  < 0.01;
      const detOK = Math.abs(detA - prodEig) < 0.01;

      html += `<div class="step-result mt-2">
        <strong>✅ Verifikasi:</strong><br>
        ${renderLatexInline(`\\text{tr}(A) = ${fmt(trA)} = \\sum\\lambda_i = ${fmt(sumEig)} \\;${trOK?'\\checkmark':'\\times'}`)}
        <br>
        ${renderLatexInline(`\\det(A) = ${fmt(detA)} = \\prod\\lambda_i = ${fmt(prodEig)} \\;${detOK?'\\checkmark':'\\times'}`)}
      </div>`;

      contentEl.innerHTML = html;
    } catch (e) {
      contentEl.innerHTML = errorCard(e.message);
    }
  }, 60);
}

/* ==================== DIAGONALIZATION CALCULATOR ==================== */
function calculateDiagonalization() {
  const A = getMatrix('diag');
  const resultEl  = document.getElementById('diag-result');
  const contentEl = document.getElementById('diag-result-content');
  contentEl.innerHTML = '<div class="flex items-center gap-2 text-sm text-indigo-500"><span class="spinner"></span> Menghitung…</div>';
  resultEl.classList.remove('hidden');

  setTimeout(() => {
    try {
      const mathA = math.matrix(A);
      const { eigenvalues, evMatrix, pairs } = parseEigResult(math.eigs(mathA));
      const n = A.length;
      let html = '';

      // P matrix (columns = eigenvectors)
      const P = evMatrix;
      const D = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => i === j ? eigenvalues[i] : 0));

      html += stepCard(1, 'Matriks P (kolom = vektor eigen)', renderLatexBlock('P = ' + matrixToLatex(P)));
      html += stepCard(2, 'Matriks Diagonal D', renderLatexBlock('D = ' + matrixToLatex(D)));

      const isSymm = A.every((row, i) => row.every((val, j) => Math.abs(val - A[j][i]) < 1e-8));

      if (isSymm) {
        // Gram-Schmidt orthonormalization
        const cols  = eigenvalues.map((_, i) => evMatrix.map(row => row[i]));
        const ortho = gramSchmidt(cols);
        const Q     = Array.from({ length: n }, (_, i) => ortho.map(col => col[i]));

        html += `<div class="callout-success my-3 rounded-lg">
          <p class="text-sm font-bold text-green-700 dark:text-green-400 mb-1">✅ Matriks SIMETRIK → Dapat didiagonalisasi secara ORTOGONAL</p>
          <p class="text-xs text-green-600 dark:text-green-500">Teorema Spektral menjamin hal ini untuk semua matriks simetrik real.</p>
        </div>`;

        html += stepCard(3, 'Matriks Ortogonal Q (setelah Gram-Schmidt)',
          renderLatexBlock('Q = ' + matrixToLatex(Q)) +
          '<div class="formula-box mt-2">' + renderLatexBlock('A = QDQ^T') + '</div>'
        );

        // Verify Q^TQ ≈ I
        const QT  = Q[0].map((_, ci) => Q.map(row => row[ci]));
        const QTQ = matMul(QT, Q);
        html += `<div class="step-result">
          ✅ Verifikasi ${renderLatexInline('Q^TQ \\approx I')}:<br>
          ${renderLatexBlock('Q^TQ \\approx ' + matrixToLatex(QTQ))}
        </div>`;
      } else {
        html += `<div class="callout-warn rounded-lg my-3">
          <p class="text-sm"><strong>⚠️ Matriks tidak simetrik</strong> — diagonalisasi ortogonal tidak dijamin.</p>
          <p class="text-xs mt-1">Namun diagonalisasi biasa A = PDP⁻¹ tetap berlaku jika ada n vektor eigen bebas linear.</p>
        </div>`;
        html += stepCard(3, 'Dekomposisi A = PDP⁻¹', renderLatexBlock('A = PDP^{-1}'));
      }

      contentEl.innerHTML = html;
    } catch (e) {
      contentEl.innerHTML = errorCard(e.message);
    }
  }, 60);
}

/* ==================== SYMMETRIC CHECKER ==================== */
function calculateSymmetric() {
  const A = getMatrix('sym');
  const resultEl  = document.getElementById('sym-result');
  const contentEl = document.getElementById('sym-result-content');
  contentEl.innerHTML = '<div class="flex items-center gap-2 text-sm text-indigo-500"><span class="spinner"></span> Menganalisis…</div>';
  resultEl.classList.remove('hidden');

  setTimeout(() => {
    try {
      const mathA  = math.matrix(A);
      const isSymm = A.every((row, i) => row.every((val, j) => Math.abs(val - A[j][i]) < 1e-8));
      const trA    = A.reduce((s, row, i) => s + row[i], 0);
      const detA   = math.det(mathA);
      const AT     = A[0].map((_, ci) => A.map(row => row[ci]));
      let html = '';

      html += stepCard(1, 'Matriks Input A', renderLatexBlock('A = ' + matrixToLatex(A)));
      html += stepCard(2, 'Transpose A^T', renderLatexBlock('A^T = ' + matrixToLatex(AT)));

      if (isSymm) {
        html += `<div class="step-result">✅ ${renderLatexInline('A = A^T')} — Matriks ini <strong>SIMETRIK</strong>!</div>`;
      } else {
        html += `<div class="callout-warn rounded-lg">
          <p class="text-sm">❌ ${renderLatexInline('A \\neq A^T')} — Matriks ini <strong>TIDAK simetrik</strong>.</p>
        </div>`;
      }

      // Eigenvalue analysis
      const { eigenvalues, pairs } = parseEigResult(math.eigs(mathA));
      const allReal     = pairs.every(ep => {
        const v = ep.value;
        return (v && typeof v === 'object' && 'im' in v) ? Math.abs(v.im) < 1e-8 : true;
      });
      const allPositive = eigenvalues.every(v => v > 1e-8);
      const allNonNeg   = eigenvalues.every(v => v >= -1e-8);

      html += `<div class="mt-4 overflow-x-auto rounded-xl border border-gray-200 dark:border-indigo-900/40">
        <table class="prop-table">
          <thead><tr><th>Sifat</th><th>Nilai</th><th>Status</th></tr></thead>
          <tbody>
            <tr>
              <td class="text-gray-700 dark:text-gray-300">Simetrik ${renderLatexInline('A = A^T')}</td>
              <td>—</td>
              <td>${isSymm ? '<span class="text-green-600 font-bold">✅ Ya</span>' : '<span class="text-red-500 font-bold">❌ Tidak</span>'}</td>
            </tr>
            <tr>
              <td class="text-gray-700 dark:text-gray-300">Jejak ${renderLatexInline('\\text{tr}(A)')}</td>
              <td class="font-mono text-gray-700 dark:text-gray-300">${fmt(trA)}</td>
              <td>—</td>
            </tr>
            <tr>
              <td class="text-gray-700 dark:text-gray-300">Determinan</td>
              <td class="font-mono text-gray-700 dark:text-gray-300">${fmt(detA)}</td>
              <td>${Math.abs(detA) > 1e-8 ? '<span class="text-green-600">Invertibel ✅</span>' : '<span class="text-yellow-600">Singular ⚠️</span>'}</td>
            </tr>
            <tr>
              <td class="text-gray-700 dark:text-gray-300">Nilai Eigen</td>
              <td class="font-mono text-gray-700 dark:text-gray-300">${eigenvalues.map(v => fmt(v)).join(', ')}</td>
              <td>${allReal ? '<span class="text-green-600">Semua Real ✅</span>' : '<span class="text-red-500">Ada Kompleks ❌</span>'}</td>
            </tr>
            <tr>
              <td class="text-gray-700 dark:text-gray-300">Definiteness</td>
              <td>—</td>
              <td>${allPositive ? '<span class="text-green-600">Positif Definit ✅</span>'
                              : allNonNeg ? '<span class="text-blue-500">Semi-Definit</span>'
                                          : '<span class="text-yellow-600">Tidak Definit</span>'}</td>
            </tr>
            <tr>
              <td class="text-gray-700 dark:text-gray-300">Diagonalisasi Ortogonal</td>
              <td>—</td>
              <td>${isSymm ? '<span class="text-green-600">Dijamin ✅ (Teorema Spektral)</span>' : '<span class="text-gray-500">Tidak Dijamin</span>'}</td>
            </tr>
          </tbody>
        </table>
      </div>`;

      contentEl.innerHTML = html;
    } catch (e) {
      contentEl.innerHTML = errorCard(e.message);
    }
  }, 60);
}

/* ==================== UI HELPERS ==================== */
function stepCard(num, title, body) {
  return `<div class="step-box mb-3">
    <div class="step-num">${num}</div>
    <div class="flex-1 min-w-0">
      <div class="text-sm font-bold text-gray-700 dark:text-gray-200 mb-2">${title}</div>
      <div class="formula-box overflow-x-auto text-sm">${body}</div>
    </div>
  </div>`;
}

function errorCard(msg) {
  return `<div class="callout-warn rounded-lg p-3 text-sm text-red-600 dark:text-red-400">
    ❌ <strong>Error:</strong> ${msg}<br>
    <span class="text-xs text-gray-400">Pastikan semua elemen matriks terisi dengan benar.</span>
  </div>`;
}
