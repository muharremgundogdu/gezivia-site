// Tarayıcısında Türkçe olmayan ziyaretçiye siteyi İngilizce açar; hiçbir şey kaydetmez. Site içinden (dil düğmesiyle) gelene karışmaz.
// Arama motorları iki dili de olduğu gibi görsün diye yönlendirilmez. Paylaşılan bağlantı ve 404 sayfalarında yalnızca yazılar değişir.
(() => {
  const d = navigator.languages?.length ? navigator.languages : [navigator.language ?? 'tr'];
  if (d.some((x) => /^tr\b/i.test(x)) || /bot|crawl|spider|slurp|preview|facebookexternalhit/i.test(navigator.userAgent)) return;
  if (location.pathname === '/') { if (!document.referrer.startsWith(`${location.origin}/`)) location.replace(`/en/${location.hash}`); return; }
  document.documentElement.lang = 'en';
  for (const x of document.querySelectorAll('[data-en]')) x.textContent = x.dataset.en;
  for (const x of document.querySelectorAll('[data-en-src]')) x.src = x.dataset.enSrc;
  fetch('/en/').then((r) => r.text()).then((h) => { const a = new DOMParser().parseFromString(h, 'text/html').querySelector('footer'); if (a) document.querySelector('footer').replaceWith(a); }).catch(() => {});
  for (const x of document.querySelectorAll('a[href^="/"]')) { const y = { '/': '/en/', '/#uygulama': '/en/#uygulama' }[x.getAttribute('href')]; if (y) x.href = y; }
  const git = document.querySelector('.cubuk .git'), indir = document.querySelector('.indir'); if (git) git.textContent = 'See the app';
  if (indir) indir.lastChild.textContent = indir.tagName === 'A' ? 'Get it on Google Play' : 'Coming soon to Google Play';
})();
