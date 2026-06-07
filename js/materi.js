/* =====================================================
   EigenLab — materi.js
   Sidebar navigation & content switching for Materi
   ===================================================== */

let currentMateri = 'eigen-nilai';

const MATERI_LIST = [
  'eigen-nilai',
  'persamaan-karakteristik',
  'ruang-eigen',
  'diagonalisasi',
  'gram-schmidt',
  'diag-ortogonal',
  'simetrik',
  'teorema-spektral',
];

function showMateri(id) {
  currentMateri = id;

  // Hide all content panels
  document.querySelectorAll('.section-content').forEach(el => el.classList.remove('active'));
  // Remove all sidebar active states
  document.querySelectorAll('.sidebar-item').forEach(el => el.classList.remove('active'));

  // Show target content
  const content = document.getElementById('materi-' + id);
  const sb      = document.getElementById('sb-' + id);

  if (content) {
    content.classList.add('active');
    // Re-render KaTeX after content is visible
    setTimeout(() => {
      if (window.renderMathInElement) {
        renderMathInElement(content, {
          delimiters: [
            { left: '$$', right: '$$', display: true },
            { left: '$',  right: '$',  display: false },
          ],
          throwOnError: false,
        });
      }
    }, 80);
  }

  if (sb) sb.classList.add('active');

  // Scroll content area back to top
  const main = document.querySelector('#materi main');
  if (main) main.scrollTo({ top: 0, behavior: 'smooth' });

  // Update sidebar progress indicator
  updateSidebarProgress(id);
}

function navigateMateri(direction) {
  const idx = MATERI_LIST.indexOf(currentMateri);
  if (direction === 'next' && idx < MATERI_LIST.length - 1) {
    showMateri(MATERI_LIST[idx + 1]);
  } else if (direction === 'prev' && idx > 0) {
    showMateri(MATERI_LIST[idx - 1]);
  }
}

function updateSidebarProgress(activeId) {
  const activeIdx = MATERI_LIST.indexOf(activeId);
  MATERI_LIST.forEach((id, i) => {
    const sb = document.getElementById('sb-' + id);
    if (!sb) return;
    const dot = sb.querySelector('.sidebar-dot');
    if (!dot) return;
    if (i < activeIdx) {
      dot.style.background = '#22c55e'; // completed = green
    } else if (id === activeId) {
      dot.style.background = '#6366f1'; // current = indigo
    } else {
      dot.style.background = ''; // upcoming = default
    }
  });

  // Update progress bar if it exists
  const bar = document.getElementById('materi-progress-bar');
  if (bar) {
    const pct = Math.round(((activeIdx + 1) / MATERI_LIST.length) * 100);
    bar.style.width = pct + '%';
  }
}
