// Uygulamadan paylaşılan yer ve şehir bağlantılarının sayfalarını yazar: /mekan/<ad> ve /sehir/<ad>. Böylece WhatsApp gibi uygulamalar
// fotoğraflı önizleme gösterir, bağlantıya dokunan kişi yeri görür ve uygulaması varsa tek dokunuşla orada açar.
// Üstü, altı ve il çizimleri site/kur.mjs içinden gelir (.github/kalip.json). Üyelere ait hiçbir bilgi alınmaz; gezgin fotoğrafları da konmaz.
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const URL_ = 'https://nnlbmdjkqquiyynwdnoi.supabase.co', ANAHTAR = 'sb_publishable_bct-vwkFDM1wKx01bwsqDQ_f3oFkaYR', ADRES = 'https://gezivia.app';
export const TUR = { tarihi: 'Tarihî yer', muze: 'Müze', doga: 'Doğa', sahil: 'Sahil', carsi: 'Çarşı', lezzet: 'Lezzet', eglence: 'Deneyim', manzara: 'Manzara' };
export const e = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
/** Yalnızca Wikimedia ve kendi depomuz; başka adresten görüntü gösterilmez. */
export function kapak(u, en = 960) {
  if (typeof u !== 'string') return null; const a = u.split('?')[0];
  if (/^https:\/\/(upload|thumb)\.wikimedia\.org\/wikipedia\/commons\/[\w%().,'!*~+;=@:&$/-]+$/.test(a)) return a.includes('/1280px-') ? a.replace('/1280px-', `/${en}px-`) : a;
  return a.startsWith(`${URL_}/storage/v1/object/public/kapaklar/`) && /^[\w:/.-]+$/.test(a) ? a : null;
}
const guvenli = (u) => (/^https:\/\/commons\.wikimedia\.org\//.test(u ?? '') ? u : null);
export const kisalt = (s, n = 155) => { const t = String(s ?? '').replace(/\s+/g, ' ').trim(); if (t.length <= n) return t; const k = t.slice(0, n - 1); return `${k.slice(0, k.lastIndexOf(' ')).replace(/[,;:]$/, '')}…`; };
const SX = 1000 / 19.5, my = (l) => (Math.log(Math.tan(Math.PI / 4 + (l * Math.PI) / 360)) * 180) / Math.PI, y1 = (n) => Math.round(n * 10) / 10;
const yurut = (lat, lng) => [(lng - 25.5) * SX, (my(42.3) - my(lat)) * SX].map(y1);
const km = (a, b) => { const r = Math.PI / 180, h = Math.sin(((b.lat - a.lat) * r) / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(((b.lng - a.lng) * r) / 2) ** 2; return 12742 * Math.asin(Math.min(1, Math.sqrt(h))); };
const uzak = (d) => (d < 1 ? `${Math.max(1, Math.round(d * 10)) * 100} m` : `${d < 10 ? d.toFixed(1).replace('.', ',') : Math.round(d)} km`);
const foto = (u, alt, ek = '') => `<img src="${e(u)}" alt="${e(alt)}" referrerpolicy="no-referrer"${ek}>`;

/** Kabartma haritada ilin yeri; `n` verilirse yerin noktası. */
function harita(il, n) {
  const [x0, y0, x1, yy] = il.kutu, g = Math.max(150, (x1 - x0) * 1.9, (yy - y0) * 1.9 * 1.25), b = g / 1.25, ox = Math.min(Math.max((x0 + x1) / 2 - g / 2, 0), 1000 - g), oy = Math.min(Math.max((y0 + yy) / 2 - b / 2, 0), Math.max(0, 430 - b)), k = g / 400, p = n && yurut(n.lat, n.lng);
  return `<svg class="ilharita" viewBox="${[ox, oy, g, b].map(y1).join(' ')}" role="img" aria-label="${e(n ? `${n.name} haritada, ${il.ad}` : `${il.ad} haritada`)}"><image href="/harita-2400.webp" width="1000" height="430" preserveAspectRatio="none"/><path d="${il.cizgi}" stroke-width="${y1(k * 2.2)}"/>${p ? `<circle cx="${p[0]}" cy="${p[1]}" r="${y1(k * 8)}" stroke-width="${y1(k * 3)}"/>` : ''}</svg>`;
}
function sayfa(K, { yol, baslik, aciklama, gorsel, gorselBoy = '', dizin, govde, veri }) {
  return `<!doctype html>
<html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src 'self' https://upload.wikimedia.org https://thumb.wikimedia.org ${URL_}; style-src 'self'; script-src 'self'; font-src 'self'; base-uri 'none'; form-action 'none'">
<title>${e(baslik)} | Gezivia</title><meta name="description" content="${e(aciklama)}"><meta name="theme-color" content="#123E4A">${dizin ? '' : '<meta name="robots" content="noindex">'}
<link rel="canonical" href="${ADRES}${yol}"><meta property="og:type" content="website"><meta property="og:locale" content="tr_TR"><meta property="og:site_name" content="Gezivia">
<meta property="og:title" content="${e(baslik)}"><meta property="og:description" content="${e(aciklama)}"><meta property="og:url" content="${ADRES}${yol}"><meta property="og:image" content="${e(gorsel)}">${gorselBoy}<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/simge.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/simge-180.png"><link rel="preload" href="/yazi/mona-700.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="/stil.css"><script src="/ac.js" defer></script>
${veri ? `<script type="application/ld+json">${JSON.stringify(veri).replace(/</g, '\\u003c')}</script>` : ''}</head>
<body class="baglanti"><a class="atla" href="#icerik">İçeriğe geç</a>
${govde}
${K.alt}
</body></html>
`;
}
const liste = (l, uzaklik) => `<ul class="yakin">${l.map((y) => { const f = kapak(y.image_url, 250); return `<li><a href="/mekan/${y.slug}">${f ? foto(f, '', ' width="76" height="76" loading="lazy"') : `<span class="pin"><img src="/pin/${y.category}.png" alt="" width="40" height="40" loading="lazy"></span>`}<span><b>${e(y.name)}</b>${TUR[y.category]}${uzaklik ? `, ${uzak(uzaklik(y))}` : ''}</span></a></li>`; }).join('')}</ul>`;
const ust = (K, u, alt, kunye, il, n) => `<header class="kapak${u ? '' : ' haritali'}">${u ? foto(u, alt, ' fetchpriority="high"') : harita(il, n)}<div class="cubuk"><a href="/" aria-label="Gezivia ana sayfa">${K.logo}</a></div>${K.dalga}</header>`;
const dugmeler = (K, ek = '') => `<div class="git"><a class="dugme" id="ac" hidden>Gezivia’da aç</a>${ek}${K.indir}</div><p class="soluk" id="acyok" hidden>Gezivia bu telefonda yüklü görünmüyor.</p>`;

export function yerSayfasi(K, il, y, yakin) {
  const buyuk = kapak(y.image_url), tur = TUR[y.category], vik = y.summary && y.wiki_title && y.source !== 'editor' ? `https://tr.wikipedia.org/wiki/${encodeURIComponent(y.wiki_title.replace(/ /g, '_'))}` : null;
  const lisans = y.image_license === 'izinle' ? '' : `, ${y.image_license === 'Public domain' ? 'kamu malı' : y.image_license ?? ''}`, kaynak = guvenli(y.image_source_url), cekti = `Fotoğraf: ${y.image_author ?? 'Wikimedia Commons'}${lisans}`;
  return sayfa(K, {
    yol: `/mekan/${y.slug}`, baslik: `${y.name}, ${il.ad}`, aciklama: y.summary ? kisalt(y.summary) : `${il.ad} ilinde ${tur.toLowerCase()}. Haritadaki yerini ve çevresinde gezilecekleri gör.`,
    gorsel: buyuk ?? `${ADRES}/kart/${il.plate}.jpg`, gorselBoy: buyuk ? '' : '<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">', dizin: !!y.summary,
    veri: y.summary && { '@context': 'https://schema.org', '@type': 'TouristAttraction', name: y.name, description: kisalt(y.summary, 300), url: `${ADRES}/mekan/${y.slug}`, geo: { '@type': 'GeoCoordinates', latitude: y.lat, longitude: y.lng }, address: { '@type': 'PostalAddress', addressRegion: il.ad, addressCountry: 'TR' }, ...(buyuk && { image: buyuk }) },
    govde: `${ust(K, buyuk, y.name, null, il, y)}<main id="icerik" class="yer"><h1>${e(y.name)}</h1><p class="nerede">${tur}, <a href="/sehir/${il.slug}">${e(il.ad)}</a></p>
${dugmeler(K, `<a class="dugme ikincil" href="https://www.google.com/maps/dir/?api=1&amp;destination=${y.lat},${y.lng}" rel="noopener">Yol tarifi</a>`)}
${y.summary ? `<p class="tanit">${e(y.summary)}</p>` : ''}<p class="atif">${[vik && `Yazı: <a href="${e(vik)}" rel="noopener">Vikipedi</a>, CC BY-SA 4.0`, buyuk && (kaynak ? `<a href="${e(kaynak)}" rel="noopener">${e(cekti)}</a>` : e(cekti))].filter(Boolean).join('. ')}</p>
<section class="cevre"${buyuk ? '' : ' data-tek'}>${buyuk ? harita(il, y) : ''}<div><h2>Çevresinde</h2>${liste(yakin, (b) => km(y, b))}</div></section></main>`,
  });
}
export function sehirSayfasi(K, il, l) {
  const n = String(l.length).replace(/\B(?=(\d{3})+$)/g, '.'), ozet = il.tanitim ? kisalt(il.tanitim) : `${il.ad} ilinde gezilecek ${n} yer.`;
  return sayfa(K, {
    yol: `/sehir/${il.slug}`, baslik: `${il.ad} gezilecek yerler`, aciklama: ozet, gorsel: `${ADRES}/kart/${il.plate}.jpg`, gorselBoy: '<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">', dizin: true,
    govde: `${ust(K, `/foto/${il.plate}.webp`, `${il.yer}, ${il.ad}`, null, il)}<main id="icerik" class="yer"><h1>${e(il.ad)}</h1><p class="nerede">${e(il.bolge)} Bölgesi, ${n} yer</p>
${dugmeler(K)}${il.tanitim ? `<p class="tanit">${e(il.tanitim)}</p>` : ''}<p class="atif"><a href="${e(il.kaynak)}" rel="noopener">${e(`${il.yer}. ${il.atif}`)}</a></p>
<section class="cevre">${harita(il)}<div><h2>Öne çıkanlar</h2>${liste(l.slice(0, 24))}</div></section></main>`,
  });
}
export function denetle(l) {
  if (l.length < 8000) throw new Error(`Yalnızca ${l.length} yer geldi; sayfalar değiştirilmez.`);
  const bozuk = l.find((y) => !/^[a-z0-9-]{1,130}$/.test(y.slug) || !y.name || !TUR[y.category]); if (bozuk) throw new Error(`Bozuk kayıt: ${JSON.stringify(bozuk).slice(0, 200)}`);
}
/** Bütün sayfalar: dosya adı ve içeriği. */
export function* sayfalar(K, l) {
  const gruplar = Map.groupBy(l, (y) => y.city_plate);
  for (const il of K.iller) {
    const g = gruplar.get(il.plate) ?? []; yield [`sehir/${il.slug}.html`, sehirSayfasi(K, il, g)];
    for (const y of g) yield [`mekan/${y.slug}.html`, yerSayfasi(K, il, y, g.filter((b) => b !== y).map((b) => [km(y, b) - (b.image_url ? 3 : 0), b]).sort((a, b) => a[0] - b[0]).slice(0, 6).map((x) => x[1]).sort((a, b) => km(y, a) - km(y, b)))];
  }
}
async function cek() {
  const l = [], alan = 'slug,name,category,city_plate,lat,lng,summary,image_url,image_author,image_license,image_source_url,wiki_title,source';
  for (let n = 0; ; n += 1000) {
    const r = await fetch(`${URL_}/rest/v1/places?select=${alan}&is_published=eq.true&order=importance.desc,slug&limit=1000&offset=${n}`, { headers: { apikey: ANAHTAR }, signal: AbortSignal.timeout(60_000) });
    if (!r.ok) throw new Error(`Sunucu ${r.status} döndü: ${(await r.text()).slice(0, 200)}`);
    const d = await r.json(); l.push(...d); if (d.length < 1000) return l;
  }
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const K = JSON.parse(readFileSync(new URL('./kalip.json', import.meta.url), 'utf8')), l = process.argv[2] ? JSON.parse(readFileSync(process.argv[2], 'utf8')) : await cek(); if (!process.argv[2]) denetle(l);
  const yeni = new Set(); for (const d of ['mekan', 'sehir']) mkdirSync(d, { recursive: true });
  for (const [ad, s] of sayfalar(K, l)) { yeni.add(ad); if (!existsSync(ad) || readFileSync(ad, 'utf8') !== s) writeFileSync(ad, s); }
  for (const d of ['mekan', 'sehir']) for (const f of readdirSync(d)) if (!yeni.has(`${d}/${f}`)) rmSync(`${d}/${f}`); // Gizlenen yerin sayfası kalkar.
  writeFileSync('sitemap-yerler.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[...K.iller.map((i) => `/sehir/${i.slug}`), ...l.filter((y) => y.summary).map((y) => `/mekan/${y.slug}`).sort()].map((y) => `<url><loc>${ADRES}${y}</loc></url>`).join('\n')}\n</urlset>\n`);
  console.log(`${yeni.size} sayfa hazır`);
}
