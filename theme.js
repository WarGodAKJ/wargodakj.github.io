// Run in the head so the first paint uses the saved preference.
(() => {
  const key = 'portfolio-theme';
  const root = document.documentElement;
  const system = matchMedia('(prefers-color-scheme: dark)');
  let chosen;
  try { chosen = localStorage.getItem(key); } catch {}
  let button;
  function apply() {
    const dark = chosen ? chosen === 'dark' : system.matches;
    root.dataset.theme = dark ? 'dark' : 'light';
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content',dark ? '#10191f' : '#f7f5f0');
    button?.setAttribute('aria-pressed', String(dark));
    if (button) button.title = dark ? 'Switch to light mode' : 'Switch to dark mode';
  }
  apply();
  system.addEventListener('change',apply);
  window.addEventListener('storage', e => {
    if (e.key === key) { chosen=e.newValue; apply(); }
  });
  document.addEventListener('DOMContentLoaded', () => {
    button = document.querySelector('.theme-toggle');
    button.hidden = false;
    apply();
    let timer;
    button.onclick = () => {
      chosen = root.dataset.theme === 'dark' ? 'light' : 'dark';
      root.classList.add('switching');
      apply();
      clearTimeout(timer);
      timer = setTimeout(()=>root.classList.remove('switching'),300);
      try { localStorage.setItem(key,chosen); } catch {}
    };
  });
})();