// Online szoba, minden játék ezt használja. X: a játék illesztője (állapot, rajzolás, új parti).
// Mindig egyvalaki írja a közös állást: az, aki épp lép, robotnál pedig az utolsó emberi lépő telefonja (runner).
// Minden állásnak sorszáma van (seq), a nagyobb nyer, így kapcsolatszakadás után is egyezik mindenkinél.
window.Room = X => {
const VER = 7, V = 2; // VER: a kód változata, minden kiadásnál eggyel nő; V: a közös állás formátuma
const LOST = 25000, SUB = 60000; // ennyi idő után „nincs itt”, illetve lép helyette magától a robot
const $ = i => document.getElementById(i), ABC = 'ABCDEFGHJKLMNPRSTUVXYZ';
const rid = n => Array.from(crypto.getRandomValues(new Uint32Array(n)), x => ABC[x % ABC.length]).join('');
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
let on = null, off = null, queue = [], pumping = false, ticker = 0, lock = null, formErr = '', cdT = 0; // on: a szoba, off: a félretett helyi játék
const opt = () => X.opt, dlg = $('dlg');
const nick = () => (opt().nick || '').replace(/[<>&"'`]/g, '').trim().slice(0, 10);
const seen = id => Math.max(on.ping[id] || 0, on.t0), here = id => id === on.id || (on.ping[id] !== 1 && Date.now() - seen(id) < LOST);
const mi = () => on && X.G ? X.G.p.findIndex(p => p.id === on.id) : -1;
const inRoom = () => on.R.phase === 'lobby' ? on.R.members.some(m => m.id === on.id) : on.R.G.p.some(p => p.id === on.id), isHost = () => on.R.host === on.id;
const strip = g => { const o = {...g}; for (const k of X.local) delete o[k]; return o; };

function store() {
  if (!on?.R) return;
  if (on.R.phase === 'play' && !queue.length && !pumping && X.G) on.R.G = X.G;
  localStorage.setItem(X.okey, JSON.stringify({code: on.code, id: on.id, name: on.name, R: on.R, ended: X.ended, ...X.extra()}));
}
function push() {
  if (on) {
    const R = on.R; R.seq++; R.from = R.runner = on.id; R.at = Date.now(); R.ver = VER;
    if (X.G && R.phase === 'play') { R.G = strip(X.G); Net.state(R); R.G = X.G; } else Net.state(R);
  }
  X.save();
}
const resend = () => Net.state({...on.R, G: on.R.G ? strip(on.R.G) : undefined});
function got(S) { // új állás érkezett
  if (!on || !S || !Array.isArray(S.members) || Date.now() - S.at > 864e5) return;
  if ((+S.ver || 0) > VER) older(null);
  if (S.v !== V) return;
  on.ping[S.from] = Math.max(on.ping[S.from] || 0, S.at > Date.now() - LOST ? Date.now() : 0); const c = on.R;
  if (c && (S.seq < c.seq || S.seq === c.seq && S.from >= c.from)) { // elavult állás került ki: az utolsó író újraküldi a jót
    if (S.seq < c.seq && c.from === on.id) { clearTimeout(on.heal); on.heal = setTimeout(() => on && on.R && resend(), 800); }
    return;
  }
  on.R = S; queue.push(S); pump();
}
async function pump() {
  if (pumping) return; pumping = true; const me = on;
  while (on === me && queue.length) { while (X.busy && on === me) await new Promise(r => setTimeout(r, 30)); if (on !== me) break; await apply(queue.shift()); }
  if (on === me) { pumping = false; X.save(); X.loop(); }
}
async function apply(S) {
  on.failed = false;
  if (S.phase === 'lobby') { on.cd = 0; if (inRoom()) showLobby(); else { askIn(); showWait(); } return; }
  if (!S.G.p.some(p => p.id === on.id)) { X.G = null; return showWait(); }
  if (!X.G || X.G.gid !== S.G.gid) { X.G = S.G; begin(); return; }
  const o = X.G; X.G = S.G; X.merge(o);
  if (queue.length < 3 && !document.hidden && o.phase !== 'over' && X.other(o.turn)) { X.busy = true; const me = on; await X.reveal(o); if (on !== me) return; X.busy = false; }
  X.reset(); X.draw();
}
function begin() { on.cd = 0; on.rdy = ''; X.ended = false; X.fresh(); X.reset(); X.draw(); if (dlg.open) X.close(); awake(); }

// ---- Üzenetek ----
const hello = () => Net.msg({t: 'ping', id: on.id, ver: VER, rd: on.rdy || ''});
function heard(m) {
  if (!on || typeof m.id !== 'string' || m.id === on.id) return;
  if ((+m.ver || 0) > VER) older(null); else if (m.t !== 'bye' && m.t !== 'drop' && (+m.ver || 0) < VER) older(m.id); else if (on.oldId === m.id) { on.old = on.oldId = ''; $('regi')?.remove(); }
  const R = on.R;
  if (m.t === 'bye') { on.ping[m.id] = 1; on.left[m.id] = 1; } else { on.ping[m.id] = Date.now(); delete on.left[m.id]; }
  if (m.t === 'ping') on.rd[m.id] = String(m.rd || '');
  if (m.t === 'drop' && typeof m.who === 'string') { on.left[m.who] = 1; if (m.who === on.id) { on.rdy = ''; hello(); } }
  if (m.t === 'rx') return rxHeard(m);
  rematchCheck();
  if (!R || queue.length) return;
  if (R.phase === 'lobby' && isHost()) {
    const i = R.members.findIndex(x => x.id === m.id);
    if (m.t === 'join' && i < 0 && R.members.length < X.max) {
      let n = String(m.name || '').trim().slice(0, 10) || 'Vendég'; for (let k = 2; R.members.some(x => x.name === n); k++) n = n.replace(/ \d+$/, '').slice(0, 8) + ' ' + k;
      R.members.push({id: m.id, name: n}); R.fbots = Math.min(R.fbots, X.max - R.members.length); push(); showLobby();
    }
    if (m.t === 'bye' && i >= 0) { R.members.splice(i, 1); push(); showLobby(); }
  }
  const G = X.G;
  if (m.t === 'seat' && R.phase === 'play' && G && G.phase !== 'over' && (G.p[G.turn].bot ? R.runner : G.p[G.turn].id) === on.id) sitBack(m.id);
}
const askIn = () => { if (on?.R?.phase === 'lobby' && !inRoom()) Net.msg({t: 'join', id: on.id, name: on.name, ver: VER}); };

// ---- Reakciók ----
const RX = [['⏳', 'Siess!'], ['😡', 'Dühös'], ['😂', 'Nevetek'], ['👏', 'Taps'], ['😱', 'Döbbenet'], ['😢', 'Szomorú']];
const rxBtns = () => RX.map(([e, n], k) => `<button class="rxb" data-rx="${k}" aria-label="${n}">${e}</button>`).join('');
const msgBox = $('msg'), mr = document.createElement('div'); mr.id = 'mr'; msgBox.replaceWith(mr); mr.append(msgBox);
let rxT = 0, rxSent = 0; const rxGot = {};
const rxOn = () => !!on && on.R?.phase === 'play' && mi() >= 0 && !!Jel.cfg.reak;
function rxClose() { clearTimeout(rxT); $('rxs')?.remove(); $('rx')?.setAttribute('aria-expanded', 'false'); }
function rxShow() { // a gomb csak online játék közben látszik
  const y = rxOn(); if (mr.classList.contains('rx') === y) return; mr.classList.toggle('rx', y); rxClose(); $('rx')?.remove();
  if (y) mr.insertAdjacentHTML('beforeend', '<button id="rx" aria-label="Reakció küldése" aria-expanded="false"><svg viewBox="0 0 30 30" fill="none" stroke="currentColor" stroke-width="2.500" stroke-linecap="round"><circle cx="15" cy="15" r="12"/><path d="M9.500 17.500q5.500 7 11 0M11 11v1M19 11v1"/></svg></button>');
}
function rxPop(i, k) { // buborék a küldő táblája alatt, nyitott ablaknál annak a tetején
  const tile = $('p' + i), d = document.createElement('div'); if (!tile || !X.G?.p[i]) return;
  document.querySelectorAll(`.rxp[data-i="${i}"]`).forEach(e => e.remove());
  d.className = 'rxp'; d.dataset.i = i; d.setAttribute('role', 'status'); d.style.setProperty('--c', getComputedStyle(tile).getPropertyValue('--c')); d.innerHTML = `<b>${RX[k][0]}</b>${X.G.p[i].name}`;
  (dlg.open ? dlg : document.body).append(d);
  const r = tile.getBoundingClientRect(), w = d.offsetWidth; d.style.left = Math.max(6, Math.min(innerWidth - w - 6, r.left + r.width / 2 - w / 2)) + 'px'; 
  let y = r.bottom + 6; const x = d.offsetLeft, h = d.offsetHeight; // ha a szomszédé már ott van, alá kerül
  for (const e of [...document.querySelectorAll('.rxp')].filter(e => e !== d).sort((a, b) => a.offsetTop - b.offsetTop)) if (e.offsetLeft < x + w && e.offsetLeft + e.offsetWidth > x && e.offsetTop < y + h && e.offsetTop + e.offsetHeight > y) y = e.offsetTop + e.offsetHeight + 4;
  d.style.top = Math.max(4, Math.min(y, innerHeight - h - 4)) + 'px';
  setTimeout(() => d.remove(), 2800);
}
function rxSend(k) {
  rxClose(); if (!rxOn() || !RX[k] || !Net.online() || Date.now() - rxSent < 1200) return;
  rxSent = Date.now(); Net.msg({t: 'rx', id: on.id, k, ver: VER}); rxPop(mi(), k);
}
function rxHeard(m) { const i = X.G ? X.G.p.findIndex(p => p.id === m.id) : -1; if (i < 0 || !rxOn() || document.hidden || !Number.isInteger(m.k) || !RX[m.k] || Date.now() - (rxGot[m.id] || 0) < 700) return; rxGot[m.id] = Date.now(); rxPop(i, m.k); }
mr.addEventListener('click', e => {
  const b = e.target.closest('button'); if (b?.dataset.rx) return rxSend(+b.dataset.rx);
  if (b?.id === 'rx') { mr.insertAdjacentHTML('beforeend', `<div id="rxs">${rxBtns()}</div>`); b.setAttribute('aria-expanded', 'true'); rxT = setTimeout(rxClose, 7000); }
});
addEventListener('pointerdown', e => { if ($('rxs') && !e.target.closest('#rxs')) rxClose(); }, true);
setInterval(rxShow, 400);

// ---- Régi változat ----
function older(id) { // null: nálam régi, különben a másik játékos azonosítója
  const G = X.G, all = [...(on.R?.members || []), ...(G?.p || [])], name = id && all.find(p => p.id === id)?.name;
  const text = id ? `${name || 'Valaki'} telefonján régi változat fut. Kérd meg, hogy frissítse az oldalt.` : 'Nálad régi változat fut, ezért a játék elakadhat.';
  if (on.old === text || on.old && id) return; on.old = text; on.oldMe = !id; on.oldId = id || '';
  let d = $('regi'); if (!d) { d = document.createElement('div'); d.id = 'regi'; document.body.append(d); }
  d.innerHTML = `<span>${esc(text)}</span><button>${id ? 'Rendben' : 'Frissítem'}</button>`;
  d.querySelector('button').onclick = () => id ? d.remove() : fresh();
  if (dlg.open && on.R?.phase === 'lobby') showLobby();
}
async function fresh() { try { await (await navigator.serviceWorker?.getRegistration())?.update(); } catch {} location.reload(); }
const oldHtml = () => on.old ? `<p class="err">${esc(on.old)}</p>${on.oldMe ? '<button class="alt" id="r-fresh">Frissítem az oldalt</button>' : ''}` : '';

// ---- Kiesett játékos: robot lép helyette ----
function sitBack(id) { const p = X.G.p.find(p => p.id === id); if (!p?.away) return; p.bot = false; delete p.away; push(); if (!X.busy) { X.draw(); X.loop(); } }
function sub() { const p = X.G.p[X.G.turn]; if (p.bot || here(p.id)) return; p.bot = p.away = true; push(); X.next(); }
function autoSub() {
  const G = X.G; if (!G || on.R.phase !== 'play' || G.phase === 'over' || X.busy || queue.length || !Net.online()) return;
  const p = G.p[G.turn]; if (p.bot || !p.id || p.id === on.id || Date.now() - seen(p.id) < SUB) return;
  if (G.p.find(q => q.id && !q.bot && here(q.id))?.id === on.id) sub(); // az első jelen lévő játékos telefonja intézi
}
function askSeat() { Net.msg({t: 'seat', id: on.id, ver: VER}); const me = on; setTimeout(() => { if (on === me && !queue.length && !X.busy && X.G?.p[mi()]?.away) sitBack(on.id); }, 5000); }
function seatClick(id) {
  if (id !== 'g-sub' && id !== 'g-seat') return false;
  if (id === 'g-sub') { if (!queue.length && !X.busy) sub(); }
  else { askSeat(); $('act').querySelector('button').disabled = true; }
  return true;
}
async function awake() { try { if (on && !document.hidden && (!lock || lock.released)) lock = await navigator.wakeLock?.request('screen'); } catch {} }
function tick() {
  if (!on) return; hello(); askIn();
  if (!on.R && !on.failed && Date.now() - on.t0 > 14000) { on.failed = true; showWait(); }
  const R = on.R, G = X.G;
  if (R?.phase === 'lobby' && inRoom() && !here(R.host) && Net.online() && R.members.find(m => here(m.id))?.id === on.id) { R.host = on.id; push(); } // eltűnt a házigazda
  if (R?.phase === 'play' && mi() >= 0 && G?.p[mi()].away && G.phase !== 'over' && !document.hidden && Net.online() && Date.now() - (on.asked || 0) > 9000) { on.asked = Date.now(); askSeat(); }
  autoSub(); rematchCheck();
  if (dlg.open) { if (R?.phase === 'lobby' && inRoom() && $('d-leave') && !$('d-close')) showLobby(); }
  else if (G && !X.busy && !queue.length && G.phase !== 'over' && X.other(G.turn)) X.draw();
}

// ---- Visszavágó: csak akkor indul, ha a szobában maradók mind készen állnak ----
const over = () => on?.R?.phase === 'play' && X.G?.phase === 'over';
const stay = () => X.G.p.filter(p => p.id && !on.left[p.id]), ready = id => (id === on.id ? on.rdy : on.rd[id]) === X.G.gid;
const enough = l => l.length + (on.R.fbots || 0) >= 2;
const allGo = () => { const l = stay(); return l.length > 0 && enough(l) && l.every(p => ready(p.id) && here(p.id)); };
function rematchCheck() {
  if (!over()) return;
  const go = allGo() && Net.online() && !queue.length;
  if (!go) { on.cd = 0; clearTimeout(cdT); }
  else if (!on.cd) { on.cd = Date.now() + 3000; clearTimeout(cdT); cdT = setTimeout(count, 1000); }
  showAgain();
}
function count() {
  if (!over() || !on.cd) return;
  if (Date.now() < on.cd - 100) { showAgain(); cdT = setTimeout(count, 1000); return; }
  if (allGo() && stay()[0].id === on.id) launch(stay().map(p => ({id: p.id, name: p.name})));
  else cdT = setTimeout(() => { on && (on.cd = 0); rematchCheck(); }, 6000);
}
function wins() { // nyert partik ebben a szobában, a most befejezettel együtt
  const w = {...(on.R.wins || {})}, G = X.G;
  if (over() && on.R.tally !== G.gid) for (const i of X.winners(G)) { const id = G.p[i].id; if (id) w[id] = (w[id] || 0) + 1; }
  return w;
}
function again() {
  const l = X.G.p.filter(p => p.id), w = wins(), s = stay(), wait = s.filter(p => !ready(p.id)), lost = s.filter(p => !here(p.id));
  const others = wait.filter(p => p.id !== on.id && here(p.id));
  const st = p => on.left[p.id] ? ['off', 'kilépett'] : !here(p.id) ? ['off', 'nincs kapcsolat'] : ready(p.id) ? ['ok', 'kész'] : ['', 'még nem jelzett'];
  const head = on.cd ? `Indul a visszavágó: ${Math.max(1, Math.ceil((on.cd - Date.now()) / 1000))}` : !enough(s) ? 'A többiek kiléptek, visszavágóhoz legalább ketten kelletek.' : ready(on.id) ? (others.length ? `Várjuk: ${others.map(p => p.name).join(', ')}` : lost.length ? `${lost.map(p => p.name).join(', ')} telefonja nem elérhető.` : 'Mindenki kész.') : 'Jöhet a visszavágó?';
  return `${Jel.cfg.reak ? `<div class="rxr">${rxBtns()}</div>` : ''}<h3>${head}</h3>${l.map(p => `<div class="mem"><i class="${st(p)[0]}"></i>${p.name}${p.id === on.id ? ' (te)' : ''}<small>${w[p.id] ? w[p.id] + ' győzelem, ' : ''}${st(p)[1]}</small></div>`).join('')}
${enough(s) ? `<button class="go" id="r-ready">${ready(on.id) ? 'Mégsem állok készen' : 'Visszavágó, kész vagyok'}</button>` : ''}${ready(on.id) && lost.length && !others.length && enough(s.filter(p => here(p.id))) ? '<button class="alt" id="r-drop">Folytatjuk nélküle</button>' : ''}<button class="alt" id="r-lobby">Vissza a várószobába</button><button class="alt" id="d-leave">Kilépek</button>`;
}
let shown = '';
function showAgain() { const d = dlg.open && $('again'); if (d) { const h = again(); if (h !== shown || !d.innerHTML) d.innerHTML = shown = h; } else if (!dlg.open && !X.busy) X.draw(); }
const againBox = () => { shown = again(); return `<div id="again">${shown}</div>`; };
function launch(l) {
  const R = on.R, prev = X.G?.phase === 'over' ? X.G : null, w = wins();
  const rob = X.rob.filter(n => !l.some(m => m.name === n)).slice(0, Math.min(R.fbots || 0, X.max - l.length)).map(name => ({name, bot: true}));
  R.wins = w; if (prev) R.tally = prev.gid; R.members = l.map(m => ({id: m.id, name: m.name})); if (!l.some(m => m.id === R.host)) R.host = on.id;
  X.G = X.create([...R.members, ...rob], R, prev); X.G.gid = rid(8); R.phase = 'play';
  queue = []; begin(); push(); X.loop();
}

// ---- Belépés, kilépés ----
function enter(o) { // a helyi játék félreteszi magát, kilépéskor visszajön
  if (!on) off = X.stash();
  X.bump(); X.busy = false; queue = []; pumping = false; X.clean();
  on = {ping: {}, rd: {}, left: {}, rdy: '', t0: Date.now(), R: null, ...o}; X.G = on.R?.phase === 'play' ? on.R.G : null;
  clearInterval(ticker); ticker = setInterval(tick, 4000);
  const me = on; let was = false;
  Net.connect(on.code, {state: S => on === me && got(S), msg: m => on === me && heard(m),
    link: () => { if (on !== me) return; const now = Net.online(); if (now && !was) on.t0 = Date.now(); was = now; hello(); if (X.G && !X.busy && !dlg.open && !queue.length) X.draw(); },
    resend: s => { if (on === me && on.R && s < on.R.seq && !queue.length) resend(); }}).catch(() => { if (on === me) { on.failed = true; showWait(); } });
}
function leave() {
  const R = on.R, alone = !R || ![...R.members, ...(X.G?.p || [])].some(m => m.id && m.id !== on.id && !on.left[m.id] && here(m.id));
  if (R && (R.phase === 'lobby' || X.G?.phase === 'over')) {
    if (alone) Net.clear();
    else if (R.phase === 'lobby' && isHost()) { R.members = R.members.filter(m => m.id !== on.id); R.host = (R.members.find(m => here(m.id)) || R.members[0]).id; push(); } // a házigazda szerepe továbbszáll
  }
  Net.msg({t: 'bye', id: on.id, ver: VER}); clearInterval(ticker); clearTimeout(cdT); X.bump(); X.busy = false; queue = []; pumping = false; const N = on; on = null; $('regi')?.remove();
  setTimeout(() => { if (!on || on === N) Net.leave(); }, 500);
  try { localStorage.removeItem(X.okey); } catch {} lock?.release?.().catch(() => {}); lock = null;
  X.unstash(off); off = null; if (location.hash) history.replaceState(null, '', location.pathname + location.search); X.reset(); X.save(); if (X.G) X.draw(); X.start();
}
const link = () => location.origin + location.pathname + '#' + on.code;
function form() {
  if (!Net.able()) return `<p class="err">${window.PALOTA_RELAYS?.length ? 'Az online játékhoz a játékot https címről kell megnyitni.' : 'Ezen a próbaoldalon az online játék nem érhető el. A saját tárhelyeden fog működni.'}</p>`;
  const c = location.hash.slice(1).toUpperCase(); return `<h3>A neved</h3><input id="o-nick" maxlength="10" autocomplete="off" placeholder="Név" aria-label="A neved" value="${esc(opt().nick || '')}">${formErr ? `<p class="err">${formErr}</p>` : ''}<button class="go" id="o-host">Új szobát nyitok</button><h3>Vagy belépek egy szobába</h3><input id="o-code" maxlength="6" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="KÓD" aria-label="Szobakód" value="${/^[A-Z]{6}$/.test(c) ? c : ''}"><button class="alt" id="o-join">Belépés a kóddal</button>`;
}
function showWait() {
  const R = on.R;
  if (R?.phase === 'play') { const l = R.G.p.filter(p => p.id); return X.open(`<h2>${esc(on.code)}</h2>${oldHtml()}<p>Ebben a szobában már megy a játék. Ha te is játszol benne, válaszd ki, ki vagy. Ha nem, várd meg a parti végét.</p>${l.map(p => `<button class="alt" data-me="${p.id}">${p.name}</button>`).join('')}<button class="go" id="d-leave">Mégsem</button>`, 1); }
  const full = R && R.members.length >= X.max;
  X.open(`<h2>${on.failed ? 'Nem találom a szobát' : 'Csatlakozás…'}</h2><div class="code">${esc(on.code)}</div>${oldHtml()}<p>${on.failed ? 'Ellenőrizd a kódot, és azt, hogy a szobát nyitó telefonon nyitva van-e a játék.' : full ? `A szoba betelt, legfeljebb ${X.max} játékos fér el.` : R ? 'Megvan a szoba, várjuk a házigazda telefonját.' : 'Keresem a szobát.'}</p><button class="go" id="d-leave">${on.failed ? 'Vissza' : 'Mégsem'}</button>`, 1);
}
const mems = l => { const w = wins(); return l.map(m => `<div class="mem"><i class="${here(m.id) ? 'up' : ''}"></i>${m.name}${m.id === on.id ? ' (te)' : ''}<small>${[w[m.id] && w[m.id] + ' győzelem', m.id === on.R.host ? 'házigazda' : here(m.id) ? '' : 'nincs itt'].filter(Boolean).join(', ')}</small></div>`).join(''); };
const pickR = (n, l) => `<div class="pick">${l.map(([v, s]) => `<button data-q="${n}" data-v="${v}" class="${String(on.R[n]) === String(v) ? 'on' : ''}" aria-pressed="${String(on.R[n]) === String(v)}">${s}</button>`).join('')}</div>`;
function showLobby() {
  const R = on.R, n = R.members.length, h = isHost(), host = R.members.find(m => m.id === R.host), y = dlg.scrollTop, bots = X.rob.map((_, i) => i).concat(X.rob.length).filter(x => x + n <= X.max);
  X.open(`<h2>Szoba</h2><div class="code">${esc(on.code)}</div>${oldHtml()}<button class="alt" id="o-share">${on.copied ? 'A link a vágólapon van' : 'Meghívó küldése'}</button><h3>Játékosok</h3>${mems(R.members)}
${h ? `${X.rob.length ? `<h3>Robotok</h3>${pickR('fbots', bots.map(x => [x, x || 'Egy sem']))}${R.fbots ? `<h3>Milyen erősek a robotok?</h3>${pickR('level', [['easy', 'Könnyű'], ['mid', 'Közepes'], ['hard', 'Nehéz']])}` : ''}` : ''}${X.lobby ? X.lobby(R, pickR) : ''}<button class="go" id="o-start"${n < 2 ? ' disabled' : ''}>${n < 2 ? 'Várjuk a többieket' : 'Játék indítása'}</button>` : `<p>${R.fbots ? `Veletek játszik ${R.fbots} robot. ` : ''}${X.note ? X.note(R) : ''}Várjuk, hogy ${host?.name || 'a házigazda'} elindítsa a játékot.</p>`}<button class="alt" id="d-leave">Kilépés a szobából</button>`, 1); dlg.scrollTop = y;
}
const menuHtml = () => `<div class="code">${esc(on.code)}</div>${mems(X.G.p.filter(p => p.id))}`;
function click(b) {
  if (b.id === 'o-host' || b.id === 'o-join') {
    if (!nick()) { formErr = 'Írd be a neved.'; X.start(); $('o-nick').focus(); return true; }
    const code = b.id === 'o-host' ? rid(6) : $('o-code').value.toUpperCase().replace(/[^A-Z]/g, ''); if (code.length !== 6) { formErr = 'A szobakód hat betű.'; X.start(); $('o-code').focus(); return true; }
    formErr = ''; const id = rid(10), name = nick();
    if (b.id === 'o-host') { enter({code, id, name, R: {v: V, ver: VER, seq: 1, from: id, at: Date.now(), phase: 'lobby', host: id, runner: id, level: opt().level, fbots: 0, wins: {}, ...X.defaults, members: [{id, name}]}}); showLobby(); X.save(); }
    else { enter({code, id, name}); showWait(); }
    return true;
  }
  if (!on) return false;
  if (b.dataset.rx) { rxSend(+b.dataset.rx); return true; }
  if (b.id === 'd-leave') { leave(); return true; }
  if (b.id === 'r-fresh') { fresh(); return true; }
  if (b.id === 'r-ready') { on.rdy = ready(on.id) ? '' : X.G.gid; hello(); rematchCheck(); return true; }
  if (b.id === 'r-drop') { for (const p of stay()) if (!here(p.id)) { on.left[p.id] = 1; Net.msg({t: 'drop', id: on.id, who: p.id, ver: VER}); } rematchCheck(); return true; }
  if (b.id === 'r-lobby') { const R = on.R, w = wins(); R.wins = w; R.tally = X.G.gid; R.members = stay().map(p => ({id: p.id, name: p.name})); R.host = on.id; R.phase = 'lobby'; delete R.G; R.fbots = Math.min(R.fbots || 0, X.max - R.members.length); X.ended = true; push(); showLobby(); return true; }
  if (b.id === 'o-share') {
    const text = `Gyere játszani! Szobakód: ${on.code}`, done = () => { if (on) { on.copied = true; if (on.R?.phase === 'lobby') showLobby(); setTimeout(() => on && (on.copied = false), 4000); } };
    if (navigator.share) navigator.share({title: X.title, text, url: link()}).catch(() => {}); else navigator.clipboard?.writeText(link()).then(done).catch(() => {}); return true;
  }
  if (b.dataset.q) { on.R[b.dataset.q] = /^\d+$/.test(b.dataset.v) ? +b.dataset.v : b.dataset.v; push(); showLobby(); return true; }
  if (b.dataset.me) { on.id = b.dataset.me; on.name = b.textContent; X.G = on.R.G; X.ended = false; X.fresh(true); X.reset(); X.save(); X.draw(); X.close(); awake(); hello(); return true; }
  if (b.id === 'o-start') { if (on.R.members.length > 1 && !queue.length) launch(on.R.members); return true; }
  return X.click ? X.click(b, on.R, () => { push(); showLobby(); }) : false;
}
document.addEventListener('visibilitychange', () => { if (!on) return; if (document.hidden) { on.slept = Date.now(); return; } on.t0 = Date.now(); for (const k in on.ping) if (on.ping[k] !== 1) delete on.ping[k]; Net.wake(Date.now() - (on.slept || Date.now()) > 10000); awake(); });
addEventListener('online', () => on && Net.wake());
function boot() {
  let s = null; try { s = JSON.parse(localStorage.getItem(X.okey)); } catch {}
  const hash = location.hash.slice(1).toUpperCase(), inv = /^[A-Z]{6}$/.test(hash) && hash !== s?.code;
  if (Net.able() && s?.R?.v === V && !inv && Date.now() - s.R.at < 864e5) { enter({code: s.code, id: s.id, name: s.name, R: s.R}); X.ended = !!s.ended; if (X.G) { X.load(s); X.reset(); X.draw(); awake(); } X.loop(); }
  else if (inv) { opt().mode = 'online'; X.start(); }
  else if (!X.G) X.start();
}
return {
  get on() { return on; }, get off() { return off; }, get wait() { return queue.length > 0; }, get online() { return !!on; },
  mi, push, store, click, seatClick, form, menuHtml, boot, againBox,
  // Ha a szobából hiányzik valami, a megfelelő ablakot nyitja meg, és true-t ad
  gate() { if (!on || dlg.open) return false; if (!on.R || !inRoom()) { showWait(); return true; } if (on.R.phase === 'lobby') { showLobby(); return true; } return false; },
  gone: q => !!on && Net.online() && !q.bot && !!q.id && !here(q.id),
  botDelay: d => on && on.R.runner !== on.id ? 14000 + 4000 * Math.max(0, mi()) : d, // ha a robotokat léptető telefon elmegy, másik veszi át
  note() { return !on ? '' : !Net.online() ? 'Nincs kapcsolat, újracsatlakozás…' : over() && on.cd ? 'Mindjárt indul a visszavágó.' : ''; }
};
};
