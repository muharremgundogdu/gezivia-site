// Paylaşılan bağlantının sayfası. Android telefonda "Gezivia'da aç" düğmesini gösterir; uygulama yoksa kişi bu sayfada kalır.
(() => {
  const ac = document.getElementById('ac'), yok = document.getElementById('acyok'); if (!ac) return;
  const yol = location.pathname.replace(/\.html$/, ''), id = new URLSearchParams(location.search).get('id') ?? '';
  const hedef = /^\/(mekan|sehir)\/[a-z0-9-]{1,130}$/.test(yol) ? yol : /^\/(rota|soru|ani)$/.test(yol) && /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(id) ? `${yol}/${id}` : null;
  if (!hedef || !/Android/i.test(navigator.userAgent)) return;
  ac.href = `intent://${hedef}#Intent;scheme=gezivia;package=app.gezivia;S.browser_fallback_url=${encodeURIComponent(`${location.origin}${location.pathname}${location.search}#yok`)};end`;
  ac.hidden = false;
  const bak = () => { yok.hidden = location.hash !== '#yok'; };
  addEventListener('hashchange', bak); bak();
})();
