// Gezivia'nın yer listesini herkesin indirebileceği dosyalara yazar. ODbL bunu ister: OpenStreetMap'ten türeyen liste aynı lisansla açık olur.
// Yalnızca yayındaki yerlerin adı, türü ve konumu alınır; üyelere ait hiçbir bilgi, yazı ve fotoğraf yoktur.
// Anahtar uygulamanın içinde de duran, herkese açık "publishable" anahtardır.
import { mkdirSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const URL_ = 'https://nnlbmdjkqquiyynwdnoi.supabase.co', ANAHTAR = 'sb_publishable_bct-vwkFDM1wKx01bwsqDQ_f3oFkaYR';
export const TUR = { tarihi: 'Tarihî yer', muze: 'Müze', doga: 'Doğa', sahil: 'Sahil', carsi: 'Çarşı', lezzet: 'Lezzet', eglence: 'Deneyim', manzara: 'Manzara' };
export const LISANS = 'Open Database License (ODbL) 1.0', LISANS_ADRESI = 'https://opendatacommons.org/licenses/odbl/1-0/';
export const ATIF = '© OpenStreetMap katkıcıları (ODbL), Wikidata (CC0), Gezivia';
export const SUTUN = ['kimlik', 'ad', 'tur', 'il', 'plaka', 'enlem', 'boylam', 'kapali_mekan', 'openstreetmap', 'wikidata', 'vikipedi', 'site'];
const OSM = { n: 'node', w: 'way', r: 'relation' };

export const satir = (y) => [y.slug, y.name, TUR[y.category] ?? y.category, y.il.name, y.city_plate, y.lat, y.lng, y.is_indoor ? 'evet' : 'hayır',
  y.osm_id ? `https://www.openstreetmap.org/${OSM[y.osm_id[0]]}/${y.osm_id.slice(1)}` : '', y.wikidata_id ? `https://www.wikidata.org/wiki/${y.wikidata_id}` : '',
  y.wiki_title ? `https://tr.wikipedia.org/wiki/${encodeURIComponent(y.wiki_title.replace(/ /g, '_'))}` : '', y.website ?? ''];
/** Tablo programında formül gibi çalışabilecek yazının başına kesme konur. */
export const hucre = (v) => { let s = String(v ?? '').replace(/[\r\n]+/g, ' '); if (typeof v !== 'number' && /^[=+\-@\t]/.test(s)) s = `'${s}`; return /[",]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
// Baştaki işaret, Excel'in Türkçe harfleri doğru açması içindir.
export const csv = (l) => `\uFEFF${[SUTUN, ...l.map(satir)].map((s) => s.map(hucre).join(',')).join('\r\n')}\r\n`;
export const geojson = (l) => `{"type":"FeatureCollection","lisans":${JSON.stringify(LISANS)},"lisans_adresi":"${LISANS_ADRESI}","atif":${JSON.stringify(ATIF)},"features":[\n${l.map((y) => {
  const s = Object.fromEntries(satir(y).map((v, i) => [SUTUN[i], v]).filter(([k, v]) => v !== '' && k !== 'enlem' && k !== 'boylam'));
  return JSON.stringify({ type: 'Feature', geometry: { type: 'Point', coordinates: [y.lng, y.lat] }, properties: s });
}).join(',\n')}\n]}\n`;

async function cek() {
  const l = [], alan = 'slug,name,category,city_plate,lat,lng,is_indoor,osm_id,wikidata_id,wiki_title,website,il:cities(name)';
  for (let n = 0; ; n += 1000) {
    const r = await fetch(`${URL_}/rest/v1/places?select=${alan}&is_published=eq.true&order=city_plate,slug&limit=1000&offset=${n}`, { headers: { apikey: ANAHTAR }, signal: AbortSignal.timeout(60_000) });
    if (!r.ok) throw new Error(`Sunucu ${r.status} döndü: ${(await r.text()).slice(0, 200)}`);
    const d = await r.json(); l.push(...d); if (d.length < 1000) return l;
  }
}
export function denetle(l) {
  if (l.length < 8000) throw new Error(`Yalnızca ${l.length} yer geldi; eksik liste yayınlanmaz.`);
  if (new Set(l.map((y) => y.slug)).size !== l.length) throw new Error('Aynı yer iki kez geldi.');
  const bozuk = l.find((y) => !y.name || !y.il?.name || !TUR[y.category] || !(y.lat > 35 && y.lat < 43 && y.lng > 25 && y.lng < 45.5));
  if (bozuk) throw new Error(`Bozuk kayıt: ${JSON.stringify(bozuk).slice(0, 200)}`);
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const l = await cek(); denetle(l); mkdirSync('liste', { recursive: true });
  writeFileSync('liste/gezivia-yerler.csv', csv(l)); writeFileSync('liste/gezivia-yerler.geojson', geojson(l));
  writeFileSync('liste/bilgi.json', `${JSON.stringify({ tarih: new Date().toISOString().slice(0, 10), yer: l.length, lisans: LISANS, lisans_adresi: LISANS_ADRESI, atif: ATIF }, null, 1)}\n`);
  writeFileSync('liste/LISANS.txt', `Gezivia yer listesi\n\nBu liste ${LISANS} ile paylaşılır: ${LISANS_ADRESI}\nKullanırken şu künyeyi göster: ${ATIF}\nListeyi değiştirip herkese açarsan aynı lisansla paylaşman gerekir.\nBilgiler olduğu gibi verilir, doğruluğu için güvence verilmez.\n`);
  console.log(`${l.length} yer yazıldı`);
}
