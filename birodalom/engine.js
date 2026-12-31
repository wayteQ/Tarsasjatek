// Birodalomépítő: játékszabályok. Nincs benne megjelenítés; a G állapot sima JSON.
// Egy lap hatása kis lépésekből (G.stack) áll. Ha dönteni kell, a G.ask megmondja, kinek és miről; a válasz után folytatódik.
(function(root){
const rnd=n=>Math.floor(Math.random()*n);
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
// Lapok: név, ár, fajta (k kincs, g győzelmi, x átok, a akció, t támadás, v védekezés), leírás
const C={
 rez:['Réz',0,'k','1 pénzt ér.'],ezust:['Ezüst',3,'k','2 pénzt ér.'],arany:['Arany',6,'k','3 pénzt ér.'],
 birtok:['Birtok',2,'g','1 győzelmi pont.'],hercegseg:['Hercegség',5,'g','3 győzelmi pont.'],tartomany:['Tartomány',8,'g','6 győzelmi pont.'],atok:['Átok',0,'x','−1 győzelmi pont.'],
 pince:['Pince',2,'a','+1 akció. Eldobsz a kezedből annyi lapot, amennyit akarsz, és ugyanannyit húzol.'],
 kapolna:['Kápolna',2,'a','Legfeljebb 4 lapot végleg kiselejtezel a kezedből.'],
 varkok:['Várárok',2,'av','+2 lap. Amíg a kezedben van, mások támadása magától lepereg rólad.'],
 falu:['Falu',3,'a','+1 lap, +2 akció.'],
 favago:['Favágó',3,'a','+1 vásárlás, +2 pénz.'],
 muhely:['Műhely',3,'a','Elveszel egy legfeljebb 4 árú lapot a készletből.'],
 kancellar:['Kancellár',3,'a','+2 pénz. Ha akarod, az egész húzópaklidat a dobott lapjaid közé teszed.'],
 hirnok:['Hírnök',3,'a','+1 lap, +1 akció. Ha akarod, egy dobott lapodat a húzópaklid tetejére teszed.'],
 kereskedo:['Kereskedő',3,'a','+1 lap, +1 akció. Ha ebben a körben ezüstöt játszol ki, az első után +1 pénz.'],
 huberes:['Hűbéres',3,'a','+2 pénz. Eldobod a húzópaklid felső lapját. Ha akció, ingyen kijátszhatod.'],
 kovacs:['Kovácsműhely',4,'a','+3 lap.'],
 atepites:['Átépítés',4,'a','Kiselejtezel egy lapot a kezedből, és elveszel egy legfeljebb 2-vel drágábbat.'],
 uzsoras:['Uzsorás',4,'a','Ha kiselejtezel egy rezet a kezedből: +3 pénz.'],
 tronterem:['Trónterem',4,'a','Kiválasztasz egy akciót a kezedből, és kétszer játszod ki.'],
 orvvadasz:['Orvvadász',4,'a','+1 lap, +1 akció, +1 pénz. Eldobsz annyi lapot, ahány pakli elfogyott a készletből.'],
 lakoma:['Lakoma',4,'a','Kiselejtezed ezt a lapot, és elveszel egy legfeljebb 5 árút.'],
 liget:['Liget',4,'g','A végén minden teljes 10 lapod után 1 győzelmi pont.'],
 polgarorseg:['Polgárőrség',4,'at','+2 pénz. A többiek 3 lapig eldobnak a kezükből.'],
 hivatalnok:['Hivatalnok',4,'at','Kapsz egy ezüstöt a húzópaklid tetejére. A többiek egy győzelmi lapot a kezükből a paklijuk tetejére tesznek.'],
 kem:['Kém',4,'at','+1 lap, +1 akció. Mindenki felfedi a felső lapját, téged is beleértve. Te döntöd el, melyik marad és melyiket dobják el.'],
 tolvaj:['Tolvaj',4,'at','A többiek felfedik 2 felső lapjukat. Mindenkitől kiselejtezel egy kincset, és ezekből bármennyit elvehetsz.'],
 laboratorium:['Laboratórium',5,'a','+2 lap, +1 akció.'],
 piac:['Piac',5,'a','+1 lap, +1 akció, +1 vásárlás, +1 pénz.'],
 fesztival:['Fesztivál',5,'a','+2 akció, +1 vásárlás, +2 pénz.'],
 tanacsterem:['Tanácsterem',5,'a','+4 lap, +1 vásárlás. A többiek is húznak egy lapot.'],
 konyvtar:['Könyvtár',5,'a','Addig húzol, amíg 7 lap lesz a kezedben. A felhúzott akciókat félreteheted.'],
 banya:['Bánya',5,'a','Kiselejtezel egy kincset a kezedből, és egy legfeljebb 3-mal drágább kincset a kezedbe veszel.'],
 orszem:['Őrszem',5,'a','+1 lap, +1 akció. Megnézed a 2 felső lapodat: mindegyiket kiselejtezed, eldobod vagy visszateszed.'],
 boszorkany:['Boszorkány',5,'at','+2 lap. A többiek kapnak egy-egy átkot.'],
 bandita:['Bandita',5,'at','Kapsz egy aranyat. A többiek felfedik 2 felső lapjukat, és kiselejteznek közülük egy ezüstöt vagy aranyat.'],
 kalandor:['Kalandor',6,'a','Addig fedsz fel lapokat, amíg 2 kincset találsz. Ezeket a kezedbe veszed, a többit eldobod.'],
 kezmuves:['Kézműves',6,'a','Egy legfeljebb 5 árú lapot a kezedbe veszel, majd egy lapot a kezedből a húzópaklid tetejére teszel.']};
const BASE=['rez','ezust','arany','birtok','hercegseg','tartomany','atok'],KINGDOM=Object.keys(C).filter(k=>!BASE.includes(k)),VAL={rez:1,ezust:2,arany:3},PTS={birtok:1,hercegseg:3,tartomany:6,atok:-1};
const SETS={kezdo:['Kezdő','pince piac polgarorseg banya varkok atepites kovacs falu favago muhely'],penz:['Pénzhalmozás','kalandor hivatalnok kancellar kapolna lakoma laboratorium piac banya uzsoras tronterem'],inter:['Interakció','hivatalnok kancellar tanacsterem fesztival konyvtar polgarorseg varkok kem tolvaj falu'],furcsa:['Furcsa','pince kapolna lakoma liget laboratorium tolvaj falu boszorkany favago muhely'],varosi:['Városi','hivatalnok pince fesztival konyvtar piac atepites kovacs tronterem falu favago']};
for(const k in SETS)SETS[k][1]=SETS[k][1].split(' ');
const name=c=>C[c][0],low=c=>C[c][0].toLowerCase(),cost=c=>C[c][1],is=(c,t)=>C[c][2].includes(t);
const count=l=>{const o={};for(const c of l)o[c]=(o[c]||0)+1;return o};
const list=l=>Object.entries(count(l)).map(([c,n])=>(n>1?n+' ':'')+low(c)).join(', ');
const say=(G,i,text)=>{G.log.push({i,text,c:G.cur});G.ln++;if(G.log.length>200)G.log.shift()};
const all=p=>[...p.hand,...p.deck,...p.disc,...p.play,...p.look];
const points=p=>{const l=all(p),n=Math.floor(l.length/10);return l.reduce((s,c)=>s+(c==='liget'?n:PTS[c]||0),0)};
const others=(G,i)=>G.p.map((_,k)=>(i+k)%G.p.length).slice(1);
const empty=G=>Object.values(G.supply).filter(n=>!n).length;

// ---- Alapműveletek ----
function top(G,i){const p=G.p[i];if(!p.deck.length){if(!p.disc.length)return null;p.deck=shuffle(p.disc);p.disc=[]}return p.deck.pop()}
function draw(G,i,n){let k=0;while(k<n){const c=top(G,i);if(!c)break;G.p[i].hand.push(c);k++}return k}
function gain(G,i,c,to='disc'){if(!(G.supply[c]>0))return false;G.supply[c]--;G.p[i][to].push(c);return true}
const pullHand=(p,ix)=>{const out=ix.map(j=>p.hand[j]);p.hand=p.hand.filter((_,j)=>!ix.includes(j));return out};
const push=(G,f,o={})=>G.stack.push({f,...o});
// Kérdés: t: 'hand' (kézből, n: legalább, x: legfeljebb), 'pile' (készletből), 'cards' (felsorolt lapokból), 'yes', 'spy', 'sentry'
function ask(G,i,t,o,done,data={}){
  const a={i,t,done,data,...o};
  if(t==='hand'){a.ok=G.p[i].hand.map((c,j)=>j).filter(j=>!o.kind||is(G.p[i].hand[j],o.kind));if(o.only)a.ok=a.ok.filter(j=>G.p[i].hand[j]===o.only);
    a.n=Math.min(a.n,a.ok.length);a.x=Math.min(a.x,a.ok.length);
    if(!a.x)return push(G,done,{...data,v:[]});
    if(a.n===a.x&&a.ok.length===a.n&&!o.show)return push(G,done,{...data,v:a.ok})}
  if(t==='pile'){a.ok=Object.keys(G.supply).filter(c=>G.supply[c]>0&&cost(c)<=o.max&&(!o.kind||is(c,o.kind)));if(!a.ok.length)return push(G,done,{...data,v:null})}
  if(t==='cards'){a.n=Math.min(a.n,o.cards.length);a.x=Math.min(a.x,o.cards.length);if(!a.x)return push(G,done,{...data,v:[]})}
  G.ask=a;
}
function okAns(G,a,v){
  const set=(l,max)=>Array.isArray(v)&&new Set(v).size===v.length&&v.every(j=>Number.isInteger(j)&&l(j))&&v.length>=a.n&&v.length<=a.x;
  if(a.t==='hand')return set(j=>a.ok.includes(j));
  if(a.t==='pile')return v===null?!!a.opt:a.ok.includes(v);
  if(a.t==='cards')return set(j=>j>=0&&j<a.cards.length);
  if(a.t==='yes')return typeof v==='boolean';
  if(a.t==='spy')return Array.isArray(v)&&v.every(j=>j>=0&&j<a.list.length)&&new Set(v).size===v.length;
  if(a.t==='sentry')return Array.isArray(v?.a)&&v.a.length===a.cards.length&&v.a.every(x=>'sdk'.includes(x)&&x.length===1);
  return false;
}
// Támadás: a várárok magától véd; a többieknél üléssorrendben fut le a művelet
function attack(G,f){const l=others(G,G.cur).filter(i=>{if(!G.p[i].hand.includes('varkok'))return true;say(G,i,'kivédte a támadást várárokkal');return false});for(const i of l.reverse())push(G,f,{i})}
const trash=(G,i,l)=>{if(!l.length)return;G.trash.push(...l);say(G,i,`kiselejtezett: ${list(l)}`)};
const peek=(G,i,n)=>{const p=G.p[i];for(let k=0;k<n;k++){const c=top(G,i);if(!c)break;p.look.push(c)}return p.look};

// ---- Lapok hatása (i mindig a soron lévő játékos) ----
const plus=(c=0,a=0,b=0,m=0)=>(G,i)=>{if(c)draw(G,i,c);G.acts+=a;G.buys+=b;G.coins+=m};
const RUN={
 falu:plus(1,2),favago:plus(0,0,1,2),kovacs:plus(3),laboratorium:plus(2,1),piac:plus(1,1,1,1),fesztival:plus(0,2,1,2),varkok:plus(2),
 kereskedo(G,i){draw(G,i,1);G.acts++;G.merch++},
 pince(G,i){G.acts++;ask(G,i,'hand',{n:0,x:99,m:'Melyik lapokat dobod el? Ugyanannyit húzol.',b:'Eldobom'},'pince2')},
 kapolna(G,i){ask(G,i,'hand',{n:0,x:4,m:'Melyik lapokat selejtezed ki? Legfeljebb 4 lehet.',b:'Kiselejtezem'},'selejt')},
 muhely(G,i){ask(G,i,'pile',{max:4,m:'Válassz egy legfeljebb 4 árú lapot.'},'kap')},
 kancellar(G,i){G.coins+=2;if(G.p[i].deck.length)ask(G,i,'yes',{m:'A húzópaklidat a dobott lapjaid közé teszed?',y:'Igen, átteszem',o:'Nem'},'kancellar2')},
 hirnok(G,i){draw(G,i,1);G.acts++;if(G.p[i].disc.length)ask(G,i,'cards',{cards:[...G.p[i].disc],n:0,x:1,m:'Melyik dobott lapod kerüljön a húzópaklid tetejére?',b:'A pakli tetejére',o:'Egyik sem'},'hirnok2')},
 huberes(G,i){G.coins+=2;const c=top(G,i);if(!c)return;G.p[i].disc.push(c);say(G,i,`eldobta a paklija felső lapját: ${low(c)}`);if(is(c,'a'))ask(G,i,'yes',{m:`Kijátszod ingyen? ${name(c)}: ${C[c][3]}`,y:'Kijátszom',o:'Nem'},'huberes2',{c})},
 atepites(G,i){ask(G,i,'hand',{n:1,x:1,show:1,m:'Melyik lapodat selejtezed ki?',b:'Kiselejtezem'},'atepites2')},
 uzsoras(G,i){if(G.p[i].hand.includes('rez'))ask(G,i,'yes',{m:'Kiselejtezel egy rezet +3 pénzért?',y:'Igen, +3 pénz',o:'Nem'},'uzsoras2')},
 tronterem(G,i){ask(G,i,'hand',{n:0,x:1,kind:'a',m:'Melyik akciót játszod ki kétszer?',b:'Kétszer kijátszom',o:'Egyiket sem'},'tron2')},
 orvvadasz(G,i){draw(G,i,1);G.acts++;G.coins++;const n=empty(G);if(n)ask(G,i,'hand',{n,x:n,m:`${n} elfogyott pakli van, ennyi lapot kell eldobnod.`,b:'Eldobom'},'dob')},
 lakoma(G,i){const p=G.p[i],k=p.play.lastIndexOf('lakoma');if(k>=0){p.play.splice(k,1);trash(G,i,['lakoma'])}ask(G,i,'pile',{max:5,m:'Válassz egy legfeljebb 5 árú lapot.'},'kap')},
 polgarorseg(G){G.coins+=2;attack(G,'polgar2')},
 hivatalnok(G,i){if(gain(G,i,'ezust','deck'))say(G,i,'ezüstöt tett a paklija tetejére');attack(G,'hivatal2')},
 kem(G,i){draw(G,i,1);G.acts++;push(G,'kem2');for(const k of others(G,i))if(G.p[k].hand.includes('varkok'))say(G,k,'kivédte a támadást várárokkal');else peek(G,k,1);peek(G,i,1)},
 tolvaj(G){G.loot=[];push(G,'tolvaj4');attack(G,'tolvaj2')},
 tanacsterem(G,i){draw(G,i,4);G.buys++;for(const k of others(G,i))draw(G,k,1)},
 konyvtar(G){push(G,'konyvtar2')},
 banya(G,i){ask(G,i,'hand',{n:0,x:1,kind:'k',m:'Melyik kincset cseréled jobbra?',b:'Kiselejtezem',o:'Egyiket sem'},'banya2')},
 orszem(G,i){draw(G,i,1);G.acts++;const l=peek(G,i,2);if(l.length)ask(G,i,'sentry',{cards:[...l],m:'Mi legyen a húzópaklid felső lapjaival?',b:'Kész'},'orszem2')},
 boszorkany(G,i){draw(G,i,2);attack(G,'atok2')},
 bandita(G,i){if(gain(G,i,'arany'))say(G,i,'kapott egy aranyat');attack(G,'bandita2')},
 kalandor(G,i){const p=G.p[i];let n=0;while(n<2){const c=top(G,i);if(!c)break;if(is(c,'k')){p.hand.push(c);n++}else p.look.push(c)}p.disc.push(...p.look);p.look=[]},
 kezmuves(G,i){ask(G,i,'pile',{max:5,m:'Melyik legfeljebb 5 árú lapot veszed a kezedbe?'},'kez2')}};
// ---- Folytatások; f.v a válasz, f.i az érintett játékos ----
const OPS={
 play(G,f){const i=G.cur,p=G.p[i];if(f.again)say(G,i,`másodszor is: ${low(f.c)}`);p.st.pl[f.c]=(p.st.pl[f.c]||0)+1;RUN[f.c](G,i)},
 dob(G,f){const i=f.i??G.cur,p=G.p[i],l=pullHand(p,f.v);p.disc.push(...l);if(l.length)say(G,i,`eldobott ${l.length} lapot`)},
 pince2(G,f){OPS.dob(G,f);draw(G,G.cur,f.v.length)},
 selejt(G,f){trash(G,G.cur,pullHand(G.p[G.cur],f.v))},
 kap(G,f){if(f.v&&gain(G,G.cur,f.v,f.to))say(G,G.cur,`elvette: ${low(f.v)}`)},
 kancellar2(G,f){if(!f.v)return;const p=G.p[G.cur];p.disc.push(...p.deck);p.deck=[];say(G,G.cur,'eldobta a húzópakliját')},
 hirnok2(G,f){if(!f.v.length)return;const p=G.p[G.cur];p.deck.push(...p.disc.splice(f.v[0],1));say(G,G.cur,'egy dobott lapot a paklija tetejére tett')},
 huberes2(G,f){const p=G.p[G.cur];if(!f.v)return;p.disc.splice(p.disc.lastIndexOf(f.c),1);p.play.push(f.c);say(G,G.cur,`ingyen kijátszotta: ${low(f.c)}`);push(G,'play',{c:f.c})},
 atepites2(G,f){if(!f.v.length)return;const c=pullHand(G.p[G.cur],f.v)[0];trash(G,G.cur,[c]);ask(G,G.cur,'pile',{max:cost(c)+2,m:`Válassz egy legfeljebb ${cost(c)+2} árú lapot.`},'kap')},
 uzsoras2(G,f){if(!f.v)return;const p=G.p[G.cur];trash(G,G.cur,pullHand(p,[p.hand.indexOf('rez')]));G.coins+=3},
 tron2(G,f){if(!f.v.length)return;const p=G.p[G.cur],c=pullHand(p,f.v)[0];p.play.push(c);say(G,G.cur,`kétszer játssza ki: ${low(c)}`);push(G,'play',{c,again:1});push(G,'play',{c})},
 polgar2(G,f){const n=G.p[f.i].hand.length-3;if(n>0)ask(G,f.i,'hand',{n,x:n,m:`Polgárőrség: dobj el ${n} lapot, hogy 3 maradjon.`,b:'Eldobom'},'dob',{i:f.i})},
 hivatal2(G,f){const p=G.p[f.i],k=[...new Set(p.hand.filter(c=>is(c,'g')))];if(!k.length)return say(G,f.i,'megmutatta, hogy nincs győzelmi lapja');
  if(k.length===1)return push(G,'hivatal3',{i:f.i,v:[p.hand.indexOf(k[0])]});ask(G,f.i,'hand',{n:1,x:1,kind:'g',m:'Hivatalnok: melyik győzelmi lapodat teszed a húzópaklid tetejére?',b:'A pakli tetejére'},'hivatal3',{i:f.i})},
 hivatal3(G,f){const p=G.p[f.i],c=pullHand(p,f.v)[0];p.deck.push(c);say(G,f.i,`a paklija tetejére tette: ${low(c)}`)},
 kem2(G){const l=[G.cur,...others(G,G.cur)].filter(i=>G.p[i].look.length).map(i=>({i,c:G.p[i].look[0]}));if(!l.length)return;say(G,G.cur,`kémje ezeket látta: ${l.map(x=>`${G.p[x.i].name}: ${low(x.c)}`).join(', ')}`);ask(G,G.cur,'spy',{list:l,m:'Jelöld meg, melyik lapot kell eldobni. A többi visszakerül a pakli tetejére.',b:'Kész'},'kem3',{list:l})},
 kem3(G,f){f.list.forEach((x,j)=>{const p=G.p[x.i],c=p.look.pop();if(f.v.includes(j)){p.disc.push(c);say(G,x.i,`eldobta: ${low(c)}`)}else p.deck.push(c)})},
 tolvaj2(G,f){const p=G.p[f.i],l=peek(G,f.i,2);if(l.length)say(G,f.i,`felfedte: ${list(l)}`);const k=[...new Set(l.filter(c=>is(c,'k')))];
  if(k.length>1)ask(G,G.cur,'cards',{cards:k,n:1,x:1,m:`Melyik kincsét veszíti el ${p.name}?`,b:'Ezt'},'tolvaj3',{i:f.i,k});else push(G,'tolvaj3',{i:f.i,k,v:k.length?[0]:[]})},
 tolvaj3(G,f){const p=G.p[f.i];if(f.v.length){const c=f.k[f.v[0]];p.look.splice(p.look.indexOf(c),1);trash(G,f.i,[c]);G.loot.push(c)}p.disc.push(...p.look);p.look=[]},
 tolvaj4(G){const l=G.loot;G.loot=null;if(l.length)ask(G,G.cur,'cards',{cards:l,n:0,x:l.length,m:'Melyik elvett kincset tartod meg?',b:'Megtartom',o:'Egyiket sem'},'tolvaj5',{l})},
 tolvaj5(G,f){const k=f.v.map(j=>f.l[j]);for(const c of k){G.trash.splice(G.trash.lastIndexOf(c),1);G.p[G.cur].disc.push(c)}if(k.length)say(G,G.cur,`megszerezte: ${list(k)}`)},
 konyvtar2(G){const i=G.cur,p=G.p[i];while(p.hand.length<7){const c=top(G,i);if(!c)break;if(is(c,'a')){p.look.push(c);return ask(G,i,'yes',{m:`Ezt húztad: ${name(c)}. A kezedbe veszed?`,y:'Kézbe veszem',o:'Félreteszem',c},'konyvtar3')}p.hand.push(c)}p.disc.push(...p.look);p.look=[]},
 konyvtar3(G,f){const p=G.p[G.cur];if(f.v)p.hand.push(p.look.pop());push(G,'konyvtar2')},
 banya2(G,f){if(!f.v.length)return;const c=pullHand(G.p[G.cur],f.v)[0];trash(G,G.cur,[c]);ask(G,G.cur,'pile',{max:cost(c)+3,kind:'k',m:'Melyik kincset veszed a kezedbe?'},'kap',{to:'hand'})},
 orszem2(G,f){const p=G.p[G.cur],l=p.look;p.look=[];const by=x=>l.filter((_,j)=>f.v.a[j]===x),k=by('k');trash(G,G.cur,by('s'));p.disc.push(...by('d'));if(by('d').length)say(G,G.cur,`eldobta: ${list(by('d'))}`);if(f.v.swap)k.reverse();p.deck.push(...k)},
 atok2(G,f){if(gain(G,f.i,'atok')){say(G,f.i,'kapott egy átkot');const s=G.p[G.cur].st;s.cu=(s.cu||0)+1}},
 bandita2(G,f){const p=G.p[f.i],l=peek(G,f.i,2);if(l.length)say(G,f.i,`felfedte: ${list(l)}`);const c=l.includes('ezust')?'ezust':l.includes('arany')?'arany':null;if(c){p.look.splice(p.look.indexOf(c),1);trash(G,f.i,[c])}p.disc.push(...p.look);p.look=[]},
 kez2(G,f){if(f.v){gain(G,G.cur,f.v,'hand');say(G,G.cur,`a kezébe vette: ${low(f.v)}`)}ask(G,G.cur,'hand',{n:1,x:1,show:1,m:'Melyik lapodat teszed a húzópaklid tetejére?',b:'A pakli tetejére'},'kez3')},
 kez3(G,f){const p=G.p[G.cur];p.deck.push(...pullHand(p,f.v))}};

// ---- Menet ----
function newGame(seats,o={}){ // seats: [{name,id}], 2-6 játékos; o: {kit,own,open,pts,first}
  const n=seats.length,big=n>4,own=(o.own||[]).filter(k=>KINGDOM.includes(k));
  const kingdom=(o.kit==='sajat'&&own.length===10?[...own]:SETS[o.kit]?[...SETS[o.kit][1]]:shuffle([...KINGDOM]).slice(0,10)).sort((a,b)=>cost(a)-cost(b)||name(a).localeCompare(name(b),'hu'));
  const vp=n===2?8:12,G={v:1,p:[],kingdom,supply:{rez:(big?120:60)-7*n,ezust:big?80:40,arany:big?60:30,birtok:vp,hercegseg:vp,tartomany:big?3*n:vp,atok:10*(n-1)},trash:[],stack:[],ask:null,cur:0,turn:0,phase:'act',acts:1,buys:1,coins:0,merch:0,open:!!o.open,pts:!!o.pts,log:[],ln:0,n:0,hist:[],round:1};
  for(const k of kingdom)G.supply[k]=is(k,'g')?vp:10;
  for(const s of seats){const p={name:s.name,bot:!!s.bot,...(s.id?{id:s.id}:{}),hand:[],deck:shuffle([...Array(7).fill('rez'),...Array(3).fill('birtok')]),disc:[],play:[],look:[],turns:0,st:{pl:{},max:0}};G.p.push(p)}
  G.p.forEach((_,i)=>draw(G,i,5));G.cur=G.first=o.first>=0&&o.first<n?o.first:rnd(n);settle(G);return G;
}
function settle(G){ // lefuttatja a hátralévő lépéseket a következő döntésig
  while(G.stack.length&&!G.ask){const f=G.stack.pop();OPS[f.f](G,f)}
  if(!G.ask&&G.phase==='act'&&(!G.acts||!G.p[G.cur].hand.some(c=>is(c,'a'))))toBuy(G);
  G.turn=G.ask?G.ask.i:G.cur;
}
function toBuy(G){ // a vásárlás elején minden kincs magától lekerül
  const p=G.p[G.cur],k=p.hand.filter(c=>is(c,'k'));p.hand=p.hand.filter(c=>!is(c,'k'));p.play.push(...k);
  G.coins+=k.reduce((s,c)=>s+VAL[c],0)+(k.includes('ezust')?G.merch:0);G.phase='buy';p.st.max=Math.max(p.st.max,G.coins);
}
function endTurn(G){
  const p=G.p[G.cur];p.disc.push(...p.hand,...p.play);p.hand=[];p.play=[];p.turns++;draw(G,G.cur,5);G.hist.push(G.p.map(points));
  Object.assign(G,{acts:1,buys:1,coins:0,merch:0});
  if(!G.supply.tartomany||empty(G)>=(G.p.length>4?4:3)){G.phase='over';G.p.forEach(q=>q.score=points(q));return}
  G.cur=(G.cur+1)%G.p.length;if(G.cur===G.first)G.round++;G.phase='act';
}
// m: {a:'play',h} | {a:'shop'} | {a:'buy',c} | {a:'end'} | {a:'ans',v}
function move(G,m){
  if(G.phase==='over')return false;const p=G.p[G.cur];
  if(m.a==='ans'){const a=G.ask;if(!a||!okAns(G,a,m.v))return false;G.ask=null;push(G,a.done,{...a.data,v:m.v})}
  else if(G.ask)return false;
  else if(m.a==='play'){const c=p.hand[m.h];if(G.phase!=='act'||!G.acts||!c||!is(c,'a'))return false;G.acts--;p.play.push(...pullHand(p,[m.h]));say(G,G.cur,`kijátszotta: ${low(c)}`);push(G,'play',{c})}
  else if(m.a==='shop'){if(G.phase!=='act')return false;toBuy(G)}
  else if(m.a==='buy'){if(G.phase!=='buy'||!G.buys||!(G.supply[m.c]>0)||cost(m.c)>G.coins)return false;G.coins-=cost(m.c);G.buys--;gain(G,G.cur,m.c);say(G,G.cur,`megvette: ${low(m.c)}`);if(!G.buys)endTurn(G)}
  else if(m.a==='end'){say(G,G.cur,'befejezte a körét');endTurn(G)}
  else return false;
  G.n++;settle(G);return true;
}
// Kiesett játékos helyett: a körét átugorja, a kötelező döntésben a legkevésbé fájó választ adja
function botMove(G){
  const a=G.ask;if(!a)return move(G,{a:'end'});
  const p=G.p[a.i],w=c=>(is(c,'x')?-3:is(c,'g')&&!is(c,'a')?-2:0)+cost(c),v={hand:()=>[...a.ok].sort((x,y)=>w(p.hand[x])-w(p.hand[y])).slice(0,a.n),pile:()=>a.opt?null:[...a.ok].sort((x,y)=>cost(y)-cost(x))[0],cards:()=>a.cards.map((_,j)=>j).slice(0,a.n),yes:()=>false,spy:()=>[],sentry:()=>({a:a.cards.map(()=>'k')})}[a.t]();
  return move(G,{a:'ans',v});
}
function winners(G){const m=Math.max(...G.p.map(p=>p.score)),l=G.p.map((_,i)=>i).filter(i=>G.p[i].score===m),t=Math.min(...l.map(i=>G.p[i].turns));return l.filter(i=>G.p[i].turns===t)}
root.Game={C,BASE,KINGDOM,SETS,VAL,name,low,cost,is,count,all,points,empty,newGame,move,botMove,winners,okAns};
})(typeof window==='undefined'?globalThis:window);
