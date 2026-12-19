// Gold Tower Demolition v0.5.0. The game waits in its title state during browser playback.
(() => {
  'use strict';
  const byId = (id) => document.getElementById(id);
  const cover = byId('cover');
  const title = byId('gt');
  const go = byId('gt-go');
  const film = byId('gt-film');
  const video = byId('gt-video');
  const screen = byId('canvas');
  const hint = byId('gt-capture');
  let phase = 'loading';
  let progress = 0;
  let timer, skipKey, safety, skipClick = false;
  window.goldTowerIntroState = 0;
  for (let i = 1; i <= 26; ++i) {
    const ember = document.createElement('i');
    ember.style.cssText = 'left:' + (34.5 + 29 * (.3178 * i % 1)) + '%;animation-duration:' +
      (13 + i % 7) + 's;animation-delay:-' + (i * .618034 % 1 * (13 + i % 7)) + 's';
    byId('gt-embers').appendChild(ember);
  }

  function lock() {
    screen.focus({ preventScroll: true });
    if (document.pointerLockElement || !screen.requestPointerLock) return;
    try {
      const request = screen.requestPointerLock();
      if (request && request.catch) request.catch(() => {});
    } catch (_) { /* On some portals, a click in the game is required. */ }
  }
  function locked() {
    hint.hidden = phase !== 'game' || !!document.pointerLockElement;
  }
  document.addEventListener('pointerlockchange', locked);
  function finish(code) {
    if (phase !== 'film') return;
    phase = 'game';
    video.pause();
    clearTimeout(safety);
    film.hidden = true;
    window.goldTowerIntroState = code;
    screen.focus({ preventScroll: true });
    locked();
    setTimeout(() => { hint.hidden = true; }, 8500);
    video.removeAttribute('src');
    video.load();
  }
  function skip() {
    if (phase !== 'film') return;
    lock();
    finish(2);
  }
  function launch() {
    if (phase !== 'ready') return;
    phase = 'film';
    title.hidden = true;
    film.hidden = false;
    video.src = 'tower/mission.mp4';
    const playback = video.play();
    if (playback && playback.catch) playback.catch(() => finish(3));
    lock();
    safety = setTimeout(() => { if (!video.currentTime) finish(3); }, 30000);
  }
  function bail() {
    if (phase === 'stopped') return;
    phase = 'stopped';
    clearTimeout(safety);
    clearInterval(timer);
    video.pause();
    title.querySelectorAll('dialog[open]').forEach((d) => d.close());
    hint.hidden = film.hidden = title.hidden = true;
    if (document.pointerLockElement) document.exitPointerLock();
  }
  function check() {
    const step = document.body.dataset.cover;
    if (step === 'failed' || step === 'ended' || cover.classList.contains('unsupported')) {
      bail();
      return;
    }
    if (phase !== 'loading') return;
    if (step === 'click' || document.querySelector('#gate:not([hidden])')) {
      title.hidden = true;
      return;
    }
    title.hidden = false;
    if (window.goldTowerBooted && (step === 'lifted' || cover.hidden)) {
      phase = 'ready';
      go.disabled = false;
      byId('gt-wait').hidden = true;
      clearInterval(timer);
      return;
    }
    const info = byId('progressbar');
    const amount = Number(info && info.getAttribute('aria-valuenow')) || 0;
    progress = Math.max(progress, Math.min(99, Math.round(amount)));
    byId('gt-status').textContent =
      step === 'engine' ? '게임 엔진 준비 중' :
      step === 'level' || step === 'ready' || step === 'lifted' ? '철거 현장 준비 중' :
      '게임 불러오는 중';
    byId('gt-percent').textContent = progress + '%';
    byId('gt-fill').style.transform = 'scaleX(' + progress / 100 + ')';
  }
  new MutationObserver(check).observe(document.body, { attributes:true, attributeFilter:['data-cover'] });
  new MutationObserver(check).observe(cover, { attributes:true, attributeFilter:['class','hidden'] });
  timer = setInterval(check, 160);
  check();
  go.addEventListener('click', launch);
  video.addEventListener('ended', () => finish(1));
  video.addEventListener('error', () => finish(3));
  byId('gt-skip').addEventListener('click', skip);
  // Pointer lock routes clicks to the canvas. Swallow both halves before releasing the character.
  window.addEventListener('mousedown', (event) => {
    if (phase !== 'film') return;
    if (event.button === 0 && video.currentTime > .32) skipClick = true;
    event.preventDefault();
    event.stopImmediatePropagation();
  }, true);
  window.addEventListener('mouseup', (event) => {
    if (phase !== 'film' && !skipClick) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    if (event.button === 0 && skipClick) {
      skipClick = false;
      skip();
    }
  }, true);
  document.addEventListener('visibilitychange', () => {
    if (phase !== 'film') return;
    if (document.hidden) video.pause();
    else video.play().catch(() => finish(3));
  });
  window.addEventListener('keydown', (event) => {
    if (phase === 'stopped') return;
    if (event.code === skipKey && event.repeat) {
      event.preventDefault();
      event.stopImmediatePropagation();
      return;
    }
    if (event.code === 'KeyF' && !event.ctrlKey && !event.altKey && !event.metaKey &&
        !title.querySelector('dialog[open]') && document.fullscreenEnabled) {
      event.preventDefault();
      event.stopImmediatePropagation();
      if (!event.repeat) toggleFullscreen();
      return;
    }
    if (phase === 'game') return;
    if (phase === 'film' && (event.code === 'Space' || event.code === 'Enter')) {
      event.preventDefault();
      event.stopImmediatePropagation();
      if (!event.repeat) {
        skipKey = event.code;
        skip();
      }
      return;
    }
    if (phase === 'film') {
      if (event.code !== 'Escape' && event.code !== 'F11') event.preventDefault();
      event.stopImmediatePropagation();
    } else if (!title.hidden && !title.contains(event.target)) {
      if (event.code === 'Tab') { byId('gt-expand').focus(); return; }
      event.stopImmediatePropagation();
    }
  }, true);
  window.addEventListener('keyup', (event) => {
    if (event.code === skipKey) {
      event.stopImmediatePropagation();
      skipKey = null;
    }
  }, true);
  title.querySelectorAll('[data-gt-open]').forEach((button) => {
    button.addEventListener('click', () => byId(button.dataset.gtOpen).showModal());
  });
  title.querySelectorAll('dialog').forEach((d) => d.addEventListener('click', (e) => {
    if (e.target !== d) return;
    const r = d.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) d.close();
  }));
  const expand = byId('gt-expand');
  expand.hidden = !document.fullscreenEnabled;
  async function toggleFullscreen() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch (_) { expand.hidden = true; }
  }
  expand.addEventListener('click', toggleFullscreen);
  document.addEventListener('fullscreenchange', () => {
    expand.querySelector('span').textContent = document.fullscreenElement ? '창 모드' : '전체 화면';
  });
})();
