// All drawing. Reads game state, never changes it.
const Renderer = (() => {
  const C = { field: '#0D1426', line: '#26334E', cyan: '#63E6E2', orange: '#FF9B62', white: '#F4F7FF', muted: '#9AA8C4' };
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let particles = [];

  // Match the backing store to the screen for sharp edges; logical size stays 960x540.
  function resize() {
    const box = canvas.getBoundingClientRect();
    const fit = Math.min(box.width / CONFIG.width, box.height / CONFIG.height) || 1;
    const k = Math.min(3, fit * (window.devicePixelRatio || 1));
    canvas.width = Math.round(CONFIG.width * k);
    canvas.height = Math.round(CONFIG.height * k);
  }

  function burst(x, y, color, count) {
    if (calm) return;
    for (let i = 0; i < count; i++) {
      particles.push({ x, y, color, life: 0.45,
        vx: (Math.random() - 0.7) * 260, vy: (Math.random() - 0.5) * 260 });
    }
  }
  const clear = () => { particles = []; };

  function glow(color, blur) { ctx.shadowColor = color; ctx.shadowBlur = blur; }

  function drawSpikes(o, x) {
    const n = Math.max(1, Math.round(o.w / 30)), w = o.w / n;
    const base = o.side === 'floor' ? CONFIG.floorY : CONFIG.ceilY;
    const tip = o.side === 'floor' ? base - o.h : base + o.h;
    ctx.beginPath();
    for (let i = 0; i < n; i++) {
      ctx.moveTo(x + i * w, base);
      ctx.lineTo(x + i * w + w / 2, tip);
      ctx.lineTo(x + (i + 1) * w, base);
    }
    ctx.fill();
  }

  // Stripes keep blocks readable as "danger" without relying on colour.
  function drawBlock(r, x) {
    ctx.save();
    ctx.beginPath(); ctx.rect(x, r.y, r.w, r.h); ctx.fill();
    ctx.shadowBlur = 0; ctx.clip();
    ctx.strokeStyle = C.field; ctx.lineWidth = 5;
    for (let s = -r.h; s < r.w; s += 16) {
      ctx.beginPath(); ctx.moveTo(x + s, r.y + r.h); ctx.lineTo(x + s + r.h, r.y); ctx.stroke();
    }
    ctx.restore();
  }

  function draw(level, p, time, dt, showPlayer) {
    const { width: W, height: H, ceilY, floorY, playerSize: S, playerX } = CONFIG;
    ctx.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);
    ctx.shadowBlur = 0;
    ctx.fillStyle = C.field; ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = 'rgba(38,51,78,.55)'; ctx.lineWidth = 1;
    const offset = calm ? 0 : (p.dist * 0.4) % 60;
    ctx.beginPath();
    for (let x = -offset; x < W; x += 60) { ctx.moveTo(x, ceilY); ctx.lineTo(x, floorY); }
    for (let y = ceilY + 50; y < floorY; y += 50) { ctx.moveTo(0, y); ctx.lineTo(W, y); }
    ctx.stroke();

    ctx.fillStyle = C.line;
    ctx.fillRect(0, ceilY - 18, W, 18); ctx.fillRect(0, floorY, W, 18);
    ctx.fillStyle = C.muted;
    ctx.fillRect(0, ceilY - 1, W, 1); ctx.fillRect(0, floorY, W, 1);

    ctx.fillStyle = C.orange; glow(C.orange, 10);
    for (const o of level.obstacles) {
      const x = o.x - p.dist;
      if (x > W || x + o.w < 0) continue;
      if (o.type === 'spike') drawSpikes(o, x); else drawBlock(Physics.rect(o), x);
    }

    const px = level.length - p.dist;
    if (px < W + 60) {
      const pulse = calm ? 0 : Math.sin(time * 4) * 6;
      ctx.strokeStyle = C.cyan; glow(C.cyan, 22 + pulse); ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.ellipse(px + 24, (ceilY + floorY) / 2, 28 + pulse / 2, (floorY - ceilY) / 2 - 8, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.shadowBlur = 0;
    particles = particles.filter(q => (q.life -= dt) > 0);
    for (const q of particles) {
      q.x += q.vx * dt; q.y += q.vy * dt;
      ctx.globalAlpha = q.life / 0.45; ctx.fillStyle = q.color;
      ctx.fillRect(q.x, q.y, 5, 5);
    }
    ctx.globalAlpha = 1;

    if (showPlayer) {
      const stretch = calm || p.grounded ? 0 : Math.min(0.22, Math.abs(p.vy) / 5000);
      const w = S * (1 - stretch), h = S * (1 + stretch);
      const x = playerX + (S - w) / 2;
      const y = p.dir === 1 ? p.y + S - h : p.y;
      ctx.fillStyle = C.white; glow(C.cyan, 14);
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(x, y, w, h, 8); else ctx.rect(x, y, w, h);
      ctx.fill();
      // eye marker sits on the side gravity is pulling toward
      ctx.shadowBlur = 0; ctx.fillStyle = C.cyan;
      ctx.fillRect(x + w - 14, p.dir === 1 ? y + h - 12 : y + 6, 7, 6);
    }
  }

  return { draw, resize, burst, clear };
})();
