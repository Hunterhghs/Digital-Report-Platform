/* ==========================================================================
   H Heuristics Digital Report 2026-203 — Abstract Edition Interactions
   ========================================================================== */
(function () {
  'use strict';

  function initCopyCitation() {
    const btn = document.getElementById('btn-copy-cite');
    const txt = document.getElementById('cite-text');
    if (!btn || !txt) return;
    btn.addEventListener('click', () => {
      navigator.clipboard.writeText(txt.textContent.trim()).then(() => {
        const orig = btn.textContent;
        btn.textContent = 'Citation copied';
        setTimeout(() => { btn.textContent = orig; }, 2000);
      });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initCopyCitation);
  } else {
    initCopyCitation();
  }
})();
