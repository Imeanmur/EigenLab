/* =====================================================
   EigenLab — visualisasi.js
   Interactive 2D canvas: linear transformation, eigenvectors
   ===================================================== */

function setVisMatrix(a11, a12, a21, a22) {
  const ids = ['vis-a11', 'vis-a12', 'vis-a21', 'vis-a22'];
  const vals = [a11, a12, a21, a22];
  ids.forEach((id, i) => {
    const el = document.getElementById(id);
    if (el) el.value = vals[i];
  });
  updateVisualization();
}

function updateVisualization() {
  const get = id => parseFloat(document.getElementById(id)?.value) || 0;
  const a11 = get('vis-a11') || 1;
  const a12 = get('vis-a12');
  const a21 = get('vis-a21');
  const a22 = get('vis-a22') || 1;

  const canvas = document.getElementById('visCanvas');
  if (!canvas) return;
  const ctx   = canvas.getContext('2d');
  const W     = canvas.width;
  const H     = canvas.height;
  const cx    = W / 2;
  const cy    = H / 2;
  const scale = 60;

  const dark      = document.documentElement.classList.contains('dark');
  const bgColor   = dark ? '#0f0c2e' : '#f8faff';
  const gridColor = dark ? 'rgba(99,102,241,0.1)'   : 'rgba(99,102,241,0.08)';
  const axisColor = dark ? 'rgba(148,163,184,0.3)'  : 'rgba(99,102,241,0.25)';
  const textColor = dark ? '#94a3b8' : '#64748b';
  const tickColor = dark ? 'rgba(148,163,184,0.4)'  : 'rgba(100,116,139,0.5)';

  // Clear
  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, W, H);

  // ── Grid ──
  ctx.strokeStyle = gridColor;
  ctx.lineWidth = 1;
  for (let x = -10; x <= 10; x++) {
    ctx.beginPath(); ctx.moveTo(cx + x * scale, 0); ctx.lineTo(cx + x * scale, H); ctx.stroke();
  }
  for (let y = -10; y <= 10; y++) {
    ctx.beginPath(); ctx.moveTo(0, cy + y * scale); ctx.lineTo(W, cy + y * scale); ctx.stroke();
  }

  // ── Axes ──
  ctx.strokeStyle = axisColor;
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(0, cy); ctx.lineTo(W, cy); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx, 0); ctx.lineTo(cx, H); ctx.stroke();

  // ── Tick marks & numbers ──
  ctx.fillStyle = textColor;
  ctx.font = '11px JetBrains Mono, monospace';
  ctx.textAlign = 'center';
  for (let i = -4; i <= 4; i++) {
    if (i === 0) continue;
    ctx.fillText(i, cx + i * scale, cy + 18);
  }
  ctx.textAlign = 'right';
  for (let i = -4; i <= 4; i++) {
    if (i === 0) continue;
    ctx.fillText(-i, cx - 6, cy - i * scale + 4);
  }
  ctx.textAlign = 'left';
  ctx.fillText('x', W - 16, cy - 6);
  ctx.textAlign = 'center';
  ctx.fillText('y', cx + 6, 14);
  ctx.textAlign = 'left';

  // ── Arrow helper ──
  const drawArrow = (x1, y1, x2, y2, color, width = 2, alpha = 1) => {
    const sx = cx + x1 * scale, sy = cy - y1 * scale;
    const ex = cx + x2 * scale, ey = cy - y2 * scale;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.stroke();
    const angle = Math.atan2(sy - ey, sx - ex);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(ex, ey);
    ctx.lineTo(ex + 10 * Math.cos(angle - 0.4), ey + 10 * Math.sin(angle - 0.4));
    ctx.lineTo(ex + 10 * Math.cos(angle + 0.4), ey + 10 * Math.sin(angle + 0.4));
    ctx.closePath(); ctx.fill();
    ctx.restore();
  };

  // ── Sample vectors + their transforms ──
  const sampleVectors = [
    [1, 0], [0, 1], [1, 1], [-1, 1],
    [0.707, 0.707], [-0.707, 0.707],
    [1, -0.5], [-0.5, 1]
  ];
  sampleVectors.forEach(([vx, vy]) => {
    const tx = a11 * vx + a12 * vy;
    const ty = a21 * vx + a22 * vy;
    drawArrow(0, 0, vx, vy, 'rgba(59,130,246,0.55)', 1.5, 1);
    drawArrow(0, 0, tx, ty, 'rgba(239,68,68,0.60)',  1.5, 1);
    // Dashed connector between tips
    ctx.save();
    ctx.strokeStyle = 'rgba(148,163,184,0.25)';
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(cx + vx * scale, cy - vy * scale);
    ctx.lineTo(cx + tx * scale, cy - ty * scale);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  });

  // ── Eigenvectors ──
  const infoEl = document.getElementById('vis-eigen-info');
  try {
    const mathA  = math.matrix([[a11, a12], [a21, a22]]);
    const epairs = math.eigs(mathA).eigenvectors || [];

    const eigenInfo = epairs.map(ep => {
      const v   = ep.value;
      const re  = (v && typeof v === 'object' && 're' in v) ? v.re : (typeof v === 'number' ? v : Number(v));
      const im  = (v && typeof v === 'object' && 'im' in v) ? Math.abs(v.im) : 0;
      const arr = ep.vector.toArray ? ep.vector.toArray() : ep.vector;
      const vec = arr.map(x => (x && typeof x === 'object' && 're' in x) ? x.re : (typeof x === 'number' ? x : Number(x)));
      return { re, im, vec };
    }).filter(e => e.im < 1e-6);

    eigenInfo.forEach(({ re, vec }) => {
      const mag = Math.sqrt(vec[0] ** 2 + vec[1] ** 2);
      if (mag < 1e-10) return;
      const nx = vec[0] / mag * 4.5;
      const ny = vec[1] / mag * 4.5;

      // Eigenspace line (dashed green)
      ctx.save();
      ctx.strokeStyle = 'rgba(34,197,94,0.55)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([7, 5]);
      ctx.beginPath();
      ctx.moveTo(cx - nx * scale, cy + ny * scale);
      ctx.lineTo(cx + nx * scale, cy - ny * scale);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();

      // Eigenvector arrow
      drawArrow(0, 0, vec[0] / mag * 1.6, vec[1] / mag * 1.6, 'rgba(34,197,94,0.9)', 2.5);

      // λ label
      ctx.save();
      ctx.fillStyle = '#22c55e';
      ctx.font = 'bold 11px JetBrains Mono, monospace';
      const lx = cx + vec[0] / mag * 1.6 * scale + 6;
      const ly = cy - vec[1] / mag * 1.6 * scale - 4;
      ctx.fillText(`λ=${fmt(re, 2)}`, lx, ly);
      ctx.restore();
    });

    // Info panel
    if (infoEl) {
      if (eigenInfo.length === 0) {
        infoEl.innerHTML = '<div class="text-xs text-yellow-500">Tidak ada nilai eigen real untuk matriks ini</div>';
      } else {
        infoEl.innerHTML = eigenInfo.map((e, i) => `
          <div class="p-2.5 rounded-lg bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-100 dark:border-indigo-800">
            <div class="font-bold text-xs text-indigo-600 dark:text-indigo-400 mb-0.5">λ${i + 1} = ${fmt(e.re)}</div>
            <div class="text-xs text-gray-500 dark:text-gray-400 font-mono">v = [${e.vec.map(x => fmt(x, 3)).join(', ')}]</div>
          </div>`).join('');
      }
    }
  } catch (err) {
    if (infoEl) infoEl.innerHTML = `<div class="text-xs text-red-400">Error: ${err.message}</div>`;
  }

  // ── Legend ──
  const legendItems = [
    { color: 'rgba(59,130,246,0.8)',  label: 'Vektor asli' },
    { color: 'rgba(239,68,68,0.8)',   label: 'Hasil transformasi' },
    { color: 'rgba(34,197,94,0.9)',   label: 'Arah Eigenvector' },
  ];
  ctx.font = '11px Plus Jakarta Sans, sans-serif';
  legendItems.forEach((item, i) => {
    const ly = H - 50 + i * 16;
    ctx.fillStyle = item.color;
    ctx.fillRect(12, ly - 3, 14, 3);
    ctx.fillStyle = textColor;
    ctx.fillText(item.label, 32, ly);
  });
}

// Re-export fmt for use in vis (it's also in kalkulator.js but we need it here)
function fmt(x, dec = 3) {
  if (typeof x !== 'number') return String(x);
  const r = Math.round(x * 1e9) / 1e9;
  if (Math.abs(r) < 1e-9) return '0';
  const f = Math.round(r * 1e4) / 1e4;
  if (Number.isInteger(f)) return String(f);
  return f.toFixed(dec).replace(/\.?0+$/, '');
}
