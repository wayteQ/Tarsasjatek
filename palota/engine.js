// Játékszabályok és robotok. Nincs benne megjelenítés; a G állapot sima JSON.
(function(root){
const TYPES=['Pavilon','Szeráj','Árkád','Palota','Kert','Torony'],NUM=[7,7,9,9,11,11];
const DX=[0,1,0,-1],DY=[-1,0,1,0]; // É K D Ny; a fal bitjei ugyanebben a sorrendben 1 2 4 8
const rnd=n=>Math.floor(Math.random()*n);
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const sum=a=>a.reduce((x,y)=>x+y,0);
const key=(x,y)=>x+','+y,xy=k=>k.split(',').map(Number);

// Az eredeti 54 lapka típusonként: "ár+falak", a falak: N fent, E jobbra, S lent, W balra.
const TILES=['2NEW 3SW 4ES 5NW 6N 7E 8','3ESW 4NE 5SW 6ES 7W 8S 9','4NES 5NW 6SW 6NE 7ES 8E 8N 9 10','5NSW 6ES 7NE 7SW 8NW 9W 9S 10 11','6ESW 7NSW 8NE 8SW 8NW 9E 10W 10 10N 11 12S','7NEW 8NES 9NW 9NE 9ES 10W 11N 11S 11 12 13E'];
function makeTiles(){
  const out=[];let id=1;
  TILES.forEach((r,t)=>r.split(' ').forEach(x=>out.push({id:id++,t,cost:parseInt(x),w:[...'NESW'].reduce((a,c,i)=>a|(x.includes(c)?1<<i:0),0)})));
  return out;
}

// ---- Palota ----
const nb=(b,x,y,d)=>b[key(x+DX[d],y+DY[d])];
function holes(b){
  const ks=Object.keys(b).map(xy),xs=ks.map(k=>k[0]),ys=ks.map(k=>k[1]);
  const x0=Math.min(...xs)-1,x1=Math.max(...xs)+1,y0=Math.min(...ys)-1,y1=Math.max(...ys)+1;
  const seen=new Set([key(x0,y0)]),q=[[x0,y0]];
  while(q.length){const [x,y]=q.pop();for(let d=0;d<4;d++){const X=x+DX[d],Y=y+DY[d],k=key(X,Y);
    if(X<x0||X>x1||Y<y0||Y>y1||b[k]||seen.has(k))continue;seen.add(k);q.push([X,Y])}}
  return seen.size+ks.length<(x1-x0+1)*(y1-y0+1);
}
function valid(b){
  for(const k in b){const [x,y]=xy(k);for(let d=1;d<3;d++){const n=nb(b,x,y,d);
    if(n&&!!(b[k].w>>d&1)!==!!(n.w>>(d+2)%4&1))return false}}
  const seen=new Set(['0,0']),q=['0,0'];
  while(q.length){const k=q.pop(),[x,y]=xy(k);for(let d=0;d<4;d++){const K=key(x+DX[d],y+DY[d]);
    if(b[K]&&!(b[k].w>>d&1)&&!seen.has(K)){seen.add(K);q.push(K)}}}
  return seen.size===Object.keys(b).length&&!holes(b);
}
const put=(b,k,t)=>({...b,[k]:t}),cut=(b,k)=>{const c={...b};delete c[k];return c};
function spots(b,t){
  const c=new Set();
  for(const k in b){const [x,y]=xy(k);for(let d=0;d<4;d++){const K=key(x+DX[d],y+DY[d]);if(!b[K]&&!(b[k].w>>d&1)&&!(t.w>>(d+2)%4&1))c.add(K)}}
  return[...c].filter(k=>valid(put(b,k,t)));
}
const swaps=(b,t)=>Object.keys(b).filter(k=>k!=='0,0'&&valid(put(b,k,t)));
const canRemove=(b,k)=>k!=='0,0'&&!!b[k]&&valid(cut(b,k));
// Leghosszabb összefüggő külső fal: a falszakaszok gráfjában a leghosszabb él-ismétlés nélküli út
function wall(b){
  const adj={};let id=0;
  const add=(p,q)=>{const e=id++;(adj[p]=adj[p]||[]).push([q,e]);(adj[q]=adj[q]||[]).push([p,e])};
  for(const k in b){const [x,y]=xy(k),w=b[k].w;
    if(w&1&&!nb(b,x,y,0))add(key(x,y),key(x+1,y));
    if(w&2&&!nb(b,x,y,1))add(key(x+1,y),key(x+1,y+1));
    if(w&4&&!nb(b,x,y,2))add(key(x,y+1),key(x+1,y+1));
    if(w&8&&!nb(b,x,y,3))add(key(x,y),key(x,y+1))}
  let best=0;const used=new Uint8Array(id);
  const go=(v,n)=>{if(n>best)best=n;for(const [q,e] of adj[v])if(!used[e]){used[e]=1;go(q,n+1);used[e]=0}};
  const done=new Set();
  for(const s in adj){if(done.has(s))continue;
    const comp=[s];done.add(s);for(let i=0;i<comp.length;i++)for(const [q] of adj[comp[i]])if(!done.has(q)){done.add(q);comp.push(q)}
    const ends=comp.filter(v=>adj[v].length%2),from=ends.length?ends:comp;from.forEach(v=>go(v,0))}
  return best;
}

// ---- Pontozás ----
const counts=p=>{const c=p.extra?[...p.extra]:[0,0,0,0,0,0];for(const k in p.b)if(p.b[k].t>=0)c[p.b[k].t]++;return c};
function share(r,t,cs){ // r: 0..2 értékelés, cs: darabszámok játékosonként
  const pl=[16,8,1].slice(2-r).map(v=>v+t);
  return cs.map(c=>{if(!c)return 0;const hi=cs.filter(x=>x>c).length,eq=cs.filter(x=>x===c).length;return Math.floor(sum(pl.slice(hi,hi+eq))/eq)});
}
function scoring(G,r){
  const cs=G.p.map(counts),rows=TYPES.map((_,t)=>share(r,t,cs.map(c=>c[t]))),w=G.p.map(p=>p.dirk?0:wall(p.b));
  G.p.forEach((p,i)=>p.score+=sum(rows.map(x=>x[i]))+w[i]);
  G.sc.push({r,cs,rows,w});G.done=r+1;
}

// ---- Menet ----
function newGame(seats,level){ // seats: [{name,bot}], 2-6 játékos
  const two=seats.length===2;
  const G={v:1,level,p:[],bag:shuffle(makeTiles()),deck:[],disc:[],shop:[],coins:[],turn:0,phase:'act',bought:[],sc:[],done:0,log:[],fin:null,round:1};
  let id=1;for(let c=0;c<4;c++)for(let v=1;v<=9;v++)for(let k=0;k<(two?2:3);k++)G.deck.push({id:id++,c,v});
  shuffle(G.deck);
  for(const s of seats)G.p.push({name:s.name,bot:!!s.bot,...(s.id?{id:s.id}:{}),b:{'0,0':{id:0,t:-1,w:0}},res:[],hand:[],score:0});
  for(const p of G.p)while(sum(p.hand.map(c=>c.v))<20)p.hand.push(G.deck.pop());
  let s=0;G.p.forEach((p,i)=>{const q=G.p[s],a=p.hand.length-q.hand.length;if(a<0||a===0&&sum(p.hand.map(c=>c.v))<sum(q.hand.map(c=>c.v)))s=i});G.turn=G.first=s;
  if(two)G.p.push({name:'Dirk',dirk:true,b:{},extra:[0,0,0,0,0,0],res:[],hand:[],score:0});
  dirkGets(G,6);
  for(let i=0;i<4;i++){G.shop.push(G.bag.pop());G.coins.push(G.deck.pop())}
  // értékelőlapok: öt kupac, fentről a másodikba és a negyedikbe (a pakli teteje a tömb vége)
  const n=G.deck.length,h=n/5,at=j=>n-Math.floor(h*j+Math.random()*h);
  const a=at(1),b=at(3);G.deck.splice(a,0,{s:1});G.deck.splice(b,0,{s:2});
  return G;
}
function dirkGets(G,n){const d=G.p.find(p=>p.dirk);if(d)while(n-->0&&G.bag.length)d.extra[G.bag.pop().t]++}
const say=(G,i,text)=>{G.log.push({i,text});G.ln=(G.ln||0)+1;if(G.log.length>120)G.log.shift()};
function draw(G){
  for(;;){
    if(!G.deck.length){if(!G.disc.length)return null;G.deck=shuffle(G.disc);G.disc=[]}
    const c=G.deck.pop();if(!c.s)return c;
    scoring(G,c.s-1);dirkGets(G,c.s===1?6:Math.floor(G.bag.length/3));
  }
}
function endTurn(G){
  let short=false;
  for(let i=0;i<4;i++)if(!G.shop[i]){if(G.bag.length)G.shop[i]=G.bag.pop();else short=true}
  if(short)return finale(G);
  // Ha a lapkák már majdnem elfogytak, de az értékelőlap még a pakliban van, most kerül elő
  const lim=[14,5][G.done];if(lim!==undefined&&G.bag.length<=lim){const i=G.deck.findIndex(c=>c.s===G.done+1);if(i>=0){G.forced=(G.forced||0)+1;G.deck.splice(i,1);const r=G.done;scoring(G,r);dirkGets(G,r?Math.floor(G.bag.length/3):6)}}
  for(let i=0;i<4;i++)if(!G.coins[i])G.coins[i]=draw(G);
  do{G.turn=(G.turn+1)%G.p.length;if(G.turn===G.first)G.round++}while(G.p[G.turn].dirk);
  G.phase='act';
}
function finale(G){
  G.fin=G.p.map(()=>[]);
  // Összesítő a megjelenítéshez: színenként a maradék lapka, a játékosok pénze és hogy ki kapja (-1: senki)
  G.last=G.shop.map((t,c)=>{const m=G.p.map(p=>p.dirk?null:sum(p.hand.filter(x=>x.c===c).map(x=>x.v))),top=Math.max(...m);
    return{t:t||null,m,win:t&&top&&m.filter(x=>x===top).length===1?m.indexOf(top):-1}});
  G.shop.forEach((t,c)=>{if(!t)return;const m=G.p.map(p=>sum(p.hand.filter(x=>x.c===c).map(x=>x.v))),top=Math.max(...m);
    if(top&&m.filter(x=>x===top).length===1){const i=m.indexOf(top);G.fin[i].push(t);G.shop[c]=null;say(G,i,`megkapja a maradék lapkát: ${TYPES[t.t].toLowerCase()}`)}});
  nextFin(G);
}
function nextFin(G){
  const i=G.fin.findIndex(a=>a.length);
  if(i<0){scoring(G,2);G.phase='over';return}
  G.turn=i;G.bought=G.fin[i];G.fin[i]=[];G.phase='place';
}
const after=G=>{if(G.bought.length)G.phase='place';else if(G.fin)nextFin(G);else endTurn(G)};

const takeOk=(G,ix)=>ix.length>0&&ix.every(i=>G.coins[i])&&(ix.length===1||sum(ix.map(i=>G.coins[i].v))<=5);
function take(G,ix){
  if(G.phase!=='act'||!takeOk(G,ix))return false;
  const p=G.p[G.turn],cs=ix.map(i=>G.coins[i]);ix.forEach(i=>G.coins[i]=null);cs.forEach(c=>c.k=1);p.hand.push(...cs); // k: nyíltan felvett pénz, a többiek is látták
 
  say(G,G.turn,`pénzt vett fel: ${cs.map(c=>c.v).join(' + ')}`);after(G);return true;
}
function buy(G,s,ids){
  const p=G.p[G.turn],t=G.shop[s],cs=p.hand.filter(c=>ids.includes(c.id)),pay=sum(cs.map(c=>c.v));
  if(G.phase!=='act'||!t||cs.length!==ids.length||cs.some(c=>c.c!==s)||pay<t.cost)return false;
  p.hand=p.hand.filter(c=>!ids.includes(c.id));cs.forEach(c=>delete c.k);G.disc.push(...cs);G.shop[s]=null;G.bought.push(t);
  p.buys=(p.buys||0)+1;if(pay===t.cost)p.exact=(p.exact||0)+1; // a visszatekintéshez
  say(G,G.turn,`megvette: ${TYPES[t.t].toLowerCase()} (${t.cost})${pay===t.cost?', pontosan fizetett':''}`);
  if(pay>t.cost)after(G);return true;
}
function skip(G){if(G.phase!=='act'||!(G.bought.length||!G.coins.some(Boolean)))return false;after(G);return true}
function place(G,i,k){ // k: mező, 'res' = tartalék, 'dirk' = Dirknek adja
  const p=G.p[G.turn],t=G.bought[i];if(G.phase!=='place'||!t)return false;
  if(k==='res')p.res.push(t);
  else if(k==='dirk'){const d=G.p.find(q=>q.dirk);if(!d)return false;d.extra[t.t]++}
  else{if(p.b[k]||!spots(p.b,t).includes(k))return false;p.b[k]=t}
  G.bought.splice(i,1);if(!G.bought.length)after(G);return true;
}
function build(G,i,k){ // tartalékból a palotába, foglalt mezőnél csere
  const p=G.p[G.turn],t=p.res[i];if(G.phase!=='act'||!t||k==='0,0')return false;
  const old=p.b[k];if(old?!swaps(p.b,t).includes(k):!spots(p.b,t).includes(k))return false;
  p.b[k]=t;p.res.splice(i,1);if(old)p.res.push(old);
  say(G,G.turn,old?'kicserélt egy lapkát':`átépített: ${TYPES[t.t].toLowerCase()}`);after(G);return true;
}
function store(G,k){
  const p=G.p[G.turn];if(G.phase!=='act'||!canRemove(p.b,k))return false;
  p.res.push(p.b[k]);delete p.b[k];say(G,G.turn,'tartalékba tett egy lapkát');after(G);return true;
}

// ---- Fizetés: a legkisebb túlfizetés, azon belül a legtöbb lap ----
function payment(hand,c,cost){
  const h=hand.filter(x=>x.c===c).sort((a,b)=>a.v-b.v);let dp=new Map([[0,[]]]);
  for(const x of h){const n=new Map(dp);for(const [s,l] of dp)if(s<cost){const S=s+x.v,o=n.get(S);if(!o||o.length<l.length+1)n.set(S,[...l,x])}dp=n}
  let best=null;for(const [s,l] of dp)if(s>=cost&&(!best||s<best.s))best={s,ids:l.map(x=>x.id)};
  return best;
}

// ---- Robotok ----
function typeVal(G,me,t){
  const cs=G.p.map(p=>counts(p)[t]);let best=0;
  const f=n=>{const c=[...cs];c[me]+=n;let v=0;for(let r=G.done;r<3;r++){const s=share(r,t,c);v+=s[me]-.3*Math.max(...s.filter((_,i)=>i!==me))}return v},now=f(0);
  for(let n=1;n<=3;n++)best=Math.max(best,(f(n)-now)/n*(1-.08*(n-1)));
  return best+1;
}
function front(b){let n=0;const s=new Set();for(const k in b){const [x,y]=xy(k);for(let d=0;d<4;d++)if(!(b[k].w>>d&1)&&!nb(b,x,y,d))s.add(key(x+DX[d],y+DY[d]))}for(const k of s)n++;return n}
function bestSpot(G,b,t){
  const w0=wall(b);let best=null;
  for(const k of spots(b,t)){const B=put(b,k,t),f=front(B),v=(wall(B)-w0)*(3-G.done)+(f<3?f*3-9:0)+Math.min(f,9)*.25*(G.bag.length>6);if(!best||v>best.v)best={k,v,w:wall(B)-w0}}
  return best;
}
function botMove(G){
  const me=G.turn,p=G.p[me],easy=G.level==='easy';
  if(G.phase==='place'){
    let pick=null;
    G.bought.forEach((t,i)=>{const s=bestSpot(G,p.b,t);if(s&&(!pick||s.v>pick.v))pick={i,...s}});
    return pick?place(G,pick.i,pick.k):place(G,0,'res');
  }
  const noise=()=>easy?Math.random()*14:Math.random()*.3,late=G.bag.length<G.p.length*3,mw=late?.2:.5,opts=[];
  const tv=TYPES.map((_,t)=>typeVal(G,me,t));
  const worth=t=>{const s=bestSpot(G,p.b,t);return s?tv[t.t]+s.w*(3-G.done)*.9:tv[t.t]*.3};
  const W=G.shop.map(t=>t?worth(t):0);
  G.shop.forEach((t,s)=>{if(!t)return;const pay=payment(p.hand,s,t.cost);if(!pay)return;
    opts.push({v:W[s]-mw*pay.s+(pay.s===t.cost&&!easy?8:0)+noise(),f:()=>buy(G,s,pay.ids)})});
  const take1=ix=>{const cs=ix.map(i=>G.coins[i]),h=[...p.hand,...cs];let plan=0;
    if(!easy)G.shop.forEach((t,s)=>{if(!t)return;const a=payment(p.hand,s,t.cost),b=payment(h,s,t.cost);if(b&&(!a||b.s<a.s))plan=Math.max(plan,(W[s]-mw*b.s)*.25*(a?.3:1)+(b.s===t.cost?2.5:0))});
    opts.push({v:mw*sum(cs.map(c=>c.v))+(ix.length-1)*.8+plan+noise(),f:()=>take(G,ix)})};
  for(let m=1;m<16;m++){const ix=[0,1,2,3].filter(i=>m>>i&1);if(takeOk(G,ix))take1(ix)}
  p.res.forEach((t,i)=>{const s=bestSpot(G,p.b,t);if(s)opts.push({v:tv[t.t]+s.w*(3-G.done)*.9+noise(),f:()=>build(G,i,s.k)})});
  if(!opts.length)return skip(G);
  opts.sort((a,b)=>b.v-a.v);return opts[0].f();
}
root.Game={TYPES,NUM,makeTiles,newGame,take,takeOk,buy,skip,place,build,store,payment,botMove,spots,swaps,canRemove,wall,valid,counts,share,sum,key,xy,put,cut};
})(typeof window==='undefined'?globalThis:window);
