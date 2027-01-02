// „Te jössz” jelzés: kiemelés, hang és rezgés. A beállítás közös a játékokban, eszközönként külön tárolva.
window.Jel = (() => {
  const KEY = 'tarsas-jelzes', cfg = {kiemel: 1, hang: 1, rezges: 1, reak: 1}, title = document.title;
  try { Object.assign(cfg, JSON.parse(localStorage.getItem(KEY)) || {}); } catch {}
  // A játékosok színe ülés szerint: [háttér, szöveg]. A Metróépítőnek saját színei vannak.
  const COL = [['#ffc93d', '#1d1410'], ['#2f80e8', '#fff'], ['#f0701f', '#1d1410'], ['#2f9f58', '#fff'], ['#a45bd0', '#fff'], ['#3fcfc8', '#1d1410']];
  const cv = i => `--c:${COL[i][0]};--t:${COL[i][1]}`;
  let was = false, ctx = null, bar = null, timer = 0;
  // A böngésző csak az első koppintás után enged hangot
  const wake = () => { try { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume(); } catch {} };
  for (const e of ['pointerdown', 'keydown']) addEventListener(e, wake, true);
  function sound() {
    if (!ctx || ctx.state !== 'running') return;
    [[660, 0], [880, .16]].forEach(([f, t]) => {
      const o = ctx.createOscillator(), g = ctx.createGain(), s = ctx.currentTime + t;
      o.frequency.value = f; o.type = 'triangle'; g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(.22, s + .02); g.gain.exponentialRampToValueAtTime(.001, s + .32);
      o.connect(g).connect(ctx.destination); o.start(s); o.stop(s + .34);
    });
  }
  const buzz = () => { try { navigator.vibrate?.([120, 60, 120]); } catch {} };
  function banner() {
    if (!bar) { bar = document.createElement('div'); bar.id = 'jel'; bar.textContent = 'Te jössz!'; document.body.append(bar); }
    bar.className = ''; void bar.offsetWidth; bar.className = 'be'; clearTimeout(timer); timer = setTimeout(() => bar.className = '', 1700);
  }
  // now: most én lépek-e; online: hang és rezgés csak online játékban; quiet: családi mód, ott az átadás úgyis jelez; c: a soron lévő színe [háttér, szöveg]
  function my(now, online, quiet, c) {
    if (c) { document.body.style.setProperty('--me', c[0]); document.body.style.setProperty('--met', c[1]); }
    document.body.classList.toggle('enyem', now && !quiet && !!cfg.kiemel);
    document.title = now && online ? '● Te jössz! ' + title : title;
    if (now && !was && !quiet) { if (cfg.kiemel) banner(); if (online) { if (cfg.hang) sound(); if (cfg.rezges) buzz(); } }
    was = now;
  }
  const L = [['kiemel', 'Kiemelés'], ['hang', 'Hang'], ['rezges', 'Rezgés'], ['reak', 'Reakciók']];
  const html = () => `<h3>Jelzések</h3><div class="pick jl">${L.map(([k, n]) => `<button data-j="${k}" class="${cfg[k] ? 'on' : ''}" aria-pressed="${!!cfg[k]}">${n}</button>`).join('')}</div><p class="mini">Kiemelés, hang és rezgés jelzi, ha te jössz. Hang, rezgés és reakciók csak online játékban vannak.${navigator.vibrate ? '' : ' Ez a készülék vagy böngésző nem tud rezegni.'}</p>`;
  function click(b) {
    const k = b.dataset.j; if (!k) return false;
    cfg[k] = cfg[k] ? 0 : 1; b.classList.toggle('on', !!cfg[k]); b.setAttribute('aria-pressed', !!cfg[k]);
    if (cfg[k]) { if (k === 'hang') { wake(); setTimeout(sound, 60); } if (k === 'rezges') buzz(); }
    try { localStorage.setItem(KEY, JSON.stringify(cfg)); } catch {} return true;
  }
  // Visszatekintés a parti végén: [cím, szöveg] sorok
  const facts = l => { l = l.filter(Boolean); return l.length ? `<h3>Visszatekintés</h3>${l.map(([a, b]) => `<p class="fact"><b>${a}</b><span>${b}</span></p>`).join('')}` : ''; };
  return {COL, cv, my, html, click, cfg, facts};
})();
