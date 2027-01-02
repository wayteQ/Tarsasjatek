// A Metróépítő nehéz robotja. Minden lépésjelöltre sok lehetséges folytatást játszik végig gondolatban, és azt választja,
// amelyikkel a legtöbbször nyer. Csak azt használja, amit egy játékos is láthat: a húzópaklit és mások kezét véletlenszerűen keveri.
// A nyitott vonalak várható értékét (TAB) önmaga ellen játszott partikból tanulta.
(function(root){
const E=root.Game,DX=[0,1,0,-1],DY=[-1,0,1,0],rnd=n=>Math.random()*n|0;
// Lapkafajták (elforgatva is) számmal: L[fajta*8+csatlakozás] -> csatlakozás
const KIND={},NAME=[],L=[],ROT=[];let nk=0;
const kind=s=>{if(KIND[s]===undefined){KIND[s]=nk++;NAME.push(s);for(let p=0;p<8;p++)L.push(E.link(s,p))}return KIND[s]};
E.TILES.forEach(t=>{for(let r=0;r<4;r++)kind(E.turnTile(t,r))});
for(const s in KIND)ROT[KIND[s]]=[...new Set([0,1,2,3].map(r=>kind(E.turnTile(s,r))))];
const TK=E.TILES.map(kind);
// Mezők 0..63, szomszéd: -1 a tábla széle, -2 középső állomás
const NB=new Int8Array(256),CELL=[],EDGE=new Uint8Array(64),ATS=new Uint8Array(256);
for(let c=0;c<64;c++){const x=c&7,y=c>>3;if(E.mid(x,y))continue;CELL.push(c);EDGE[c]=x===0||y===0||x===7||y===7?1:0;
  for(let d=0;d<4;d++){const X=x+DX[d],Y=y+DY[d];NB[c*4+d]=X<0||X>7||Y<0||Y>7?-1:E.mid(X,Y)?-2:Y*8+X;ATS[c*4+d]=E.AT[x+','+y+':'+d]||0}}
// Hely szerinti osztály: hol áll a vonal vége és melyik oldalról lép be (a tábla négy forgatása azonos)
const GEO=new Uint8Array(256);{const id={};let n=0;for(const c of CELL)for(let d=0;d<4;d++){let b=1e9,x=c&7,y=c>>3,e=d;for(let r=0;r<4;r++){b=Math.min(b,(y*8+x)*4+e);[x,y]=[7-y,x];e=(e+1)%4}if(id[b]===undefined)id[b]=n++;GEO[c*4+d]=id[b]}}
const STG=6,stage=left=>left>=48?5:left/10|0;
let EX=new Float64Array(60*STG).fill(3),PM=new Float64Array(60*STG).fill(.25);
function load(t){for(let i=0;i<60*STG;i++){EX[i]=(t.charCodeAt(i*2)-40)/5;PM[i]=(t.charCodeAt(i*2+1)-40)/80}}
const TAB='5(6)7)8)9*:*0(/(/(/(/(/(0(/(/(/(/(0(4(6)7)8)9*:*;)=)@+B,D-C-5(7)8*8*:*:,7)6)7(9)9(=.5)6)7)8*:+:*@,C.E0F1F2G3=+;->-<-<19,;,9*;*?1@,C.8)8,<,=.<-=-A.C2D4E4E5E5<-<,=1:.;-;2;+:-:*<,:*93<-:.:-:.;/:0C0D2E5E5F6E7<,:.;/<0=1<1;,=/:/?4B07<<,<-=/<.<1:2@,B-E0F2F2F2:-:,;-;.<-?-8);*:,9.:3=A9,:+<,<-;/9+;)<*@+C,D-C-5)6)7):+:+:*6(6(8)9*:+>+5)5)8*8+;*=,C.D.E/F0H0I1L0F,F.F0M0G/I3E.D-H.N1B7E.E/F0G0H2I2J8J6J8I9I9H9L?J8I5H9G:C7YBN7F8K/M6D8L7I7I6J5I4J4H=G?G@G@G?F>L@I=H<G<H;C>S@I<F;D=B<7<L>H:G<H<H<G=G=G>G?F@FAFAL=G<G;H<G=EANCM8H;ACCA7<L>H<H=H=H@M;J7J7I7H8H9H:K3I4I6I6K6J7Q<K:H5G/G9E8M<K7J6I5I6I8MEKEKCKAJAJCQIMEL?IDK@FEPJNDMAP?J;E?NEKDKCJBJAJACWBUBSCRCREPB]BWBVAW=SCY7<7<7<7<7<7<DXCUCRCRATFHCVBTBUBUBUAWDXCVCUCRBT@]7<7<7<7<7<7<DZCXCVAV?W?N';
if(TAB)load(TAB);

// ---- Gyors állapot ----
function make(G){
  const n=G.p.length,S={n,b:new Int16Array(64).fill(-1),at:new Uint8Array(512),hd:new Int16Array(33).fill(-1),ln:new Uint8Array(33),sc:new Int16Array(n),hand:[],bag:null,bn:0,turn:G.turn,drawn:-1,left:60-G.n,free:G.free,own:G.own};
  for(const k in G.b){const [x,y]=E.xy(k);S.b[y*8+x]=KIND[G.b[k].t]}
  for(let s=1;s<33;s++)if(G.own[s]>=0&&!G.fin[s]){const l=E.trace(G.b,s);S.hd[s]=(l.y*8+l.x)*8+l.p;S.ln[s]=l.c.length;S.at[S.hd[s]]=s}
  G.p.forEach((p,i)=>S.sc[i]=p.score);return S;
}
const copy=S=>({...S,b:S.b.slice(),at:S.at.slice(),hd:S.hd.slice(),ln:S.ln.slice(),sc:S.sc.slice(),hand:S.hand.map(h=>h.slice()),bag:S.bag.slice()});
// A láthatatlan lapkák egy lehetséges elosztása
function deal(S,G,me){
  const known=new Uint8Array(61);for(const k in G.b)known[G.b[k].id]=1;for(const t of G.p[me].hand)known[t.id]=1;if(G.drawn)known[G.drawn.id]=1;
  if(G.open)for(const p of G.p)for(const t of p.hand)known[t.id]=1;
  const un=[];for(let i=1;i<61;i++)if(!known[i])un.push(TK[i-1]);for(let i=un.length-1;i>0;i--){const j=rnd(i+1),t=un[i];un[i]=un[j];un[j]=t}
  S.hand=G.p.map((p,i)=>i===me||G.open?p.hand.map(t=>KIND[t.t]):p.hand.map(()=>un.pop()));
  S.bag=un;S.bn=un.length;return S;
}
// Meddig jut a vonal, ha a c mezőre K kerül. Eredmény: eL hossz, eH új vég (-1 állomás, -2 közép)
let eL=0,eH=0;
function run(b,h,len){
  let c=h>>3,p=h&7;
  for(;;){const K=b[c];if(K<0){eH=c*8+p;eL=len;return}
    const q=L[K*8+p],N=NB[c*4+(q>>1)];len++;if(N<0){eH=N;eL=len;return}
    c=N;p=(q&1?q+3:q+5)&7}
}
const val=(len,h,st)=>{if(h<0)return h===-2?2*len:len;const g=GEO[(h>>3)*4+((h&7)>>1)]*STG+st;return(len+EX[g])*(1+PM[g])};
// A lépés hatása játékosonként: D[i] a várható pont változása
const D=new Float64Array(6);
function gain(S,c,K,me,st){
  let any=0;const b=S.b;b[c]=K;
  for(let p=0;p<8;p+=2){const s=S.at[c*8+p];if(!s)continue;if(!any){any=1;D.fill(0)}run(b,S.hd[s],S.ln[s]);D[S.own[s]]+=val(eL,eH,st)-val(S.ln[s],S.hd[s],st)}
  b[c]=-1;if(!any)return 0;
  let mx=-1e9,sm=0;for(let i=0;i<S.n;i++)if(i!==me){sm+=D[i];if(D[i]>mx)mx=D[i]}
  return D[me]-sm*W[S.n];
}
const W=[0,0,1,.55,.38,.3,.25]; // mennyit ér, ha a többiek összesen egy pontot veszítenek
function single(S,c,K){for(let d=0;d<4;d++){const s=ATS[c*4+d];if(s&&S.own[s]>=0&&ATS[c*4+(L[K*8+d*2]>>1)])return true}return false}
const near=(b,c)=>EDGE[c]||b[NB[c*4]]>=0||b[NB[c*4+1]]>=0||b[NB[c*4+2]]>=0||b[NB[c*4+3]]>=0;
let bC=0,bK=0,bV=0;
function best(S,T,me,list){ // a T lapka legjobb helye egy lépésre előre; list: minden szabályos lépés gyűjtése
  const ks=S.free?ROT[T]:[T],st=stage(S.left-1),b=S.b;
  for(let pass=0;pass<2;pass++){bV=-1e9;
    for(const K of ks)for(const c of CELL){if(b[c]>=0||!near(b,c)||!pass&&EDGE[c]&&single(S,c,K))continue;
      const v=gain(S,c,K,me,st);if(list)list.push({c,K,v});if(v+Math.random()*.01>bV){bV=v;bC=c;bK=K}}
    if(bV>-1e9)return true}
  return false;
}
function put(S,c,K){
  S.b[c]=K;S.left--;
  for(let p=0;p<8;p+=2){const s=S.at[c*8+p];if(!s)continue;S.at[c*8+p]=0;run(S.b,S.hd[s],S.ln[s]);S.ln[s]=eL;S.hd[s]=eH;if(eH<0)S.sc[S.own[s]]+=eH===-2?2*eL:eL;else S.at[eH]=s}
}
function used(S,j){const h=S.hand[S.turn];if(j<0)S.drawn=-1;else{h.splice(j,1);if(S.bn)h.push(S.bag[--S.bn])}for(let i=1;i<=S.n;i++){const t=(S.turn+i)%S.n;if(S.hand[t].length){S.turn=t;return}}S.turn=-1}
function step(S){ // egy gyors lépés: a kézből a legjobb, rossz lapkánál húzás
  const me=S.turn,h=S.hand[me];let v=-1e9,c=0,K=0,j=0;
  for(let i=0;i<h.length;i++){best(S,h[i],me);if(bV>v){v=bV;c=bC;K=bK;j=i}}
  if(v<DRAW&&S.bn){const T=S.bag[--S.bn];best(S,T,me);c=bC;K=bK;j=-1}
  put(S,c,K);used(S,j);
}
let DRAW=-1;
const play=S=>{while(S.turn>=0)step(S);return S};
function result(S,me){let top=-1e9,eq=0;for(let i=0;i<S.n;i++)if(i!==me){if(S.sc[i]>top){top=S.sc[i]}}
  const d=S.sc[me]-top;return(d>0?1:d===0?.5:0)+.5*Math.tanh(d/25)}

// ---- Gondolkodás. Generátor: közben a felület nem akad meg. Eredmény: {draw} vagy {id,k,r} ----
function think(G){const o={live:null},it=run2(G,o);return{next:()=>it.next(),get live(){return o.live}}}
function*run2(G,o){
  const me=G.turn,B=make(G),arms=[],ts=E.options(G);
  ts.forEach((t,j)=>{const l=[];B.bag=[];best(B,KIND[t.t],me,l);for(const m of l)arms.push({...m,t,j:G.drawn?-1:j,s:0,n:0})});
  arms.sort((a,b)=>b.v-a.v);arms.length=Math.min(arms.length,G.free?18:14);
  if(E.canDraw(G))arms.push({draw:1,s:0,n:0,v:0});
  let live=o.live=arms,N=0;
  // Egyre kevesebb jelölt, egyre több próba; minden jelölt ugyanazokat a keveréseket kapja
  while(live.length>1&&N<4000){
    const S0=deal({...B},G,me);
    for(const a of live){const S=copy(S0);
      if(a.draw){const T=S.bag[--S.bn];best(S,T,me);put(S,bC,bK);used(S,-1)}else{put(S,a.c,a.K);used(S,a.j)}
      a.s+=result(play(S),me);a.n++;yield 0}
    N++;if(N>=12&&N%6===0){live.sort((a,b)=>b.s-a.s);const sd=.75/Math.sqrt(N);live=o.live=live.filter((a,i)=>i<1||(live[0].s-a.s)/N<1.6*sd)}
  }
  live.sort((a,b)=>b.s-a.s);return live;
}
function pick(G,live){const a=[...live].sort((x,y)=>y.s/(y.n||1)-x.s/(x.n||1))[0];if(a.draw)return{draw:1};const k=(a.c&7)+','+(a.c>>3);return{id:a.t.id,k,r:[0,1,2,3].find(r=>E.turnTile(a.t.t,r)===NAME[a.K])}}

// A legjobb lépés kiszámítása kis adagokban, hogy közben a képernyő ne akadjon meg. go(): hamis, ha már nem kell a válasz
async function ponder(G,ms,go){
  const it=think(G);let t=Date.now(),end=t+ms,x;
  for(;;){const s=Date.now();do x=it.next();while(!x.done&&Date.now()-s<9);if(x.done)return x.value;if(Date.now()>=end)return it.live;await new Promise(r=>setTimeout(r));if(!go())return null}
}
// Lépések sora a valódi játékhoz: húzás (ha megéri), majd lerakás
async function decide(G,ms,go){
  const c=JSON.parse(JSON.stringify(G)),o=[];
  for(;;){const l=await ponder(c,ms,go);if(!l)return null;const m=pick(c,l);o.push(m);if(!m.draw)return o;E.drawTile(c)}
}
const apply=(G,o)=>o.forEach(m=>m.draw?E.drawTile(G):E.place(G,m.id,m.k,m.r));
root.Robot={decide,apply,think,pick,make,deal,copy,play,step,best,put,used,stage,GEO,STG,set(o){if(o.EX)EX=o.EX;if(o.PM)PM=o.PM;if('DRAW'in o)DRAW=o.DRAW;if(o.W)for(const i in o.W)W[i]=o.W[i]},get EX(){return EX},get PM(){return PM}};
})(typeof window==='undefined'?globalThis:window);
