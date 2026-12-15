(() => {
  'use strict';
  const key = 'digitalis.theme';
  const root = document.documentElement;
  const media = window.matchMedia('(prefers-color-scheme: dark)');
  const themeColor = document.createElement('meta');
  themeColor.name = 'theme-color';
  const normalize = value => value === 'light' || value === 'dark' ? value : 'system';
  let mode = 'system';
  try { mode = normalize(window.localStorage.getItem(key)); } catch { /* optional preference */ }

  const effectiveScheme = () => mode === 'system' ? (media.matches ? 'dark' : 'light') : mode;

  function apply() {
    const scheme = effectiveScheme();
    if (mode === 'system') delete root.dataset.phyllotaxisScheme;
    else root.dataset.phyllotaxisScheme = mode;
    const canvas = window.getComputedStyle(root).backgroundColor;
    if (canvas === 'transparent' || canvas === 'rgba(0, 0, 0, 0)') {
      themeColor.remove();
    } else {
      themeColor.content = canvas;
      if (!themeColor.isConnected) document.head.append(themeColor);
    }
    const toggle = document.getElementById('theme-toggle');
    const state = document.getElementById('theme-state');
    if (toggle) toggle.setAttribute('aria-pressed', String(scheme === 'dark'));
    if (state) state.textContent = mode === 'system' ? `System: ${scheme}` : `Selected: ${scheme}`;
  }

  function select(next) {
    mode = normalize(next);
    try {
      if (mode === 'system') window.localStorage.removeItem(key);
      else window.localStorage.setItem(key, mode);
    } catch { /* theme still works in this document */ }
    apply();
  }

  apply();
  media.addEventListener('change', () => { if (mode === 'system') apply(); });
  window.addEventListener('storage', event => {
    if (event.key !== key && event.key !== null) return;
    try { if (event.storageArea !== window.localStorage) return; } catch { return; }
    mode = normalize(event.newValue);
    apply();
  });
  document.addEventListener('DOMContentLoaded', () => {
    const settings = document.getElementById('theme-settings');
    const toggle = document.getElementById('theme-toggle');
    const reset = document.getElementById('theme-system');
    if (!settings || !toggle || !reset) return;
    toggle.addEventListener('click', () => select(effectiveScheme() === 'dark' ? 'light' : 'dark'));
    reset.addEventListener('click', () => select('system'));
    apply();
    toggle.hidden = false;
    settings.hidden = false;
  });
})();
