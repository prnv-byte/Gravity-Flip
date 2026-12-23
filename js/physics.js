// Pure game rules: no canvas, no DOM. Safe to test on its own.
const Physics = (() => {
  const newPlayer = () => ({
    dist: 0,                                  // distance travelled in the level
    y: CONFIG.floorY - CONFIG.playerSize,
    vy: 0, dir: 1,                            // 1 = gravity down, -1 = up
    grounded: true, buffer: 0, flips: 0
  });

  const requestFlip = p => { p.buffer = CONFIG.flipBuffer; };

  function step(p, level, dt) {
    let flipped = false;
    if (p.buffer > 0 && (p.grounded || CONFIG.allowAirFlip)) {
      p.dir *= -1; p.vy = 0; p.grounded = false; p.buffer = 0; p.flips++;
      flipped = true;
    }
    p.buffer = Math.max(0, p.buffer - dt);

    p.dist += level.speed * dt;
    const wasGrounded = p.grounded;
    p.vy = Math.max(-CONFIG.maxFall, Math.min(CONFIG.maxFall, p.vy + CONFIG.gravity * p.dir * dt));
    p.y += p.vy * dt;

    const top = CONFIG.ceilY, bottom = CONFIG.floorY - CONFIG.playerSize;
    p.grounded = false;
    if (p.dir === 1 && p.y >= bottom) { p.y = bottom; p.vy = 0; p.grounded = true; }
    if (p.dir === -1 && p.y <= top)   { p.y = top;    p.vy = 0; p.grounded = true; }
    return { flipped, landed: p.grounded && !wasGrounded };
  }

  // Obstacle rectangle in level coordinates.
  function rect(o) {
    const y = o.side === 'floor' ? CONFIG.floorY - o.h
            : o.side === 'ceil' ? CONFIG.ceilY : o.y;
    return { x: o.x, y, w: o.w, h: o.h };
  }

  function overlapsRect(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }

  // Spikes are tested as triangles so empty corners never kill the player.
  function hitsSpikes(box, o) {
    const n = Math.max(1, Math.round(o.w / 30)), w = o.w / n;
    for (let i = 0; i < n; i++) {
      const left = o.x + i * w, mid = left + w / 2;
      if (box.x >= left + w || box.x + box.w <= left) continue;
      const nearestX = Math.max(box.x, Math.min(mid, box.x + box.w));
      const reach = o.h * (1 - Math.abs(nearestX - mid) / (w / 2));
      if (o.side === 'floor' && box.y + box.h > CONFIG.floorY - reach) return true;
      if (o.side === 'ceil' && box.y < CONFIG.ceilY + reach) return true;
    }
    return false;
  }

  function collides(p, level) {
    const k = CONFIG.hitboxInset, s = CONFIG.playerSize - k * 2;
    const box = { x: CONFIG.playerX + p.dist + k, y: p.y + k, w: s, h: s };
    return level.obstacles.some(o =>
      o.type === 'spike' ? hitsSpikes(box, o) : overlapsRect(box, rect(o)));
  }

  const reachedPortal = (p, level) => CONFIG.playerX + p.dist >= level.length;

  return { newPlayer, requestFlip, step, rect, collides, reachedPortal };
})();
