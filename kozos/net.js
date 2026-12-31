// Online kapcsolat: titkosított üzenetek nyilvános MQTT-közvetítőkön át, egyszerre mindegyiken.
// A szobakódból készül a titkosító kulcs és a csatorna neve is, ezért csak az olvassa az üzeneteket, aki ismeri a kódot.
window.Net = (() => {
  const bad = /[<>&"'`]/, strip = /[<>&"'`]/g, enc = new TextEncoder(), dec = new TextDecoder();
  const NAME = window.GAME_ID || 'palotaepito'; // játékonként külön csatorna, így a szobakódok nem keverednek
  let links = [], topic = '', key = null, cb = null, seenIds = [];
  const able = () => !!(window.mqtt && window.crypto && crypto.subtle && window.PALOTA_RELAYS?.length);
  const online = () => links.some(l => l.c.connected);
  // Ami a hálózatról jön, sosem lehet HTML: a veszélyes karakterek már beolvasáskor kiesnek
  const clean = (k, v) => {
    if (typeof v === 'string') return v.replace(strip, '');
    if (v && typeof v === 'object' && !Array.isArray(v)) for (const n of Object.keys(v)) if (bad.test(n)) delete v[n];
    return v;
  };
  async function seal(o) {
    const iv = crypto.getRandomValues(new Uint8Array(12)), ct = new Uint8Array(await crypto.subtle.encrypt({name: 'AES-GCM', iv}, key, enc.encode(JSON.stringify(o))));
    const out = new Uint8Array(12 + ct.length); out.set(iv); out.set(ct, 12); return out;
  }
  async function unseal(u) {
    u = new Uint8Array(u);
    return JSON.parse(dec.decode(await crypto.subtle.decrypt({name: 'AES-GCM', iv: u.slice(0, 12)}, key, u.slice(12))), clean);
  }
  async function connect(code, handlers) {
    leave(); cb = handlers; const mine = cb;
    const base = await crypto.subtle.importKey('raw', enc.encode(code), 'PBKDF2', false, ['deriveBits']);
    const bits = new Uint8Array(await crypto.subtle.deriveBits({name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode(NAME + '-1'), iterations: 200000}, base, 384));
    if (cb !== mine) return;
    key = await crypto.subtle.importKey('raw', bits.slice(0, 32), 'AES-GCM', false, ['encrypt', 'decrypt']);
    topic = NAME + '/' + [...bits.slice(32)].map(b => b.toString(16).padStart(2, '0')).join('');
    links = window.PALOTA_RELAYS.map(r => {
      const c = mqtt.connect(r.url, {username: r.username, password: r.password, clientId: 'pal' + Math.random().toString(16).slice(2, 14), clean: true, keepalive: 25, connectTimeout: 9000, reconnectPeriod: 2500, queueQoSZero: false, protocolVersion: 4});
      const l = {c, seq: -1};
      c.on('connect', () => { l.seq = -1; c.subscribe([topic + '/s', topic + '/m'], {qos: 1}); cb?.link(); setTimeout(() => cb === mine && cb.resend(l.seq), 2500); });
      c.on('close', () => cb === mine && cb.link());
      c.on('error', () => {});
      c.on('message', async (t, p) => {
        if (cb !== mine || !p.length) return;
        let o; try { o = await unseal(p); } catch { return; }
        if (cb !== mine) return;
        if (t.endsWith('/s')) { l.seq = Math.max(l.seq, +o.seq || 0); cb.state(o); }
        else { if (seenIds.includes(o.mid)) return; seenIds.push(o.mid); seenIds = seenIds.slice(-200); cb.msg(o); }
      });
      return l;
    });
  }
  let chain = Promise.resolve(); // az üzenetek sorrendje titkosítás után is megmarad
  const send = (sub, o, opts) => { const ls = links, text = JSON.parse(JSON.stringify(o)), t = topic; chain = chain.then(async () => { const u = await seal(text); ls.forEach(l => l.c.publish(t + sub, u, opts, () => {})); }).catch(() => {}); return chain; };
  const state = o => send('/s', o, {qos: 1, retain: true});
  const msg = o => online() && send('/m', {...o, mid: Math.random().toString(36).slice(2)}, {qos: 0});
  const clear = () => links.forEach(l => l.c.connected && l.c.publish(topic + '/s', '', {qos: 1, retain: true}, () => {}));
  function leave() { cb = null; const old = links; links = []; old.forEach(l => { try { l.c.end(false); } catch {} }); }
  // Alvó telefon ébredésekor a kapcsolat sokszor csak látszólag él, ezért újraépül
  const wake = force => links.forEach(l => { if (force) l.c.end(true, {}, () => links.includes(l) && l.c.reconnect()); else if (!l.c.connected && !l.c.reconnecting) l.c.reconnect(); });
  return {able, online, connect, state, msg, clear, leave, wake};
})();
