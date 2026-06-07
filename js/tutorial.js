/* =====================================================
   EigenLab — tutorial.js
   Interactive onboarding tutorial: spotlight + tooltip
   ===================================================== */

const TUTORIAL_KEY = 'eigenlab-tutorial-done';

/* =====================================================
   TUTORIAL STEPS DEFINITION
   Each step:
     section  — which section to navigate to (optional)
     target   — CSS selector of element to highlight
     position — tooltip position: 'bottom'|'top'|'left'|'right'|'center'
     title    — tooltip title
     content  — tooltip body text (HTML allowed)
===================================================== */
const TUTORIAL_STEPS = [
  {
    section:  null,
    target:   null,
    position: 'center',
    title:    '👋 Selamat Datang di EigenLab!',
    content:  `<strong>EigenLab</strong> adalah platform interaktif untuk memahami konsep
      <strong>Nilai Eigen</strong>, <strong>Vektor Eigen</strong>,
      <strong>Diagonalisasi Ortogonal</strong>, dan <strong>Matriks Simetrik</strong>.<br><br>
      Ikuti tutorial singkat ini untuk mengenal semua fitur yang tersedia.
      Kamu bisa melewati tutorial ini kapan saja.`,
  },
  {
    section:  'home',
    target:   'nav',
    position: 'bottom',
    title:    '🗺️ Navigasi Utama',
    content:  `Gunakan <strong>menu navigasi</strong> di atas untuk berpindah antar halaman:<br>
      <ul class="mt-2 space-y-1 text-xs">
        <li>📚 <strong>Materi</strong> — Pelajari teori lengkap step-by-step</li>
        <li>🧮 <strong>Kalkulator</strong> — Hitung nilai eigen & diagonalisasi</li>
        <li>📊 <strong>Visualisasi</strong> — Lihat transformasi linear secara visual</li>
        <li>👥 <strong>Tentang</strong> — Info proyek & tim</li>
      </ul>`,
  },
  {
    section:  'materi',
    target:   '#materi aside',
    position: 'right',
    title:    '📚 Sidebar Materi',
    content:  `<strong>Sidebar kiri</strong> menampilkan daftar semua sub-topik yang tersedia.<br><br>
      Klik salah satu topik untuk membaca materinya. 
      <strong>Titik berwarna</strong> menunjukkan progres belajarmu.<br><br>
      Gunakan tombol <strong>← Sebelumnya</strong> / <strong>Selanjutnya →</strong> di bawah konten untuk navigasi berurutan.`,
  },
  {
    section:  'materi',
    target:   '#materi .section-content.active',
    position: 'left',
    title:    '📖 Konten Materi',
    content:  `Setiap topik menampilkan:<br>
      <ul class="mt-2 space-y-1 text-xs">
        <li>📌 <strong>Definisi formal</strong> dengan notasi matematika</li>
        <li>🔢 <strong>Rumus</strong> yang dirender rapi dengan KaTeX</li>
        <li>💡 <strong>Contoh perhitungan</strong> langkah demi langkah</li>
        <li>🔗 <strong>Koneksi antar topik</strong></li>
      </ul>`,
  },
  {
    section:  'kalkulator',
    target:   '#kalkulator .flex.rounded-xl',
    position: 'bottom',
    title:    '🧮 Tab Kalkulator',
    content:  `Ada <strong>3 kalkulator</strong> yang tersedia:<br>
      <ul class="mt-2 space-y-1 text-xs">
        <li>⚡ <strong>Nilai & Vektor Eigen</strong> — Hitung eigenvalue & eigenvector</li>
        <li>🔷 <strong>Diagonalisasi</strong> — Cek & proses diagonalisasi ortogonal</li>
        <li>🔲 <strong>Analisis Simetrik</strong> — Analisis sifat-sifat matriks</li>
      </ul>`,
  },
  {
    section:  'kalkulator',
    target:   '#matrix-eigen',
    position: 'right',
    title:    '📝 Input Matriks',
    content:  `Masukkan elemen matriks pada kotak input.<br><br>
      Tips penggunaan:
      <ul class="mt-2 space-y-1 text-xs">
        <li>⌨️ Gunakan <strong>Tab</strong> untuk pindah antar sel</li>
        <li>🔢 Gunakan tombol <strong>contoh cepat</strong> di bawah untuk isi otomatis</li>
        <li>📐 Pilih ukuran <strong>2×2, 3×3, atau 4×4</strong> sesuai kebutuhan</li>
      </ul>`,
  },
  {
    section:  'kalkulator',
    target:   '#kalk-eigenvalues .btn-glow',
    position: 'top',
    title:    '⚡ Tombol Hitung',
    content:  `Klik tombol <strong>"Hitung"</strong> untuk menghitung.<br><br>
      Hasil akan ditampilkan di bawah dengan <strong>penjelasan langkah demi langkah</strong>:
      <ul class="mt-2 space-y-1 text-xs">
        <li>① Matriks input</li>
        <li>② Persamaan karakteristik</li>
        <li>③ Nilai eigen (λ)</li>
        <li>④ Vektor eigen + verifikasi</li>
      </ul>`,
  },
  {
    section:  'visualisasi',
    target:   '#visCanvas',
    position: 'left',
    title:    '📊 Visualisasi Interaktif',
    content:  `Canvas ini menampilkan <strong>efek transformasi linear</strong> secara visual:<br>
      <ul class="mt-2 space-y-1 text-xs">
        <li>🔵 <strong>Panah biru</strong> = vektor sebelum transformasi</li>
        <li>🔴 <strong>Panah merah</strong> = vektor setelah transformasi</li>
        <li>🟢 <strong>Garis hijau</strong> = arah eigenvector</li>
      </ul><br>
      Coba ubah nilai matriks atau pilih <strong>Preset Cepat</strong> untuk melihat efeknya!`,
  },
  {
    section:  'visualisasi',
    target:   '#darkModeBtn',
    position: 'bottom',
    title:    '🌙 Mode Terang / Gelap',
    content:  `Klik tombol ini untuk beralih antara <strong>Mode Terang</strong> dan <strong>Mode Gelap</strong>.<br><br>
      Preferensimu akan disimpan otomatis untuk kunjungan berikutnya.<br><br>
      <em>Selesai! Selamat belajar di EigenLab 🎉</em>`,
  },
];

