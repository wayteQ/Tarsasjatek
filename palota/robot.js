// A Palotaépítő nehéz robotja. Minden lépésjelöltre sok lehetséges folytatást játszik végig gondolatban, és azt választja,
// amelyikkel a legtöbbször nyer. Csak azt használja, amit egy figyelmes játékos is tudhat: megjegyzi, ki milyen pénzt vett fel,
// de a paklik sorrendjét, az értékelés idejét és a kezdőpénzeket véletlenszerűen sorsolja.
(function(root){
const E=root.Game,rnd=n=>Math.random()*n|0,mix=a=>{for(let i=a.length-1;i>0;i--){const j=rnd(i+1),t=a[i];a[i]=a[j];a[j]=t}return a};
const TT=[],TC=[],TW=[];E.makeTiles().forEach(t=>{TT[t.id]=t.t;TC[t.id]=t.cost;TW[t.id]=t.w});
// ---- Palota 32×32-es rácson, a szökőkút 16,16-nál; mező: 0 üres, 16|falak ----
const D4=[-32,1,32,-1],O=16*32+16,at=(x,y)=>(y+16)*32+x+16,low=b=>31-Math.clz32(b&-b);
const seen=new Int32Array(1024);let stamp=0;const Q=new Int16Array(1024);
function outside(g,c,box){ // eljut-e az üres mező a palota széléig
  if(seen[c]===stamp)return true;let n=0;Q[n++]=c;const loc=++stamp;seen[c]=loc;
  while(n){const k=Q[--n],x=k&31,y=k>>5;if(x<=box[0]||x>=box[1]||y<=box[2]||y>=box[3])return true;
    for(let d=0;d<4;d++){const q=k+D4[d];if(!g[q]&&seen[q]!==loc){seen[q]=loc;Q[n++]=q}}}
  return false;
}
function fits(g,c,w,box){
  let open=0;for(let d=0;d<4;d++){const n=g[c+D4[d]];if(n){const a=w>>d&1;if(a!==(n>>(d+2)%4&1))return false;if(!a)open=1}}
  if(!open)return false;
  let prev=0,parts=0,first=0; // ha a szomszédos üres mezők egy darabban vannak, nem keletkezhet lyuk
  for(let d=0;d<4;d++){const a=!g[c+D4[d]];if(!a){prev=0;continue}const corner=!g[c+D4[d]+D4[(d+3)%4]];if(d===0)first=1;if(!(prev&&corner))parts++;prev=1}
  if(parts>1&&first&&prev&&!g[c+D4[0]+D4[3]])parts--;
  if(parts<2)return true;
  g[c]=16;let ok=true;for(let d=0;d<4&&ok;d++)if(!g[c+D4[d]])ok=outside(g,c+D4[d],box);g[c]=0;return ok;
}
// Leghosszabb fal. Ha egy darabon legfeljebb két páratlan csúcs van, egy vonallal bejárható; különben kipróbálja.
const AD=new Int16Array(33*33*4),AE=new Int16Array(33*33*4),DG=new Uint8Array(33*33),MK=new Uint8Array(33*33),US=new Uint8Array(300);let dfs=0,cap=0;
function go(v,n){if(n>dfs)dfs=n;if(dfs===cap||++steps>4000)return;for(let i=v*4,e=i+DG[v];i<e;i++)if(!US[AE[i]]){US[AE[i]]=1;go(AD[i],n+1);US[AE[i]]=0}}
let steps=0;
function wall(g,cl){
  const vs=[];let ne=0;const add=(p,q)=>{if(!DG[p])vs.push(p);AD[p*4+DG[p]]=q;AE[p*4+DG[p]++]=ne;if(!DG[q])vs.push(q);AD[q*4+DG[q]]=p;AE[q*4+DG[q]++]=ne;ne++};
  for(const c of cl){const w=g[c],v=(c>>5)*33+(c&31);if(w&1&&!g[c-32])add(v,v+1);if(w&2&&!g[c+1])add(v+1,v+34);if(w&4&&!g[c+32])add(v+33,v+34);if(w&8&&!g[c-1])add(v,v+33)}
  let best=0;
  for(const s of vs){if(MK[s])continue;const co=[s];MK[s]=1;let dg=0;for(let i=0;i<co.length;i++){const v=co[i];dg+=DG[v];for(let j=v*4,e=j+DG[v];j<e;j++)if(!MK[AD[j]]){MK[AD[j]]=1;co.push(AD[j])}}
    const ed=dg/2;if(ed<=best)continue;const od=co.filter(v=>DG[v]&1);
    if(od.length<3)best=ed;else{dfs=0;cap=ed-(od.length-2)/2;steps=0;for(const v of od){if(dfs===cap)break;go(v,0)}if(dfs>best)best=dfs}}
  for(const v of vs){DG[v]=0;MK[v]=0}return best;
}
const mkPal=(g,cl)=>{let a=31,b=0,c=31,d=0;for(const k of cl){const x=k&31,y=k>>5;if(x<a)a=x;if(x>b)b=x;if(y<c)c=y;if(y>d)d=y}return{g,cl,w:wall(g,cl),box:[a-1,b+1,c-1,d+1],ca:[]}};
const addTo=(pl,c,w)=>{const g=pl.g.slice();g[c]=16|w;return mkPal(g,[...pl.cl,c])};
const fs=new Int32Array(1024);let fst=0;
function front(g,cl){let n=0;fst++;for(const c of cl)for(let d=0;d<4;d++)if(!(g[c]>>d&1)){const q=c+D4[d];if(!g[q]&&fs[q]!==fst){fs[q]=fst;n++}}return n}
// Hová érdemes tenni egy adott falú lapkát: [{c,v,dw}] a legjobb elöl; a palotához megjegyzi
function spots(pl,w,left){
  const i=w*4+left;if(pl.ca[i])return pl.ca[i];const o=[],g=pl.g,ck=++stamp;const cs=[];
  for(const c of pl.cl)for(let d=0;d<4;d++)if(!(g[c]>>d&1)&&!(w>>(d+2)%4&1)){const q=c+D4[d];if(!g[q]&&!cs.includes(q))cs.push(q)}
  for(const c of cs){if(!fits(g,c,w,pl.box))continue;g[c]=16|w;const cl=[...pl.cl,c],f=front(g,cl),dw=wall(g,cl)-pl.w;g[c]=0;
    o.push({c,dw,v:dw*left+(f<3?(f-3)*P.zar:0)+Math.min(f,9)*P.nyit*(left>1?1:.4)})}
  return pl.ca[i]=o.sort((a,b)=>b.v-a.v);
}
// ---- Súlyok ----
const P={zar:3,nyit:.25,fal:.9,penz:.5,veg:.2,pont:8,terv:.25,terv2:.3,cel:2.5,tobb:.8,res:.3,elvesz:.3};
// ---- Gyors állapot ----
const SH=[[1],[8,1],[16,8,1]];
function share(r,t,cs,me,o){ // a me játékos pontja mínusz elvesz × a legjobb másiké
  let mine=0,top=0;for(let i=0;i<cs.length;i++){const c=cs[i];if(!c)continue;let hi=0,eq=0;for(const x of cs)x>c?hi++:x===c&&eq++;if(hi>r)continue;let s=0;for(let k=hi;k<hi+eq&&k<=r;k++)s+=SH[r][k]+t;s=s/eq|0;if(o)o[i]+=s;if(i===me)mine=s;else if(s>top)top=s}
  return mine-P.elvesz*top;
}
function typeVal(S,me,t){
  const k=me*6+t;if(S.tv[k]>-99)return S.tv[k];const c=[];for(let i=0;i<S.N;i++)c.push(S.cnt[i*6+t]);
  let now=0,best=0;for(let n=0;n<4;n++){let v=0;for(let r=S.done;r<3;r++)v+=share(r,t,c,me);if(!n)now=v;else best=Math.max(best,(v-now)/n*(1-.08*(n-1)));c[me]++}
  return S.tv[k]=best+1;
}
const own=(S,i,t,n)=>{S.cnt[i*6+t]+=n;for(let j=0;j<S.N;j++)S.tv[j*6+t]=-100};
function masks(S,i,c){let m=1;const h=S.h[i];for(let v=1;v<10;v++)for(let k=h[c*10+v];k>0;k--)m|=m<<v;S.hm[i*4+c]=m&0x7fffffff}
const over=(m,cost)=>{const x=m>>>cost;return x?low(x):-1};
function pay(S,i,c,sum){ // pontosan ennyit fizet, lehetőleg sok kis lappal
  const h=S.h[i],rec=(v,s)=>{if(!s)return true;if(v>9)return false;for(let k=Math.min(h[c*10+v],s/v|0);k>=0;k--){h[c*10+v]-=k;if(rec(v+1,s-k*v)){for(;k>0;k--)S.disc.push(c*16+v);return true}h[c*10+v]+=k}return false};
  rec(1,sum);masks(S,i,c);
}
function make(G){
  const N=G.p.length,S={N,turn:G.turn,done:G.done,deck:null,disc:null,bag:null,shop:G.shop.map(t=>t?t.id:0),coins:G.coins.map(c=>c?c.c*16+c.v:0),cnt:new Int8Array(N*6),tv:new Float64Array(N*6).fill(-100),h:[],hm:new Int32Array(N*4),pal:[],sc:new Int16Array(N),res:[],dirk:G.p.findIndex(p=>p.dirk),pend:G.bought.map(t=>t.id),fin:G.fin?G.fin.map(a=>a.map(t=>t.id)):null,over:false,bought:false};
  G.p.forEach((p,i)=>{const c=E.counts(p);for(let t=0;t<6;t++)S.cnt[i*6+t]=c[t];S.sc[i]=p.score;S.res.push(p.res.map(t=>t.id));
    if(p.dirk){S.pal.push(null);return}let pl;{const g=new Uint8Array(1024),cl=[];for(const k in p.b){const [x,y]=E.xy(k),c=at(x,y);g[c]=16|p.b[k].w;cl.push(c)}pl=mkPal(g,cl)}S.pal.push(pl)});
  return S;
}
function deal(B,G,me){
  const S={...B,cnt:B.cnt.slice(),tv:B.tv.slice(),sc:B.sc.slice(),hm:B.hm.slice(),pal:[...B.pal],res:B.res.map(a=>[...a]),shop:[...B.shop],coins:[...B.coins],pend:[...B.pend],fin:B.fin&&B.fin.map(a=>[...a])};
  const code=c=>c.c*16+c.v,pool=G.deck.filter(c=>!c.s).map(code);G.p.forEach((p,i)=>{if(i!==me)for(const c of p.hand)if(!c.k)pool.push(code(c))});mix(pool);
  S.h=G.p.map((p,i)=>{const h=new Uint8Array(40);for(const c of p.hand){const k=i===me||c.k?code(c):pool.pop();h[(k>>4)*10+(k&15)]++}return h});
  G.p.forEach((p,i)=>{for(let c=0;c<4;c++)masks(S,i,c)});
  S.deck=pool;S.disc=G.disc.map(code);S.bag=mix(G.bag.map(t=>t.id));
  // értékelőlapok: a második és a negyedik ötödben valahol; ami már elmúlt, azt kizárja
  const live=G.p.filter(p=>!p.dirk).length,full=(live===2?72:108)-4-4.6*live,gone=Math.max(0,full-pool.length),R=pool.length,ins=[];
  for(let s=G.done;s<2;s++)if(G.deck.some(c=>c.s===s+1)){const a=Math.max(full*(s?.6:.2),gone),b=Math.max(full*(s?.8:.4),a+3);ins.push([Math.max(0,Math.round(R-(a+Math.random()*(b-a)-gone))),97+s])}
  ins.sort((a,b)=>b[0]-a[0]);if(ins.length>1&&ins[0][1]===98)[ins[0][1],ins[1][1]]=[97,98];for(const [k,v] of ins)S.deck.splice(k,0,v);
  return S;
}
const copy=S=>({...S,cnt:S.cnt.slice(),tv:S.tv.slice(),sc:S.sc.slice(),hm:S.hm.slice(),pal:[...S.pal],res:S.res.map(a=>[...a]),shop:[...S.shop],coins:[...S.coins],pend:[...S.pend],fin:S.fin&&S.fin.map(a=>[...a]),h:S.h.map(h=>h.slice()),deck:[...S.deck],disc:[...S.disc],bag:[...S.bag]});
function score(S,r){const o=new Array(S.N).fill(0),c=[];for(let t=0;t<6;t++){for(let i=0;i<S.N;i++)c[i]=S.cnt[i*6+t];share(r,t,c,0,o)}for(let i=0;i<S.N;i++)S.sc[i]+=o[i]+(S.pal[i]?S.pal[i].w:0);S.done=r+1;S.tv.fill(-100)}
function dirk(S,n){if(S.dirk>=0)while(n-->0&&S.bag.length)own(S,S.dirk,TT[S.bag.pop()],1)}
function draw(S){for(;;){if(!S.deck.length){if(!S.disc.length)return 0;S.deck=mix(S.disc);S.disc=[]}const c=S.deck.pop();if(c<90)return c;score(S,c-97);dirk(S,c===97?6:S.bag.length/3|0)}}
function lay(S,i,id,c){S.pal[i]=addTo(S.pal[i],c,TW[id]);own(S,i,TT[id],1)}
function settle(S,i,id){const s=spots(S.pal[i],TW[id],3-Math.min(S.done,2))[0];if(s)lay(S,i,id,s.c);else S.res[i].push(id)}
function flush(S){while(S.pend.length){let b=-1,bv=-1e9;const l=3-Math.min(S.done,2);S.pend.forEach((id,j)=>{const s=spots(S.pal[S.turn],TW[id],l)[0];if(s&&s.v>bv){bv=s.v;b=j}});const id=S.pend.splice(b<0?0:b,1)[0];settle(S,S.turn,id)}}
function end(S){
  flush(S);S.bought=false;if(S.fin)return finish(S);
  let short=false;for(let i=0;i<4;i++)if(!S.shop[i]){if(S.bag.length)S.shop[i]=S.bag.pop();else short=true}
  if(short){S.fin=S.cnt.length?Array.from({length:S.N},()=>[]):0;
    for(let c=0;c<4;c++){if(!S.shop[c])continue;let top=0,w=-1,eq=0;for(let i=0;i<S.N;i++){let m=0;for(let v=1;v<10;v++)m+=v*S.h[i][c*10+v];if(m>top){top=m;w=i;eq=1}else if(m===top)eq++}if(top&&eq===1)S.fin[w].push(S.shop[c])}return finish(S)}
  const lim=[14,5][S.done];if(lim!==undefined&&S.bag.length<=lim){const i=S.deck.indexOf(97+S.done);if(i>=0){S.deck.splice(i,1);const r=S.done;score(S,r);dirk(S,r?S.bag.length/3|0:6)}}
  for(let i=0;i<4;i++)if(!S.coins[i])S.coins[i]=draw(S);
  do S.turn=(S.turn+1)%S.N;while(S.turn===S.dirk);
}
function finish(S){S.fin.forEach((a,i)=>{for(const id of a)settle(S,i,id)});score(S,2);S.over=true}
// Lehetőségek egy lépésre előre: {v, b: vett pakli | t: felvett pénzek | r: tartalék}
function options(S,all){
  const i=S.turn,left=3-Math.min(S.done,2),late=S.bag.length<S.N*3,mw=late?P.veg:P.penz,o=[],pl=S.pal[i],W=[0,0,0,0];let top=null;
  const put=x=>{x.v+=Math.random()*.3;if(all)o.push(x);else if(!top||x.v>top.v)top=x};
  const worth=id=>{const s=spots(pl,TW[id],left)[0],t=typeVal(S,i,TT[id]);return s?t+s.dw*left*P.fal:t*P.res};
  const A=[-1,-1,-1,-1];for(let s=0;s<4;s++){const id=S.shop[s];if(!id)continue;W[s]=worth(id);const ov=A[s]=over(S.hm[i*4+s],TC[id]);if(ov>=0)put({v:W[s]-mw*(TC[id]+ov)+(ov?0:P.pont),b:s,ov})}
  for(let m=1;m<16;m++){let sum=0,n=0,ok=1;for(let j=0;j<4;j++)if(m>>j&1){if(!S.coins[j])ok=0;sum+=S.coins[j]&15;n++}if(!ok||n>1&&sum>5)continue;
    let plan=0;for(let s=0;s<4;s++){const id=S.shop[s];if(!id)continue;let mk=S.hm[i*4+s],ch=0;for(let j=0;j<4;j++)if(m>>j&1&&S.coins[j]>>4===s){mk|=mk<<(S.coins[j]&15);ch=1}if(!ch)continue;const b=over(mk&0x7fffffff,TC[id]);if(b>=0&&(A[s]<0||b<A[s]))plan=Math.max(plan,(W[s]-mw*(TC[id]+b))*P.terv*(A[s]>=0?P.terv2:1)+(b?0:P.cel))}
    put({v:mw*sum+(n-1)*P.tobb+plan,t:m})}
  S.res[i].forEach((id,r)=>{const s=spots(pl,TW[id],left)[0];if(s)put({v:typeVal(S,i,TT[id])+s.dw*left*P.fal,r,c:s.c})});
  return all?o.sort((a,b)=>b.v-a.v):top;
}
function act(S,o){
  const i=S.turn;if(!o)return end(S);
  if(o.b!==undefined){const id=S.shop[o.b];S.shop[o.b]=0;pay(S,i,o.b,TC[id]+o.ov);S.pend.push(id);if(o.ov)end(S);else flush(S);return}
  if(o.t){for(let j=0;j<4;j++)if(o.t>>j&1){const c=S.coins[j];S.h[i][(c>>4)*10+(c&15)]++;S.coins[j]=0;S.hm[i*4+(c>>4)]|=S.hm[i*4+(c>>4)]<<(c&15)&0x7fffffff}return end(S)}
  const id=S.res[i].splice(o.r,1)[0];lay(S,i,id,o.c);end(S);
}
const step=S=>act(S,options(S));
const play=S=>{let n=0;while(!S.over&&n++<400)step(S);return S};
function result(S,me){let top=-1e9;for(let i=0;i<S.N;i++)if(i!==me&&i!==S.dirk&&S.sc[i]>top)top=S.sc[i];const d=S.sc[me]-top;return(d>0?1:d===0?.5:0)+.6*Math.tanh(d/30)}

// ---- Gondolkodás. Közben a felület nem akad meg, mert kis adagokban fut ----
function think(G){const o={live:null},it=search(G,o);return{next:()=>it.next(),get live(){return o.live}}}
function*search(G,o){
  const me=G.turn,B=make(G),left=3-Math.min(G.done,2);let arms=[];
  if(G.phase==='place'){G.bought.forEach((t,j)=>{spots(B.pal[me],TW[t.id],left).slice(0,G.bought.length>1?3:6).forEach(s=>arms.push({j,c:s.c,v:s.v,id:t.id}))});if(!arms.length)arms.push({j:0,res:1,id:G.bought[0].id})}
  else arms=options(deal(B,G,me),true).slice(0,8);
  arms.forEach(a=>{a.s=0;a.n=0});let live=o.live=arms,N=0;
  while(live.length>1&&N<1500){
    const S0=deal(B,G,me);S0.bought=G.bought.length>0;
    for(const a of live){const S=copy(S0);
      if(a.id){S.pend.splice(a.j,1);lay(S,me,a.id,a.c);end(S)}else act(S,a);
      a.s+=result(play(S),me);a.n++;yield 0}
    N++;if(N>=10&&N%5===0){const t=[...live].sort((x,y)=>y.s-x.s);live=o.live=t.filter((a,i)=>i<1||(t[0].s-a.s)/N<1.3/Math.sqrt(N))}
  }
  return live;
}
function apply(G,live){ // a kiválasztott lépés a valódi játékban
  const a=[...live].sort((x,y)=>y.s/(y.n||1)-x.s/(x.n||1))[0];if(!a)return E.skip(G);
  if(a.id)return E.place(G,a.j,a.res?'res':(a.c&31)-16+','+((a.c>>5)-16));
  if(a.b!==undefined){const p=E.payment(G.p[G.turn].hand,a.b,G.shop[a.b].cost);return E.buy(G,a.b,p.ids)}
  if(a.t)return E.take(G,[0,1,2,3].filter(j=>a.t>>j&1));
  return E.build(G,a.r,(a.c&31)-16+','+((a.c>>5)-16));
}

// A legjobb lépés kiszámítása kis adagokban, hogy közben a képernyő ne akadjon meg. go(): hamis, ha már nem kell a válasz
async function ponder(G,ms,go){
  const it=think(G);let t=Date.now(),end=t+ms,x;
  for(;;){const s=Date.now();do x=it.next();while(!x.done&&Date.now()-s<9);if(x.done)return x.value;if(Date.now()>=end)return it.live;await new Promise(r=>setTimeout(r));if(!go())return null}
}
const decide=(G,ms,go)=>ponder(JSON.parse(JSON.stringify(G)),G.phase==='place'?ms*.5:ms,go);
root.Robot={decide,think,apply,make,deal,copy,play,step,options,act,wall,spots,at,mkPal,P,TW,result};
})(typeof window==='undefined'?globalThis:window);
