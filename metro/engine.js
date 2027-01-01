// Metróépítő: játékszabályok és robotok. Nincs benne megjelenítés; a G állapot sima JSON.
(function(root){
// Egy lapka 8 csatlakozása az óramutató szerint: 0-1 fent, 2-3 jobbra, 4-5 lent, 6-7 balra.
// A lapka kódja négy szám: hová vezet a 0., a 2., a 4. és a 6. csatlakozás. A 60 lapka 24 fajta.
const TILES=('3175 1537 1573 1735 5713 3571 7531 7351 5731 7135 7153 1375 7513 3751 7351 1573 3751 1357 3571 1375 5731 7513 5137 5731 '+
 '1537 3715 7531 3715 7315 3175 3157 3517 5173 5317 5713 5173 7513 3157 1735 7315 5371 1753 7153 5173 5713 7135 7531 3715 '+
 '1753 5173 5731 3517 3715 7513 1357 5713 5371 5317 3175 5137').split(' ');
const NAMES=['','Hôtel de Ville','Strasbourg–Saint-Denis','Châtelet–Les Halles','Rue Montmartre','Pigalle','Richelieu–Drouot','Chaussée d’Antin','Opéra','Place de Clichy','Saint-Lazare','Madeleine','Concorde','Champs-Élysées','Franklin D. Roosevelt','Charles de Gaulle','Trocadéro','Champ de Mars','La Motte-Picquet','Pasteur','Montparnasse','Port-Royal','Place d’Italie','Gare d’Austerlitz','Gare de Lyon','Nation','Bastille','Saint-Paul','République','Belleville','Louis Blanc','Gare de l’Est','Gare du Nord'];
// Kié melyik állomás (játékosszám szerint, a színek sorrendjében). A kimaradó állomás senkié.
const OWN={
 2:[[1,3,5,7,9,11,13,15,17,19,21,23,25,27,29,31],[2,4,6,8,10,12,14,16,18,20,22,24,26,28,30,32]],
 3:[[1,4,6,11,15,20,23,25,28,31],[2,7,9,12,14,19,22,27,29,32],[3,5,8,10,13,18,21,24,26,30]],
 4:[[4,7,11,16,20,23,27,32],[3,8,12,15,19,24,28,31],[1,6,10,13,18,21,25,30],[2,5,9,14,17,22,26,29]],
 5:[[1,5,10,14,22,28],[6,12,18,23,27,32],[3,7,15,19,25,29],[2,9,13,21,26,30],[4,8,11,20,24,31]],
 6:[[1,5,10,19,27],[2,11,18,25,29],[4,8,14,21,26],[6,15,20,24,31],[3,9,13,23,30],[7,12,22,28,32]]};
const DX=[0,1,0,-1],DY=[-1,0,1,0]; // É K D Ny
const rnd=n=>Math.floor(Math.random()*n);
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const sum=a=>a.reduce((x,y)=>x+y,0);
const key=(x,y)=>x+','+y,xy=k=>k.split(',').map(Number);
const mid=(x,y)=>x>2&&x<5&&y>2&&y<5,inside=(x,y)=>x>=0&&x<8&&y>=0&&y<8;
const CELLS=[];for(let y=0;y<8;y++)for(let x=0;x<8;x++)if(!mid(x,y))CELLS.push(key(x,y));
// Állomás -> mező és csatlakozás, ahol a vonal elindul: 1-8 fent jobbról balra, 9-16 balra, 17-24 lent, 25-32 jobbra
const ST=[null];for(let s=1;s<33;s++){const i=(s-1)%8,side=(s-1)>>3;ST.push(side===0?{x:7-i,y:0,p:0}:side===1?{x:0,y:i,p:6}:side===2?{x:i,y:7,p:4}:{x:7,y:7-i,p:2})}
const AT={};ST.forEach((s,i)=>{if(s)AT[key(s.x,s.y)+':'+(s.p>>1)]=i}); // mező:oldal -> állomás
const link=(t,p)=>p%2?t.indexOf(String(p))*2:+t[p/2];
const turnTile=(t,r)=>{let o='';for(let i=0;i<4;i++)o+=(+t[(i-r+4)%4]+2*r)%8;return o};

// Egy állomásról induló vonal végigkövetése. end: null (nyitott), 'st' (állomás), 'mid' (középső állomás)
function trace(b,s){
  let {x,y,p}=ST[s];const c=[];
  for(;;){
    const t=b[key(x,y)];if(!t)return{c,end:null,x,y,p};
    const q=link(t.t,p),d=q>>1;c.push([key(x,y),p,q]);
    const X=x+DX[d],Y=y+DY[d];
    if(!inside(X,Y))return{c,end:'st',to:AT[key(x,y)+':'+d]};
    if(mid(X,Y))return{c,end:'mid'};
    x=X;y=Y;p=(q%2?q+3:q+5)%8;
  }
}
const pts=l=>l.end?l.c.length*(l.end==='mid'?2:1):0;

// ---- Lerakás ----
const near=(b,k)=>{const [x,y]=xy(k);if(x===0||y===0||x===7||y===7)return true;for(let d=0;d<4;d++)if(b[key(x+DX[d],y+DY[d])])return true;return false};
const free=b=>CELLS.filter(k=>!b[k]&&near(b,k));
// Egylapkás vonal: a lapka egymaga kötne össze egy játékoshoz tartozó állomást egy másik állomással
function single(G,k,t){
  for(let d=0;d<4;d++){const s=AT[k+':'+d];if(s&&G.own[s]>=0&&AT[k+':'+(link(t,d*2)>>1)])return true}
  return false;
}
// Hová kerülhet a lapka: [{k,t,r}]. Egylapkás vonal csak akkor lehet, ha másképp sehová nem fér le.
function moves(G,t){
  const f=free(G.b),all=[],ok=[];
  const seen=new Set();
  for(let r=0;r<(G.free?4:1);r++){const u=turnTile(t,r);if(seen.has(u))continue;seen.add(u);
    for(const k of f){const m={k,t:u,r};all.push(m);if(!single(G,k,u))ok.push(m)}}
  return ok.length?ok:all;
}

// ---- Menet ----
function newGame(seats,o={}){ // seats: [{name,bot,id}], 2-6 játékos; o: {level,hand,free,open}
  const n=seats.length,G={v:1,level:o.level||'hard',size:o.hand||1,free:!!o.free,open:!!o.open,p:[],bag:shuffle(TILES.map((t,i)=>({id:i+1,t}))),b:{},own:Array(33).fill(-1),fin:{},drawn:null,turn:rnd(n),phase:'act',log:[],ln:0,last:null,n:0};
  OWN[n].forEach((l,i)=>l.forEach(s=>G.own[s]=i));
  for(const s of seats)G.p.push({name:s.name,bot:!!s.bot,...(s.id?{id:s.id}:{}),hand:G.bag.splice(-G.size),score:0});
  return G;
}
const say=(G,i,text)=>{G.log.push({i,text});G.ln++;if(G.log.length>150)G.log.shift()};
const options=G=>G.drawn?[G.drawn]:G.p[G.turn].hand; // amelyik lapkák közül most rakhat
const canDraw=G=>G.phase==='act'&&!G.drawn&&G.bag.length>0;
function drawTile(G){if(!canDraw(G))return false;G.drawn=G.bag.pop();say(G,G.turn,'inkább húzott egy lapkát');return true}
function results(G,k,t){ // mi készülne el, ha ide kerülne a lapka
  const b={...G.b,[k]:{t}},out=[];
  for(let s=1;s<33;s++)if(G.own[s]>=0&&!G.fin[s]){const l=trace(b,s);if(l.end)out.push({s,i:G.own[s],v:pts(l),n:l.c.length,mid:l.end==='mid'})}
  return out;
}
function place(G,id,k,r=0){
  const t=options(G).find(x=>x.id===id);if(G.phase!=='act'||!t)return false;
  const u=turnTile(t.t,r);if(!moves(G,t.t).some(m=>m.k===k&&m.t===u))return false;
  const me=G.turn,p=G.p[me],done=results(G,k,u);
  G.b[k]={id,t:u};G.last=k;G.n++;
  if(G.drawn)G.drawn=null;else{p.hand=p.hand.filter(x=>x.id!==id);if(G.bag.length)p.hand.push(G.bag.pop())}
  if(!done.length)say(G,me,'lerakott egy lapkát');
  for(const d of done){G.fin[d.s]={v:d.v,n:d.n,mid:d.mid,by:me};G.p[d.i].score+=d.v;
    say(G,me,`${d.i===me?'befejezte a saját vonalát':G.p[d.i].name==='Te'?'lezárta a vonaladat':`lezárta ${G.p[d.i].name} vonalát`} (${d.s}. ${NAMES[d.s]}): ${d.v} pont${d.mid?', duplán':''}`)}
  (G.hist=G.hist||[]).push(G.p.map(p=>p.score)); // pontállás lépésenként, a visszatekintéshez
  for(let i=1;i<=G.p.length;i++){const j=(me+i)%G.p.length;if(G.p[j].hand.length){G.turn=j;return true}}
  G.phase='over';return true;
}

// ---- Robotok ----
// Egy nyitott vonal várható értéke: ami már megvan, plusz ami még jöhet, és mekkora eséllyel ér középre
function hope(b,l,left){
  if(l.end)return pts(l);
  const dx=Math.max(3-l.x,l.x-4,0),dy=Math.max(3-l.y,l.y-4,0),far=dx+dy,near=left<4?0:.42/Math.max(1,far);
  let room=0;for(let d=0;d<4;d++){const X=l.x+DX[d],Y=l.y+DY[d];if(inside(X,Y)&&!mid(X,Y)&&!b[key(X,Y)])room++}
  return (l.c.length+1.5+room*.5*Math.min(1,left/20))*(1+near);
}
function rate(G,k,t,me){
  const b={...G.b,[k]:{t}},left=60-G.n-1,v=G.p.map(()=>0);
  for(let s=1;s<33;s++)if(G.own[s]>=0&&!G.fin[s])v[G.own[s]]+=hope(b,trace(b,s),left);
  const all=G.p.map((p,i)=>p.score+v[i]),others=all.filter((_,i)=>i!==me);
  return all[me]-sum(others)/others.length*.75-Math.max(...others)*.25;
}
function bestOf(G,t,me,noise){let best=null;for(const m of moves(G,t)){const v=rate(G,m.k,m.t,me)+noise();if(!best||v>best.v)best={...m,v}}return best}
function botMove(G){
  const me=G.turn,easy=G.level==='easy',noise=()=>easy?Math.random()*7:Math.random()*.01;let best=null;
  for(const t of options(G)){const m=bestOf(G,t.t,me,noise);if(m&&(!best||m.v>best.v))best={...m,id:t.id}}
  if(!easy&&canDraw(G)){ // megéri-e húzni? Csak azt használja, amit egy ember is tudhat: mely lapkák nem kerültek még elő
    const known=new Set([...Object.values(G.b).map(t=>t.id),...G.p[me].hand.map(t=>t.id)]),kinds={};
    TILES.forEach((t,i)=>{if(!known.has(i+1))kinds[t]=(kinds[t]||0)+1});
    let s=0,n=0;for(const t in kinds){s+=bestOf(G,t,me,()=>0).v*kinds[t];n+=kinds[t]}
    if(n&&s/n>best.v+1){drawTile(G);const m=bestOf(G,G.drawn.t,me,noise);best={...m,id:G.drawn.id}}
  }
  return place(G,best.id,best.k,best.r);
}
root.Game={TILES,NAMES,OWN,ST,CELLS,AT,link,turnTile,trace,pts,free,single,moves,newGame,options,canDraw,drawTile,results,place,botMove,sum,key,xy,mid};
})(typeof window==='undefined'?globalThis:window);
