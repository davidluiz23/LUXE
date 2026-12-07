/* Applied before styles load, so navigation never flashes the other theme. */
(function () {
  'use strict';
  const root = document.documentElement;
  const valid = value => value === 'light' || value === 'dark';
  let saved, paused = false;
  try { saved = localStorage.getItem('alkebulan-theme'); paused = localStorage.getItem('alkebulan-motion') === 'paused'; } catch (_) {}
  const requested = new URLSearchParams(location.search).get('theme');
  root.dataset.theme = valid(requested) ? requested : valid(saved) ? saved : 'dark';
  if (valid(requested)) {try {localStorage.setItem('alkebulan-theme', requested);} catch (_) {}}
  root.dataset.motion = paused ? 'paused' : 'playing';
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  function updateControls() {
    const dark = root.dataset.theme === 'dark';
    document.querySelectorAll('[data-theme-toggle]').forEach(button => {
      button.setAttribute('aria-label', 'Switch to ' + (dark ? 'light' : 'dark') + ' theme');
      button.setAttribute('aria-pressed', String(dark));
      button.querySelector('span').textContent = dark ? 'Dark' : 'Light';
      button.title = 'Switch to ' + (dark ? 'light' : 'dark');
    });
    document.querySelectorAll('[data-background-motion],[data-atelier-motion]').forEach(button => {
      button.disabled = motion.matches;
      button.setAttribute('aria-pressed', String(paused));
      button.textContent = motion.matches ? 'Motion reduced' : paused ? 'Resume motion' : 'Pause motion';
    });
  }
  function setTheme(value) {
    if (!valid(value)) return;
    root.dataset.theme = value;
    try { localStorage.setItem('alkebulan-theme', value); } catch (_) {}
    // A comparison URL supplies the initial theme; later choices survive a reload.
    const url = new URL(location.href);
    if (url.searchParams.has('theme')) { url.searchParams.set('theme', value); history.replaceState(history.state, '', url); }
    updateControls();
    dispatchEvent(new CustomEvent('atelier:themechange', {detail: {theme: value}}));
  }
  function setPaused(value) {
    paused = Boolean(value);
    root.dataset.motion = paused ? 'paused' : 'playing';
    try { localStorage.setItem('alkebulan-motion', root.dataset.motion); } catch (_) {}
    updateControls();
    dispatchEvent(new CustomEvent('atelier:motionchange', {detail: {paused, reduced: motion.matches}}));
  }
  window.AlkebulanAppearance = {setTheme, setPaused, get theme() {return root.dataset.theme;}, get paused() {return paused;}};
  function ready() {
    let tools = document.querySelector('.atelier-tools') || document.querySelector('.nav-icons');
    if (!tools) {tools = document.createElement('div');tools.className = 'atelier-standalone-appearance';document.body.append(tools);}
    if (tools && !tools.querySelector('[data-theme-toggle]')) {
      const button = document.createElement('button');
      button.type = 'button'; button.className = 'atelier-theme-toggle'; button.dataset.themeToggle = '';
      button.innerHTML = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="8" stroke="currentColor" stroke-width="1.5"/><path d="M12 4a8 8 0 0 1 0 16V4Z" fill="currentColor"/></svg><span></span>';
      tools.prepend(button);
      button.addEventListener('click', () => setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark'));
    }
    const field = document.createElement('div');
    field.className = 'atelier-symbol-field'; field.setAttribute('aria-hidden', 'true');
    field.innerHTML = '<i class="at-living-mark"></i><i class="at-living-lines"></i><i class="at-living-mark"></i><i class="at-living-lines"></i>';
    document.body.prepend(field);
    let footer = document.querySelector('.atelier-footer-bottom') || document.querySelector('footer');
    if (!footer) {footer = document.createElement('div');footer.className = 'atelier-standalone-motion';document.body.append(footer);}
    if (footer) {
      const button = document.createElement('button');
      button.type = 'button'; button.className = 'atelier-motion-toggle'; button.dataset.backgroundMotion = '';
      footer.append(button);
    }
    document.querySelectorAll('[data-background-motion],[data-atelier-motion]').forEach(button => button.addEventListener('click', () => setPaused(!paused)));
    document.addEventListener('visibilitychange', () => {root.dataset.pageHidden = String(document.hidden);});
    motion.addEventListener('change', () => {updateControls(); dispatchEvent(new CustomEvent('atelier:motionchange', {detail: {paused, reduced: motion.matches}}));});
    updateControls();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ready, {once: true}); else ready();
})();
