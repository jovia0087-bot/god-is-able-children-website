(() => {
  'use strict';
  const root = document.documentElement;
  const preferenceKey = 'gia-display-mode';
  // White is the default. Dark mode is always the visitor's own choice.
  let theme = 'light';
  try {
    if (localStorage.getItem(preferenceKey) === 'dark') theme = 'dark';
  } catch { /* Display controls still work when browser storage is blocked. */ }
  root.dataset.theme = theme;

  document.addEventListener('DOMContentLoaded', () => {
    const button = document.querySelector('.theme-toggle');
    if (!button) return;
    function updateControl() {
      const dark = root.dataset.theme === 'dark';
      const label = dark ? 'Switch to light mode' : 'Switch to dark mode';
      button.setAttribute('aria-label', label);
      button.setAttribute('title', label);
      button.setAttribute('aria-pressed', String(dark));
    }
    updateControl();
    button.hidden = false;
    button.addEventListener('click', () => {
      root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem(preferenceKey, root.dataset.theme); } catch { /* Optional preference only. */ }
      updateControl();
    });
  });
})();
