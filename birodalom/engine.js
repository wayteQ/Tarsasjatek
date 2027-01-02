// Birodalomépítő: játékszabályok. Nincs benne megjelenítés; a G állapot sima JSON. A lapok adatai: lapok.js.
// Egy lap hatása kis lépésekből (G.stack) áll. Ha dönteni kell, a G.ask megmondja, kinek és miről; a válasz után folytatódik.
(function(root){
if(typeof require==='function'&&!root.Lapok)require('./lapok.js');
const {C,LIST,KITS,SETN,PRIZES}=root.Lapok;
const rnd=n=>Math.floor(Math.random()*n);
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const KINGDOM=Object.values(LIST).flat().filter(k=>C[k].set);
const name=c=>C[c].n,low=c=>C[c].n.toLowerCase(),is=(c,t)=>C[c].f.includes(t),pot=c=>C[c].pot;
const count=l=>{const o={};for(const c of l)o[c]=(o[c]||0)+1;return o};
const list=l=>Object.entries(count(l)).map(([c,n])=>(n>1?n+' ':'')+low(c)).join(', ');
const say=(G,i,text)=>{G.log.push({i,text,c:G.cur});G.ln++;if(G.log.length>200)G.log.shift()};
// Egy játékos összes lapja: kéz, húzópakli, dobott, kijátszott, felfedett, tartós (dur), félretett (side), sziget (isl), falu (nat)
const ZONES=['hand','deck','disc','play','look','dur','side','isl','nat'];
const all=p=>ZONES.flatMap(z=>p[z]);
const inPlay=(G,c)=>G.p[G.cur].play.filter(x=>x===c).length;
// Pillanatnyi ár: híd, kőfejtő, hercegnő és a vándorkereskedő saját kedvezménye
function cost(G,c){
  if(!G.p)return C[c].c;const pl=G.p[G.cur].play;let n=C[c].c-G.t.hid-2*inPlay(G,'hercegno');
  if(is(c,'a'))n-=2*inPlay(G,'kofejto');if(c==='vandor'&&G.phase==='buy')n-=2*pl.filter(x=>is(x,'a')).length;
  return Math.max(0,n);
}
// Győzelmi pontok: [[lap, darab, egy lap értéke]], a pontjelzők nélkül
function vpList(p){
  const l=all(p),n=count(l),acts=l.filter(c=>is(c,'a')).length,V={liget:Math.floor(l.length/10),herceg:n.hercegseg||0,szolo:Math.floor(acts/3),vasarter:2*Math.floor(Object.keys(n).length/5)};
  return Object.keys(n).filter(c=>is(c,'g')||is(c,'x')).map(c=>[c,n[c],V[c]??(C[c].b.find(x=>x[0]==='g')?.[1]||0)]);
}
const points=p=>p.vp+vpList(p).reduce((s,[,n,v])=>s+n*v,0);
const others=(G,i=G.cur)=>G.p.map((_,k)=>(i+k)%G.p.length).slice(1);
const empty=G=>Object.values(G.supply).filter(n=>!n).length;
const me=G=>G.p[G.cur];

// ---- Alapműveletek ----
function top(G,i){const p=G.p[i];if(!p.deck.length){if(!p.disc.length)return null;p.deck=shuffle(p.disc);p.disc=[]}return p.deck.pop()}
function draw(G,i,n){let k=0;while(k<n){const c=top(G,i);if(!c)break;G.p[i].hand.push(c);k++}return k}
const pull=(l,c)=>{const k=l.lastIndexOf(c);if(k<0)return false;l.splice(k,1);return true};
const pullHand=(p,ix)=>{const out=ix.map(j=>p.hand[j]);p.hand=p.hand.filter((_,j)=>!ix.includes(j));return out};
const push=(G,f,o={})=>G.stack.push({f,...o});
// Lap szerzése a készletből. Megbabonázott körben a megszerzett lap a megbabonázóé.
function gain(G,i,c,to='disc'){
  if(!(G.supply[c]>0))return false;
  if(G.ctl!=null&&i===G.cur){i=G.ctl;to='disc'}
  G.supply[c]--;const p=G.p[i];p[to].push(c);if(i===G.cur)p.got.push(c);
  if(G.rt?.[c]){delete G.rt[c];G.rn++}
  if(p.hand.includes('ortorony')||i===G.cur&&p.play.includes('pecset'))push(G,'szerez',{i,c,to});
  return true;
}
const trash=(G,i,l)=>{if(!l.length)return;if(G.ctl!=null&&i===G.cur)G.p[i].side.push(...l),G.held.push(...l);else G.trash.push(...l);say(G,i,`kiselejtezett: ${list(l)}`)};
const trashPlay=(G,c)=>pull(me(G).play,c)&&(trash(G,G.cur,[c]),true);
const peek=(G,i,n)=>{const p=G.p[i];for(let k=0;k<n;k++){const c=top(G,i);if(!c)break;p.look.push(c)}return p.look};
const drop=(G,i)=>{const p=G.p[i];p.disc.push(...p.look);p.look=[]};
// Addig fed fel, amíg n megfelelő lapot talál; ezeket adja vissza, a többi a look-ban marad
function dig(G,i,n,ok){const p=G.p[i],hit=[];while(hit.length<n){const c=top(G,i);if(!c)break;if(ok(c))hit.push(c);else p.look.push(c)}return hit}
const addB=(G,b)=>{const i=G.cur;for(const [t,n] of b){if(t==='l')draw(G,i,n);if(t==='a')G.acts+=n;if(t==='v')G.buys+=n;if(t==='p')G.coins+=n;if(t==='j')G.p[i].vp+=n}};
const B=s=>s.split(' ').map(x=>[x[0],+x.slice(1)]);

// ---- Kérdések ----
// t: 'hand' kézből, 'pile' készletből, 'cards' felsorolt lapokból (ord: a sorrend számít), 'yes', 'opt' lehetőségek közül, 'spy', 'sentry'
// n: legalább, x: legfeljebb ennyi; max/eq: ár, pt: lehet bájitalos, opt: kihagyható
function ask(G,i,t,o,done,data={}){
  const a={i,t,done,data,...o};
  if(t==='hand'){const h=G.p[i].hand;a.ok=h.map((c,j)=>j).filter(j=>(!o.kind||is(h[j],o.kind))&&(!o.only||h[j]===o.only));
    a.n=Math.min(a.n,a.ok.length);a.x=Math.min(a.x,a.ok.length);
    if(!a.x)return push(G,done,{...data,v:[]});
    if(a.n===a.ok.length&&!o.show)return push(G,done,{...data,v:a.ok})}
  if(t==='pile'){a.ok=o.any?Object.keys(G.supply):Object.keys(G.supply).filter(c=>{const k=cost(G,c);return G.supply[c]>0&&(o.eq!=null?k===o.eq&&pot(c)===(o.pt||0):k<=o.max&&pot(c)<=(o.pt||0))&&(!o.kind||is(c,o.kind))});if(!a.ok.length)return push(G,done,{...data,v:null})}
  if(t==='cards'){a.n=Math.min(a.n,o.cards.length);a.x=Math.min(a.x,o.cards.length);if(!a.x||o.ord&&new Set(o.cards).size<2)return push(G,done,{...data,v:o.ord?o.cards.map((_,j)=>j):[]})}
  G.ask=a;
}
function okAns(G,a,v){
  const set=l=>Array.isArray(v)&&new Set(v).size===v.length&&v.every(j=>Number.isInteger(j)&&l(j))&&v.length>=a.n&&v.length<=a.x;
  if(a.t==='hand')return set(j=>a.ok.includes(j));
  if(a.t==='pile')return v===null?!!a.opt:a.ok.includes(v);
  if(a.t==='cards')return set(j=>j>=0&&j<a.cards.length);
  if(a.t==='opt')return set(j=>j>=0&&j<a.opts.length);
  if(a.t==='yes')return typeof v==='boolean';
  if(a.t==='spy')return Array.isArray(v)&&v.every(j=>Number.isInteger(j)&&j>=0&&j<a.list.length)&&new Set(v).size===v.length;
  if(a.t==='sentry')return Array.isArray(v?.a)&&v.a.length===a.cards.length&&v.a.every(x=>typeof x==='string'&&x.length===1&&'sdk'.includes(x));
  return false;
}
const askGain=(G,o,done='kap',data={})=>{const p=o.eq!=null?`pontosan ${o.eq}`:`legfeljebb ${o.max}`;ask(G,G.cur,'pile',{m:`Válassz egy lapot, amelynek az ára ${p}${o.pt?' és bájital':''}.`,...o},done,data)};
const askTrash=(G,o,done,data)=>ask(G,G.cur,'hand',{n:1,x:1,show:1,m:'Melyik lapodat selejtezed ki?',b:'Kiselejtezem',...o},done,data);
const choose=(G,i,m,opts,done,data={},n=1)=>ask(G,i,'opt',{m,opts,n,x:n,b:'Ezt választom'},done,data);
// Sorrend kérése a felfedett lapokra: az elsőnek választott lesz legfelül
const order=(G,i)=>{const p=G.p[i],l=p.look;p.look=[];if(l.length){p.side.push(...l);ask(G,i,'cards',{cards:l,ord:1,n:l.length,x:l.length,m:'Milyen sorrendben kerüljenek vissza? Az első lesz legfelül.',b:'Visszateszem'},'vissza',{i,l})}};

// ---- Támadás ----
// A várárok és a világítótorony magától véd; akinek titkos kamrája vagy lókereskedője van, előbb dönt róla
function attack(G,f,o={}){
  const l=others(G).filter(i=>{const p=G.p[i],w=p.hand.includes('varkok')?'várárokkal':p.dur.includes('vilagito')?'világítótoronnyal':'';if(w)say(G,i,`kivédte a támadást ${w}`);return!w}).reverse();
  for(const i of l)push(G,f,{i,...o});
  for(const i of l)if(G.p[i].hand.some(c=>c==='kamra'||c==='lokeresk'))push(G,'reagal',{i});
  return l;
}
const curse=(G,i,to)=>{if(gain(G,i,'atok',to)){say(G,i,'kapott egy átkot');const s=me(G).st;s.cu=(s.cu||0)+1}};
const discTo=(G,i,to,w)=>{const n=G.p[i].hand.length-to;if(n>0)ask(G,i,'hand',{n,x:n,m:`${w}: dobj el ${n} lapot, hogy ${to} maradjon.`,b:'Eldobom'},'dob',{i})};
const next=(G,b)=>me(G).next.push({f:'nx',b});

// ---- Akciólapok hatása a bónuszokon felül (i mindig a soron lévő játékos) ----
const RUN={
 // Alapjáték
 kereskedo(G){G.t.merch++},
 pince(G,i){ask(G,i,'hand',{n:0,x:99,m:'Melyik lapokat dobod el? Ugyanannyit húzol.',b:'Eldobom'},'pince2')},
 kapolna(G,i){ask(G,i,'hand',{n:0,x:4,m:'Melyik lapokat selejtezed ki? Legfeljebb 4 lehet.',b:'Kiselejtezem'},'selejt')},
 muhely(G){askGain(G,{max:4})},
 kancellar(G,i){if(G.p[i].deck.length)ask(G,i,'yes',{m:'A húzópaklidat a dobott lapjaid közé teszed?',y:'Igen, átteszem',o:'Nem'},'kancellar2')},
 hirnok(G,i){if(G.p[i].disc.length)ask(G,i,'cards',{cards:[...G.p[i].disc],n:0,x:1,m:'Melyik dobott lapod kerüljön a húzópaklid tetejére?',b:'A pakli tetejére',o:'Egyik sem'},'hirnok2')},
 huberes(G,i){const c=top(G,i);if(!c)return;G.p[i].disc.push(c);say(G,i,`eldobta a paklija felső lapját: ${low(c)}`);if(is(c,'a'))ask(G,i,'yes',{m:`Kijátszod ingyen? ${name(c)}: ${C[c].d}`,y:'Kijátszom',o:'Nem'},'huberes2',{c})},
 atepites(G){askTrash(G,{},'dragabb',{k:2})},
 uzsoras(G,i){if(G.p[i].hand.includes('rez'))ask(G,i,'yes',{m:'Kiselejtezel egy rezet +3 pénzért?',y:'Igen, +3 pénz',o:'Nem'},'uzsoras2')},
 tronterem(G,i){ask(G,i,'hand',{n:0,x:1,kind:'a',show:1,m:'Melyik akciót játszod ki kétszer?',b:'Kétszer kijátszom',o:'Egyiket sem'},'tron2',{k:2})},
 orvvadasz(G,i){const n=empty(G);if(n)ask(G,i,'hand',{n,x:n,m:`${n} elfogyott pakli van, ennyi lapot kell eldobnod.`,b:'Eldobom'},'dob')},
 lakoma(G){trashPlay(G,'lakoma');askGain(G,{max:5})},
 polgarorseg(G){attack(G,'harom',{w:'Polgárőrség'})},
 hivatalnok(G,i){if(gain(G,i,'ezust','deck'))say(G,i,'ezüstöt tett a paklija tetejére');attack(G,'hivatal2')},
 kem(G){push(G,'kem2');kemek(G)},
 tolvaj(G){G.tmp=[];push(G,'tolvaj4');attack(G,'tolvaj2')},
 tanacsterem(G,i){for(const k of others(G,i))draw(G,k,1)},
 konyvtar(G){push(G,'konyvtar2')},
 banya(G,i){ask(G,i,'hand',{n:0,x:1,kind:'k',show:1,m:'Melyik kincset cseréled jobbra?',b:'Kiselejtezem',o:'Egyiket sem'},'dragabb',{k:3,kind:'k',to:'hand'})},
 orszem(G,i){const l=peek(G,i,2);if(l.length)ask(G,i,'sentry',{cards:[...l],m:'Mi legyen a húzópaklid felső lapjaival?',b:'Kész'},'orszem2')},
 boszorkany(G){attack(G,'atok')},
 bandita(G,i){if(gain(G,i,'arany'))say(G,i,'kapott egy aranyat');attack(G,'bandita2')},
 kalandor(G,i){G.p[i].hand.push(...dig(G,i,2,c=>is(c,'k')));drop(G,i)},
 kezmuves(G){askGain(G,{max:5},'kez2')},
 // Intrika
 udvar(G){push(G,'feltesz1')},
 zsoldos(G,i){choose(G,i,'Válassz két különbözőt.',['+1 lap','+1 akció','+1 vásárlás','+1 pénz'],'bon',{b:['l1','a1','v1','p1']},2)},
 kamra(G,i){ask(G,i,'hand',{n:0,x:99,m:'Melyik lapokat dobod el? Mindegyikért +1 pénz.',b:'Eldobom'},'kamra2')},
 alarc(G){G.tmp=[];push(G,'alarc4');push(G,'alarc3');for(const i of [G.cur,...others(G)].reverse())push(G,'alarc2',{i})},
 nyomor(G,i){if(!G.p[i].hand.some(c=>is(c,'a')))draw(G,i,2)},
 asztalnok(G,i){choose(G,i,'Melyiket választod?',['+2 lap','+2 pénz','Kiselejtezek 2 lapot'],'asztal2')},
 szelhamos(G){attack(G,'szel2')},
 kivan(G,i){ask(G,i,'pile',{any:1,m:'Melyik lap van szerinted a paklid tetején?',b:'Erre tippelek'},'kivan2')},
 baro(G,i){if(G.p[i].hand.includes('birtok'))ask(G,i,'yes',{m:'Eldobsz egy birtokot +4 pénzért? Ha nem, kapsz egy birtokot.',y:'Eldobom, +4 pénz',o:'Nem'},'baro2');else push(G,'baro2',{v:false})},
 hid(G){G.t.hid++},
 osszeesk(G){if(G.t.pl>2)addB(G,B('l1 a1'))},
 rezmuves(G){G.t.rez++},
 vaskoho(G){askGain(G,{max:4},'vas2')},
 banyaszfalu(G,i){if(me(G).play.includes('banyaszfalu'))ask(G,i,'yes',{m:'Kiselejtezed a bányászfalut +2 pénzért?',y:'Igen, +2 pénz',o:'Megtartom'},'banyaf2')},
 felderito(G,i){const p=G.p[i],l=peek(G,i,4);p.look=[];for(const c of l)p[is(c,'g')?'hand':'look'].push(c);if(l.length)say(G,i,`felfedte: ${list(l)}`);order(G,i)},
 kegyenc(G,i){choose(G,i,'Melyiket választod?',['+2 pénz','Új kéz 4 lappal, a többieknek is'],'kegy2')},
 szabotor(G){attack(G,'szab2')},
 hoher(G){attack(G,'hoher2')},
 keresall(G,i){ask(G,i,'hand',{n:2,x:2,m:'Melyik 2 lapodat selejtezed ki?',b:'Kiselejtezem'},'keres2')},
 behodol(G){const i=others(G)[0],l=[...peek(G,i,2)];drop(G,i);if(l.length)say(G,i,`felfedte: ${list(l)}`);for(const c of new Set(l)){if(is(c,'a'))G.acts+=2;if(is(c,'k'))G.coins+=2;if(is(c,'g'))draw(G,G.cur,2)}},
 fejleszt(G){askTrash(G,{},'eggyel')},
 nemes(G,i){choose(G,i,'Melyiket választod?',['+3 lap','+2 akció'],'bon',{b:['l3','a2']})},
 // Tengerpart
 embargo(G,i){if(trashPlay(G,'embargo'))ask(G,i,'pile',{any:1,m:'Melyik paklit jelölöd meg? Aki onnan vesz, átkot is kap.',b:'Megjelölöm'},'embargo2')},
 kikoto(G,i){ask(G,i,'hand',{n:1,x:1,show:1,m:'Melyik lapodat teszed félre a következő körödre?',b:'Félreteszem'},'kikoto2')},
 vilagito(G){next(G,'p1')},
 bennszulott(G,i){const n=G.p[i].nat.length;choose(G,i,`A falu ${n?'tartalma: '+list(G.p[i].nat):'üres'}.`,['A felső lapom a faluba',`A falu lapjai a kezembe (${n})`],'bensz2')},
 gyongy(G,i){const p=G.p[i];if(!p.deck.length&&p.disc.length){p.deck=shuffle(p.disc);p.disc=[]}if(p.deck.length>1)ask(G,i,'yes',{m:`A legalsó lapod: ${low(p.deck[0])}. A tetejére teszed?`,y:'Igen, felülre',o:'Marad alul',c:p.deck[0]},'gyongy2')},
 nagykovet(G,i){ask(G,i,'hand',{n:1,x:1,show:1,m:'Melyik lapot mutatod meg? A többiek kapnak egyet belőle.',b:'Ezt mutatom'},'nagy2')},
 halaszfalu(G){next(G,'a1 p1')},
 kilato(G,i){const l=peek(G,i,3);if(l.length)ask(G,i,'cards',{cards:[...l],n:1,x:1,m:'Melyiket selejtezed ki?',b:'Kiselejtezem'},'kilato2')},
 csempeszek(G){const o=others(G),l=[...new Set(G.p[o[o.length-1]].got)].filter(c=>G.supply[c]>0&&cost(G,c)<=6&&!pot(c));if(l.length)ask(G,G.cur,'cards',{cards:l,n:1,x:1,m:'Melyiket veszed el azok közül, amit a jobb szomszédod szerzett?',b:'Elveszem'},'csemp2',{l});else say(G,G.cur,'nem talált elcsempészhető lapot')},
 vamraktar(G,i){ask(G,i,'hand',{n:3,x:3,m:'Melyik 3 lapodat dobod el?',b:'Eldobom'},'dob')},
 karavan(G){next(G,'l1')},
 zsebtolvaj(G){attack(G,'zseb2')},
 sziget(G,i){const p=G.p[i];if(pull(p.play,'sziget'))p.isl.push('sziget');ask(G,i,'hand',{n:1,x:1,show:1,m:'Melyik lapodat teszed félre a játék végéig?',b:'Félreteszem'},'sziget2')},
 navigator(G,i){const l=peek(G,i,5);if(l.length)choose(G,i,`A felső lapjaid: ${list(l)}.`,['Mindet eldobom','Visszateszem őket'],'navi2')},
 kalozhajo(G,i){choose(G,i,`${me(G).coin} jelződ van.`,['Támadok','+'+me(G).coin+' pénz'],'kaloz2')},
 roncs(G){askTrash(G,{},'roncs2')},
 tengeri(G){attack(G,'banya3')},
 terkep(G,i){const a=trashPlay(G,'terkep'),p=me(G),j=p.hand.indexOf('terkep');if(j>=0)trash(G,i,pullHand(p,[j]));if(a&&j>=0){let n=0;while(n<4&&gain(G,i,'arany','deck'))n++;say(G,i,`megtalálta a kincset: ${n} arany`)}},
 felfedezo(G,i){const t=G.p[i].hand.includes('tartomany'),f=c=>push(G,'kap',{v:c,to:'hand'});if(t)choose(G,i,'Megmutatod a tartományt?',['Igen, arany a kezembe','Nem, ezüst a kezembe'],'felf2');else f('ezust')},
 szellem(G){attack(G,'szellem2')},
 kereskhajo(G){next(G,'p2')},
 helyorseg(G){G.t.hely=1},
 taktikus(G,i){const p=G.p[i];if(p.hand.length){p.disc.push(...p.hand);p.hand=[];say(G,i,'eldobta a kezét');next(G,'l5 a1 v1')}},
 rakpart(G){next(G,'l2 v1')},
 // Alkímia
 atvalt(G){askTrash(G,{},'atv2')},
 patikus(G,i){const p=G.p[i],l=peek(G,i,4);p.look=[];for(const c of l)p[c==='rez'||c==='bajital'?'hand':'look'].push(c);if(l.length)say(G,i,`felfedte: ${list(l)}`);order(G,i)},
 jovolato(G){push(G,'jovo3');push(G,'kem2');kemek(G)},
 egyetem(G){askGain(G,{max:5,kind:'a',opt:1})},
 familiaris(G){attack(G,'atok')},
 golem(G,i){const l=dig(G,i,2,c=>is(c,'a')&&c!=='golem');drop(G,i);if(!l.length)return;me(G).side.push(...l);say(G,i,`felfedte: ${list(l)}`);ask(G,i,'cards',{cards:l,ord:1,n:l.length,x:l.length,m:'Milyen sorrendben játszod ki őket?',b:'Kijátszom'},'golem2',{l})},
 tanonc(G){askTrash(G,{},'tanonc2')},
 babona(G){G.poss.push(G.cur)},
 // Virágzás
 utvonal(G){G.coins+=G.rn;askTrash(G,{},'selejt')},
 ortorony(G,i){draw(G,i,Math.max(0,6-G.p[i].hand.length))},
 puspok(G){askTrash(G,{},'puspok2')},
 varos(G){const n=empty(G);if(n)addB(G,B(n>1?'l1 p1 v1':'l1'))},
 adohiv(G,i){const n=G.p[i].disc.filter(c=>c==='rez').length;if(n){const p=G.p[i];p.disc=p.disc.filter(c=>c!=='rez');p.hand.push(...Array(n).fill('rez'));say(G,i,`${n} rezet vett a kezébe`)}},
 penzverde(G,i){ask(G,i,'hand',{n:0,x:1,kind:'k',show:1,m:'Melyik kincsedből kérsz még egyet?',b:'Ebből kérek',o:'Egyikből sem'},'penz2')},
 sarlatan(G){attack(G,'sarl2')},
 csocselek(G){attack(G,'csocs2')},
 lomtar(G,i){push(G,'lomtar3');ask(G,i,'hand',{n:0,x:99,m:'Melyik lapokat dobod el? Mindegyikért +1 pénz.',b:'Eldobom'},'kamra2')},
 haramiak(G){attack(G,'harom',{w:'Haramiák'})},
 terjeszk(G){askTrash(G,{},'dragabb',{k:3})},
 kovacsol(G,i){ask(G,i,'hand',{n:0,x:99,m:'Melyik lapokat selejtezed ki? Az összárukért kapsz egyet.',b:'Kiselejtezem',o:'Egyiket sem'},'kard2')},
 kiralyi(G,i){ask(G,i,'hand',{n:0,x:1,kind:'a',show:1,m:'Melyik akciót játszod ki háromszor?',b:'Háromszor kijátszom',o:'Egyiket sem'},'tron2',{k:3})},
 // Bőségszaru
 tanya(G,i){push(G,'tanya2',{b:'v1',m:'Eldobsz egy lapot +1 vásárlásért?'});push(G,'tanya2',{b:'a1',m:'Eldobsz egy lapot +1 akcióért?'})},
 josno(G){attack(G,'josno2')},
 menazs(G,i){const h=G.p[i].hand;draw(G,i,new Set(h).size===h.length?3:1)},
 gazdfalu(G,i){G.p[i].hand.push(...dig(G,i,1,c=>is(c,'a')||is(c,'k')));drop(G,i)},
 lokeresk(G,i){ask(G,i,'hand',{n:2,x:2,m:'Melyik 2 lapodat dobod el?',b:'Eldobom'},'dob')},
 ujraepit(G){push(G,'ujra2');push(G,'ujra2')},
 torna(G){push(G,'torna2')},
 ifju(G,i){attack(G,'ifju2');ask(G,i,'hand',{n:2,x:2,m:'Melyik 2 lapodat dobod el?',b:'Eldobom'},'dob')},
 aratas(G,i){const l=[...peek(G,i,4)];drop(G,i);const n=new Set(l).size;G.coins+=n;if(n)say(G,i,`felfedte: ${list(l)} (+${n} pénz)`)},
 vadaszat(G,i){const p=G.p[i],h=new Set(p.hand);p.hand.push(...dig(G,i,1,c=>!h.has(c)));drop(G,i)},
 bolond(G){attack(G,'bolond2')},
 erszeny(G,i){if(gain(G,i,'arany','deck'))say(G,i,'aranyat tett a paklija tetejére')},
 kovetok(G,i){if(gain(G,i,'birtok'))say(G,i,'kapott egy birtokot');attack(G,'kovet2')},
 paripa(G,i){choose(G,i,'Válassz két különbözőt.',['+2 lap','+2 akció','+2 pénz','4 ezüst, a paklidat eldobod'],'paripa2',{},2)}};
// Kém és jövőlátó: mindenki felfedi a felső lapját
function kemek(G){const l=others(G).filter(i=>{const p=G.p[i],w=p.hand.includes('varkok')||p.dur.includes('vilagito');if(w)say(G,i,'kivédte a támadást');return!w});push(G,'kem1',{l:[...l]});for(const i of l.reverse())if(G.p[i].hand.some(c=>c==='kamra'||c==='lokeresk'))push(G,'reagal',{i})}

// ---- Kincsek hatása az értékükön felül ----
const TRE={
 rez(G){G.coins+=G.t.rez},
 ezust(G){G.coins+=G.t.merch;G.t.merch=0},
 bajital(G){G.pots++},
 bolcsek(G,i){const p=G.p[i];G.coins+=Math.floor((p.deck.length+p.disc.length)/5)},
 bank(G,i){G.coins+=G.p[i].play.filter(c=>is(c,'k')).length},
 diadem(G){G.coins+=G.acts},
 kolcson(G,i){const c=dig(G,i,1,x=>is(x,'k'))[0];drop(G,i);if(c){G.p[i].side.push(c);choose(G,i,`Az első kincsed: ${low(c)}.`,['Eldobom','Kiselejtezem'],'kolcson2',{c})}},
 kaland(G,i){const c=dig(G,i,1,x=>is(x,'k'))[0];drop(G,i);if(c){G.p[i].play.push(c);say(G,i,`kijátszotta a paklijából: ${low(c)}`);push(G,'kincs',{c})}},
 csempeszaru(G){const i=others(G)[0];ask(G,i,'pile',{any:1,m:`Melyik lapot nem veheti meg ${me(G).name} ebben a körben?`,b:'Ezt tiltom meg'},'tilt')},
 szaru(G,i){askGain(G,{max:new Set(G.p[i].play).size},'szaru2')}};

// ---- Folytatások; f.v a válasz, f.i az érintett játékos ----
const OPS={
 play(G,f){const i=G.cur,p=G.p[i];if(f.again)say(G,i,`újra: ${low(f.c)}`);p.st.pl[f.c]=(p.st.pl[f.c]||0)+1;G.t.pl++;if(is(f.c,'d')&&!f.again)G.t.stay.push(f.c);addB(G,C[f.c].b);RUN[f.c]?.(G,i)},
 kincs(G,f){const i=G.cur;addB(G,C[f.c].b);TRE[f.c]?.(G,i);const s=G.p[i].st;s.max=Math.max(s.max,G.coins)},
 leker(G,f){const p=me(G);if(pull(p.hand,f.c)){p.play.push(f.c);push(G,'kincs',{c:f.c})}}, // kincs lekerül a kézből
 nx(G,f){addB(G,B(f.b))},
 bon(G,f){for(const j of f.v)addB(G,B(f.b[j]))},
 dob(G,f){const i=f.i??G.cur,p=G.p[i],l=pullHand(p,f.v);p.disc.push(...l);if(l.length)say(G,i,`eldobott ${l.length} lapot`)},
 selejt(G,f){const i=f.i??G.cur;trash(G,i,pullHand(G.p[i],f.v))},
 kap(G,f){const i=f.i??G.cur;if(f.v&&gain(G,i,f.v,f.to))say(G,i,`kapta: ${low(f.v)}`)},
 atok(G,f){curse(G,f.i)},
 vissza(G,f){const p=G.p[f.i],l=f.v.map(j=>f.l[j]);for(const c of l)pull(p.side,c);p.deck.push(...l.reverse())},
 harom(G,f){discTo(G,f.i,3,f.w)},
 feltesz1(G,f){const i=f.i??G.cur;ask(G,i,'hand',{n:1,x:1,show:1,m:'Melyik lapodat teszed a húzópaklid tetejére?',b:'A pakli tetejére'},'feltesz',{i})},
 feltesz(G,f){const i=f.i??G.cur,p=G.p[i],l=pullHand(p,f.v);p.deck.push(...l.reverse());if(l.length)say(G,i,`${l.length} lapot tett a paklija tetejére`)},
 // Selejtezés, majd legfeljebb k-val drágább / pontosan 1-gyel drágább lap
 dragabb(G,f){if(!f.v.length)return;const c=pullHand(me(G),f.v)[0],k=cost(G,c)+f.k;trash(G,G.cur,[c]);askGain(G,{max:k,pt:pot(c),...(f.kind?{kind:f.kind}:{})},'kap',f.to?{to:f.to}:{})},
 eggyel(G,f){if(!f.v.length)return;const c=pullHand(me(G),f.v)[0],k=cost(G,c)+1;trash(G,G.cur,[c]);askGain(G,{eq:k,pt:pot(c)})},
 // Szerzett lap: őrtorony vagy királyi pecsét
 szerez(G,f){const p=G.p[f.i];if(!p[f.to].includes(f.c))return;const w=p.hand.includes('ortorony'),o=['Marad',...(f.to==='deck'?[]:['A paklim tetejére']),...(w?['Kiselejtezem']:[])];if(o.length>1)choose(G,f.i,`Új lapod: ${low(f.c)}. Mi legyen vele?`,o,'szerez2',{i:f.i,c:f.c,to:f.to,o})},
 szerez2(G,f){const p=G.p[f.i],o=f.o[f.v[0]];if(o==='Marad'||!pull(p[f.to],f.c))return;if(o==='Kiselejtezem')trash(G,f.i,[f.c]);else{p.deck.push(f.c);say(G,f.i,`a paklija tetejére tette: ${low(f.c)}`)}},
 // Védekezés támadáskor
 reagal(G,f){const h=G.p[f.i].hand,o=['Nem élek vele',...(h.includes('kamra')&&!f.k?['Titkos kamra: 2 lapot húzok, 2-t visszateszek']:[]),...(h.includes('lokeresk')?['Lókereskedők: félreteszem a következő körömre']:[])];if(o.length>1)choose(G,f.i,`${me(G).name} támad. Védekezel?`,o,'reagal2',{i:f.i,o,k:f.k})},
 reagal2(G,f){const i=f.i,p=G.p[i],o=f.o[f.v[0]];if(o[0]==='N')return;if(o[0]==='T'){push(G,'reagal',{i,k:1});draw(G,i,2);ask(G,i,'hand',{n:2,x:2,show:1,m:'Melyik 2 lapodat teszed vissza? Az első lesz legfelül.',b:'Visszateszem'},'feltesz',{i})}else{push(G,'reagal',{i,k:f.k});pull(p.hand,'lokeresk');p.side.push('lokeresk');p.next.push({f:'lo2'});say(G,i,'félretette a lókereskedőket')}},
 lo2(G){const p=me(G);if(pull(p.side,'lokeresk'))p.hand.push('lokeresk');draw(G,G.cur,1)},
 // Alapjáték
 pince2(G,f){OPS.dob(G,f);draw(G,G.cur,f.v.length)},
 kancellar2(G,f){if(!f.v)return;const p=me(G);p.disc.push(...p.deck);p.deck=[];say(G,G.cur,'eldobta a húzópakliját')},
 hirnok2(G,f){if(!f.v.length)return;const p=me(G);p.deck.push(...p.disc.splice(f.v[0],1));say(G,G.cur,'egy dobott lapot a paklija tetejére tett')},
 huberes2(G,f){const p=me(G);if(!f.v||!pull(p.disc,f.c))return;p.play.push(f.c);say(G,G.cur,`ingyen kijátszotta: ${low(f.c)}`);push(G,'play',{c:f.c})},
 uzsoras2(G,f){if(!f.v)return;const p=me(G);trash(G,G.cur,pullHand(p,[p.hand.indexOf('rez')]));G.coins+=3},
 tron2(G,f){if(!f.v.length)return;const p=me(G),c=pullHand(p,f.v)[0];p.play.push(c);say(G,G.cur,`${f.k===3?'háromszor':'kétszer'} játssza ki: ${low(c)}`);for(let k=1;k<f.k;k++)push(G,'play',{c,again:1});push(G,'play',{c})},
 hivatal2(G,f){const p=G.p[f.i],k=[...new Set(p.hand.filter(c=>is(c,'g')))];if(!k.length)return say(G,f.i,'megmutatta, hogy nincs győzelmi lapja');
  if(k.length===1)return push(G,'feltesz',{i:f.i,v:[p.hand.indexOf(k[0])]});ask(G,f.i,'hand',{n:1,x:1,kind:'g',m:'Hivatalnok: melyik győzelmi lapodat teszed a húzópaklid tetejére?',b:'A pakli tetejére'},'feltesz',{i:f.i})},
 kem1(G,f){for(const i of [G.cur,...f.l])peek(G,i,1)},
 kem2(G){const l=[G.cur,...others(G)].filter(i=>G.p[i].look.length).map(i=>({i,c:G.p[i].look[0]}));if(!l.length)return;say(G,G.cur,`ezeket látta: ${l.map(x=>`${G.p[x.i].name}: ${low(x.c)}`).join(', ')}`);ask(G,G.cur,'spy',{list:l,m:'Jelöld meg, melyik lapot kell eldobni. A többi visszakerül a pakli tetejére.',b:'Kész'},'kem3',{list:l})},
 kem3(G,f){f.list.forEach((x,j)=>{const p=G.p[x.i],c=p.look.pop();if(f.v.includes(j)){p.disc.push(c);say(G,x.i,`eldobta: ${low(c)}`)}else p.deck.push(c)})},
 tolvaj2(G,f){const p=G.p[f.i],l=peek(G,f.i,2);if(l.length)say(G,f.i,`felfedte: ${list(l)}`);const k=[...new Set(l.filter(c=>is(c,'k')))];
  if(k.length>1)ask(G,G.cur,'cards',{cards:k,n:1,x:1,m:`Melyik kincsét veszíti el ${p.name}?`,b:'Ezt'},'tolvaj3',{i:f.i,k});else push(G,'tolvaj3',{i:f.i,k,v:k.length?[0]:[]})},
 tolvaj3(G,f){const p=G.p[f.i];if(f.v.length){const c=f.k[f.v[0]];pull(p.look,c);trash(G,f.i,[c]);G.tmp.push(c)}drop(G,f.i)},
 tolvaj4(G){const l=G.tmp;G.tmp=null;if(l.length)ask(G,G.cur,'cards',{cards:l,n:0,x:l.length,m:'Melyik elvett kincset tartod meg?',b:'Megtartom',o:'Egyiket sem'},'tolvaj5',{l})},
 tolvaj5(G,f){const k=f.v.map(j=>f.l[j]),p=G.p[G.ctl??G.cur];for(const c of k){pull(G.trash,c);p.disc.push(c)}if(k.length)say(G,G.ctl??G.cur,`megszerezte: ${list(k)}`)},
 konyvtar2(G){const i=G.cur,p=G.p[i];while(p.hand.length<7){const c=top(G,i);if(!c)break;if(is(c,'a')){p.look.push(c);return ask(G,i,'yes',{m:`Ezt húztad: ${name(c)}. A kezedbe veszed?`,y:'Kézbe veszem',o:'Félreteszem',c},'konyvtar3')}p.hand.push(c)}drop(G,i)},
 konyvtar3(G,f){const p=me(G);if(f.v)p.hand.push(p.look.pop());push(G,'konyvtar2')},
 orszem2(G,f){const p=me(G),l=p.look;p.look=[];const by=x=>l.filter((_,j)=>f.v.a[j]===x),k=by('k');trash(G,G.cur,by('s'));p.disc.push(...by('d'));if(by('d').length)say(G,G.cur,`eldobta: ${list(by('d'))}`);if(f.v.swap)k.reverse();p.deck.push(...k)},
 bandita2(G,f){const p=G.p[f.i],l=peek(G,f.i,2);if(l.length)say(G,f.i,`felfedte: ${list(l)}`);const c=l.filter(x=>is(x,'k')&&x!=='rez').sort((a,b)=>C[a].c-C[b].c)[0];if(c){pull(p.look,c);trash(G,f.i,[c])}drop(G,f.i)},
 kez2(G,f){push(G,'feltesz1');if(f.v)OPS.kap(G,{v:f.v,to:'hand'})},
 // Intrika
 kamra2(G,f){OPS.dob(G,f);G.coins+=f.v.length},
 alarc2(G,f){if(G.p[f.i].hand.length)ask(G,f.i,'hand',{n:1,x:1,show:1,m:`Álarcosbál: melyik lapodat adod át neki: ${G.p[(f.i+1)%G.p.length].name}?`,b:'Átadom'},'alarc2b',{i:f.i})},
 alarc2b(G,f){const c=pullHand(G.p[f.i],f.v)[0];G.p[f.i].side.push(c);G.tmp.push([f.i,c])},
 alarc3(G){for(const [i,c] of G.tmp){pull(G.p[i].side,c);G.p[(i+1)%G.p.length].hand.push(c)}G.tmp=null;say(G,G.cur,'álarcosbálján mindenki átadott egy lapot')},
 alarc4(G){ask(G,G.cur,'hand',{n:0,x:1,show:1,m:'Kiselejtezel egy lapot?',b:'Kiselejtezem',o:'Egyiket sem'},'selejt')},
 asztal2(G,f){if(f.v[0]===0)draw(G,G.cur,2);else if(f.v[0]===1)G.coins+=2;else ask(G,G.cur,'hand',{n:2,x:2,m:'Melyik 2 lapodat selejtezed ki?',b:'Kiselejtezem'},'selejt')},
 szel2(G,f){const c=top(G,f.i);if(!c)return;const k=cost(G,c);trash(G,f.i,[c]);askGain(G,{eq:k,pt:pot(c),m:`${G.p[f.i].name} kiselejtezte: ${low(c)}. Mit kapjon helyette?`,b:'Ezt kapja'},'kap',{i:f.i})},
 kivan2(G,f){const c=top(G,G.cur);if(!c)return;const p=me(G);if(c===f.v){p.hand.push(c);say(G,G.cur,`eltalálta: ${low(c)}`)}else{p.deck.push(c);say(G,G.cur,`erre tippelt: ${low(f.v)}, de ez volt: ${low(c)}`)}},
 baro2(G,f){const p=me(G);if(f.v){pull(p.hand,'birtok');p.disc.push('birtok');G.coins+=4;say(G,G.cur,'eldobott egy birtokot (+4 pénz)')}else OPS.kap(G,{v:'birtok'})},
 vas2(G,f){if(!f.v)return;OPS.kap(G,f);if(is(f.v,'a'))G.acts++;if(is(f.v,'k'))G.coins++;if(is(f.v,'g'))draw(G,G.cur,1)},
 banyaf2(G,f){if(f.v&&trashPlay(G,'banyaszfalu'))G.coins+=2},
 kegy2(G,f){if(!f.v[0]){G.coins+=2;say(G,G.cur,'a 2 pénzt választotta')}else push(G,'ujkez',{i:G.cur});attackKegy(G,f.v[0])},
 ujkez(G,f){const p=G.p[f.i];if(f.min&&p.hand.length<f.min)return;p.disc.push(...p.hand);p.hand=[];draw(G,f.i,4);say(G,f.i,'új kezet húzott: 4 lap')},
 szab2(G,f){const c=dig(G,f.i,1,x=>cost(G,x)>2)[0];drop(G,f.i);if(!c)return;const k=cost(G,c);trash(G,f.i,[c]);ask(G,f.i,'pile',{max:k-2,pt:pot(c),opt:1,m:`Szabotőr: elveszett a lapod (${low(c)}). Választhatsz helyette egy legfeljebb ${k-2} árút.`},'kap',{i:f.i})},
 hoher2(G,f){choose(G,f.i,'Hóhér: melyiket választod?',['Eldobok 2 lapot','Átok a kezembe'],'hoher3',{i:f.i})},
 hoher3(G,f){if(f.v[0])curse(G,f.i,'hand');else ask(G,f.i,'hand',{n:2,x:2,m:'Melyik 2 lapodat dobod el?',b:'Eldobom'},'dob',{i:f.i})},
 keres2(G,f){trash(G,G.cur,pullHand(me(G),f.v));if(f.v.length===2)OPS.kap(G,{v:'ezust',to:'hand'})},
 // Tengerpart
 embargo2(G,f){G.emb[f.v]=(G.emb[f.v]||0)+1;say(G,G.cur,`megjelölte ezt a paklit: ${low(f.v)}`)},
 kikoto2(G,f){if(!f.v.length)return;const p=me(G),c=pullHand(p,f.v)[0];p.side.push(c);p.next.push({f:'kikoto3',c})},
 kikoto3(G,f){const p=me(G);if(pull(p.side,f.c))p.hand.push(f.c)},
 bensz2(G,f){const p=me(G);if(f.v[0]){p.hand.push(...p.nat);p.nat=[]}else{const c=top(G,G.cur);if(c)p.nat.push(c)}},
 gyongy2(G,f){if(f.v){const d=me(G).deck;d.push(d.shift())}},
 nagy2(G,f){if(!f.v.length)return;const p=me(G),c=p.hand[f.v[0]],n=p.hand.filter(x=>x===c).length;say(G,G.cur,`megmutatta: ${low(c)}`);if(!(c in G.supply))return;choose(G,G.cur,`Hány lapot teszel vissza a készletbe? (${low(c)})`,['Egyet sem','Egyet',...(n>1?['Kettőt']:[])],'nagy3',{c})},
 nagy3(G,f){const p=me(G);for(let k=0;k<f.v[0];k++){pull(p.hand,f.c);G.supply[f.c]++}attack(G,'kap',{v:f.c})},
 kilato2(G,f){const p=me(G);trash(G,G.cur,p.look.splice(f.v[0],1));if(p.look.length)ask(G,G.cur,'cards',{cards:[...p.look],n:1,x:1,m:'Melyiket dobod el? A másik visszakerül.',b:'Eldobom'},'kilato3')},
 kilato3(G,f){const p=me(G);p.disc.push(...p.look.splice(f.v[0],1));p.deck.push(...p.look);p.look=[]},
 csemp2(G,f){if(f.v.length)OPS.kap(G,{v:f.l[f.v[0]]})},
 zseb2(G,f){const p=G.p[f.i];if(pull(p.hand,'rez')){p.disc.push('rez');say(G,f.i,'eldobott egy rezet')}else say(G,f.i,'megmutatta, hogy nincs reze')},
 sziget2(G,f){const p=me(G);p.isl.push(...pullHand(p,f.v))},
 navi2(G,f){if(f.v[0])order(G,G.cur);else drop(G,G.cur)},
 kaloz2(G,f){const p=me(G);if(f.v[0])G.coins+=p.coin;else{G.tmp=[];push(G,'kaloz3')}const l=f.v[0]?[]:attack(G,'tolvaj2');if(f.v[0])say(G,G.cur,`${p.coin} pénzt kapott a jelzőiért`);return l},
 kaloz3(G){if(G.tmp.length){me(G).coin++;say(G,G.cur,'kapott egy kalózjelzőt')}G.tmp=null},
 roncs2(G,f){if(!f.v.length)return;const c=pullHand(me(G),f.v)[0];G.coins+=cost(G,c);trash(G,G.cur,[c])},
 banya3(G,f){const c=top(G,f.i);if(c)G.p[f.i].disc.push(c);curse(G,f.i,'deck')},
 felf2(G,f){OPS.kap(G,{v:f.v[0]?'ezust':'arany',to:'hand'})},
 szellem2(G,f){const n=G.p[f.i].hand.length-3;if(n>0)ask(G,f.i,'hand',{n,x:n,show:1,m:`Szellemhajó: tegyél vissza ${n} lapot a paklid tetejére. Az első lesz legfelül.`,b:'Visszateszem'},'feltesz',{i:f.i})},
 // Alkímia
 atv2(G,f){if(!f.v.length)return;const c=pullHand(me(G),f.v)[0];trash(G,G.cur,[c]);if(is(c,'g'))OPS.kap(G,{v:'arany'});if(is(c,'k'))OPS.kap(G,{v:'atvalt'});if(is(c,'a'))OPS.kap(G,{v:'hercegseg'})},
 jovo3(G){const i=G.cur,p=G.p[i];for(;;){const c=top(G,i);if(!c)break;p.hand.push(c);if(!is(c,'a'))break}},
 golem2(G,f){for(const j of [...f.v].reverse())push(G,'golem3',{c:f.l[j]})},
 golem3(G,f){const p=me(G);if(pull(p.side,f.c)){p.play.push(f.c);push(G,'play',{c:f.c})}},
 tanonc2(G,f){if(!f.v.length)return;const c=pullHand(me(G),f.v)[0],n=cost(G,c)+2*pot(c);trash(G,G.cur,[c]);draw(G,G.cur,n)},
 // Virágzás
 tilt(G,f){G.t.ban.push(f.v);say(G,others(G)[0],`megtiltotta: ${low(f.v)}`)},
 kolcson2(G,f){const p=me(G);pull(p.side,f.c);if(f.v[0])trash(G,G.cur,[f.c]);else p.disc.push(f.c)},
 szaru2(G,f){if(!f.v)return;OPS.kap(G,f);if(is(f.v,'g'))trashPlay(G,'szaru')},
 puspok2(G,f){if(f.v.length){const c=pullHand(me(G),f.v)[0],n=Math.floor(cost(G,c)/2);trash(G,G.cur,[c]);me(G).vp+=n;if(n)say(G,G.cur,`${n} pontjelzőt kapott`)}for(const i of others(G).reverse())push(G,'puspok3',{i})},
 puspok3(G,f){ask(G,f.i,'hand',{n:0,x:1,show:1,m:'Püspök: kiselejtezel egy lapot?',b:'Kiselejtezem',o:'Egyiket sem'},'selejt',{i:f.i})},
 penz2(G,f){if(f.v.length)OPS.kap(G,{v:me(G).hand[f.v[0]]})},
 sarl2(G,f){if(G.p[f.i].hand.includes('atok'))ask(G,f.i,'yes',{m:'Sarlatán: eldobsz egy átkot? Ha nem, kapsz egy átkot és egy rezet.',y:'Eldobom az átkot',o:'Nem'},'sarl3',{i:f.i});else push(G,'sarl3',{i:f.i,v:false})},
 sarl3(G,f){const p=G.p[f.i];if(f.v){pull(p.hand,'atok');p.disc.push('atok');say(G,f.i,'eldobott egy átkot')}else{curse(G,f.i);OPS.kap(G,{i:f.i,v:'rez'})}},
 csocs2(G,f){const p=G.p[f.i],l=peek(G,f.i,3);p.look=[];if(l.length)say(G,f.i,`felfedte: ${list(l)}`);for(const c of l)p[is(c,'a')||is(c,'k')?'disc':'look'].push(c);order(G,f.i)},
 lomtar3(G){for(const i of others(G).reverse())if(G.p[i].hand.length>1)push(G,'lomtar4',{i})},
 lomtar4(G,f){ask(G,f.i,'yes',{m:'Lomtár: eldobsz 2 lapot, hogy húzz egyet?',y:'Igen',o:'Nem'},'lomtar5',{i:f.i})},
 lomtar5(G,f){if(f.v){push(G,'huz',{i:f.i,n:1});ask(G,f.i,'hand',{n:2,x:2,m:'Melyik 2 lapodat dobod el?',b:'Eldobom'},'dob',{i:f.i})}},
 huz(G,f){draw(G,f.i,f.n)},
 kard2(G,f){const l=pullHand(me(G),f.v),k=l.reduce((s,c)=>s+cost(G,c),0);trash(G,G.cur,l);askGain(G,{eq:k})},
 // Bőségszaru
 tanya2(G,f){ask(G,G.cur,'hand',{n:0,x:1,show:1,m:f.m,b:'Eldobom',o:'Nem dobok el'},'tanya3',{b:f.b})},
 tanya3(G,f){if(f.v.length){OPS.dob(G,f);addB(G,B(f.b))}},
 josno2(G,f){const p=G.p[f.i],c=dig(G,f.i,1,x=>is(x,'g')||is(x,'x'))[0];drop(G,f.i);if(c){p.deck.push(c);say(G,f.i,`paklija tetején: ${low(c)}`)}},
 ujra2(G){askTrash(G,{},'eggyel')},
 torna2(G){const o=others(G).filter(i=>G.p[i].hand.includes('tartomany'));push(G,'torna4');G.tmp=0;if(me(G).hand.includes('tartomany'))push(G,'torna3m');for(const i of o.reverse())push(G,'torna3',{i})},
 torna3(G,f){ask(G,f.i,'yes',{m:`Torna: megmutatod a tartományodat, hogy ${me(G).name} ne kapjon +1 lapot és +1 pénzt?`,y:'Megmutatom',o:'Nem'},'torna3b',{i:f.i})},
 torna3b(G,f){if(f.v){G.tmp=1;say(G,f.i,'megmutatott egy tartományt')}},
 torna3m(G){ask(G,G.cur,'yes',{m:'Torna: eldobsz egy tartományt egy díjért?',y:'Eldobom',o:'Nem'},'torna5')},
 torna5(G,f){if(!f.v)return;const p=me(G);pull(p.hand,'tartomany');p.disc.push('tartomany');const l=[...G.prizes,...(G.supply.hercegseg?['hercegseg']:[])];if(l.length)ask(G,G.cur,'cards',{cards:l,n:1,x:1,m:'Melyiket teszed a paklid tetejére?',b:'Ezt kérem'},'torna6',{l})},
 torna6(G,f){const c=f.l[f.v[0]];if(c==='hercegseg')return OPS.kap(G,{v:c,to:'deck'});pull(G.prizes,c);const i=G.ctl??G.cur;G.p[i][G.ctl!=null?'disc':'deck'].push(c);say(G,i,`díjat nyert: ${low(c)}`)},
 torna4(G){if(!G.tmp)addB(G,B('l1 p1'));G.tmp=null},
 ifju2(G,f){if(G.bane&&G.p[f.i].hand.includes(G.bane))say(G,f.i,`ellenszert mutatott: ${low(G.bane)}`);else curse(G,f.i)},
 bolond2(G,f){const c=top(G,f.i);if(!c)return;G.p[f.i].disc.push(c);say(G,f.i,`eldobta: ${low(c)}`);if(is(c,'g'))return curse(G,f.i);if(G.supply[c]>0)choose(G,G.cur,`${G.p[f.i].name} eldobta: ${low(c)}. Ki kapjon belőle még egyet?`,['Én',G.p[f.i].name],'bolond3',{i:f.i,c})},
 bolond3(G,f){OPS.kap(G,{i:f.v[0]?f.i:G.cur,v:f.c})},
 kovet2(G,f){discTo(G,f.i,3,'Követők');curse(G,f.i)},
 paripa2(G,f){for(const j of f.v)if(j<3)addB(G,B(['l2','a2','p2'][j]));else{const p=me(G);let n=0;while(n<4&&gain(G,G.cur,'ezust'))n++;p.disc.push(...p.deck);p.deck=[];say(G,G.cur,`${n} ezüstöt kapott`)}},
 // Vásárlás utáni hatások
 vett(G,f){const i=G.cur,c=f.c,p=me(G);
  p.vp+=inPlay(G,'haramiak');for(let k=0;k<(G.emb[c]||0);k++)if(gain(G,i,'atok'))say(G,i,'átkot is kapott a megjelölt pakli miatt');
  if(is(c,'g'))for(let k=0;k<inPlay(G,'vagyon');k++)OPS.kap(G,{v:'arany'});else if(cost(G,c)<=4&&!pot(c))for(let k=0;k<inPlay(G,'talizman');k++)OPS.kap(G,{v:c});
  if(c==='penzverde'){const k=p.play.filter(x=>is(x,'k'));p.play=p.play.filter(x=>!is(x,'k'));trash(G,i,k)}},
 // Kör vége: ami visszakerülhet a pakli tetejére, arról előbb dönteni lehet
 takar(G){const p=me(G),H=inPlay(G,'fuves'),l=[...(G.t.vg?[]:p.play.filter(c=>c==='kincstar')),...(p.play.includes('bajital')?p.play.filter(c=>c==='alkimista'):[])],n=l.length,k=H?p.play.filter(c=>is(c,'k')):[];l.push(...k);if(l.length)ask(G,G.cur,'cards',{cards:l,n:0,x:n+Math.min(H,k.length),m:`Mit teszel vissza a húzópaklid tetejére?${H&&k.length?` Kincsből legfeljebb ${H} lehet.`:''}`,b:'A pakli tetejére',o:'Semmit'},'takar2',{l,n,H})},
 takar2(G,f){const p=me(G);let H=f.H;for(const j of f.v){if(j>=f.n&&H--<1)continue;if(pull(p.play,f.l[j]))p.deck.push(f.l[j])}},
 zar(G){endTurn2(G)}};
function attackKegy(G,new4){const l=others(G).filter(i=>{const p=G.p[i];return!(p.hand.includes('varkok')||p.dur.includes('vilagito'))}).reverse();if(new4){const own=G.stack.pop();for(const i of l)push(G,'ujkez',{i,min:5});G.stack.push(own)}for(const i of l)if(G.p[i].hand.some(c=>c==='kamra'||c==='lokeresk'))push(G,'reagal',{i})}

// ---- Új játék ----
// o: {kit,own,sets,open,pts,first}; a véletlen készlet a bejelölt kiadásokból (sets) húz
function pickKingdom(o){
  const own=(o.own||[]).filter(k=>KINGDOM.includes(k));if(o.kit==='sajat'&&own.length===10)return[...own];if(KITS[o.kit])return[...KITS[o.kit][1]];
  const sets=(o.sets||[]).filter(s=>LIST[s]),pool=shuffle((sets.length?sets:['alap']).flatMap(s=>LIST[s].filter(k=>C[k].set)));let k=pool.splice(0,Math.min(10,pool.length));
  const P=k.filter(pot).length;if(P&&P<3){const more=pool.filter(pot).slice(0,3-P),out=k.filter(c=>!pot(c)).slice(0,more.length);k=k.filter(c=>!out.includes(c)).concat(more)} // egy-két bájitalos lapért nem éri meg bájitalt venni
  return k;
}
function newGame(seats,o={}){ // seats: [{name,id}], 2-6 játékos
  const n=seats.length,big=n>4,S=(a,b)=>C[a].c-C[b].c||name(a).localeCompare(name(b),'hu'),kingdom=pickKingdom(o).sort(S),vp=n===2?8:12;
  let bane=null;if(kingdom.includes('ifju')){const l=(o.sets?.length?o.sets:['alap']).concat('alap').flatMap(s=>LIST[s]||[]).filter(c=>C[c].set&&!kingdom.includes(c)&&!pot(c)&&(C[c].c===2||C[c].c===3));bane=l[rnd(l.length)];kingdom.push(bane)}
  const rich=C[kingdom[rnd(10)]].set==='virag',base=['rez','ezust','arany',...(rich?['platina']:[]),...(kingdom.some(pot)?['bajital']:[]),'birtok','hercegseg','tartomany',...(rich?['gyarmat']:[]),'atok'];
  const num={rez:(big?120:60)-7*n,ezust:big?80:40,arany:big?60:30,platina:12,bajital:16,birtok:vp,hercegseg:vp,tartomany:big?3*n:vp,gyarmat:vp,atok:10*(n-1)};
  const G={v:2,p:[],kingdom,base,bane,supply:{},trash:[],prizes:kingdom.includes('torna')?[...PRIZES]:[],emb:{},rt:null,rn:0,stack:[],ask:null,tmp:null,cur:0,turn:0,ctl:null,held:[],poss:[],norm:0,extra:null,phase:'act',acts:1,buys:1,coins:0,pots:0,t:null,open:!!o.open,pts:!!o.pts,log:[],ln:0,n:0,hist:[],round:1};
  for(const c of base)G.supply[c]=num[c];for(const k of kingdom)G.supply[k]=is(k,'g')?vp:10;
  if(kingdom.includes('utvonal'))G.rt=Object.fromEntries(Object.keys(G.supply).filter(c=>is(c,'g')).map(c=>[c,1]));
  for(const s of seats)G.p.push({name:s.name,bot:!!s.bot,...(s.id?{id:s.id}:{}),...Object.fromEntries(ZONES.map(z=>[z,[]])),deck:shuffle([...Array(7).fill('rez'),...Array(3).fill('birtok')]),next:[],got:[],vp:0,coin:0,turns:0,st:{pl:{},max:0}});
  G.p.forEach((_,i)=>draw(G,i,5));G.cur=G.norm=G.first=o.first>=0&&o.first<n?o.first:rnd(n);startTurn(G);settle(G);return G;
}

// ---- Menet ----
function startTurn(G){
  const p=me(G);Object.assign(G,{phase:'act',acts:1,buys:1,coins:0,pots:0,t:{merch:0,rez:0,hid:0,pl:0,stay:[],ban:[],nb:0,vg:0,hely:0}});
  if(!G.extra||G.extra==='hely')p.got=[];p.play=p.dur;p.dur=[];const nx=p.next;p.next=[];for(const f of nx.reverse())G.stack.push(f);
}
const actor=G=>G.ask?(G.ask.i===G.cur&&G.ctl!=null?G.ctl:G.ask.i):G.ctl??G.cur; // megbabonázott körben a megbabonázó dönt
function settle(G){ // lefuttatja a hátralévő lépéseket a következő döntésig
  for(;;){
    while(G.stack.length&&!G.ask){const f=G.stack.pop();OPS[f.f](G,f)}
    if(G.ask||G.phase==='over')break;
    if(G.phase==='act'&&(!G.acts||!me(G).hand.some(c=>is(c,'a')))){toBuy(G);continue}
    if(G.phase==='buy'&&!G.buys){endTurn(G);continue}
    break;
  }
  G.turn=G.phase==='over'?G.cur:actor(G);
}
// A kincsek maguktól lekerülnek, kivéve ha számít, mit és mikor játszik ki a játékos
const TRICKY=['kolcson','csempeszaru','szaru','bank'],RANK={csempeszaru:0,kolcson:1,kaland:2,szaru:8,bank:9};
const manual=G=>me(G).hand.some(c=>TRICKY.includes(c))||G.supply.vasar>0&&me(G).hand.includes('rez')||G.supply.penzverde>0&&me(G).hand.some(c=>is(c,'k'));
function toBuy(G){G.phase='buy';if(!manual(G))playAll(G)}
function playAll(G){let l=me(G).hand.filter(c=>is(c,'k'));if(G.supply.vasar>0&&l.some(c=>c!=='rez'))l=l.filter(c=>c!=='rez');l.sort((a,b)=>(RANK[b]??5)-(RANK[a]??5));for(const c of l)push(G,'leker',{c})}
const treasures=G=>G.phase==='buy'&&!G.t.nb?me(G).hand.filter(c=>is(c,'k')):[];
// Miért nem vehető meg: '' = megvehető
function why(G,c){
  const d=cost(G,c)-G.coins;return!(G.supply[c]>0)?'Elfogyott':d>0?`Még ${d} pénz hiányzik`:pot(c)>G.pots?'Bájital is kell hozzá':G.t.ban.includes(c)?'Megtiltották ebben a körben':c==='vasar'&&me(G).play.includes('rez')?'Réz van kijátszva':'';
}
const canBuy=G=>G.phase==='buy'&&G.buys?Object.keys(G.supply).filter(c=>!why(G,c)):[];
function endTurn(G){G.phase='end';push(G,'zar');push(G,'takar')}
function endTurn2(G){
  const p=me(G),i=G.cur;for(const c of G.t.stay)if(pull(p.play,c))p.dur.push(c);
  p.disc.push(...p.hand,...p.play);p.hand=[];p.play=[];for(const c of G.held)if(pull(p.side,c))p.disc.push(c);G.held=[];
  const hely=G.t.hely&&!G.extra;draw(G,i,G.t.hely?3:5);if(!G.extra){p.turns++}G.hist.push(G.p.map(points));
  if(!G.supply.tartomany||G.supply.gyarmat===0||empty(G)>=(G.p.length>4?4:3)){G.phase='over';G.ctl=null;G.p.forEach(q=>q.score=points(q));return}
  G.ctl=null;G.extra=null;
  if(hely){G.extra='hely';say(G,i,'még egy kört kap a helyőrséggel')}
  else if(G.poss.length){const by=G.poss.shift();G.extra='babona';G.cur=(by+1)%G.p.length;G.ctl=by;say(G,by,`megbabonázta őt: ${G.p[G.cur].name}`)}
  else{G.norm=(G.norm+1)%G.p.length;G.cur=G.norm;if(G.cur===G.first)G.round++}
  startTurn(G);
}
// m: {a:'play',h} | {a:'shop'} | {a:'tre',h} | {a:'tres'} | {a:'buy',c} | {a:'end'} | {a:'ans',v}
function move(G,m){
  if(G.phase==='over')return false;const p=me(G);
  if(m.a==='ans'){const a=G.ask;if(!a||!okAns(G,a,m.v))return false;G.ask=null;push(G,a.done,{...a.data,v:m.v})}
  else if(G.ask)return false;
  else if(m.a==='play'){const c=p.hand[m.h];if(G.phase!=='act'||!G.acts||!c||!is(c,'a'))return false;G.acts--;p.play.push(...pullHand(p,[m.h]));say(G,G.cur,`kijátszotta: ${low(c)}`);push(G,'play',{c})}
  else if(m.a==='shop'){if(G.phase!=='act')return false;toBuy(G)}
  else if(m.a==='tre'){const c=p.hand[m.h];if(!c||!is(c,'k')||!treasures(G).length)return false;push(G,'leker',{c})}
  else if(m.a==='tres'){if(!treasures(G).length)return false;playAll(G)}
  else if(m.a==='buy'){if(G.phase!=='buy'||!G.buys||why(G,m.c))return false;G.coins-=cost(G,m.c);G.pots-=pot(m.c);G.buys--;G.t.nb++;if(is(m.c,'g'))G.t.vg=1;push(G,'vett',{c:m.c});gain(G,G.cur,m.c);say(G,G.cur,`megvette: ${low(m.c)}`)}
  else if(m.a==='end'){say(G,G.cur,'befejezte a körét');endTurn(G)}
  else return false;
  G.n++;settle(G);return true;
}
// Kiesett játékos helyett: a körét átugorja, a kötelező döntésben a legkevésbé fájó választ adja
function botMove(G){
  const a=G.ask;if(!a)return move(G,{a:'end'});
  const p=G.p[a.i],w=c=>(is(c,'x')?-3:is(c,'g')&&!is(c,'a')?-2:0)+C[c].c,v={hand:()=>[...a.ok].sort((x,y)=>w(p.hand[x])-w(p.hand[y])).slice(0,a.n),pile:()=>a.opt?null:[...a.ok].sort((x,y)=>C[y].c-C[x].c)[0],cards:()=>a.cards.map((_,j)=>j).slice(0,a.n),opt:()=>a.opts.map((_,j)=>j).slice(0,a.n),yes:()=>false,spy:()=>[],sentry:()=>({a:a.cards.map(()=>'k')})}[a.t]();
  return move(G,{a:'ans',v});
}
function winners(G){const m=Math.max(...G.p.map(p=>p.score)),l=G.p.map((_,i)=>i).filter(i=>G.p[i].score===m),t=Math.min(...l.map(i=>G.p[i].turns));return l.filter(i=>G.p[i].turns===t)}
root.Game={C,LIST,KITS,SETN,KINGDOM,name,low,cost,pot,is,count,all,points,vpList,empty,newGame,move,botMove,winners,okAns,treasures,why,canBuy,settle,RUN,TRE,OPS,ZONES};
})(typeof window==='undefined'?globalThis:window);
