// ==UserScript==
// @name        Rei Ayanami - Safari Bar Tinter
// @description Tints the iOS Safari toolbar (#10161f) automatically on any page styled by a Rei Ayanami UserStyle.
// @version     1.0.0
// @match       *://*/*
// @run-at      document-start
// @inject-into content
// @noframes
// ==/UserScript==

(() => {
  'use strict';

  const REI_BAR_COLOR = '#10161f';
  const META_ATTR = 'data-rei-ayanami';
  const ORIG_ATTR = 'data-rei-orig';

  let observer = null;
  let rafPending = false;
  let confirmedActive = false;

  function isReiStyled() {
    const root = document.documentElement;
    if (!root) return false;
    try {
      return getComputedStyle(root).getPropertyValue('--rei-ayanami-active').trim() === '1';
    } catch {
      return false;
    }
  }

  function applyThemeColor() {
    if (!isReiStyled()) return false;
    confirmedActive = true;

    const head = document.head;
    if (!head) return true;

    const existing = head.querySelectorAll('meta[name="theme-color" i]');
    if (existing.length > 0) {
      for (const meta of existing) {
        if (!meta.hasAttribute(ORIG_ATTR)) {
          meta.setAttribute(ORIG_ATTR, meta.getAttribute('content') || '');
        }
        if (meta.getAttribute('content') !== REI_BAR_COLOR) {
          meta.setAttribute('content', REI_BAR_COLOR);
        }
        if (meta.getAttribute(META_ATTR) !== '1') {
          meta.setAttribute(META_ATTR, '1');
        }
      }
      return true;
    }

    const meta = document.createElement('meta');
    meta.setAttribute('name', 'theme-color');
    meta.setAttribute('content', REI_BAR_COLOR);
    meta.setAttribute(META_ATTR, '1');
    head.appendChild(meta);
    return true;
  }

  function scheduleApply() {
    if (rafPending) return;
    rafPending = true;
    requestAnimationFrame(() => {
      rafPending = false;
      applyThemeColor();
    });
  }

  function startObserver() {
    if (observer || !document.documentElement) return;
    observer = new MutationObserver((mutations) => {
      if (!confirmedActive) {
        scheduleApply();
        return;
      }
      for (const m of mutations) {
        if (m.type === 'attributes' && m.target.tagName === 'META') {
          scheduleApply();
          return;
        }
        if (m.type === 'childList') {
          scheduleApply();
          return;
        }
      }
    });
    observer.observe(document.documentElement, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['content', 'name'],
    });
  }

  function stopObserverIfInactive() {
    if (!confirmedActive && !applyThemeColor() && observer) {
      observer.disconnect();
      observer = null;
    }
  }

  applyThemeColor();
  startObserver();

  document.addEventListener('DOMContentLoaded', () => {
    applyThemeColor();
  }, { once: true });

  window.addEventListener('load', () => {
    applyThemeColor();
    setTimeout(stopObserverIfInactive, 2000);
  }, { once: true });
})();
