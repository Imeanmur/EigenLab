/* =====================================================
   EigenLab — main.js
   Navigation, dark mode, mobile menu, page init
   ===================================================== */

/* ==================== DARK MODE ==================== */
let isDark = false;

function toggleDarkMode() {
  isDark = !isDark;
  document.documentElement.classList.toggle('dark', isDark);
  const icon  = document.getElementById('darkModeIcon');
  const label = document.getElementById('darkModeLabel');
  if (icon)  icon.textContent  = isDark ? '☀️' : '🌙';
  if (label) label.textContent = isDark ? 'Mode Terang' : 'Mode Gelap';
  localStorage.setItem('eigenlab-dark', isDark ? '1' : '0');
  // Redraw canvas if visualisasi active
  if (typeof updateVisualization === 'function') updateVisualization();
}

function applyStoredTheme() {
  if (localStorage.getItem('eigenlab-dark') === '1') {
    isDark = true;
    document.documentElement.classList.add('dark');
    const icon  = document.getElementById('darkModeIcon');
    const label = document.getElementById('darkModeLabel');
    if (icon)  icon.textContent  = '☀️';
    if (label) label.textContent = 'Mode Terang';
  }
}

/* ==================== NAVIGATION ==================== */
const SECTIONS = ['home', 'materi', 'kalkulator', 'visualisasi', 'tentang'];

function showSection(name) {
  SECTIONS.forEach(s => {
    document.getElementById(s)?.classList.remove('active');
    document.getElementById('nav-' + s)?.classList.remove('active');
  });
  document.getElementById(name)?.classList.add('active');
  document.getElementById('nav-' + name)?.classList.add('active');
  window.scrollTo({ top: 0, behavior: 'smooth' });

  // Auto-actions on certain pages
  if (name === 'visualisasi') {
    setTimeout(() => { if (typeof updateVisualization === 'function') updateVisualization(); }, 150);
  }
  if (name === 'materi') {
    // Make sure a default sub-section is shown
    if (typeof showMateri === 'function') showMateri(currentMateri || 'eigen-nilai');
  }
  if (name === 'kalkulator') {
    if (typeof showKalkulator === 'function') showKalkulator(currentKalkulator || 'eigenvalues');
  }

  // Update tutorial if active
  if (typeof onSectionChange === 'function') onSectionChange(name);
}

/* ==================== MOBILE MENU ==================== */
function toggleMobileMenu() {
  document.getElementById('mobileMenu')?.classList.toggle('open');
}

function closeMobileMenu(e) {
  const menu = document.getElementById('mobileMenu');
  if (!menu) return;
  if (!e || e.target === menu) {
    menu.classList.remove('open');
  }
}

/* ==================== HELP TIP (collapsible) ==================== */
function toggleHelpTip(id) {
  const body    = document.getElementById('help-body-' + id);
  const chevron = document.getElementById('help-chevron-' + id);
  if (!body) return;
  body.classList.toggle('hidden');
  chevron?.classList.toggle('open');
}

/* ==================== MATRIX RAIN (Hero decoration) ==================== */
function createMatrixRain() {
  const container = document.getElementById('matrixRain');
  if (!container) return;
  const chars   = '01λΛ∑∫√±∇∂Av∈ℝ';
  const columns = Math.floor(window.innerWidth / 20);
  for (let i = 0; i < Math.min(columns, 60); i++) {
    const digit = document.createElement('div');
    digit.classList.add('matrix-digit');
    digit.textContent = chars[Math.floor(Math.random() * chars.length)];
    digit.style.left             = (i * 20) + 'px';
    digit.style.top              = (-Math.random() * 100) + '%';
    digit.style.animationDuration = (4 + Math.random() * 8) + 's';
    digit.style.animationDelay   = (-Math.random() * 10) + 's';
    digit.style.opacity          = (0.2 + Math.random() * 0.4).toString();
    digit.style.fontSize         = (10 + Math.random() * 6) + 'px';
    container.appendChild(digit);
  }
}

/* ==================== PAGE INIT ==================== */
window.addEventListener('DOMContentLoaded', () => {
  applyStoredTheme();
  showSection('home');
  createMatrixRain();

  // Init matrices (must be after matrix.js loads)
  if (typeof initMatrices === 'function') initMatrices();

  // Init kalkulator tab
  if (typeof showKalkulator === 'function') showKalkulator('eigenvalues');

  // Init materi
  if (typeof showMateri === 'function') showMateri('eigen-nilai');

  // Draw initial visualization
  if (typeof updateVisualization === 'function') updateVisualization();

  // Start tutorial if first time
  if (typeof initTutorial === 'function') initTutorial();
});
