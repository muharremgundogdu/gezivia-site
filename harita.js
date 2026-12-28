// Haritada bir ile dokununca noktalı yol oraya gider, şehrin kartpostalı konar. 404 sayfasında yalnızca yazıyı seçer.
(() => {
  const $ = (id) => document.getElementById(id);
  if ($('yokyazi')) {
    if (/^\/(mekan|rota|soru|sehir)\//.test(location.pathname)) {
      $('yokbaslik').textContent = 'Bu bağlantı uygulamada açılır';
      $('yokyazi').textContent = 'Sana Gezivia’dan bir yer gönderilmiş. Gezivia yakında Google Play’de.';
    }
    return;
  }
  const harita = $('harita'), kaydir = $('kaydir'), cizim = $('cizim'), kart = $('kart'), yol = $('yol'), ortu = $('ortu'), bas = $('bas'), son = $('son'), sec = $('il');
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
  /** Kartpostal, varılan noktanın daha boş yanında durur. Dar ekranda haritanın altındadır. */
  const yerlestir = ([x, y], yumusak) => {
    if (!genis.matches) {
      kart.style.left = kart.style.top = ''; kart.classList.remove('sag');
      kaydir.scrollTo({ left: x / k + 20 - kaydir.clientWidth / 2, behavior: yumusak && !az.matches ? 'smooth' : 'auto' }); return;
    }
    const en = harita.clientWidth, boy = harita.clientHeight, w = kart.offsetWidth, h = kart.offsetHeight, px = x / k, py = y / k, sag = px < en * 0.56;
    kart.classList.toggle('sag', sag);
    kart.style.left = `${Math.max(16, Math.min(en - w - 16, sag ? px + 34 : px - w - 34))}px`;
    kart.style.top = `${Math.max(14, Math.min(boy - h + 40, py - h * 0.45))}px`;
  };
  const yaz = (p, v) => {
    $('foto').alt = `${v.yer}, ${v.ad}`; $('ilad').textContent = v.ad; $('ilsayi').textContent = `${v.n} yer`; $('yer').textContent = v.yer;
    $('kim').textContent = v.atif; $('kim').href = v.kaynak; $('plaka').textContent = String(p).padStart(2, '0');
  };
  const git = async (p, nereden) => {
    const v = veri[p], a = nereden ?? veri[su].m; if (!v || (p === su && !nereden)) return;
    const benim = ++sira; su = p; sec.value = p;
    kart.classList.remove('kondu'); kart.classList.add('uzak');
    $('secili').setAttribute('d', document.querySelector(`[data-il="${p}"]`).getAttribute('d'));
    const resim = new Image(); resim.src = `/foto/${p}.webp`; const hazir = resim.decode().catch(() => {});
    const d = egri(a, v.m); yol.setAttribute('d', d); ortu.setAttribute('d', d); koy(bas, a);
    const u = ortu.getTotalLength(); ortu.setAttribute('stroke-dasharray', `${u} ${u}`);
    if (!genis.matches) yerlestir(v.m, true);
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
    ortu.setAttribute('stroke-dashoffset', 0); koy(son, v.m); await Promise.race([hazir, new Promise((r) => setTimeout(r, 2500))]);
    if (benim !== sira) return;
    $('foto').src = resim.src; yaz(p, v); if (genis.matches) yerlestir(v.m, false);
    void kart.offsetWidth; kart.classList.add('kondu'); kart.classList.remove('uzak');
  };
  olcu();
  fetch('/veri.json').then((r) => r.json()).then((d) => {
    veri = d; koy(son, d[su].m); yerlestir(d[su].m, false);
    $('iller').addEventListener('click', (o) => { const p = o.target.closest('[data-il]')?.dataset.il; if (p) git(Number(p)); });
    sec.addEventListener('change', () => git(Number(sec.value)));
    $('rastgele').addEventListener('click', () => { const l = Object.keys(d).map(Number).filter((n) => n !== su); git(l[Math.floor(Math.random() * l.length)]); });
    let w = innerWidth; addEventListener('resize', () => { if (innerWidth === w) return; w = innerWidth; olcu(); yerlestir(d[su].m, false); });
    // Açılışta logodaki yol: İstanbul'dan ilk şehre.
    git(su, d[34].m);
  }).catch(() => { kart.classList.remove('uzak'); });
})();
