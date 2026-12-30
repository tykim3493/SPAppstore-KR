'use strict';

// ============================================================================
// Sensus Play Shared Site Helpers (site.js)
// - Local preview banner toggle (ONLY on /preview/)
// - Korean NBSP typography protection (prevents dangling 1-char / orphan endings)
// - Shared escaping & byte formatting helpers
// ============================================================================

(function () {
  window.SP_SITE = {
    esc(s) {
      return String(s ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
    },
    fmtBytes(n) {
      const v = Number(n || 0);
      if (v < 1024) return `${v} B`;
      if (v < 1024 * 1024) return `${(v / 1024).toFixed(1)} KB`;
      return `${(v / (1024 * 1024)).toFixed(2)} MB`;
    },
    fbApiBase() {
      return (location.hostname === 'sensus.kimty.net' || location.port === '4840')
        ? '/api/feedback'
        : 'https://sensus.kimty.net/api/feedback';
    },
    protectKoreanTypography(root) {
      const skip = new Set(['CODE', 'PRE', 'SCRIPT', 'STYLE', 'TEXTAREA', 'INPUT', 'SELECT', 'OPTION']);
      const walker = document.createTreeWalker(root || document.body, NodeFilter.SHOW_TEXT, null);
      const nodes = [];
      let node;
      while ((node = walker.nextNode())) {
        if (!node.nodeValue || node.nodeValue.trim().length < 4) continue;
        if (node.parentElement && skip.has(node.parentElement.tagName)) continue;
        nodes.push(node);
      }
      for (const n of nodes) {
        let t = n.nodeValue;
        // Protect 1-syllable Korean modifiers from sitting alone at line end
        t = t.replace(/(^|\s)(그|이|저|한|두|세|새|전|각|약|더|및|총)\s+/g, '$1$2\u00A0');
        // Bind final 2 short words ONLY when this text node truly ends the block (preserve trailing space before inline tags!)
        const hasNextInline = !!n.nextSibling;
        if (!hasNextInline) {
          t = t.replace(/(\S+)\s+(\S{1,7}[.!?]?)$/, (m, a, b) => {
            if (a.length <= 8 && b.length <= 8) return `${a}\u00A0${b}`;
            return m;
          });
        }
        if (t !== n.nodeValue) n.nodeValue = t;
      }
    },
  };

  async function hydrateCoreVersions() {
    const needsCatalog = document.querySelector('[data-core-ver], [data-core-sub], [data-core-hero], [data-core-summary], [data-core-store-badge]');
    if (!needsCatalog) return;
    try {
      const r = await fetch('./catalog.json', { cache: 'no-store' });
      if (!r.ok) return;
      const data = await r.json();
      const cc = data && data.coreComponents;
      if (!cc) return;
      document.querySelectorAll('[data-core-ver]').forEach(el => {
        const key = el.getAttribute('data-core-ver');
        const item = cc[key];
        if (!item || !item.version) return;
        el.textContent = /^[0-9]/.test(item.version) ? `v${item.version}` : item.version;
      });
      document.querySelectorAll('[data-core-sub]').forEach(el => {
        const key = el.getAttribute('data-core-sub');
        const item = cc[key];
        if (!item || !item.sub) return;
        el.textContent = item.sub;
      });
      const spVer = cc.sensusPlay && cc.sensusPlay.version ? `v${cc.sensusPlay.version}` : '';
      const krVer = cc.homebrewKr && cc.homebrewKr.version ? `v${cc.homebrewKr.version}` : '';
      const upTag = cc.homebrewKr && cc.homebrewKr.upstreamTag ? cc.homebrewKr.upstreamTag : (cc.homebrewKr && cc.homebrewKr.version ? cc.homebrewKr.version : '');
      const syncDate = typeof data.syncedAtKst === 'string' && data.syncedAtKst.length >= 10
        ? data.syncedAtKst.slice(0, 10).replace(/-/g, '.')
        : '';
      if (spVer && krVer) {
        document.querySelectorAll('[data-core-hero]').forEach(el => {
          el.textContent = `Sensus Play ${spVer} · Homebrew KR ${krVer} · 2016~2022 볼보 Sensus`;
        });
        document.querySelectorAll('[data-core-summary]').forEach(el => {
          el.textContent = syncDate
            ? `Sensus Play ${spVer} · Homebrew KR ${krVer} · ${syncDate}`
            : `Sensus Play ${spVer} · Homebrew KR ${krVer}`;
        });
      }
      if (krVer) {
        document.querySelectorAll('[data-core-store-badge]').forEach(el => {
          el.textContent = `Homebrew KR ${krVer} (SPAppstore ${upTag} 기반) · FAT32(MBR)`;
        });
      }
    } catch {}
  }

  function initSite() {
    if (location.pathname.startsWith('/preview')) {
      const sb = document.getElementById('stagingBanner');
      if (sb) sb.style.display = 'block';
    }
    const main = document.querySelector('main');
    if (main) {
      window.SP_SITE.protectKoreanTypography(main);
    }
    hydrateCoreVersions();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initSite);
  } else {
    initSite();
  }
})();
