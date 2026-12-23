// Saved progress. Missing or broken LocalStorage never blocks play.
const Storage = (() => {
  const KEY = 'gravityflip.v1';
  const fresh = () => ({ unlocked: 1, best: {}, sound: true });

  function load() {
    try {
      const d = JSON.parse(localStorage.getItem(KEY));
      if (!d || typeof d !== 'object') return fresh();
      const unlocked = Number.isInteger(d.unlocked)
        ? Math.min(Math.max(d.unlocked, 1), LEVELS.length) : 1;
      const best = d.best && typeof d.best === 'object' ? d.best : {};
      // cleared what used to be the last level: open the new one after it
      const open = best[unlocked - 1]?.flips != null
        ? Math.min(unlocked + 1, LEVELS.length) : unlocked;
      return { unlocked: open, best, sound: d.sound !== false };
    } catch (e) { return fresh(); }
  }

  function save(data) {
    try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) { /* play on */ }
  }
  return { load, save };
})();