/* =====================================================
   STATE
===================================================== */
let tutStep    = 0;
let tutActive  = false;
let highlightEl = null;

/* =====================================================
   INIT
===================================================== */
function initTutorial() {
  if (!localStorage.getItem(TUTORIAL_KEY)) {
    // First visit: auto-start after a short delay
    setTimeout(startTutorial, 800);
  }
}

function startTutorial() {
  tutStep   = 0;
  tutActive = true;
  // Hide the FAB while tutorial is running
  document.getElementById('tutorialFab')?.classList.add('hidden');
  showTutorialStep(0);
}

/* =====================================================
   SHOW A STEP
===================================================== */
function showTutorialStep(index) {
  if (index < 0 || index >= TUTORIAL_STEPS.length) {
    finishTutorial();
    return;
  }

  tutStep = index;
  const step = TUTORIAL_STEPS[index];

  // Navigate to required section first
  if (step.section && typeof showSection === 'function') {
    showSection(step.section);
  }

  // Small delay to let the DOM update before positioning
  setTimeout(() => {
    renderOverlay(step, index);
  }, step.section ? 300 : 50);
}

/* =====================================================
   RENDER OVERLAY + TOOLTIP
===================================================== */
function renderOverlay(step, index) {
  removeHighlight();

  const overlay  = document.getElementById('tutorialOverlay');
  const tooltip  = document.getElementById('tutorialTooltip');
  const svg      = document.getElementById('tutorialSpotlight');
  if (!overlay || !tooltip || !svg) return;

  overlay.classList.add('active');

  /* --- Spotlight SVG cutout --- */
  const W = window.innerWidth;
  const H = window.innerHeight;
  let spotRect = null;

  if (step.target) {
    const el = document.querySelector(step.target);
    if (el) {
      const r   = el.getBoundingClientRect();
      const pad = 8;
      spotRect = {
        x: Math.max(0, r.left - pad),
        y: Math.max(0, r.top  - pad),
        w: Math.min(W, r.width  + pad * 2),
        h: Math.min(H, r.height + pad * 2),
        rx: 10,
      };
      highlightEl = el;
      el.classList.add('tutorial-target-highlight');
    }
  }

  if (spotRect) {
    const { x, y, w, h, rx } = spotRect;
    svg.innerHTML = `
      <defs>
        <mask id="tut-mask">
          <rect width="${W}" height="${H}" fill="white"/>
          <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="black"/>
        </mask>
      </defs>
      <rect width="${W}" height="${H}" fill="rgba(0,0,0,0.62)" mask="url(#tut-mask)"/>`;
  } else {
    svg.innerHTML = `<rect width="${W}" height="${H}" fill="rgba(0,0,0,0.62)"/>`;
  }
  svg.setAttribute('width', W);
  svg.setAttribute('height', H);

  /* --- Tooltip content --- */
  const isFirst = index === 0;
  const isLast  = index === TUTORIAL_STEPS.length - 1;

  const prevDisabled = isFirst ? 'opacity-40 cursor-not-allowed' : '';

  tooltip.innerHTML = `
    <div class="tutorial-tooltip-header">
      <span class="tutorial-tooltip-title">${step.title}</span>
      <button class="tutorial-close-btn" onclick="skipTutorial()" title="Tutup tutorial">✕</button>
    </div>
    <div class="tutorial-tooltip-body">
      <div class="tutorial-tooltip-text">${step.content}</div>
      <div class="tutorial-dots" id="tutDots"></div>
    </div>
    <div class="tutorial-tooltip-footer">
      <button class="tutorial-skip-btn" onclick="skipTutorial()">Lewati Tutorial</button>
      <div class="tutorial-nav-btns">
        <button class="tutorial-prev-btn ${prevDisabled}" onclick="${isFirst ? '' : 'prevTutorialStep()'}" ${isFirst ? 'disabled' : ''}>← Kembali</button>
        <button class="tutorial-next-btn" onclick="${isLast ? 'finishTutorial()' : 'nextTutorialStep()'}">
          ${isLast ? '🎉 Selesai' : 'Lanjut →'}
        </button>
      </div>
    </div>`;

  /* --- Progress dots --- */
  const dotsEl = document.getElementById('tutDots');
  TUTORIAL_STEPS.forEach((_, i) => {
    const dot = document.createElement('div');
    dot.className = `tutorial-dot${i === index ? ' active' : ''}`;
    dot.title = `Langkah ${i + 1}`;
    dot.onclick = () => showTutorialStep(i);
    dotsEl.appendChild(dot);
  });

  /* --- Position tooltip --- */
  positionTooltip(tooltip, spotRect, step.position);
}

