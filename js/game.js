// Game controller: states, transitions, HUD, menus and the main loop.
(() => {
  const $ = id => document.getElementById(id);
  const save = Storage.load();
  let state = 'menu';            // menu | playing | paused | dead | levelComplete | gameComplete
  let index = save.unlocked - 1;
  let player = Physics.newPlayer();
  let last = null, acc = 0, time = 0, endedAt = 0, primary = null;

  const level = () => LEVELS[index];
  const progress = () => Math.min(100, Math.floor(
    (CONFIG.playerX + player.dist) / level().length * 100));
  const record = i => save.best[i] || {};
  const plural = n => n === 1 ? '1 flip' : `${n} flips`;

  function button(label, fn, isPrimary) {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = label;
    if (isPrimary) { b.className = 'primary'; primary = fn; }
    b.addEventListener('click', fn);
    return b;
  }

  function show(title, text, actions, withLevels) {
    $('ovTitle').textContent = title;
    $('ovText').textContent = text;
    $('actions').replaceChildren(...actions.map(([l, f], i) => button(l, f, i === 0)));
    $('levels').replaceChildren(...(withLevels ? LEVELS.map((lv, i) => {
      const b = button(String(i + 1), () => { index = i; menu(); });
      b.disabled = i >= save.unlocked;
      b.title = b.disabled ? 'Locked' : lv.name;
      b.setAttribute('aria-current', String(i === index));
      return b;
    }) : []));
    $('overlay').hidden = false;
    $('actions').firstChild.focus({ preventScroll: true });
  }

  function hud() {
    $('hudLevel').textContent = 'Level ' + (index + 1);
    $('hudFlips').textContent = player.flips;
    $('barFill').style.width = progress() + '%';
    $('pauseBtn').disabled = state !== 'playing';
    $('soundBtn').textContent = save.sound ? 'Sound on' : 'Sound off';
  }

  function reset() {
    player = Physics.newPlayer(); acc = 0; Renderer.clear();
  }

  function menu() {
    state = 'menu'; reset();
    const r = record(index);
    const best = r.flips != null ? `Best clear: ${plural(r.flips)}`
      : r.progress ? `Best run: ${r.progress}%` : 'Not cleared yet';
    show('GRAVITY FLIP', `Flip. Adapt. Escape.\nLevel ${index + 1}: ${level().name}. ${best}`,
      [['Play', start]], true);
    hud();
  }

  function start() {
    reset(); state = 'playing';
    $('overlay').hidden = true;
    document.activeElement && document.activeElement.blur();
    hud();
  }

  function pause() {
    if (state === 'playing') {
      state = 'paused';
      show('Paused', `Level ${index + 1}: ${level().name}`,
        [['Resume', resume], ['Restart level', start], ['Menu', menu]]);
      hud();
    } else if (state === 'paused') resume();
  }

  function resume() { state = 'playing'; $('overlay').hidden = true; document.activeElement.blur(); hud(); }

  function die() {
    state = 'dead'; endedAt = time; Sound.die();
    Renderer.burst(CONFIG.playerX + 17, player.y + 17, '#FF9B62', 30);
    const r = record(index);
    save.best[index] = { ...r, progress: Math.max(r.progress || 0, progress()) };
    Storage.save(save);
    show('Crashed', `You reached ${progress()}% with ${plural(player.flips)}.`,
      [['Retry', start], ['Menu', menu]]);
    hud();
  }

  // Speed is fixed per level, so every clear takes the same time: fewer flips is the score.
  function win() {
    endedAt = time; Sound.win();
    const r = record(index);
    const isBest = r.flips == null || player.flips < r.flips;
    save.best[index] = { progress: 100, flips: isBest ? player.flips : r.flips };
    save.unlocked = Math.max(save.unlocked, Math.min(index + 2, LEVELS.length));
    Storage.save(save);
    const summary = `${plural(player.flips)}. ` + (isBest ? 'New best!' : `Best: ${r.flips}.`);
    if (index === LEVELS.length - 1) {
      state = 'gameComplete';
      show('You escaped', `All ${LEVELS.length} levels cleared.\n${summary}`,
        [['Play again', () => { index = 0; start(); }], ['Menu', menu]]);
    } else {
      state = 'levelComplete';
      show('Level complete', summary,
        [['Next level', () => { index++; start(); }], ['Replay', start], ['Menu', menu]]);
    }
    hud();
  }

  function flip() {
    if (state === 'playing') Physics.requestFlip(player);
    // short delay so a late in-game tap does not skip the result screen
    else if (state !== 'paused' && time - endedAt > 0.4 && primary) primary();
  }

  function update(dt) {
    const result = Physics.step(player, level(), dt);
    if (result.flipped) {
      Sound.flip(player.dir === -1);
      Renderer.burst(CONFIG.playerX + 8, player.y + (player.dir === 1 ? 2 : 32), '#63E6E2', 10);
    }
    if (Physics.collides(player, level())) die();
    else if (Physics.reachedPortal(player, level())) win();
  }

  function frame(now) {
    const dt = last === null ? 0 : Math.min(0.05, (now - last) / 1000);
    last = now; time += dt;
    if (state === 'playing') {
      acc += dt;
      while (acc >= CONFIG.step && state === 'playing') { acc -= CONFIG.step; update(CONFIG.step); }
      hud();
    }
    Renderer.draw(level(), player, time, state === 'paused' ? 0 : dt, state !== 'dead');
    requestAnimationFrame(frame);
  }

  Sound.enabled = save.sound;
  $('soundBtn').addEventListener('click', e => {
    save.sound = !save.sound; Sound.enabled = save.sound; Storage.save(save); hud();
    e.currentTarget.blur();
  });
  $('pauseBtn').addEventListener('click', pause);
  document.addEventListener('visibilitychange', () => { if (document.hidden && state === 'playing') pause(); });
  window.addEventListener('resize', Renderer.resize);
  Input.bind({ flip, pause });
  Renderer.resize();
  menu();
  requestAnimationFrame(frame);
})();
