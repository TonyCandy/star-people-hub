(() => {
  'use strict';
  // PLACEHOLDER - replace with full app.js from artifacts/app-updated.js
  console.error('app.js needs full restore from local artifacts');
  document.addEventListener('DOMContentLoaded', () => {
    const el = document.querySelector('main') || document.body;
    if (el) el.insertAdjacentHTML('afterbegin', '<p style="padding:2rem;color:#c00">app.js 被截断提交破坏，请用本地 artifacts/app-updated.js 覆盖仓库中的 app.js</p>');
  });
})();
