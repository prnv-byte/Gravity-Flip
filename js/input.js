// Turns keyboard, mouse and touch into game actions. One press = one action.
const Input = {
  bind({ flip, pause }) {
    window.addEventListener('keydown', e => {
      if (e.code === 'Space' || e.key === ' ') {
        e.preventDefault();
        if (!e.repeat) flip('key');
      } else if ((e.key === 'Escape' || e.key.toLowerCase() === 'p') && !e.repeat) {
        pause();
      }
    });
    // stops a focused button from also "clicking" when Space is released
    window.addEventListener('keyup', e => { if (e.code === 'Space') e.preventDefault(); });
    // pointer events cover mouse and touch without double firing
    for (const id of ['stage', 'hint']) {
      document.getElementById(id).addEventListener('pointerdown', e => {
        if (e.button !== 0) return;
        e.preventDefault();
        flip('pointer');
      });
    }
  }
};
