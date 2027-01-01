// Haritada bir ile dokununca noktalı yol oraya gider, telefondaki şehir listesi o ilde durur. 404 sayfasında yalnızca yazıyı seçer.
(() => {
  const $ = (id) => document.getElementById(id), en = document.documentElement.lang === 'en';
  if ($('yokyazi')) {
    if (/^\/(mekan|rota|soru|sehir)\//.test(location.pathname)) {
      $('yokbaslik').textContent = en ? 'This link opens in the app' : 'Bu bağlantı uygulamada açılır';
      $('yokyazi').textContent = en ? 'Someone sent you a place from Gezivia, the travel app for Türkiye. Coming soon to Google Play.' : 'Sana Gezivia’dan bir yer gönderilmiş. Gezivia, Türkiye için gezi uygulaması; yakında Google Play’de.';
      $('yokgit').textContent = en ? 'See the app' : 'Uygulamaya bak';
    }
    return;
  }
  const kaydir = $('kaydir'), cizim = $('cizim'), raf = $('raf'), yol = $('yol'), ortu = $('ortu'), bas = $('bas'), son = $('son'), sec = $('il');
  const az = matchMedia('(prefers-reduced-motion: reduce)'), genis = matchMedia('(min-width: 900px)');
  let veri = null, su = Number(sec.value), k = 1, sira = 0;

  const olcu = () => {
    k = 1000 / cizim.getBoundingClientRect().width;
    bas.setAttribute('r', 4.5 * k); son.setAttribute('r', 7.5 * k); son.setAttribute('stroke-width', 2.5 * k);
    yol.setAttribute('stroke-width', 4 * k); yol.setAttribute('stroke-dasharray', `.01 ${9 * k}`); ortu.setAttribute('stroke-width', 12 * k);
  };
  const koy = (c, [x, y]) => { c.setAttribute('cx', x); c.setAttribute('cy', y); };
  const egri = ([ax, ay], [bx, by]) => { const u = Math.hypot(bx - ax, by - ay), y = Math.max(-14, Math.min(ay, by) - u * 0.3); // yol başlığın üstüne çıkmaz
     return `M${ax} ${ay}C${ax + (bx - ax) * 0.2} ${y} ${bx - (bx - ax) * 0.2} ${y} ${bx} ${by}`; };
  /** Telefondaki liste o ile gelir. Uzaktaysa yakınına atlar, son bölümü kayar; aradaki fotoğraflar boşuna inmez. */
  const goster = (p, yumusak) => {
    const li = raf.querySelector(`[data-il="${p}"]`), h = Math.max(0, li.offsetTop - (raf.clientHeight - li.offsetHeight) / 2), fark = h - raf.scrollTop, u = li.offsetHeight * 1.6;
    raf.querySelector('.acik')?.classList.remove('acik'); li.classList.add('acik');
    if (yumusak && Math.abs(fark) > u) raf.scrollTop = h - Math.sign(fark) * u;
    raf.scrollTo({ top: h, behavior: yumusak && !az.matches ? 'smooth' : 'auto' });
  };
  /** Dar ekranda harita yana kayar; seçilen il ortaya gelir. */
  const ortala = ([x], yumusak) => { if (!genis.matches) kaydir.scrollTo({ left: x / k + 20 - kaydir.clientWidth / 2, behavior: yumusak && !az.matches ? 'smooth' : 'auto' }); };
  const yaz = (p, v) => { $('ilad').textContent = v.ad; $('ilsayi').textContent = `${v.n} ${en ? 'places' : 'yer'}`; $('yer').textContent = v.yer; $('kim').textContent = v.atif; $('kim').href = v.kaynak; };
  const git = async (p, nereden) => {
    const v = veri[p], a = nereden ?? veri[su].m; if (!v || (p === su && !nereden)) return;
    const benim = ++sira; su = p; sec.value = p;
    $('secili').setAttribute('d', document.querySelector(`#iller [data-il="${p}"]`).getAttribute('d'));
    const d = egri(a, v.m); yol.setAttribute('d', d); ortu.setAttribute('d', d); koy(bas, a);
    const u = ortu.getTotalLength(); ortu.setAttribute('stroke-dasharray', `${u} ${u}`);
    ortala(v.m, true); goster(p, !nereden);
    if (!az.matches && u > 1) await new Promise((tamam) => {
      const sure = Math.min(1100, 480 + u * 0.9); let t0 = 0;
      const kare = (t) => {
        if (benim !== sira) return tamam();
        t0 ||= t;
        const f = Math.min(1, (t - t0) / sure), g = f < 0.5 ? 4 * f ** 3 : 1 - (-2 * f + 2) ** 3 / 2, n = ortu.getPointAtLength(u * g);
        ortu.setAttribute('stroke-dashoffset', u * (1 - g)); koy(son, [n.x, n.y]);
        if (f < 1) requestAnimationFrame(kare); else tamam();
      };
      requestAnimationFrame(kare);
    });
    if (benim !== sira) return;
    ortu.setAttribute('stroke-dashoffset', 0); koy(son, v.m); yaz(p, v);
  };
  olcu();
  fetch(en ? '/en/veri.json' : '/veri.json').then((r) => r.json()).then((d) => {
    veri = d; koy(son, d[su].m); ortala(d[su].m, false); goster(su, false);
    raf.addEventListener('click', (o) => { const p = o.target.closest('[data-il]')?.dataset.il; if (p) git(Number(p)); });
    $('iller').addEventListener('click', (o) => { const p = o.target.closest('[data-il]')?.dataset.il; if (p) git(Number(p)); });
    sec.addEventListener('change', () => git(Number(sec.value)));
    $('rastgele').addEventListener('click', () => { const l = Object.keys(d).map(Number).filter((n) => n !== su); git(l[Math.floor(Math.random() * l.length)]); });
    let w = innerWidth; addEventListener('resize', () => { if (innerWidth === w) return; w = innerWidth; olcu(); ortala(d[su].m, false); goster(su, false); });
    // Açılışta logodaki yol: İstanbul'dan ilk şehre.
    git(su, d[34].m);
  }).catch(() => {}); // veri gelmezse sayfa ilk şehirle durur
})();
