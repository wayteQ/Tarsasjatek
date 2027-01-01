{
const $=i=>document.getElementById(i),E=Game,C=E.C,KEY='birodalom-1',SK='birodalom-stat',MAX=6;
const typ=c=>C[c][2].includes('t')?'t':C[c][2].includes('v')?'v':C[c][2][0],art=c=>`<svg viewBox="0 0 48 48" aria-hidden="true">${ART[c][1]}</svg>`,fl=c=>`--f:${ART[c][0]}`;
const card=(c,x='',cls='',extra='')=>`<button class="c ${typ(c)} ${cls}" style="${fl(c)}" ${x} aria-label="${C[c][0]}, ára ${C[c][1]}">${art(c)}<span class="nm${C[c][0].length>8?' ln':''}">${C[c][0]}</span>${extra}</button>`;
const KIND={k:'kincs',g:'győzelmi lap',x:'átok',a:'akció',t:'támadás',v:'védekezés'},info=c=>`<b>${C[c][0]}</b> (${[...C[c][2]].map(t=>KIND[t]).join(', ')}, ára ${C[c][1]}): ${C[c][3]}`;
let G=null,ended=false,timer=0,busy=false,run=0,sel={},opt={mode:'fam',humans:2,names:[],speed:'calm',nick:'',kit:'kezdo',own:[],open:0,pts:0};
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const reset=()=>sel={h:null,c:null,set:[],s:null,swap:false};reset(); // h: kijelölt kézlap, c: kijelölt pakli, set: többes kijelölés, s: őrszem döntései
const save=()=>{try{RM.store();localStorage.setItem(KEY,JSON.stringify(RM.on?{...RM.off,opt}:{G,ended,opt}))}catch{}};
const fam=()=>!RM.online,isBot=i=>!!G.p[i].bot,other=i=>isBot(i)||RM.online&&i!==RM.mi(); // bot: kiesett játékos, a körét a játék átugorja
const seat=()=>RM.online?Math.max(0,RM.mi()):G.turn,me=()=>G.p[seat()];
const hidden=()=>fam()&&!G.open&&G.phase!=='over'&&G.view!==G.turn;
const mine=()=>!!G&&!busy&&!RM.wait&&G.phase!=='over'&&!other(G.turn)&&!hidden();
// Mi történt, mióta legutóbb én voltam soron
function news(){const l=[],s=seat();for(let i=G.log.length-1;i>=0&&G.log[i].c!==s;i--)l.unshift(`${G.p[G.log[i].i].name} ${G.log[i].text}`);return l}
const strip=l=>Object.entries(E.count(l)).map(([c,n])=>`<span class="chip" style="${fl(c)}">${art(c)}${C[c][0]}${n>1?' ×'+n:''}</span>`).join('');
function top(){
  $('top').innerHTML=G.p.map((p,i)=>`<button id="p${i}" data-p="${i}" class="${i===G.cur&&G.phase!=='over'?'on':''}" aria-label="${p.name}, ${p.hand.length} lap a kézben, részletek">${p.name}<b>${G.phase==='over'?p.score+' p':G.pts?E.points(p)+' p':p.hand.length+' lap'}</b></button>`).join('')+'<button id="menu">Menü</button>';
}
function supply(o={}){
  const pile=c=>{const n=G.supply[c],can=o.can?.includes(c);return card(c,`data-c="${c}"`,`${n?'':'nil '}${can?'can ':o.ask&&n?'no ':''}${sel.c===c?'on ':''}${o.hit?.includes(c)?'hit':''}`,`<span class="cost">${C[c][1]}</span><span class="left">${n}</span>`)};
  return `<div id="king">${G.kingdom.map(pile).join('')}</div><div id="base">${E.BASE.map(pile).join('')}</div>`;
}
function fit(){ // sok lapnál a kéz lapjai egymásra csúsznak
  const h=$('hand'),l=[...h.children];if(l.length<2)return;if(getComputedStyle(h).flexWrap==='wrap'){l.forEach(x=>x.style.marginLeft='');return}const w=l[0].offsetWidth,m=Math.max(30-w,Math.min(6,(h.clientWidth-14-w)/(l.length-1)-w));l.slice(1).forEach(x=>x.style.marginLeft=m+'px');
}
function draw(){
  top();const hid=hidden(),act=mine(),a=act?G.ask:null,p=me(),cur=G.p[G.cur],my=act&&!a&&G.cur===seat(),over=G.phase==='over';
  // tábla: készlet vagy a választandó lapok
  const can=a?.t==='pile'?a.ok:my&&G.phase==='buy'?Object.keys(G.supply).filter(c=>G.supply[c]&&E.cost(c)<=G.coins):[];
  if(a?.t==='cards'||a?.t==='spy'||a?.t==='sentry'){
    if(a.t==='sentry'&&!sel.s)sel.s=a.cards.map(()=>'k');const cs=a.t==='spy'?a.list.map(x=>x.c):a.cards;
    $('land').innerHTML=`<div id="pick">${cs.map((c,j)=>a.t==='sentry'?`<div class="opt">${card(c,'disabled')}<div class="seg">${[['k','Visszateszem'],['d','Eldobom'],['s','Kiselejtezem']].map(([v,n])=>`<button data-j="${j}" data-v="${v}" class="${sel.s[j]===v?'on':''}">${n}</button>`).join('')}</div></div>`:a.t==='spy'?`<div class="opt">${G.p[a.list[j].i].name}${card(c,`data-n="${j}"`,sel.set.includes(j)?'on':'')}${sel.set.includes(j)?'eldobja':'marad'}</div>`:card(c,`data-n="${j}"`,sel.set.includes(j)?'on':'')).join('')}${a.t==='sentry'&&cs.length>1&&sel.s.every(v=>v==='k')?`<button class="alt" id="g-swap">Legfelül: ${C[cs[sel.swap?0:1]][0]}. Csere</button>`:''}</div>`;
  }else $('land').innerHTML=supply({can,ask:!!a&&a.t==='pile'});
  // állapotsor és kijátszott lapok: mindig a soron lévő játékosé
  $('stat').innerHTML=over?'':(G.phase==='act'?`<span class="${my&&G.acts?'hi':''}">Akció ${G.acts}</span>`:'')+`<span class="${my&&G.phase==='buy'&&G.buys?'hi':''}">Vásárlás ${G.buys}</span><span class="${G.coins?'hi':''}">Pénz ${G.coins}</span><i></i>${hid?'':`<span class="p">Pakli ${p.deck.length}, dobott ${p.disc.length}</span>`}`;
  $('play').innerHTML=cur.play.length?strip(cur.play):over?'':G.cur===seat()?'Itt lesznek a kijátszott lapjaid.':`${cur.name} még nem játszott ki lapot.`;
  // kéz
  const ha=a?.t==='hand'?a:null;
  $('hand').innerHTML=hid?p.hand.map(()=>'<span class="back"></span>').join(''):p.hand.map((c,j)=>card(c,`data-h="${j}"`,ha?(ha.ok.includes(j)?'can ':'no ')+(sel.set.includes(j)?'on':''):(my&&G.phase==='act'&&E.is(c,'a')?'can ':'')+(sel.h===j?'on':''))).join('');fit();
  // üzenet és gombok
  let m='',b='',n=news().slice(-8).reverse().join(' · ');
  const go=(id,s,off)=>`<button class="go" id="${id}"${off?' disabled':''}>${s}</button>`,alt=(id,s)=>`<button class="alt" id="${id}">${s}</button>`;
  const pre=fam()&&G.open?p.name+': ':'';
  if(over){m='Vége a játéknak.';b=go('g-end','Eredmény')}
  else if(RM.online&&G.p[RM.mi()]?.away){m='Kiestél, ezért a játék átugrotta a körödet.';b=go('g-seat','Itt vagyok, folytatom')}
  else if(!act){const q=G.p[G.turn],gone=RM.gone(q);
    m=gone?`${q.name} telefonja nem elérhető.`:G.ask&&G.turn!==G.cur?`${cur.name} támadott, ${q.name} döntésére várunk.`:isBot(G.turn)?`${q.name} most nincs itt, a körét átugorjuk.`:`${q.name} ${RM.online?'gondolkodik…':'következik.'}`;
    b=gone?go('g-sub','Ugorjuk át'):go('g-no',RM.online?`${q.name} lép`:'Add tovább a telefont',1)}
  else if(a){m=pre+a.m;n=G.cur===seat()?'':n;const k=sel.set.length;
    if(a.t==='hand'){b=go('g-ans',k?`${a.b} (${k})`:a.n?a.b:a.o||'Egyiket sem',k<a.n);if(k)n=info(p.hand[sel.set[k-1]])}
    else if(a.t==='cards'){b=go('g-ans',k?a.b:a.n?a.b:a.o||'Egyiket sem',k<a.n);if(k)n=info(a.cards[sel.set[k-1]])}
    else if(a.t==='pile'){b=go('g-ans',sel.c?`Elveszem: ${C[sel.c][0]}`:'Válassz egy lapot',!sel.c||!a.ok.includes(sel.c));if(sel.c)n=info(sel.c)}
    else if(a.t==='yes')b=go('g-yes',a.y)+alt('g-nem',a.o);
    else b=go('g-ans',a.b)}
  else{ // saját kör
    const h=sel.h!==null?p.hand[sel.h]:null,view=h||sel.c;
    if(G.phase==='act'){m=view?info(view):`${pre}Játssz ki egy akciót a kezedből, vagy vásárolj.`;
      b=go('g-play',h&&E.is(h,'a')?`Kijátszom: ${C[h][0]}`:'Válassz egy akciót',!(h&&E.is(h,'a')))+alt('g-shop','Vásárlás')}
    else{const c=sel.c,d=c?E.cost(c)-G.coins:0;m=view?info(view):`${pre}${G.coins} pénzed van, ${G.buys>1?G.buys+' lapot vehetsz.':'egy lapot vehetsz.'}`;
      b=(c?go('g-buy',!G.supply[c]?'Elfogyott':d>0?`Még ${d} pénz hiányzik`:`Megveszem: ${C[c][0]}`,!G.supply[c]||d>0):can.some(x=>x!=='rez'&&x!=='atok')?go('g-no','Válassz egy paklit',1):'')+(c||can.some(x=>x!=='rez'&&x!=='atok')?alt('g-stop','Kör vége'):go('g-stop','Kör vége'))}
    if(view)n=''}
  n=RM.note()||n;
  $('msg').innerHTML=`<span>${m}</span>${n?`<small>${n}</small>`:''}`;$('act').innerHTML=b;
}
const wait=ms=>new Promise(r=>setTimeout(r,ms*(opt.speed==='fast'?.35:1)));
// Más lépésének bemutatása: o a lépés előtti állás, G már az új
async function reveal(o){
  const my=++run,fresh=G.ln>o.ln?G.log.slice(-Math.min(G.log.length,G.ln-o.ln)):[],hit=Object.keys(G.supply).filter(c=>G.supply[c]<o.supply[c]);
  reset();draw();$('land').innerHTML=supply({hit});
  if(fresh.length)$('msg').innerHTML=`<span>${fresh.map(l=>`<b>${G.p[l.i].name}</b> ${l.text}`).join(', ')}</span>`;$('act').innerHTML='<button class="go" disabled>…</button>';
  await wait(fresh.length?Math.min(2600,900+250*(fresh.length-1)):250);return my===run;
}
async function botStep(){
  if(!isBot(G.turn))return loop();
  if(RM.online&&!Net.online()){timer=setTimeout(loop,1500);return}
  const o=JSON.parse(JSON.stringify(G));busy=true;E.botMove(G);RM.push();if(await reveal(o)){busy=false;next()}
}
function next(){reset();save();draw();loop()}
function loop(){
  clearTimeout(timer);if(RM.gate())return;
  if(!G||busy||RM.wait||$('dlg').open)return;
  if(G.phase==='over'){Jel.my(false);record();if(!ended)showEnd();return}
  Jel.my(mine(),RM.online,fam());
  if(isBot(G.turn))timer=setTimeout(botStep,RM.botDelay(450*(opt.speed==='fast'?.35:1)));
  else if(hidden())showPass();
}
// ---- Ablakok ----
function open(h,must){clearTimeout(timer);const d=$('dlg');if(must)d.dataset.must=1;else delete d.dataset.must;d.innerHTML=h;if(!d.open)d.showModal();d.scrollTop=0}
const close=()=>$('dlg').close();
$('dlg').addEventListener('close',()=>{if(!G&&!RM.online)return start();loop()});
$('dlg').addEventListener('cancel',e=>{if(!G||$('dlg').dataset.must||hidden())e.preventDefault()});
function showPass(){const n=news(),p=G.p[G.turn],off=G.turn!==G.cur;open(`<div class="pass"><p>Add tovább a telefont neki:</p><h2>${p.name}</h2>${off?`<p>${G.p[G.cur].name} támadott, egy döntés vár rád.</p>`:''}</div>${n.length&&!off?`<h3>Mióta legutóbb nálad volt</h3>${n.map(x=>`<p>${x}</p>`).join('')}`:''}<button class="go" id="d-pass">Én vagyok ${p.name}</button><button class="alt" id="d-new">Új játék</button>`)}
let stat=[];try{stat=JSON.parse(localStorage.getItem(SK))||[]}catch{}
stat=Array.isArray(stat)?stat.filter(g=>g&&Array.isArray(g.p)&&g.p.length):[];
function record(){
  if(G.saved)return;G.saved=true;const w=E.winners(G);stat.push({at:Date.now(),p:G.p.map((p,i)=>({n:p.name,s:p.score,w:w.includes(i),l:E.all(p).length}))});
  try{localStorage.setItem(SK,JSON.stringify(stat.slice(-400)))}catch{}save();
}
function showStats(){
  const all=stat.flatMap(g=>g.p),names=[...new Set(all.map(x=>x.n))].map(n=>[n,all.filter(x=>x.n===n)]).sort((a,b)=>b[1].filter(x=>x.w).length-a[1].filter(x=>x.w).length),b=all.reduce((a,x)=>!a||+x.s>+a.s?x:a,null);
  open(`<h2>Eredmények</h2>${!all.length?'<p>Még nincs befejezett parti. Az első végeredmény itt fog megjelenni.</p>':`<div class="rank"><span>Legtöbb pont (${esc(b.n)})</span><b>${+b.s}</b></div><table><thead><tr><th></th><th>Parti</th><th>Győzelem</th><th>Legjobb</th></tr></thead><tbody>${names.map(([n,l])=>`<tr><th>${esc(n)}</th><td><b>${l.length}</b></td><td><b>${l.filter(x=>x.w).length}</b></td><td><b>${Math.max(...l.map(x=>+x.s||0))}</b></td></tr>`).join('')}</tbody></table><h3>Legutóbbi partik</h3>${stat.slice(-10).reverse().map(g=>`<p><b>${new Date(+g.at).toLocaleDateString('hu-HU',{month:'short',day:'numeric'})}</b> ${[...g.p].sort((a,b)=>b.s-a.s).map(x=>`${esc(x.n)} ${+x.s}`).join(', ')}</p>`).join('')}`}<button class="go" id="${G?'d-close':'d-back'}">Vissza</button>`);
}
// Visszatekintés: néhány érdekes adat a partiból
function recap(){
  const P=G.p.map((_,i)=>i),N=i=>G.p[i].name,best=f=>P.reduce((a,b)=>f(b)>f(a)?b:a,0);
  let pl={n:0};P.forEach(i=>Object.entries(G.p[i].st.pl).forEach(([c,n])=>{if(n>pl.n)pl={i,c,n}}));
  const r=best(i=>G.p[i].st.max),cu=best(i=>G.p[i].st.cu||0),big=best(i=>E.all(G.p[i]).length),w=E.winners(G),h=G.hist;let k=h.length;if(w.length===1)while(k>0&&h[k-1].every((v,i)=>i===w[0]||v<h[k-1][w[0]]))k--;
  return Jel.facts([pl.n>1&&['Legtöbbet kijátszott lap',`${N(pl.i)}: ${C[pl.c][0]}, ${pl.n} alkalommal`],['Leggazdagabb kör',`${N(r)}, ${G.p[r].st.max} pénz`],(G.p[cu].st.cu||0)>0&&['Legtöbb átkot osztotta',`${N(cu)}, ${G.p[cu].st.cu} darab`],['Legvastagabb pakli',`${N(big)}, ${E.all(G.p[big]).length} lap`],w.length===1&&k<h.length&&['Fordulópont',k?`${N(w[0])}, a ${Math.floor(k/G.p.length)+1}. körben állt végleg az élre`:`${N(w[0])} végig vezetett`]]);
}
const vp=p=>{const n=E.count(E.all(p)),t=Math.floor(E.all(p).length/10);return[['tartomany',6],['hercegseg',3],['birtok',1],['liget',t],['atok',-1]].filter(([c])=>n[c]).map(([c,v])=>`${n[c]} ${C[c][0].toLowerCase()}${c==='liget'?` (${v} pont/db)`:''}`).join(', ')||'nincs győzelmi lapja'};
function showEnd(){
  const w=E.winners(G),r=G.p.map((p,i)=>({p,i})).sort((a,b)=>b.p.score-a.p.score||a.p.turns-b.p.turns);
  open(`<h2>${w.length>1?'Közös győzelem':RM.online&&w[0]===seat()?'Nyertél!':`${G.p[w[0]].name} nyert`}</h2>${r.map(x=>`<div class="rank"><span>${x.p.name}<small>${vp(x.p)}</small></span><b>${x.p.score}</b></div>`).join('')}${r[1]&&r[0].p.score===r[1].p.score&&w.length===1?'<p>Pontegyenlőségnél az nyer, akinek kevesebb köre volt.</p>':''}${recap()}${RM.online?RM.againBox():'<button class="go" id="d-again">Visszavágó ugyanígy</button><button class="alt" id="d-new">Új játék</button>'}<button class="alt" id="d-stat">Eredmények</button><button class="alt" id="d-close">Megnézem a táblát</button>`);
}
const pick=(n,l)=>`<div class="pick">${l.map(([v,s])=>`<button data-o="${n}" data-v="${v}" class="${String(opt[n])===String(v)?'on':''}" aria-pressed="${String(opt[n])===String(v)}">${s}</button>`).join('')}</div>`;
const KITS=[['kezdo','Kezdő'],['veletlen','Véletlen'],['sajat','Saját']],YN=[[0,'Nem'],[1,'Igen']];
// A tíz lapfajta kiválasztása; online a házigazda, helyben a beállítás listáját írja
const kitHtml=(kit,own)=>kit==='kezdo'?`<p class="mini">${E.SETS.kezdo[1].map(E.name).join(', ')}.</p>`:kit==='veletlen'?'<p class="mini">Minden partihoz tíz véletlen lapfajta a 32-ből.</p>':`<h3>Válassz tíz lapfajtát: ${own.length}/10</h3><div class="pick">${Object.entries(E.SETS).slice(1).map(([k,s])=>`<button data-ks="${k}">${s[0]}</button>`).join('')}</div><div class="kit">${[...E.KINGDOM].sort((a,b)=>E.cost(a)-E.cost(b)||E.name(a).localeCompare(E.name(b),'hu')).map(c=>`<button data-kc="${c}" class="${own.includes(c)?'on':''}" style="${fl(c)}" aria-pressed="${own.includes(c)}"${own.length>9&&!own.includes(c)?' disabled':''}>${art(c)}<span>${C[c][0]}<br><small>${C[c][1]} pénz</small></span></button>`).join('')}</div>${own.length<10?'<p class="mini">Amíg nincs meg a tíz, véletlen készlettel indul a játék.</p>':''}`;
function kitClick(b,o){if(b.dataset.ks){o.own=[...E.SETS[b.dataset.ks][1]];return true}const c=b.dataset.kc;if(!c)return false;o.own=o.own.includes(c)?o.own.filter(x=>x!==c):o.own.length<10?[...o.own,c]:o.own;return true}
function start(){
  const o=opt;open(`<div class="hero">${['falu','boszorkany','tartomany','piac','tronterem'].map(c=>card(c,'disabled')).join('')}</div><h1>Birodalomépítő</h1><p>Vegyél egyre jobb lapokat, építs belőlük ütős paklit, és szerezd meg a legtöbb tartományt.</p>${pick('mode',[['fam','Családi'],['online','Online']])}${o.mode==='online'?RM.form():`<h3>Hányan játszotok?</h3>${pick('humans',[2,3,4,5,6].map(n=>[n,n]))}<div class="names">${Array.from({length:o.humans},(_,i)=>`<input id="n${i}" data-n="${i}" maxlength="10" autocomplete="off" placeholder="${i+1}. játékos" aria-label="${i+1}. játékos neve" value="${esc(o.names[i]||'')}">`).join('')}</div><h3>Láthatjátok egymás lapjait?</h3>${pick('open',[[0,'Nem, titkos'],[1,'Igen']])}<h3>Látszódjon menet közben a pontállás?</h3>${pick('pts',YN)}<h3>Lapkészlet</h3>${pick('kit',KITS)}${kitHtml(o.kit,o.own)}<button class="go" id="d-start">Játék indítása</button>`}<button class="alt" id="d-stat">Eredmények</button><button class="alt" id="d-rules">Szabályok</button><button class="alt" id="d-home">Másik játék</button>${G?'<button class="alt" id="d-close">Vissza a játékhoz</button>':''}`);
}
function rules(){open(`<h2>Így játssz</h2><h3>A cél</h3><p>Mindenki ugyanazzal a tíz gyenge lappal indul: 7 rézzel és 3 birtokkal. A közös készletből veszel egyre jobbakat, és a saját paklidat építed. A végén az nyer, akinek a paklijában a legtöbb győzelmi pont van.</p>
<h3>A köröd</h3><p><b>1. Akció:</b> kijátszhatsz egy akciólapot a kezedből. Egyes lapok további akciókat adnak.</p><p><b>2. Vásárlás:</b> a kezedben lévő kincsek maguktól lekerülnek, és a pénzedből vehetsz egy lapot. Egyes lapok több vásárlást adnak.</p><p><b>3. Befejezés:</b> minden lapod a dobott lapok közé kerül, és húzol öt újat. Ezt a játék intézi. Ha elfogy a húzópaklid, a dobott lapjaidat megkeveri, így a vett lapok később a kezedbe kerülnek.</p><p>Ha nincs kijátszható akciód, a játék rögtön a vásárlásra lép.</p>
<h3>Lapok nézegetése</h3><p>Bármelyik lapra koppintva alul olvasható, mit csinál. A sárga keret mutatja, mit játszhatsz ki vagy vehetsz meg. A paklik jobb felső sarkában a megmaradt darabszám áll.</p>
<h3>Támadás és védekezés</h3><p>A piros keretes lapok a többieket támadják. Ha várárok van a kezedben, a játék magától kivédi a támadást.</p>
<h3>A játék vége</h3><p>A kör végén vége a partinak, ha elfogyott a tartomány, vagy ha három pakli kiürült (öt vagy hat játékosnál négy). Pontegyenlőségnél az nyer, akinek kevesebb köre volt.</p>
<h3>Családi mód</h3><p>Egy eszközön játszotok. Titkos lapoknál a játék minden váltásnál megvárja, hogy a következő játékos átvegye. Támadásnál előfordul, hogy valakinek más körében kell döntenie. Visszavonás nincs, mert közben új lapokat látnátok.</p>
<h3>Online</h3><p>Az egyik telefonon szobát nyitsz, a többiek a hatbetűs kóddal lépnek be, legfeljebb hatan. Ha valakinek a telefonja kiesik, egy perc után a játék átugorja a körét, amíg vissza nem tér. A lapjai megmaradnak. A parti végén ugyanabban a szobában kérhettek visszavágót: akkor indul, ha mindenki jelezte, hogy kész.</p>
<h3>Az összes lap</h3>${[...E.BASE,...E.KINGDOM].map(c=>`<div class="lap" style="${fl(c)}">${art(c)}<p>${info(c)}</p></div>`).join('')}<button class="go" id="${G?'d-close':'d-back'}">Értem</button>`)}
function showP(i){
  const p=G.p[i],see=G.phase==='over'||i===seat()&&!hidden();
  open(`<h2>${p.name}</h2><p>${E.all(p).length} lapja van, ebből ${p.hand.length} a kezében. Eddig ${p.turns} köre volt.</p>${see?`<p><b>${E.points(p)} pont</b>: ${vp(p)}.</p>${Object.entries(E.count(E.all(p))).sort((a,b)=>E.cost(b[0])-E.cost(a[0])).map(([c,n])=>`<div class="lap" style="${fl(c)}">${art(c)}<p><b>${n} ×</b> ${info(c)}</p></div>`).join('')}`:`<p>A paklija tartalma titkos, a végén mindenkié látszik.</p>${p.disc.length?`<p>A legutóbb eldobott lapja: ${C[p.disc[p.disc.length-1]][0]}.</p>`:''}`}<h3>Kiselejtezett lapok</h3><p>${G.trash.length?Object.entries(E.count(G.trash)).map(([c,n])=>`${n} ${E.low(c)}`).join(', '):'Még nincs ilyen.'}</p><button class="go" id="d-close">Vissza a játékhoz</button>`);
}
function showLog(){open(`<h2>Napló</h2>${[...G.log].reverse().map(l=>`<p><b>${G.p[l.i].name}</b> ${l.text}</p>`).join('')||'<p>Még nem történt semmi.</p>'}<button class="go" id="d-close">Vissza a játékhoz</button>`)}
function seats(){const out=[];for(let i=0;i<opt.humans;i++){let n=(opt.names[i]||'').replace(/[<>&"'`]/g,'').trim()||`${i+1}. játékos`;while(out.some(s=>s.name===n))n+=' '+(i+1);out.push({name:n})}return out}
// A következő partit az előző győztes bal oldali szomszédja kezdi
function firstOf(s,g){if(!g||g.phase!=='over')return-1;const w=E.winners(g),k=g.p[(w[0]+1)%g.p.length];return s.findIndex(x=>x.id?x.id===k.id:x.name===k.name)}
function menu(){const speed=`<h3>Mások lépéseinek tempója</h3>${pick('speed',[['calm','Nyugodt'],['fast','Gyors']])}`;open(RM.online?`<h2>Menü</h2>${RM.menuHtml()}${speed}${Jel.html()}<button class="alt" id="d-rules">Szabályok és lapok</button><button class="alt" id="d-log">Napló</button><button class="alt" id="d-leave">Kilépés a szobából</button><button class="go" id="d-close">Vissza a játékhoz</button>`:`<h2>Menü</h2><button class="alt" id="d-rules">Szabályok és lapok</button><button class="alt" id="d-log">Napló</button><button class="alt" id="d-stat">Eredmények</button><button class="alt" id="d-new">Új játék</button><button class="alt" id="d-home">Másik játék</button><button class="go" id="d-close">Vissza a játékhoz</button>`)}
$('dlg').oninput=e=>{if(e.target.id==='o-nick'){opt.nick=e.target.value;save()}if(e.target.dataset.n){opt.names[e.target.dataset.n]=e.target.value;save()}};
function begin(prev){const s=prev?prev.p.map(p=>({name:p.name})):seats();run++;busy=false;G=E.newGame(s,prev?{...prev.o,first:firstOf(s,prev)}:{kit:opt.kit,own:opt.own,open:opt.open,pts:opt.pts});G.o=prev?prev.o:{kit:opt.kit,own:[...opt.own],open:opt.open,pts:opt.pts};G.view=-1;ended=false;reset();save();draw();close()}
$('dlg').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(Jel.click(b)||RM.click(b))return;const y=$('dlg').scrollTop;
  if(b.dataset.o){const o=b.dataset.o;opt[o]=/^(humans|open|pts)$/.test(o)?+b.dataset.v:b.dataset.v;save();if(o==='speed')menu();else start();$('dlg').scrollTop=y;return}
  if(!RM.online&&kitClick(b,opt)){save();start();$('dlg').scrollTop=y;return}
  const f={'d-start':()=>begin(),'d-again':()=>begin(G),'d-rules':rules,'d-stat':showStats,'d-pass':()=>{G.view=G.turn;reset();save();draw();close()},'d-back':start,'d-close':()=>{if(G.phase==='over')ended=true;save();close()},'d-new':()=>{ended=true;start()},'d-log':showLog,'d-home':()=>{save();location.href='../index.html'}}[b.id];f&&f()};
// ---- Koppintások ----
$('top').onclick=e=>{const b=e.target.closest('button');if(!b||!G)return;if(b.id==='menu')menu();else showP(+b.dataset.p)};
$('msg').onclick=()=>G&&showLog();
const flip=(a,j)=>{const s=sel.set;sel.set=s.includes(j)?s.filter(x=>x!==j):a.x===1?[j]:a.x===undefined||s.length<a.x?[...s,j]:s};
$('land').onclick=e=>{const b=e.target.closest('button');if(!b||!G||busy||hidden())return;const a=mine()?G.ask:null;
  if(b.id==='g-swap'){sel.swap=!sel.swap;return draw()}
  if(b.dataset.v&&a?.t==='sentry'){sel.s[+b.dataset.j]=b.dataset.v;return draw()}
  if(b.dataset.n&&a){flip(a,+b.dataset.n);return draw()}
  const c=b.dataset.c;if(!c)return;if(!mine())return peek(c);sel.h=null;sel.c=sel.c===c?null:c;draw()};
$('hand').onclick=e=>{const b=e.target.closest('[data-h]');if(!b||!G||busy)return;const j=+b.dataset.h,a=mine()?G.ask:null;if(!mine())return peek(me().hand[j]);
  if(a?.t==='hand'){if(a.ok.includes(j)){flip(a,j);draw()}return}
  sel.c=null;sel.h=sel.h===j?null:j;draw()};
const peek=c=>{$('msg').innerHTML=`<span>${info(c)}</span>`}; // más körében is el lehet olvasni a lapokat
$('act').onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled)return;
  if(b.id==='g-end')return showEnd();if(RM.online&&RM.seatClick(b.id))return;if(!mine())return;const a=G.ask,i=G.turn;
  const m=b.id==='g-play'?{a:'play',h:sel.h}:b.id==='g-shop'?{a:'shop'}:b.id==='g-buy'?{a:'buy',c:sel.c}:b.id==='g-stop'?{a:'end'}:b.id==='g-yes'?{a:'ans',v:true}:b.id==='g-nem'?{a:'ans',v:false}:b.id==='g-ans'?{a:'ans',v:a.t==='pile'?sel.c:a.t==='sentry'?{a:sel.s,swap:sel.swap}:sel.set}:null;
  if(!m||!E.move(G,m))return;if(fam())G.view=G.open?G.turn:i;RM.push();next()};
addEventListener('resize',()=>G&&fit());
// ---- Online szoba: a közös kozos/room.js illesztője ----
const RM=Room({title:'Birodalomépítő',okey:'birodalom-online',max:MAX,rob:[],local:['saved','view'],defaults:{kit:opt.kit,own:[],pts:0},
  get G(){return G},set G(v){G=v},get ended(){return ended},set ended(v){ended=v},get busy(){return busy},set busy(v){busy=v},get opt(){return opt},
  bump:()=>run++,open,close,draw,reset,loop,save,start,next,reveal,other,
  extra:()=>({saved:!!G?.saved}),load:s=>{G.saved=s.saved},merge:o=>{G.saved=o.saved},fresh(){},clean(){},
  stash:()=>({G,ended}),unstash:o=>{({G,ended}=o||{G:null,ended:false})},winners:E.winners,
  create:(s,R,prev)=>E.newGame(s,{kit:R.kit,own:R.own,pts:R.pts,first:firstOf(s,prev)}),
  lobby:(R,p)=>`<h3>Lapkészlet</h3>${p('kit',KITS)}${kitHtml(R.kit,R.own)}<h3>Látszódjon menet közben a pontállás?</h3>${p('pts',YN)}`,
  note:R=>`Lapkészlet: ${R.kit==='sajat'&&R.own.length===10?R.own.map(E.low).join(', '):R.kit==='kezdo'?'kezdő':'véletlen'}. `,
  click:(b,R,done)=>{if(R.phase!=='lobby'||!kitClick(b,R))return false;done();return true}});
{let d=null;try{d=JSON.parse(localStorage.getItem(KEY))}catch{}
  if(d?.opt)opt={...opt,...d.opt};
  if(d?.G?.v===1){G=d.G;ended=!!d.ended;if(!G.open)G.view=-1;draw();setTimeout(loop)}}
RM.boot();
if('serviceWorker' in navigator&&(location.protocol==='https:'||location.hostname==='localhost'))navigator.serviceWorker.register('../sw.js').catch(()=>{});
}
