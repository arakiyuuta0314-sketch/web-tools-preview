(() => {
  'use strict';

  const current = Number(document.querySelector('meta[name="preview-build"]')?.content);
  if (!Number.isSafeInteger(current) || current < 1 || !/^https?:$/.test(location.protocol)) return;

  const manifest = new URL('preview-version.json', location.href);
  const storageKey = 'preview-update:' + manifest.pathname;
  const initialURL = new URL(location.href);
  const attempt = Number(initialURL.searchParams.get('_previewBuild'));
  const navigation = performance.getEntriesByType('navigation')[0];
  let mayAutoUpdate = navigation?.type === 'navigate' && !document.hidden;
  let running = false;
  let checkAgain = false;
  let next = 0;
  let dismissed = 0;
  let notice;

  function cleanURL() {
    const url = new URL(location.href);
    url.search = url.search.slice(1).split('&').filter(part =>
      !/^_preview(?:Build|Nonce)(?:=|$)/.test(part)).join('&');
    return url;
  }

  // Clear a completed attempt, but preserve a newer pending one.
  try {
    const recorded = Number(sessionStorage.getItem(storageKey));
    if (recorded > 0 && recorded <= current) sessionStorage.removeItem(storageKey);
  } catch {}
  if (attempt > 0 && current >= attempt) history.replaceState(history.state, '', cleanURL());

  function alreadyAttempted(build) {
    if (attempt >= build) return true;
    try { return Number(sessionStorage.getItem(storageKey)) >= build; }
    catch { return false; }
  }

  let navigating = false;
  function update(build, manual = false) {
    if (navigating || !Number.isSafeInteger(build) || build <= current || (!manual && alreadyAttempted(build))) return;
    navigating = true;
    try { sessionStorage.setItem(storageKey, String(Math.max(Number(sessionStorage.getItem(storageKey)) || 0, build))); } catch {}
    const url = cleanURL();
    const separator = url.search ? '&' : '?';
    url.search += separator + '_previewBuild=' + build + '&_previewNonce=' + Date.now();
    location.replace(url.href);
  }

  function showNotice(build) {
    if (build <= dismissed) return;
    if (!notice) {
      notice = document.createElement('aside');
      notice.id = 'preview-update';
      notice.style.cssText = 'position:fixed;z-index:1000;top:calc(env(safe-area-inset-top) + 6px);' +
        'left:50%;transform:translateX(-50%);width:max-content;max-width:calc(100% - 16px);' +
        'box-sizing:border-box;padding:4px 8px;display:flex;align-items:center;gap:6px;' +
        'border:1px solid #ddd;border-radius:10px;background:#fff;color:#202124;' +
        'box-shadow:0 2px 12px #0003;font:13px/1.3 system-ui';
      const message = document.createElement('span');
      message.setAttribute('role', 'status');
      const button = (label, action) => {
        const element = document.createElement('button');
        element.type = 'button';
        element.textContent = label;
        element.style.cssText = 'font:inherit;flex:none;min-height:36px;padding:4px 8px;cursor:pointer';
        element.addEventListener('click', action);
        return element;
      };
      const apply = button('更新', () => update(next, true));
      const close = button('×', () => {
        dismissed = next;
        notice.remove();
      });
      close.setAttribute('aria-label', '更新通知を閉じる');
      notice.append(message, apply, close);
    }
    const tried = alreadyAttempted(build);
    notice.firstChild.textContent = tried ? '更新版を読み込めませんでした' : '新しい試遊版があります';
    notice.children[1].textContent = tried ? '\u518d\u8a66\u884c' : '\u66f4\u65b0';
    if (!notice.isConnected) document.body.append(notice);
  }

  async function check(startup = false) {
    if (document.hidden || !navigator.onLine || navigating) return;
    if (running) {
      checkAgain = true;
      return;
    }
    running = true;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 4500);
    try {
      manifest.searchParams.set('_check', Date.now() + '-' + Math.random());
      const response = await fetch(manifest, {cache: 'no-store', signal: controller.signal});
      if (!response.ok) return;
      const {build} = await response.json();
      if (!Number.isSafeInteger(build) || build <= current || build < next) return;
      next = build;
      if (document.hidden) return;
      if (startup && mayAutoUpdate && !alreadyAttempted(build)) update(build);
      else showNotice(build);
    } catch {
      // Preview checks are optional when the network or publisher is unavailable.
    } finally {
      clearTimeout(timeout);
      running = false;
      if (checkAgain) {
        checkAgain = false;
        check();
      }
    }
  }

  function protectPlay() { mayAutoUpdate = false; }
  for (const event of ['pointerdown', 'keydown', 'click', 'input']) {
    window.addEventListener(event, protectPlay, {capture: true, passive: true, once: true});
  }
  window.addEventListener('blur', protectPlay);
  let ready = false;
  function resume() {
    protectPlay();
    if (ready) check();
  }
  window.addEventListener('focus', () => { if (ready) resume(); });
  window.addEventListener('pageshow', event => { if (event.persisted) resume(); });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) protectPlay();
    else resume();
  });
  document.addEventListener('DOMContentLoaded', () => {
    ready = true;
    check(true);
  }, {once: true});
})();
