{
const $=i=>document.getElementById(i),E=Game,C=E.C,KEY='birodalom-1',SETK=Object.keys(E.LIST),SK='birodalom-stat',MAX=6;
const nm=c=>C[c].n,price=c=>G?E.cost(G,c):C[c].c;
const typ=c=>['t','v','d','k','g','x','a'].find(t=>E.is(c,t)),art=c=>`<svg viewBox="0 0 48 48" aria-hidden="true">${ART[c][1]}</svg>`,fl=c=>`--f:${ART[c][0]}`;
// Bónuszjelek: lap, akció, vásárlás, pénz, győzelmi pont, bájital
const SY={l:'<path d="M3 1h10v14H3z" fill="#fff" stroke="#2b1118" stroke-width="1.800"/><path d="M5.500 5h5M5.500 8h5" stroke="#2b1118" stroke-width="1.300"/>',a:'<path d="M9.500 0L2 9h4.500L5 16l8.500-10H9z" fill="#c2410c"/>',v:'<path d="M2 5h12l1 10H1z" fill="#2d7040"/><path d="M5 7V4a3 3 0 0 1 6 0v3" fill="none" stroke="#2d7040" stroke-width="1.800"/>',p:'<circle cx="8" cy="8" r="7" fill="#f4c535" stroke="#8a5a00" stroke-width="1.800"/>',g:'<path d="M2 1h12v7q0 5-6 8-6-3-6-8z" fill="#2d7040"/>',b:'<path d="M6 1h4v5l4 7q0 2-2 2H4q-2 0-2-2l4-7z" fill="#3d7fd6"/>'};SY.j=SY.g;
const badge=(t,x)=>`<span class="b">${x}<svg viewBox="0 0 16 16" aria-hidden="true">${SY[t]}</svg></span>`;
const bonus=c=>{const k=E.is(c,'k'),l=C[c].b.map(([t,n])=>badge(t,t==='p'&&k||t==='g'?(n<0?'−'+-n:n):'+'+n));if(c==='bajital')l.push(badge('b',1));return l.length?`<span class="bn m${l.length}">${l.join('')}</span>`:''};
// o.pile: darabszámmal (készlet), o.base: rajz nélküli alaplap, o.x: attribútumok, o.cls, o.in: ráadás
function card(c,o={}){
  const k=C[c],p=price(c),n=k.n.length,t=k.s.length,T=t>62?' t3':t>44?' t2':t>28?' t1':'';
  const cost=`<i class="cost${p<k.c?' ol':''}">${p}${k.pot?'<u></u>':''}</i>`,left=o.pile?`<i class="left">${G.supply[c]}</i>`:o.base?'':'<i></i>';
  return `<button class="c ${typ(c)} ${o.cls||''}" style="${fl(c)}" ${o.x||''} aria-label="${k.n}, ára ${p}${k.pot?' és bájital':''}. ${k.d}"><span class="nm${n>11?' h2':n>8?' h1':''}">${k.n}</span><span class="rw${k.s&&k.b.length&&k.b.length<3?' sw':''}">${cost}${o.base?bonus(c):art(c)}${left}</span>${o.base?'':bonus(c)+(k.s?`<span class="tx${T}">${k.s}</span>`:'')}${o.in||''}</button>`;
}
// A leírás és a bónuszsor a legnagyobb olyan betűvel jelenik meg, amelyik még elfér a lapon
const fitted={};
function fitText(root=document){
  for(const e of root.querySelectorAll('.nm'))e.style.fontSize='';
  const nl=[...root.querySelectorAll('.nm')].map(e=>[e,e.scrollWidth>e.clientWidth?e.clientWidth/(e.scrollWidth+1)*parseFloat(getComputedStyle(e).fontSize):0]);for(const [e,z] of nl)if(z)e.style.fontSize=Math.max(6.5,Math.floor(z*4)/4)+'px';
  const l=[];for(const e of root.querySelectorAll('.c .tx,.c>.bn:last-of-type')){const w=e.clientWidth,h=e.clientHeight;if(!w||!h)continue;const k=e.textContent+w+'x'+h;if(fitted[k]){e.style.fontSize=fitted[k]+'px';continue}l.push({e,w,h,k,lo:7,hi:e.className==='tx'?Math.min(w*.2,14+w*.05):Math.min(w*.3,h*.6,16+w*.08)});e.classList.add('ms')}
  for(let i=0;i<7&&l.length;i++){for(const x of l)x.e.style.fontSize=(x.m=(x.lo+x.hi)/2)+'px';for(const x of l)x.ok=x.e.scrollHeight<=x.h&&x.e.scrollWidth<=x.w;for(const x of l)x.ok?x.lo=x.m:x.hi=x.m}
  for(const x of l)x.e.classList.remove('ms'),x.e.style.fontSize=(fitted[x.k]=Math.floor(x.lo*4)/4)+'px';
}
const KIND={k:'kincs',g:'győzelmi lap',x:'átok',a:'akció',t:'támadás',v:'védekezés',d:'tartós',p:'díj'},info=c=>`<b>${nm(c)}</b> (${[...C[c].f].map(t=>KIND[t]).join(', ')}, ára ${price(c)}${C[c].pot?' és bájital':''}): ${C[c].d}`;
let G=null,ended=false,timer=0,busy=false,run=0,sel={},opt={mode:'fam',humans:2,names:[],speed:'calm',nick:'',kit:'kezdo',own:[],sets:[...SETK],open:0,pts:0},tab='alap'; // tab: a saját készletnél épp látható kiadás
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const reset=()=>sel={h:null,c:null,set:[],s:null,swap:false};reset(); // h: kijelölt kézlap, c: kijelölt pakli, set: többes kijelölés, s: őrszem döntései
const save=()=>{try{RM.store();localStorage.setItem(KEY,JSON.stringify(RM.on?{...RM.off,opt}:{G,ended,opt}))}catch{}};
const fam=()=>!RM.online,isBot=i=>!!G.p[i].bot,other=i=>isBot(i)||RM.online&&i!==RM.mi(); // bot: kiesett játékos, a körét a játék átugorja
const seat=()=>RM.online?Math.max(0,RM.mi()):G.turn;
// Akinek a lapjait mutatni kell: kérdésnél a kérdezetté, megbabonázott körben az irányított játékosé, különben a sajátom
const me=()=>G.p[mine()?G.ask?G.ask.i:G.cur:seat()];
const hidden=()=>fam()&&!G.open&&G.phase!=='over'&&G.view!==G.turn;
const mine=()=>!!G&&!busy&&!RM.wait&&G.phase!=='over'&&!other(G.turn)&&!hidden();
// Mi történt, mióta legutóbb én voltam soron
function news(){const l=[],s=seat();for(let i=G.log.length-1;i>=0&&G.log[i].c!==s;i--)l.unshift(`${G.p[G.log[i].i].name} ${G.log[i].text}`);return l}
const strip=l=>Object.entries(E.count(l)).map(([c,n])=>`<span class="chip" style="${fl(c)}">${art(c)}${nm(c)}${n>1?' ×'+n:''}</span>`).join('');
function top(){
  $('top').innerHTML=G.p.map((p,i)=>`<button id="p${i}" data-p="${i}" style="${Jel.cv(i)}" class="${i===G.cur&&G.phase!=='over'?'on':''}" aria-label="${p.name}, ${p.hand.length} lap a kézben, részletek">${p.name}<b>${G.phase==='over'?p.score+' p':G.pts?E.points(p)+' p':p.hand.length+' lap'}</b></button>`).join('')+'<button id="menu">Menü</button>';
}
function supply(o={}){
  const pile=(c,base)=>{const n=G.supply[c],can=o.can?.includes(c),e=G.emb[c];return card(c,{pile:1,base,x:`data-c="${c}"`,cls:`${n?'':'nil '}${can?'can ':o.ask?'no ':''}${sel.c===c?'on ':''}${o.hit?.includes(c)?'hit':''}`,in:e?`<i class="em">+${e} átok</i>`:c===G.bane?'<i class="em bane">ellenszer</i>':''})};
  $('land').className=G.base.length>7?'two':'';return `<div id="king" class="${G.kingdom.length>10?'six':''}">${G.kingdom.map(c=>pile(c)).join('')}</div><div id="base" style="--nb:${G.base.length}" class="${G.base.length>7?'two':''}">${G.base.map(c=>pile(c,1)).join('')}</div>`;
}
function fit(){ // sok lapnál a kéz lapjai egymásra csúsznak
  const h=$('hand'),l=[...h.children];if(l.length<2)return;if(getComputedStyle(h).flexWrap==='wrap'){l.forEach(x=>x.style.marginLeft='');return}const w=l[0].offsetWidth,m=Math.max(30-w,Math.min(6,(h.clientWidth-14-w)/(l.length-1)-w));l.slice(1).forEach(x=>x.style.marginLeft=m+'px');
}
function draw(){
  top();const hid=hidden(),act=mine(),a=act?G.ask:null,p=me(),cur=G.p[G.cur],my=act&&!a,over=G.phase==='over',tre=my?E.treasures(G):[];
  // tábla: készlet vagy a választandó lapok
  const can=a?.t==='pile'?a.ok:my?E.canBuy(G):[];
  if(a&&['cards','spy','sentry','opt'].includes(a.t)){
    $('land').className='';if(a.t==='sentry'&&!sel.s)sel.s=a.cards.map(()=>'k');const cs=a.t==='spy'?a.list.map(x=>x.c):a.cards,on=j=>sel.set.includes(j);
    $('land').innerHTML=`<div id="pick">${a.t==='opt'?a.opts.map((x,j)=>`<button class="big ${on(j)?'on':''}" data-n="${j}">${x}</button>`).join(''):cs.map((c,j)=>a.t==='sentry'?`<div class="opt">${card(c,{x:'disabled'})}<div class="seg">${[['k','Visszateszem'],['d','Eldobom'],['s','Kiselejtezem']].map(([v,n])=>`<button data-j="${j}" data-v="${v}" class="${sel.s[j]===v?'on':''}">${n}</button>`).join('')}</div></div>`:a.t==='spy'?`<div class="opt">${G.p[a.list[j].i].name}${card(c,{x:`data-n="${j}"`,cls:on(j)?'on':''})}${on(j)?'eldobja':'marad'}</div>`:card(c,{x:`data-n="${j}"`,cls:on(j)?'on':'',in:a.ord&&on(j)?`<i class="ix">${sel.set.indexOf(j)+1}</i>`:''})).join('')}${a.t==='sentry'&&cs.length>1&&sel.s.every(v=>v==='k')?`<button class="alt" id="g-swap">Legfelül: ${nm(cs[sel.swap?0:1])}. Csere</button>`:''}</div>`;
  }else $('land').innerHTML=supply({can,ask:!!a&&a.t==='pile'});
  // állapotsor és kijátszott lapok: mindig a soron lévő játékosé
  $('stat').innerHTML=over?'':(G.phase==='act'?`<span class="${my&&G.acts?'hi':''}">Akció ${G.acts}</span>`:'')+`<span class="${my&&G.phase==='buy'&&G.buys?'hi':''}">Vásárlás ${G.buys}</span><span class="${G.coins?'hi':''}">Pénz ${G.coins}</span>${G.pots?`<span class="hi">Bájital ${G.pots}</span>`:''}${p.vp?`<span>Jelző ${p.vp}</span>`:''}<i></i>${hid?'':`<span class="p">Pakli ${p.deck.length}, dobott ${p.disc.length}</span>`}`;
  $('play').innerHTML=cur.play.length?strip(cur.play):over?'':my||G.cur===seat()?'Itt lesznek a kijátszott lapjaid.':`${cur.name} még nem játszott ki lapot.`;
  // kéz
  const ha=a?.t==='hand'?a:null;
  $('hand').innerHTML=hid?p.hand.map(()=>'<span class="back"></span>').join(''):p.hand.map((c,j)=>card(c,{x:`data-h="${j}"`,cls:ha?(ha.ok.includes(j)?'can ':'no ')+(sel.set.includes(j)?'on':''):(my&&(G.phase==='act'&&E.is(c,'a')||tre.includes(c))?'can ':'')+(sel.h===j?'on':'')})).join('');fit();
  // üzenet és gombok
  let m='',b='',n=news().slice(-8).reverse().join(' · ');
  const go=(id,s,off)=>`<button class="go" id="${id}"${off?' disabled':''}>${s}</button>`,alt=(id,s)=>`<button class="alt" id="${id}">${s}</button>`;
  const pre=act&&G.ctl!=null&&p===cur&&G.ctl===seat()?`Megbabonázva, te döntesz ${cur.name} helyett. `:fam()&&G.open?G.p[G.turn].name+': ':'';
  if(over){m='Vége a játéknak.';b=go('g-end','Eredmény')}
  else if(RM.online&&G.p[RM.mi()]?.away){m='Kiestél, ezért a játék átugrotta a körödet.';b=go('g-seat','Itt vagyok, folytatom')}
  else if(!act){const q=G.p[G.turn],gone=RM.gone(q);
    m=gone?`${q.name} telefonja nem elérhető.`:G.ctl!=null&&!G.ask?`${q.name} játszik ${cur.name} helyett.`:G.ask&&G.ask.i!==G.cur?`${cur.name} lapja miatt ${q.name} döntésére várunk.`:isBot(G.turn)?`${q.name} most nincs itt, a körét átugorjuk.`:`${q.name} ${RM.online?'gondolkodik…':'következik.'}`;
    b=gone?go('g-sub','Ugorjuk át'):go('g-no',RM.online?`${q.name} lép`:'Add tovább a telefont',1)}
  else if(a){m=pre+a.m;n=a.i===G.cur?'':n;const k=sel.set.length;
    if(a.t==='hand'||a.t==='cards'){const sl=j=>a.t==='hand'?p.hand[j]:a.cards[j];b=go('g-ans',k?`${a.b} (${k})`:a.n?a.b:a.o||'Egyiket sem',k<a.n);if(k)n=info(sl(sel.set[k-1]))}
    else if(a.t==='pile'){b=go('g-ans',sel.c?`${a.b||'Elveszem'}: ${nm(sel.c)}`:'Válassz egy lapot',!sel.c||!a.ok.includes(sel.c))+(a.opt?alt('g-none','Nem kérek'):'');if(sel.c)n=info(sel.c)}
    else if(a.t==='opt')b=go('g-ans',a.b+(a.n>1?` (${k}/${a.n})`:''),k<a.n);
    else if(a.t==='yes')b=go('g-yes',a.y)+alt('g-nem',a.o);
    else b=go('g-ans',a.b);
    if(a.t!=='pile'&&(sel.c||sel.h!==null&&a.t!=='hand'))n=info(sel.c||p.hand[sel.h])}
  else{ // saját kör
    const h=sel.h!==null?p.hand[sel.h]:null,view=h||sel.c;
    if(G.phase==='act'){m=view?info(view):`${pre}Játssz ki egy akciót a kezedből, vagy vásárolj.`;
      b=go('g-play',h&&E.is(h,'a')?`Kijátszom: ${nm(h)}`:'Válassz egy akciót',!(h&&E.is(h,'a')))+alt('g-shop','Vásárlás')}
    else{const c=sel.c,w=c?E.why(G,c):'',some=can.some(x=>x!=='rez'&&x!=='atok');m=view?info(view):`${pre}${G.coins} pénzed${G.pots?` és ${G.pots} bájitalod`:''} van, ${G.buys>1?G.buys+' lapot vehetsz.':'egy lapot vehetsz.'}${tre.length?' Kincset vásárlás előtt játszhatsz ki.':''}`;
      if(h&&tre.includes(h))b=go('g-tre',`Kijátszom: ${nm(h)}`)+alt('g-tres','Mindet');
      else if(tre.length&&!c)b=go('g-tres',tre.every(x=>x==='rez')?'Rezek kijátszása':'Kincsek kijátszása')+alt('g-stop','Kör vége');
      else b=(c?go('g-buy',w||`Megveszem: ${nm(c)}`,!!w):some?go('g-no','Válassz egy paklit',1):'')+(c||some?alt('g-stop','Kör vége'):go('g-stop','Kör vége'))}
    if(view)n=''}
  n=RM.note()||n;
  $('msg').innerHTML=`<span>${m}</span>${n?`<small>${n}</small>`:''}`;$('act').innerHTML=b;fitText();
}
const wait=ms=>new Promise(r=>setTimeout(r,ms*(opt.speed==='fast'?.35:1)));
// Más lépésének bemutatása: o a lépés előtti állás, G már az új
async function reveal(o){
  const my=++run,fresh=G.ln>o.ln?G.log.slice(-Math.min(G.log.length,G.ln-o.ln)):[],hit=Object.keys(G.supply).filter(c=>G.supply[c]<o.supply[c]);
  reset();draw();if(!$('pick'))$('land').innerHTML=supply({hit}),fitText();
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
  Jel.my(mine(),RM.online,fam(),Jel.COL[G.turn]);
  if(isBot(G.turn))timer=setTimeout(botStep,RM.botDelay(450*(opt.speed==='fast'?.35:1)));
  else if(hidden())showPass();
}
// ---- Ablakok ----
function open(h,must){clearTimeout(timer);const d=$('dlg');if(must)d.dataset.must=1;else delete d.dataset.must;d.innerHTML=h;if(!d.open)d.showModal();d.scrollTop=0;fitText(d)}
const close=()=>$('dlg').close();
$('dlg').addEventListener('close',()=>{if(!G&&!RM.online)return start();loop()});
$('dlg').addEventListener('cancel',e=>{if(!G||$('dlg').dataset.must||hidden())e.preventDefault()});
function showPass(){const n=news(),p=G.p[G.turn],off=!!G.ask&&G.ask.i!==G.cur;open(`<div class="pass"><p>Add tovább a telefont neki:</p><h2>${p.name}</h2>${off?`<p>${G.p[G.cur].name} lapja miatt egy döntés vár rád.</p>`:G.ctl!=null?`<p>Megbabonáztad őt: ${G.p[G.cur].name}. Most te játszol helyette.</p>`:''}</div>${n.length&&!off?`<h3>Mióta legutóbb nálad volt</h3>${n.map(x=>`<p>${x}</p>`).join('')}`:''}<button class="go" id="d-pass">Én vagyok ${p.name}</button><button class="alt" id="d-new">Új játék</button>`)}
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
  return Jel.facts([pl.n>1&&['Legtöbbet kijátszott lap',`${N(pl.i)}: ${nm(pl.c)}, ${pl.n} alkalommal`],['Leggazdagabb kör',`${N(r)}, ${G.p[r].st.max} pénz`],(G.p[cu].st.cu||0)>0&&['Legtöbb átkot osztotta',`${N(cu)}, ${G.p[cu].st.cu} darab`],['Legvastagabb pakli',`${N(big)}, ${E.all(G.p[big]).length} lap`],w.length===1&&k<h.length&&['Fordulópont',k?`${N(w[0])}, a ${Math.floor(k/G.p.length)+1}. körben állt végleg az élre`:`${N(w[0])} végig vezetett`]]);
}
const vp=p=>{const l=E.vpList(p).sort((a,b)=>b[2]-a[2]).map(([c,n,v])=>`${n} ${E.low(c)}${C[c].b.length&&v===C[c].b.find(b=>b[0]==='g')?.[1]?'':` (${v} pont/db)`}`);if(p.vp)l.push(`${p.vp} pontjelző`);return l.join(', ')||'nincs győzelmi lapja'};
function showEnd(){
  const w=E.winners(G),r=G.p.map((p,i)=>({p,i})).sort((a,b)=>b.p.score-a.p.score||a.p.turns-b.p.turns);
  open(`<h2>${w.length>1?'Közös győzelem':RM.online&&w[0]===seat()?'Nyertél!':`${G.p[w[0]].name} nyert`}</h2>${r.map(x=>`<div class="rank"><span>${x.p.name}<small>${vp(x.p)}</small></span><b>${x.p.score}</b></div>`).join('')}${r[1]&&r[0].p.score===r[1].p.score&&w.length===1?'<p>Pontegyenlőségnél az nyer, akinek kevesebb köre volt.</p>':''}${recap()}${RM.online?RM.againBox():'<button class="go" id="d-again">Visszavágó ugyanígy</button><button class="alt" id="d-new">Új játék</button>'}<button class="alt" id="d-stat">Eredmények</button><button class="alt" id="d-close">Megnézem a táblát</button>`);
}
const pick=(n,l)=>`<div class="pick">${l.map(([v,s])=>`<button data-o="${n}" data-v="${v}" class="${String(opt[n])===String(v)?'on':''}" aria-pressed="${String(opt[n])===String(v)}">${s}</button>`).join('')}</div>`;
const KITS=[['kezdo','Kezdő'],['veletlen','Véletlen'],['sajat','Saját']],YN=[[0,'Nem'],[1,'Igen']],byCost=(a,b)=>C[a].c-C[b].c||nm(a).localeCompare(nm(b),'hu');
// A készlet kiválasztása. o: helyben a beállítások (opt), online a szoba (R): {kit,own,sets}
function kitHtml(o){
  if(o.kit==='kezdo')return`<p class="mini">${E.KITS.kezdo[1].map(nm).join(', ')}.</p>`;
  if(o.kit==='veletlen')return`<h3>Miből sorsoljunk tíz lapfajtát?</h3><div class="sets">${SETK.map(k=>`<button data-st="${k}" class="${o.sets.includes(k)?'on':''}" aria-pressed="${o.sets.includes(k)}">${E.SETN[k]}</button>`).join('')}</div><p class="mini">${o.sets.reduce((n,k)=>n+E.LIST[k].length,0)} lapfajtából választ.</p>`;
  return`<h3>Saját készlet: ${o.own.length}/10</h3>${o.own.length?`<p class="mini">${[...o.own].sort(byCost).map(nm).join(', ')}.</p>`:''}<p class="mini">Ajánlott összeállítások:</p><div class="sets">${Object.entries(E.KITS).slice(1).map(([k,s])=>`<button data-ks="${k}">${s[0]}</button>`).join('')}</div><p class="mini">Vagy válogass kiadásonként:</p><div class="sets">${SETK.map(k=>`<button data-kt="${k}" class="${tab===k?'on':''}">${E.SETN[k]}</button>`).join('')}</div><div class="kit">${[...E.LIST[tab]].sort(byCost).map(c=>`<button data-kc="${c}" class="${o.own.includes(c)?'on':''}" style="${fl(c)}" aria-pressed="${o.own.includes(c)}"${o.own.length>9&&!o.own.includes(c)?' disabled':''}>${art(c)}<span>${nm(c)} (${C[c].c}${C[c].pot?'+bájital':''})<small>${short(c)}</small></span></button>`).join('')}</div>${o.own.length<10?'<p class="mini">Amíg nincs meg a tíz, véletlen készlettel indul a játék.</p>':''}`;
}
const WS={l:'lap',a:'akció',v:'vásárlás',p:'pénz',j:'pontjelző',g:'pont'},short=c=>[C[c].b.map(([t,n])=>(t==='g'?'':'+')+n+' '+WS[t]).join(', '),C[c].s].filter(Boolean).join('. ');
function kitClick(b,o){
  const d=b.dataset,flipIn=(l,x)=>l.includes(x)?l.filter(y=>y!==x):[...l,x];
  if(d.kt){tab=d.kt;return true}if(d.ks){o.own=[...E.KITS[d.ks][1]];return true}
  if(d.st){const l=flipIn(o.sets,d.st);if(l.length)o.sets=l;return true}
  if(!d.kc)return false;if(o.own.includes(d.kc)||o.own.length<10)o.own=flipIn(o.own,d.kc);return true;
}
function start(){
  const o=opt;open(`<div class="hero">${['falu','boszorkany','tartomany','piac','tronterem'].map(c=>card(c,{x:'disabled'})).join('')}</div><h1>Birodalomépítő</h1><p>Vegyél egyre jobb lapokat, építs belőlük ütős paklit, és szerezd meg a legtöbb tartományt.</p>${pick('mode',[['fam','Családi'],['online','Online']])}${o.mode==='online'?RM.form():`<h3>Hányan játszotok?</h3>${pick('humans',[2,3,4,5,6].map(n=>[n,n]))}<div class="names">${Array.from({length:o.humans},(_,i)=>`<input id="n${i}" data-n="${i}" maxlength="10" autocomplete="off" placeholder="${i+1}. játékos" aria-label="${i+1}. játékos neve" value="${esc(o.names[i]||'')}">`).join('')}</div><h3>Láthatjátok egymás lapjait?</h3>${pick('open',[[0,'Nem, titkos'],[1,'Igen']])}<h3>Látszódjon menet közben a pontállás?</h3>${pick('pts',YN)}<h3>Lapkészlet</h3>${pick('kit',KITS)}${kitHtml(o)}<button class="go" id="d-start">Játék indítása</button>`}<button class="alt" id="d-stat">Eredmények</button><button class="alt" id="d-rules">Szabályok</button><button class="alt" id="d-home">Másik játék</button>${G?'<button class="alt" id="d-close">Vissza a játékhoz</button>':''}`);
}
function rules(){open(`<h2>Így játssz</h2><h3>A cél</h3><p>Mindenki ugyanazzal a tíz gyenge lappal indul: 7 rézzel és 3 birtokkal. A közös készletből veszel egyre jobbakat, és a saját paklidat építed. A végén az nyer, akinek a paklijában a legtöbb győzelmi pont van.</p>
<h3>A köröd</h3><p><b>1. Akció:</b> kijátszhatsz egy akciólapot a kezedből. Egyes lapok további akciókat adnak.</p><p><b>2. Vásárlás:</b> a kezedben lévő kincsek maguktól lekerülnek, és a pénzedből vehetsz egy lapot. Egyes lapok több vásárlást adnak.</p><p><b>3. Befejezés:</b> minden lapod a dobott lapok közé kerül, és húzol öt újat. Ezt a játék intézi. Ha elfogy a húzópaklid, a dobott lapjaidat megkeveri, így a vett lapok később a kezedbe kerülnek.</p><p>Ha nincs kijátszható akciód, a játék rögtön a vásárlásra lép.</p>
<h3>Lapok nézegetése</h3><p>A lapokon jelek mutatják, mit adnak: ${[['l','lap húzása'],['a','további akció'],['v','további vásárlás'],['p','pénz'],['g','győzelmi pont']].map(([t,n])=>`${badge(t,'')} ${n}`).join(', ')}. Alattuk röviden a hatás áll. Bármelyik lapra koppintva alul a teljes leírás olvasható.</p><p>A sárga körben az ár, a fekete keretben a megmaradt darabszám van. Ha az ár zöld, a lap most olcsóbb. A sárga keret mutatja, mit játszhatsz ki vagy vehetsz meg.</p>
<h3>Támadás és védekezés</h3><p>A piros keretes lapok a többieket támadják. Ha várárok van a kezedben, a játék magától kivédi a támadást. A kék keretes lapok mind védekeznek valahogy.</p>
<h3>Kiegészítők</h3><p><b>Tartós lapok</b> (narancs keret): a következő köröd elején is adnak valamit, addig kint maradnak.</p><p><b>Bájital:</b> akkor kerül a készletbe, ha van olyan lap, amelyiknek az árán kék pötty van. Annak a megvételéhez bájitalt is ki kell játszanod.</p><p><b>Pontjelző:</b> a végén 1 pontot ér, és nem foglal helyet a pakliban.</p><p><b>Platina és gyarmat:</b> Virágzás lapokkal néha ezek is bekerülnek. Ilyenkor a gyarmat elfogyása is véget vet a partinak.</p><p><b>Kincsek kijátszása:</b> általában magától megy. Ha számít a sorrend, vagy hogy mit tartasz vissza, a játék rád bízza.</p>
<h3>A játék vége</h3><p>A kör végén vége a partinak, ha elfogyott a tartomány, vagy ha három pakli kiürült (öt vagy hat játékosnál négy). Pontegyenlőségnél az nyer, akinek kevesebb köre volt.</p>
<h3>Családi mód</h3><p>Egy eszközön játszotok. Titkos lapoknál a játék minden váltásnál megvárja, hogy a következő játékos átvegye. Támadásnál előfordul, hogy valakinek más körében kell döntenie. Visszavonás nincs, mert közben új lapokat látnátok.</p>
<h3>Online</h3><p>Az egyik telefonon szobát nyitsz, a többiek a hatbetűs kóddal lépnek be, legfeljebb hatan. Ha valakinek a telefonja kiesik, egy perc után a játék átugorja a körét, amíg vissza nem tér. A lapjai megmaradnak. A parti végén ugyanabban a szobában kérhettek visszavágót: akkor indul, ha mindenki jelezte, hogy kész.</p>
<h3>Az összes lap</h3>${[['Alaplapok és díjak',Object.keys(C).filter(c=>!C[c].set)],...SETK.map(k=>[E.SETN[k],[...E.LIST[k]].sort(byCost)])].map(([n,l])=>`<details class="ls"><summary>${n} (${l.length})</summary>${l.map(c=>`<div class="lap" style="${fl(c)}">${art(c)}<p>${info(c)}</p></div>`).join('')}</details>`).join('')}<button class="go" id="${G?'d-close':'d-back'}">Értem</button>`)}
function showP(i){
  const p=G.p[i],see=G.phase==='over'||i===seat()&&!hidden();
  open(`<h2>${p.name}</h2><p>${E.all(p).length} lapja van, ebből ${p.hand.length} a kezében. Eddig ${p.turns} köre volt.</p>${see?`<p><b>${E.points(p)} pont</b>: ${vp(p)}.</p>${Object.entries(E.count(E.all(p))).sort((a,b)=>C[b[0]].c-C[a[0]].c).map(([c,n])=>`<div class="lap" style="${fl(c)}">${art(c)}<p><b>${n} ×</b> ${info(c)}</p></div>`).join('')}`:`<p>A paklija tartalma titkos, a végén mindenkié látszik.</p>${p.disc.length?`<p>A legutóbb eldobott lapja: ${nm(p.disc[p.disc.length-1])}.</p>`:''}`}${p.dur.length?`<p>Tartós lapjai: ${p.dur.map(E.low).join(', ')}.</p>`:''}${p.isl.length?`<p>A szigetén: ${p.isl.map(E.low).join(', ')}.</p>`:''}${p.vp?`<p>Pontjelzői: ${p.vp}.</p>`:''}${p.coin?`<p>Kalózjelzői: ${p.coin}.</p>`:''}${G.prizes.length?`<h3>Megnyerhető díjak</h3><p>${G.prizes.map(nm).join(', ')}</p>`:''}<h3>Kiselejtezett lapok</h3><p>${G.trash.length?Object.entries(E.count(G.trash)).map(([c,n])=>`${n} ${E.low(c)}`).join(', '):'Még nincs ilyen.'}</p><button class="go" id="d-close">Vissza a játékhoz</button>`);
}
function showLog(){open(`<h2>Napló</h2>${[...G.log].reverse().map(l=>`<p><b>${G.p[l.i].name}</b> ${l.text}</p>`).join('')||'<p>Még nem történt semmi.</p>'}<button class="go" id="d-close">Vissza a játékhoz</button>`)}
function seats(){const out=[];for(let i=0;i<opt.humans;i++){let n=(opt.names[i]||'').replace(/[<>&"'`]/g,'').trim()||`${i+1}. játékos`;while(out.some(s=>s.name===n))n+=' '+(i+1);out.push({name:n})}return out}
// A következő partit az előző győztes bal oldali szomszédja kezdi
function firstOf(s,g){if(!g||g.phase!=='over')return-1;const w=E.winners(g),k=g.p[(w[0]+1)%g.p.length];return s.findIndex(x=>x.id?x.id===k.id:x.name===k.name)}
function menu(){const speed=`<h3>Mások lépéseinek tempója</h3>${pick('speed',[['calm','Nyugodt'],['fast','Gyors']])}`;open(RM.online?`<h2>Menü</h2>${RM.menuHtml()}${speed}${Jel.html()}<button class="alt" id="d-rules">Szabályok és lapok</button><button class="alt" id="d-log">Napló</button><button class="alt" id="d-leave">Kilépés a szobából</button><button class="go" id="d-close">Vissza a játékhoz</button>`:`<h2>Menü</h2><button class="alt" id="d-rules">Szabályok és lapok</button><button class="alt" id="d-log">Napló</button><button class="alt" id="d-stat">Eredmények</button><button class="alt" id="d-new">Új játék</button><button class="alt" id="d-home">Másik játék</button><button class="go" id="d-close">Vissza a játékhoz</button>`)}
$('dlg').oninput=e=>{if(e.target.id==='o-nick'){opt.nick=e.target.value;save()}if(e.target.dataset.n){opt.names[e.target.dataset.n]=e.target.value;save()}};
function begin(prev){const s=prev?prev.p.map(p=>({name:p.name})):seats();run++;busy=false;G=E.newGame(s,prev?{...prev.o,first:firstOf(s,prev)}:{kit:opt.kit,own:opt.own,sets:opt.sets,open:opt.open,pts:opt.pts});G.o=prev?prev.o:{kit:opt.kit,own:[...opt.own],sets:[...opt.sets],open:opt.open,pts:opt.pts};G.view=-1;ended=false;reset();save();draw();close()}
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
  const m=b.id==='g-play'?{a:'play',h:sel.h}:b.id==='g-shop'?{a:'shop'}:b.id==='g-buy'?{a:'buy',c:sel.c}:b.id==='g-stop'?{a:'end'}:b.id==='g-tre'?{a:'tre',h:sel.h}:b.id==='g-tres'?{a:'tres'}:b.id==='g-none'?{a:'ans',v:null}:b.id==='g-yes'?{a:'ans',v:true}:b.id==='g-nem'?{a:'ans',v:false}:b.id==='g-ans'?{a:'ans',v:a.t==='pile'?sel.c:a.t==='sentry'?{a:sel.s,swap:sel.swap}:sel.set}:null;
  if(!m||!E.move(G,m))return;if(fam())G.view=G.open?G.turn:i;RM.push();next()};
addEventListener('resize',()=>{if(G){fit();fitText()}});document.fonts?.ready.then(()=>{for(const k in fitted)delete fitted[k];fitText()});
// ---- Online szoba: a közös kozos/room.js illesztője ----
const RM=Room({title:'Birodalomépítő',okey:'birodalom-online2',max:MAX,rob:[],local:['saved','view'],defaults:{kit:'kezdo',own:[],sets:[...SETK],pts:0},
  get G(){return G},set G(v){G=v},get ended(){return ended},set ended(v){ended=v},get busy(){return busy},set busy(v){busy=v},get opt(){return opt},
  bump:()=>run++,open,close,draw,reset,loop,save,start,next,reveal,other,
  extra:()=>({saved:!!G?.saved}),load:s=>{G.saved=s.saved},merge:o=>{G.saved=o.saved},fresh(){},clean(){},
  stash:()=>({G,ended}),unstash:o=>{({G,ended}=o||{G:null,ended:false})},winners:E.winners,
  create:(s,R,prev)=>E.newGame(s,{kit:R.kit,own:R.own,sets:R.sets,pts:R.pts,first:firstOf(s,prev)}),
  lobby:(R,p)=>`<h3>Lapkészlet</h3>${p('kit',KITS)}${kitHtml(R)}<h3>Látszódjon menet közben a pontállás?</h3>${p('pts',YN)}`,
  note:R=>`Lapkészlet: ${R.kit==='sajat'&&R.own.length===10?R.own.map(E.low).join(', '):R.kit==='kezdo'?'kezdő':`véletlen (${R.sets.map(k=>E.SETN[k]).join(', ')})`}. `,
  click:(b,R,done)=>{if(R.phase!=='lobby'||R.host!==RM.on.id||!kitClick(b,R))return false;done();return true}});
{let d=null;try{d=JSON.parse(localStorage.getItem(KEY))}catch{}
  if(d?.opt)opt={...opt,...d.opt};opt.own=opt.own.filter(c=>C[c]?.set);opt.sets=opt.sets.filter(k=>E.LIST[k]);if(!opt.sets.length)opt.sets=[...SETK];
  if(d?.G?.v===2){G=d.G;ended=!!d.ended;if(!G.open)G.view=-1;draw();setTimeout(loop)}}
RM.boot();
if('serviceWorker' in navigator&&(location.protocol==='https:'||location.hostname==='localhost'))navigator.serviceWorker.register('../sw.js').catch(()=>{});
}