/* =====================================================
   TOOLTIP POSITIONING
===================================================== */
function positionTooltip(tooltip, spotRect, position) {
  tooltip.style.cssText = ''; // reset
  const margin = 16;
  const W = window.innerWidth;
  const H = window.innerHeight;

  // Show briefly to measure size
  tooltip.style.visibility = 'hidden';
  tooltip.style.display    = 'block';
  const tw = tooltip.offsetWidth  || 320;
  const th = tooltip.offsetHeight || 200;
  tooltip.style.visibility = '';

  if (!spotRect || position === 'center') {
    // Center on screen
    tooltip.style.left = Math.max(margin, (W - tw) / 2) + 'px';
    tooltip.style.top  = Math.max(margin, (H - th) / 2) + 'px';
    return;
  }

  const { x, y, w, h } = spotRect;
  let top, left;

  switch (position) {
    case 'bottom':
      top  = y + h + margin;
      left = clamp(x + w / 2 - tw / 2, margin, W - tw - margin);
      break;
    case 'top':
      top  = y - th - margin;
      left = clamp(x + w / 2 - tw / 2, margin, W - tw - margin);
      break;
    case 'right':
      top  = clamp(y + h / 2 - th / 2, margin, H - th - margin);
      left = x + w + margin;
      break;
    case 'left':
      top  = clamp(y + h / 2 - th / 2, margin, H - th - margin);
      left = x - tw - margin;
      break;
    default:
      top  = (H - th) / 2;
      left = (W - tw) / 2;
  }

  // Clamp to viewport
  top  = clamp(top,  margin, H - th - margin);
  left = clamp(left, margin, W - tw - margin);

  tooltip.style.top  = top  + 'px';
  tooltip.style.left = left + 'px';
}

function clamp(val, min, max) { return Math.min(max, Math.max(min, val)); }

/* =====================================================
   NAVIGATION
===================================================== */
function nextTutorialStep() {
  showTutorialStep(tutStep + 1);
}

function prevTutorialStep() {
  showTutorialStep(tutStep - 1);
}

function skipTutorial() {
  closeTutorialUI();
  localStorage.setItem(TUTORIAL_KEY, '1');
}

function finishTutorial() {
  closeTutorialUI();
  localStorage.setItem(TUTORIAL_KEY, '1');
  // Show a brief success message
  showTutorialComplete();
}

function closeTutorialUI() {
  tutActive = false;
  removeHighlight();
  const overlay = document.getElementById('tutorialOverlay');
  const svg     = document.getElementById('tutorialSpotlight');
  const tooltip = document.getElementById('tutorialTooltip');
  if (overlay) { overlay.classList.remove('active'); }
  if (svg)     { svg.innerHTML = ''; }
  if (tooltip) { tooltip.innerHTML = ''; }
  // Show FAB again
  document.getElementById('tutorialFab')?.classList.remove('hidden');
}

function removeHighlight() {
  if (highlightEl) {
    highlightEl.classList.remove('tutorial-target-highlight');
    highlightEl = null;
  }
  document.querySelectorAll('.tutorial-target-highlight')
    .forEach(el => el.classList.remove('tutorial-target-highlight'));
}

function showTutorialComplete() {
  const toast = document.createElement('div');
  toast.style.cssText = `
    position: fixed; bottom: 5rem; right: 1.5rem; z-index: 9900;
    background: linear-gradient(135deg, #6366f1, #8b5cf6);
    color: white; padding: 0.8rem 1.2rem; border-radius: 12px;
    font-size: 0.85rem; font-weight: 600;
    box-shadow: 0 8px 20px rgba(99,102,241,0.4);
    animation: slide-in-up 0.3s ease;
  `;
  toast.textContent = '🎉 Tutorial selesai! Selamat belajar!';
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 3500);
}

/* =====================================================
   FAB — Re-open tutorial
===================================================== */
function restartTutorial() {
  localStorage.removeItem(TUTORIAL_KEY);
  startTutorial();
}

/* Handle section changes (called from main.js) */
function onSectionChange(name) {
  // If tutorial is active, re-render after navigation is done
  if (tutActive) {
    setTimeout(() => renderOverlay(TUTORIAL_STEPS[tutStep], tutStep), 350);
  }
}

/* Reposition on resize */
window.addEventListener('resize', () => {
  if (tutActive) {
    renderOverlay(TUTORIAL_STEPS[tutStep], tutStep);
  }
});
