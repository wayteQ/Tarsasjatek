{
const $=i=>document.getElementById(i),E=Game,T=E.TYPES,KEY='palota-1';
const TC=['#2f74c9','#cc3a2c','#8a5a34','#f4f1ea','#2f9150','#7a48ad'],CUR=[['kék','#2a6cc0','#fff'],['zöld','#2b8549','#fff'],['narancs','#e47a1c','#2c1a12'],['sárga','#f0c62e','#2c1a12']];
const CP=['M6 0a6 6 0 1 0 .01 0z','M0 0h12v12H0z','M6 0l6 6-6 6-6-6z','M6 0l1.800 4 4.200.500-3.200 2.800 1 4.200L6 9.300 2.200 11.500l1-4.200L0 4.500 4.200 4z'];
const cur=c=>`<svg class="cur" viewBox="0 0 12 12" aria-hidden="true"><path d="${CP[c]}"/></svg>`,cs=c=>`--c:${CUR[c][1]};--t:${CUR[c][2]}`;
// Saját épületrajzok, 64×64; a fény balról jön
const sh='<ellipse cx="35" cy="51" rx="21" ry="5" fill="#2c1a1230"/>';
const ART=[
 sh+'<path d="M17 50V32h30v18z" fill="#dcebf8"/><path d="M36 50V32h11v18z" fill="#a9c8e6"/><path d="M14 33q2-19 18-22 16 3 18 22z" fill="#2f74c9"/><path d="M32 11q16 3 18 22H38q1-14-6-22z" fill="#1d4f94"/><path d="M31 5h2v8h-2z" fill="#1d4f94"/><path d="M27 50V41a5 5 0 0 1 10 0v9z" fill="#1d3f6e"/><path d="M20 36h4v14h-4zM41 36h3v14h-3z" fill="#fff"/>',
 sh+'<path d="M10 50V32h44v18z" fill="#f3d9c0"/><path d="M40 50V32h14v18z" fill="#d9ae8d"/><path d="M6 33l9-14h34l9 14z" fill="#cc3a2c"/><path d="M41 33l-3-14h11l9 14z" fill="#932419"/><path d="M22 19l10-9 10 9z" fill="#e25a43"/><path d="M15 38h6v7h-6zM43 38h6v7h-6z" fill="#7c2418"/><path d="M27 50V38h10v12z" fill="#7c2418"/>',
 sh+'<path d="M8 50V24h48v26z" fill="#c08a58"/><path d="M44 50V24h12v26z" fill="#93633a"/><path d="M6 18h52v7H6z" fill="#8a5a34"/><path d="M12 50V37a5.500 5.500 0 0 1 11 0v13zM26.500 50V37a5.500 5.500 0 0 1 11 0v13zM41 50V37a5.500 5.500 0 0 1 11 0v13z" fill="#4d2e17"/><path d="M12 28h40v2H12z" fill="#e6bd8f"/>',
 sh+'<path d="M16 50V28h32v22z" fill="#fffdf8"/><path d="M8 50V20h12v30zM44 50V20h12v30z" fill="#efece4"/><path d="M15 50V20h5v30zM51 50V20h5v30z" fill="#c4c3c4"/><path d="M6 21l8-11 8 11zM42 21l8-11 8 11z" fill="#8c95a6"/><path d="M16 28h32v4H16z" fill="#c4c3c4"/><path d="M28 50V41a4 4 0 0 1 8 0v9z" fill="#4e586c"/><path d="M12 27h4v6h-4zM48 27h4v6h-4zM23 35h4v4h-4zM37 35h4v4h-4z" fill="#4e586c"/>',
 '<path d="M8 8h48v48H8z" fill="#8fc46b"/><path d="M22 24h20v18H22z" fill="#e9d6a4"/><path d="M25 27h14v12H25z" fill="#4db3d6"/><path d="M25 27h14v4H25z" fill="#2f8db3"/><g fill="#1f6b39"><circle cx="17" cy="19" r="9"/><circle cx="48" cy="18" r="8"/><circle cx="16" cy="47" r="8"/><circle cx="48" cy="47" r="9"/></g><g fill="#3fae60"><circle cx="15" cy="17" r="6"/><circle cx="46" cy="16" r="5"/><circle cx="14" cy="45" r="5"/><circle cx="46" cy="45" r="6"/></g><g fill="#f4708a"><circle cx="31" cy="15" r="2"/><circle cx="35" cy="49" r="2"/><circle cx="29" cy="50" r="2"/></g>',
 sh+'<path d="M20 51V18h24v33z" fill="#a57ad2"/><path d="M34 51V18h10v33z" fill="#6a3b9c"/><path d="M17 19V8h6v4h5V8h8v4h5V8h6v11z" fill="#8a56be"/><path d="M36 12h5V8h6v11H36z" fill="#58308a"/><path d="M27 51V41a5 5 0 0 1 10 0v10z" fill="#371a5c"/><path d="M25 25h4v7h-4zM36 25h4v7h-4z" fill="#371a5c"/>'];
const FOUNT='<circle cx="32" cy="32" r="22" fill="#c9a869"/><circle cx="32" cy="32" r="19" fill="#fff6dc"/><circle cx="32" cy="32" r="15" fill="#49aed1"/><path d="M17 32a15 15 0 0 1 30 0 18 12 0 0 0-30 0z" fill="#2f8db3"/><circle cx="32" cy="32" r="6" fill="#fff6dc"/><circle cx="32" cy="31" r="3" fill="#49aed1"/><path d="M32 30q-7-9-11-1M32 30q7-9 11-1M32 30V20" fill="none" stroke="#e8fbff" stroke-width="2" stroke-linecap="round"/>';
const WALL='<path d="M0 0h64v8H0z" fill="#a5432a"/><path d="M0 8h64v2H0z" fill="#2c1a1240"/><path d="M2 1.500h8v4H2zM15 1.500h8v4h-8zM28 1.500h8v4h-8zM41 1.500h8v4h-8zM54 1.500h8v4h-8z" fill="#e58a5e"/>';
const tile=t=>`<path d="M0 0h64v64H0z" fill="#f7e8c4"/><path d="M0 0h64v64H0z" fill="none" stroke="#c9a869"/>${t.t<0?FOUNT:ART[t.t]}${[0,1,2,3].map(d=>t.w>>d&1?`<g transform="rotate(${d*90} 32 32)">${WALL}</g>`:'').join('')}`;
const tsvg=t=>`<svg class="tile" viewBox="0 0 64 64" role="img" aria-label="${t.t<0?'Szökőkút':T[t.t]}">${tile(t)}</svg>`;
// Palota rajza; o.cells: választható mezők, o.ghost: {k,t}, o.mark: kijelölt saját lapka
function land(b,o={}){
  const show=o.ghost?E.put(b,o.ghost.k,o.ghost.t):b,all=[...Object.keys(show),...(o.cells||[])].map(E.xy),xs=all.map(a=>a[0]),ys=all.map(a=>a[1]);
  let x0=Math.min(...xs),x1=Math.max(...xs)+1,y0=Math.min(...ys),y1=Math.max(...ys)+1;
  if(o.box){[x0,x1,y0,y1]=o.box} // rögzített keret: a robot körében nem méreteződik át
  const px=Math.max(0,3-(x1-x0))/2+.2,py=Math.max(0,3-(y1-y0))/2+.2;x0-=px;x1+=px;y0-=py;y1+=py;
  const at=(k,s,x='')=>{const [X,Y]=E.xy(k);return `<g transform="translate(${X*64} ${Y*64})" ${x}>${s}</g>`};
  return `<svg viewBox="${x0*64} ${y0*64} ${(x1-x0)*64} ${(y1-y0)*64}">${Object.keys(show).map(k=>at(k,(o.pop&&o.mark===k?`<g class="pop">${tile(show[k])}</g>`:tile(show[k]))+(o.mark===k?'<path d="M2 2h60v60H2z" fill="none" stroke="#fff" stroke-width="5"/>':''),`data-k="${k}"`)).join('')}${(o.cells||[]).map(k=>o.ghost?.k===k?at(k,'<path d="M2 2h60v60H2z" fill="none" stroke="#fff" stroke-width="5"/>'):b[k]?at(k,'<path d="M3 3h58v58H3z" fill="#ffffff55" stroke="#fff" stroke-width="4" stroke-dasharray="8 6"/>',`data-k="${k}"`):at(k,'<path d="M4 4h56v56H4z" fill="#ffffff80" stroke="#2c1a12" stroke-width="2.500" stroke-dasharray="7 5"/><path d="M32 22v20M22 32h20" stroke="#2c1a12" stroke-width="5" stroke-linecap="round"/>',`data-k="${k}"`)).join('')}</svg>`;
}
let G=null,seen=0,ended=false,timer=0,busy=false,run=0,back=[],sel={},opt={mode:'solo',bots:2,level:'hard',humans:2,fbots:1,names:[],speed:'calm',nick:''};
let on=null,off=null,queue=[],pumping=false; // on: online szoba, off: a félretett helyi játék
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const reset=()=>sel={coins:[],shop:null,pay:[],res:null,own:null,spot:null,bi:0,note:''};reset();
const OKEY='palota-online',MAX=5;
const save=()=>{try{
  if(on?.R){if(on.R.phase==='play'&&!queue.length&&!pumping&&G)on.R.G=G;localStorage.setItem(OKEY,JSON.stringify({code:on.code,id:on.id,name:on.name,R:on.R,seen,ended,last:!!G?.lastSeen,saved:!!G?.saved}))}
  localStorage.setItem(KEY,JSON.stringify(on?{...off,opt}:{G,seen,ended,opt,back}))}catch{}};
const mi=()=>on&&G?G.p.findIndex(p=>p.id===on.id):-1,other=i=>isBot(i)||!!on&&i!==mi(); // mi: a saját helyem; other: nem ezen a telefonon lép
const isBot=i=>!!G.p[i].bot,people=()=>G.p.map((_,i)=>i).filter(i=>!G.p[i].bot&&!G.p[i].dirk),fam=()=>!on&&people().length>1;
// G.view: családi módban kinél van a telefon (-1: még senkinél); seat(): kinek a palotája látszik
const seat=()=>on?Math.max(0,mi()):fam()?!isBot(G.turn)?G.turn:G.view>=0?G.view:people()[0]:people()[0];
const hidden=()=>fam()&&G.phase!=='over'&&(isBot(G.turn)?!(G.view>=0):G.view!==G.turn);
const mine=()=>!busy&&!queue.length&&G.phase!=='over'&&!other(G.turn)&&!hidden(),me=()=>G.p[seat()],low=s=>s.toLowerCase(),paid=()=>E.sum(me().hand.filter(c=>sel.pay.includes(c.id)).map(c=>c.v));
const card=(c,x,cls='')=>`<button class="card ${cls}" ${x} style="${cs(c.c)}" aria-label="${CUR[c.c][0]} ${c.v}">${c.v}${cur(c.c)}</button>`;
// Az első tartalékban lévő lapka, amelynek van szabályos helye vagy cseréje
const fromRes=p=>p.res.findIndex(t=>E.spots(p.b,t).length||E.swaps(p.b,t).length);
function news(){const l=[];for(let i=G.log.length-1;i>=0&&G.log[i].i!==seat();i--)l.unshift(`${G.p[G.log[i].i].name} ${G.log[i].text}`);return l.slice(-G.p.length*2).join(' · ')}
let stage=null; // {i,box}: melyik robot palotája látszik, és mekkora keretben
function stand(i,mark){
  const b=G.p[i].b,ks=Object.keys(b).map(E.xy),xs=ks.map(a=>a[0]),ys=ks.map(a=>a[1]),need=[Math.min(...xs),Math.max(...xs)+1,Math.min(...ys),Math.max(...ys)+1];
  const came=stage?.i!==i;if(came)stage={i,box:[need[0]-1,need[1]+1,need[2]-1,need[3]+1]};
  else stage.box=[Math.min(stage.box[0],need[0]),Math.max(stage.box[1],need[1]),Math.min(stage.box[2],need[2]),Math.max(stage.box[3],need[3])];
  $('land').innerHTML=`<p id="info">${G.p[i].name} palotája, fala: ${E.wall(b)}</p>`+land(b,{box:stage.box,mark,pop:!!mark});if(came)$('land').querySelector('svg').classList.add('come');
}
function draw(){
  const f=fam(),hid=hidden(),p=hid?{...me(),hand:[]}:me(),act=mine()&&G.phase==='act',plc=mine()&&G.phase==='place';
  $('top').innerHTML=G.p.map((q,i)=>`<button id="p${i}" data-p="${i}" class="${G.turn===i&&G.phase!=='over'?'on':''}" aria-label="${q.name}, ${q.score} pont, részletek">${q.name}<b>${q.score}</b></button>`).join('')+'<button id="menu">Menü</button>';
  let cells=[],t=null;
  if(plc){t=G.bought[sel.bi]||G.bought[sel.bi=0];cells=E.spots(p.b,t)}
  else if(act&&sel.res!==null){t=p.res[sel.res];cells=[...E.spots(p.b,t),...E.swaps(p.b,t)]}
  if(G.phase!=='over'&&other(G.turn))stand(G.turn);else{const back=stage;stage=null;
  $('land').innerHTML=`<p id="info">${f?p.name+' fala':'Falad'}: ${E.wall(p.b)}, ${G.bag.length>4?`még ${G.bag.length} lapka van hátra`:`még ${G.bag.length} lapka! Gyűjts pénzt a végére`}</p>`+land(p.b,{cells,ghost:sel.spot&&t?{k:sel.spot,t}:null,mark:sel.own})+(p.res.length?`<div id="res">Tartalék${p.res.map((r,i)=>`<button data-r="${i}" class="${sel.res===i?'on':''}">${tsvg(r)}</button>`).join('')}</div>`:'');if(back)$('land').querySelector('svg').classList.add('come')}
  $('shop').innerHTML=G.shop.map((s,i)=>{if(!s)return'<button disabled></button>';
    const pay=E.payment(p.hand,i,s.cost),have=E.sum(p.hand.filter(c=>c.c===i).map(c=>c.v));
    return `<button id="s${i}" data-s="${i}" style="${cs(i)}" class="${sel.shop===i?'on ':''}${pay?'can':''}" aria-label="${T[s.t]}, ára ${s.cost} ${CUR[i][0]}"><i>${s.cost}${cur(i)}</i>${tsvg(s)}<small>${hid?'&nbsp;':pay?pay.s===s.cost?'pontos':'megvehető':`még ${s.cost-have} kell`}</small></button>`}).join('');
  $('coins').innerHTML=G.coins.map((c,i)=>c?card(c,`id="c${i}" data-c="${i}"`,sel.coins.includes(i)?'on':''):'<span class="card" style="--c:var(--deep)"></span>').join('');
  const keep=$('hand').scrollLeft;
  if(plc){$('hl').textContent='Lerakandó';$('hand').innerHTML=G.bought.map((b,i)=>`<button class="bt ${i===sel.bi?'on':''}" data-b="${i}">${tsvg(b)}</button>`).join('')}
  else{$('hl').textContent=f&&!hid?p.name+' keze':'Kezedben';$('hand').innerHTML=[...p.hand].sort((a,b)=>a.c-b.c||b.v-a.v).map(c=>card(c,`data-h="${c.id}"`,sel.pay.includes(c.id)?'on':sel.shop!==null&&c.c!==sel.shop?'no':'')).join('')}
  $('hand').scrollLeft=keep;
  // üzenet és gombok
  let m='',a='',n=news();
  const go=(id,s,off)=>`<button class="go" id="${id}"${off?' disabled':''}>${s}</button>`,alt=(id,s)=>`<button class="alt" id="${id}">${s}</button>`;
  if(G.phase==='over'){m='Vége a játéknak.';a=go('g-end','Eredmény')}
  else if(on&&G.p[mi()]?.away){m='Most robot játszik helyetted.';a=go('g-seat','Visszaülök a helyemre')}
  else if(!mine()){const q=G.p[G.turn],gone=on&&Net.online()&&!isBot(G.turn)&&!here(q.id);
    m=gone?`${q.name} telefonja nem elérhető.`:isBot(G.turn)||on?`${q.name} gondolkodik…`:`${q.name} következik.`;
    a=gone?go('g-sub','Robot lépjen helyette'):go('g-no',isBot(G.turn)?'Robotok lépnek':on?`${q.name} lép`:'Add tovább a telefont',1)}
  else if(plc){
    m=sel.spot?`Itt a falad ${E.wall(E.put(p.b,sel.spot,t))} hosszú lesz.`:cells.length?`Hová kerüljön? (${low(T[t.t])})`:'Ennek most nincs szabályos helye, tedd a tartalékba.';
    a=go('g-put','Ide teszem',!sel.spot)+alt('g-res','Tartalékba')+(G.p.some(q=>q.dirk)&&!G.fin?alt('g-dirk','Dirknek'):'');if(G.fin)n='Ezt ingyen kaptad, mert ebből a színből neked volt a legtöbb pénzed.';
  }else if(sel.coins.length){m='Ezt veszed a kezedbe:';a=go('g-take',`Pénz felvétele: ${E.sum(sel.coins.map(i=>G.coins[i].v))}`)}
  else if(sel.shop!==null){const s=G.shop[sel.shop],x=paid();
    n='';m=`<b>${T[s.t]}</b> – `+G.p.map(q=>`${q.name}: ${E.counts(q)[s.t]}`).join(', ');
    a=go('g-buy',x>=s.cost?`Megveszem ${s.cost}-ért`+(x===s.cost?'<br><small>pontos, újra jöhetsz</small>':`<br><small>${x-s.cost} elveszik</small>`):x?`Még ${s.cost-x} hiányzik`:'Nincs elég pénzed',x<s.cost)}
  else if(sel.res!==null){m=sel.spot?(p.b[sel.spot]?'A kivett lapka a tartalékba kerül.':`Itt a falad ${E.wall(E.put(p.b,sel.spot,t))} hosszú lesz.`):cells.length?'Válassz helyet, vagy koppints egy lapkára a cseréhez.':'Ennek most nincs szabályos helye.';a=go('g-build',sel.spot&&p.b[sel.spot]?'Kicserélem':'Beépítem',!sel.spot)+alt('g-back','Mégsem')}
  else if(sel.own){m='Áttegyed a tartalékba?';a=go('g-store','Tartalékba teszem')}
  else{m=sel.note||(G.bought.length?'Pontosan fizettél, újra te jössz!':(f?`${p.name}, te jössz: pénz vagy épület?`:'Te jössz: válassz pénzt vagy épületet.'));const end=G.bought.length||!G.coins.some(Boolean)?alt('g-skip','Befejezem a kört'):'',fit=fromRes(p);
    if(G.bought.length&&!sel.note)m=p.res.length&&fit>=0?'Pontosan fizettél, újra te jössz! Vehetsz még, vagy építhetsz a tartalékból.':'Pontosan fizettél, újra te jössz!';
    a=p.res.length?go('g-fromres',fit<0?'A tartalék most nem fér be':'Építek a tartalékból',fit<0)+end:end||go('g-no','Válassz egy lépést',1)}
  if(on&&!Net.online())n='Nincs kapcsolat, újracsatlakozás…';
  $('msg').innerHTML=`<span>${m}</span>${n?`<small>${n}</small>`:''}`;$('act').innerHTML=a;
}
const wait=ms=>new Promise(r=>setTimeout(r,ms*(opt.speed==='fast'?.35:1)));
const still=matchMedia('(prefers-reduced-motion:reduce)');
function fly(el,to){ // a kiválasztott lapka vagy kártya átrepül a játékos nevéhez
  const src=el.querySelector('svg.tile')||el,a=src.getBoundingClientRect(),z=to.getBoundingClientRect(),c=src.cloneNode(true);
  src.style.visibility='hidden';if(still.matches)return;
  c.removeAttribute('id');c.classList.remove('pick-me');c.style.cssText+=`;position:fixed;left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px;margin:0;z-index:9;pointer-events:none`;
  document.body.append(c);const x=z.left+z.width/2-a.left-a.width/2,y=z.top+z.height/2-a.top-a.height/2,ms=600*(opt.speed==='fast'?.35:1);
  c.animate([{transform:'none'},{transform:`translate(${x*.35}px,${y*.45}px) scale(1.25)`,offset:.4},{transform:`translate(${x}px,${y}px) scale(.35)`,opacity:.6}],{duration:ms,easing:'ease-in-out',fill:'forwards'});setTimeout(()=>c.remove(),ms+30);
}
// Egy másik játékos vagy robot lépésének bemutatása: o a lépés előtti állás, G már az új
async function reveal(o){
  const i=o.turn,p=G.p[i],my=++run,q=o.p[i],ids=a=>a.map(t=>t&&(t.id||0)),s0=ids(o.shop),c0=ids(o.coins),fresh=G.log.slice(-Math.min(G.log.length,Math.max(0,(G.ln||0)-(o.ln||0)))||G.log.length);
  const line=fresh.find(l=>l.i===i),k=Object.keys(p.b).find(x=>p.b[x].id!==q.b[x]?.id),stored=p.res.length>q.res.length;
  const tell=t=>$('msg').innerHTML=`<span><b>${p.name}</b> ${t}</span>`;
  if(o.phase==='act'){
    if(line)tell(line.text);
    const s1=ids(G.shop),c1=ids(G.coins),els=[...s0.map((x,j)=>x&&x!==s1[j]?$('s'+j):null),...c0.map((x,j)=>x&&x!==c1[j]?$('c'+j):null)].filter(Boolean);
    if(els.length&&line){els.forEach(e=>e.classList.add('pick-me'));await wait(700);if(my!==run)return false;
      els.forEach(e=>{e.classList.remove('pick-me');fly(e,$('p'+i))});await wait(560);if(my!==run)return false;$('p'+i).classList.add('got');await wait(350);if(my!==run)return false}
  }else if(k)tell(`lerakta: ${low(T[p.b[k].t])}`);else if(stored)tell('tartalékba tette a lapkáját');
  if(k||stored){stand(i,k);await wait(1300);if(my!==run)return false}
  return true;
}
async function botStep(){
  if(!isBot(G.turn))return loop();
  if(on&&!Net.online()){timer=setTimeout(loop,1500);return} // kapcsolat nélkül a robotok megvárják a többieket
  const o=JSON.parse(JSON.stringify(G));busy=true;E.botMove(G);push(); // a lépés azonnal mentődik, utána csak megmutatjuk
  if(await reveal(o)){busy=false;next()}
}
function next(){reset();save();draw();loop()}
function loop(){
  clearTimeout(timer);if(on&&!$('dlg').open){if(!on.R||!inRoom())return showWait();if(on.R.phase==='lobby')return showLobby()}
  if(!G||busy||queue.length||$('dlg').open)return;
  if(G.sc.length>seen&&G.sc[seen].r<2)return showScore(G.sc[seen]);
  if(G.last&&!G.lastSeen)return showLast();
  if(G.sc.length>seen)return showScore(G.sc[seen]);
  if(G.phase==='over'){record();if(!ended)showEnd();return}
  if(on&&isBot(G.turn)&&on.R.runner!==on.id)timer=setTimeout(botStep,14000+4000*Math.max(0,mi())); // ha a robotokat léptető telefon elmegy, másik veszi át
  else if(isBot(G.turn))timer=setTimeout(botStep,(G.phase==='place'?120:550)*(opt.speed==='fast'?.35:1));
  else if(hidden())showPass();
}
// ---- Ablakok ----
function open(h,must){clearTimeout(timer);const d=$('dlg');if(must)d.dataset.must=1;else delete d.dataset.must;d.innerHTML=h;if(!d.open)d.showModal();d.scrollTop=0}
const close=()=>$('dlg').close();
$('dlg').addEventListener('close',()=>{if(!G&&!on)return start();loop()});
$('dlg').addEventListener('cancel',e=>{if(!G||$('dlg').dataset.must)e.preventDefault()});
const dot=t=>`<span class="dot" style="background:${TC[t]}"></span>`,heads=`<thead><tr><th></th>`;
function showScore(s){
  open(`<h2>${s.r+1}. értékelés</h2><table>${heads}${G.p.map(p=>`<th>${p.name}</th>`).join('')}</tr></thead><tbody>${T.map((n,t)=>`<tr><th>${dot(t)}${n}</th>${G.p.map((_,i)=>`<td><b>${s.rows[t][i]?'+'+s.rows[t][i]:0}</b><small>${s.cs[i][t]} db</small></td>`).join('')}</tr>`).join('')}<tr><th>Városfal</th>${G.p.map((p,i)=>`<td><b>${p.dirk?'–':s.w[i]?'+'+s.w[i]:0}</b></td>`).join('')}</tr><tr><th><b>Összesen</b></th>${G.p.map((_,i)=>`<td><b>${E.sum(s.rows.map(r=>r[i]))+s.w[i]}</b></td>`).join('')}</tr></tbody></table><button class="go" id="d-score">Tovább</button>`);
}
function showPass(){const n=news(),p=G.p[G.turn];open(`<div class="pass"><p>Add tovább a telefont neki:</p><h2>${p.name}</h2></div>${n?`<h3>Mióta legutóbb nálad volt</h3><p>${n}</p>`:''}<button class="go" id="d-pass">Én vagyok ${p.name}</button><button class="alt" id="d-new">Új játék</button>`)}
function showLast(){
  const P=G.p.map((p,i)=>i).filter(i=>!G.p[i].dirk);
  open(`<h2>Elfogytak a lapkák</h2><p>Akinek egy színből a legtöbb pénze van, ingyen kapja az ott maradt épületet.</p><table class="last">${heads}${P.map(i=>`<th>${G.p[i].name}</th>`).join('')}</tr></thead><tbody>${G.last.map((l,c)=>`<tr><th><span class="lt">${l.t?tsvg(l.t):'<span class="no">nincs lapka</span>'}<span class="card" style="${cs(c)}">${cur(c)}</span></span></th>${P.map(i=>`<td class="${l.win===i?'win':''}"><b>${l.m[i]}</b></td>`).join('')}</tr><tr class="res"><td colspan="${P.length+1}">${!l.t?`A ${CUR[c][0]} helyen nem maradt épület.`:l.win>=0?`<b>${T[l.t.t]}</b>: ${!fam()&&l.win===seat()?'te kapod':G.p[l.win].name+' kapja'}`:Math.max(...l.m)>0?`<b>${T[l.t.t]}</b>: döntetlen, senki nem kapja`:`<b>${T[l.t.t]}</b>: senkinek nincs ilyen pénze, senki nem kapja`}</td></tr>`).join('')}</tbody></table><p>${G.last.some(l=>l.win>=0&&!isBot(l.win))?(fam()||on?'Aki épületet kapott, még lerakhatja, aztán jön az értékelés.':'Rakd le a lapkáidat, aztán jön az értékelés.'):'Most jön a végső értékelés.'}</p><button class="go" id="d-last">Tovább</button>`);
}
const parts=p=>G.sc.map(s=>E.sum(s.rows.map(r=>r[G.p.indexOf(p)]))+s.w[G.p.indexOf(p)]);
function bars(p){const mx=Math.max(1,...G.p.map(q=>q.score));return `<div class="res3"><div><span>${p.name}${p.dirk?' (nem versenyez)':''}</span><b>${p.score}</b></div><p class="bar" style="margin:3px 0 0">${parts(p).map((v,i)=>v?`<i class="b${i}" style="width:${v/mx*100}%">${v/mx>.07?v:''}</i>`:'').join('')}</p></div>`}
// ---- Eredmények: ezen a telefonon tárolva ----
const SK='palota-stat';let stat=[];try{stat=JSON.parse(localStorage.getItem(SK))||[]}catch{}
const okG=g=>g&&typeof g.id==='string'&&Array.isArray(g.p)&&g.p.length;stat=stat.filter(okG);
const keepS=()=>{try{localStorage.setItem(SK,JSON.stringify(stat.slice(-400)))}catch{}};
function record(){
  if(G.saved)return;G.saved=true;
  const g={id:'g'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),at:Date.now(),fam:fam()||!!on,level:G.level,p:G.p.filter(p=>!p.dirk).map(p=>({n:p.name,bot:!!p.bot,s:p.score,w:E.wall(p.b)}))};
  stat.push(g);keepS();save();
}
const won=(g,x)=>g.p.every(q=>q===x||q.s<x.s);
function showStats(){
  const row=(n,l)=>`<tr><th>${esc(n)}</th><td><b>${l.length}</b></td><td><b>${l.filter(a=>won(...a)).length}</b></td><td><b>${Math.max(...l.map(a=>+a[1].s||0))}</b></td></tr>`,all=stat.flatMap(g=>g.p.filter(x=>!x.bot).map(x=>[g,x]));
  const head=`${heads}<th>Parti</th><th>Győzelem</th><th>Legjobb</th></tr></thead>`,solo=[['easy','Könnyű'],['hard','Nehéz']].map(([l,n])=>[n,all.filter(a=>!a[0].fam&&a[0].level===l)]).filter(a=>a[1].length);
  const f=all.filter(a=>a[0].fam),names=[...new Set(f.map(a=>a[1].n))].map(n=>[n,f.filter(a=>a[1].n===n)]).sort((a,b)=>b[1].filter(x=>won(...x)).length-a[1].filter(x=>won(...x)).length);
  const best=k=>all.reduce((a,b)=>!a||+b[1][k]>+a[1][k]?b:a,null),bs=best('s'),bw=best('w');
  open(`<h2>Eredmények</h2>${!all.length?'<p>Még nincs befejezett parti. Az első végeredmény itt fog megjelenni.</p>':`<div class="rank"><span>Legtöbb pont (${esc(bs[1].n)})</span><b>${+bs[1].s}</b></div><div class="rank"><span>Leghosszabb fal (${esc(bw[1].n)})</span><b>${+bw[1].w}</b></div>${solo.length?`<h3>Egyedül, robotok ellen</h3><table>${head}<tbody>${solo.map(a=>row(...a)).join('')}</tbody></table>`:''}${names.length?`<h3>Családi és online partik</h3><table>${head}<tbody>${names.map(a=>row(...a)).join('')}</tbody></table>`:''}<h3>Legutóbbi partik</h3>${stat.slice(-10).reverse().map(g=>`<p><b>${new Date(+g.at).toLocaleDateString('hu-HU',{month:'short',day:'numeric'})}</b> ${[...g.p].sort((a,b)=>b.s-a.s).map(x=>`${esc(x.n)} ${+x.s}`).join(', ')}</p>`).join('')}`}<button class="go" id="${G?'d-close':'d-back'}">Vissza</button>`);
}
function showEnd(){
  const r=G.p.filter(p=>!p.dirk).sort((a,b)=>b.score-a.score),top=r.filter(p=>p.score===r[0].score);
  open(`<div class="hero">${land(top[0].b)}</div><h2>${top.length>1?'Döntetlen az élen':!fam()&&top[0]===me()?'Nyertél!':`${top[0].name} nyert`}</h2>${[...r,...G.p.filter(p=>p.dirk)].map(bars).join('')}<p class="key">${['1.','2.','3.'].map((x,i)=>`<span><i class="b${i}"></i>${x} értékelés</span>`).join('')}</p>${on?'<button class="go" id="d-room">Vissza a szobába</button>':'<button class="go" id="d-new">Új játék</button>'}<button class="alt" id="d-stat">Eredmények</button><button class="alt" id="d-close">Megnézem a palotákat</button>`);
}
const pick=(n,l)=>`<div class="pick">${l.map(([v,s])=>`<button data-o="${n}" data-v="${v}" class="${String(opt[n])===String(v)?'on':''}" aria-pressed="${String(opt[n])===String(v)}">${s}</button>`).join('')}</div>`;
function start(){
  const demo={'0,0':{t:-1,w:0},'1,0':{t:4,w:2},'-1,0':{t:3,w:0},'-2,0':{t:5,w:12},'0,-1':{t:0,w:3},'-1,-1':{t:1,w:1},'-2,-1':{t:2,w:9}};
  open(`<div class="hero">${land(demo)}</div><h1>Palotaépítő</h1><p>Gyűjts pénzt, vegyél épületeket, és keríts fallal minél nagyobb palotát.</p>${pick('mode',[['solo','Egyedül'],['fam','Családi'],['online','Online']])}${opt.mode==='online'?lobbyForm():(opt.mode==='solo'?`<h3>Hány robot ellen?</h3>${pick('bots',[[1,'1'],[2,'2'],[3,'3']])}`:`<h3>Hányan játszotok?</h3>${pick('humans',[[2,'2'],[3,'3'],[4,'4']])}<div class="names">${Array.from({length:opt.humans},(_,i)=>`<input id="n${i}" data-n="${i}" maxlength="10" autocomplete="off" placeholder="${i+1}. játékos" aria-label="${i+1}. játékos neve" value="${esc(opt.names[i]||'')}">`).join('')}</div><h3>Hány robot játsszon veletek?</h3>${pick('fbots',[0,1,2,3].filter(n=>n+opt.humans<=5).map(n=>[n,n||'Egy sem']))}`)}${opt.mode==='online'?'':(opt.mode==='solo'||opt.fbots?`<h3>Milyen erősek a robotok?</h3>${pick('level',[['easy','Könnyű'],['hard','Nehéz']])}`:'')+'<button class="go" id="d-start">Játék indítása</button>'}<button class="alt" id="d-stat">Eredmények</button><button class="alt" id="d-rules">Szabályok</button><button class="alt" id="d-home">Másik játék</button>${G?'<button class="alt" id="d-close">Vissza a játékhoz</button>':''}`);
}
function rules(){open(`<h2>Így játssz</h2><h3>A köröd</h3><p>Egy lépésed van: pénzt veszel fel, épületet veszel, vagy átépítesz.</p><p><b>Pénz:</b> egy bármilyen kártya, vagy több, ha együtt legfeljebb 5-öt érnek.</p><p><b>Épület:</b> minden helynek saját pénzneme van. Visszajáró nincs, de ha pontosan fizetsz, újra te jössz. A vett lapkákat a kör végén rakod le.</p><p><b>Átépítés:</b> koppints az „Építek a tartalékból” gombra vagy egy tartalékban lévő lapkára, és tedd le vagy cseréld ki vele egy másikat. Saját lapkára koppintva azt a tartalékba teheted.</p>
<h3>Lerakás</h3><p>A lapkák nem forgathatók. Fal csak fal mellé kerülhet, nyitott oldal nyitott mellé. Mindenhová el kell jutni gyalog a szökőkúttól, és nem maradhat körbezárt lyuk. A játék csak a szabályos helyeket mutatja.</p>
<h3>Pontok</h3><p>Három értékelés van. Az elsőben csak az kap pontot, akinek a legtöbb van egy épületből, a másodikban az első kettő, a harmadikban az első három. Holtversenynél a helyek pontja összeadódik, eloszlik, és lefelé kerekítődik. A leghosszabb összefüggő külső fal szakaszonként 1 pont. A tartalék nem számít.</p>
<table>${heads}<th>1.</th><th>2.</th><th>3.</th></tr></thead><tbody>${T.map((n,t)=>`<tr><th>${dot(t)}${n} (${E.NUM[t]} db)</th><td>${1+t}</td><td>${8+t} / ${1+t}</td><td>${16+t} / ${8+t} / ${1+t}</td></tr>`).join('')}</tbody></table>
<h3>A játék vége</h3><p>Ha elfogynak a lapkák, a piacon maradtakat az kapja, akinek az adott pénznemből a legtöbb van, majd jön a harmadik értékelés.</p><h3>Családi mód</h3><p>Egy telefont adtok körbe. Két ember között a játék eltakarja a kártyákat, amíg a következő játékos át nem veszi.</p><h3>Online</h3><p>Az egyik telefonon szobát nyitsz, a többiek a hatbetűs kóddal lépnek be. Mindenki a saját kártyáit látja. Ha valakinek a telefonja kiesik, egy robot léphet helyette, amíg vissza nem ül. Online nincs visszavonás.</p><h3>Visszavonás</h3><p>A Menüben a legutóbbi köröd lépéseit egyenként visszavonhatod, a robotok azóta tett lépéseivel együtt. A játék vége után már nem lehet.</p><h3>Dirk</h3><p>Ha csak ketten játszanak, Dirk is jelen van. Nem lép, csak véletlen lapkákat kap, és elviheti előletek az épületek pontjait. Vett lapkát neki is adhatsz. Ilyenkor minden pénzkártyából csak kettő van a pakliban három helyett.</p><button class="go" id="${G?'d-close':'d-back'}">Értem</button>`)}
function showP(i){const p=G.p[i];open(`<h2>${p.name}${p.dirk?'':': palota'}</h2>${p.dirk?'<p>Dirk nem épít, csak a lapkái számítanak.</p>':`<div class="view">${land(p.b)}</div><p>Kézben ${p.hand.length} kártya, tartalékban ${p.res.length} lapka.</p>`}<table>${heads}${G.p.map(q=>`<th>${q.name}</th>`).join('')}</tr></thead><tbody>${T.map((n,t)=>`<tr><th>${dot(t)}${n}</th>${G.p.map(q=>`<td><b>${E.counts(q)[t]}</b></td>`).join('')}</tr>`).join('')}<tr><th>Fal hossza</th>${G.p.map(q=>`<td><b>${q.dirk?'–':E.wall(q.b)}</b></td>`).join('')}</tr></tbody></table><button class="go" id="d-close">Vissza a játékhoz</button>`)}
function showLog(){open(`<h2>Napló</h2>${[...G.log].reverse().map(l=>`<p><b>${G.p[l.i].name}</b> ${l.text}</p>`).join('')||'<p>Még nem történt semmi.</p>'}<button class="go" id="d-close">Vissza a játékhoz</button>`)}
function seats(){
  const rob=['Robi','Zita','Ottó','Manó'];if(opt.mode==='solo')return[{name:'Te'},...rob.slice(0,opt.bots).map(name=>({name,bot:true}))];
  const out=[];for(let i=0;i<opt.humans;i++){let n=(opt.names[i]||'').replace(/[<>&"'`]/g,'').trim()||`${i+1}. játékos`;while(out.some(s=>s.name===n))n+=' '+(i+1);out.push({name:n})}
  return[...out,...rob.filter(n=>!out.some(s=>s.name===n)).slice(0,opt.fbots).map(name=>({name,bot:true}))];
}
function menu(){if(on)return roomMenu();const u=G.phase!=='over'&&back[back.length-1];open(`<h2>Menü</h2><button class="alt" id="d-undo"${u?'':' disabled'}>${u?`Visszavonás: ${u.t}${fam()?` (${G.p[u.i].name})`:''}`:'Nincs visszavonható lépés'}</button><h3>Robotok tempója</h3>${pick('speed',[['calm','Nyugodt'],['fast','Gyors']])}<button class="alt" id="d-stat">Eredmények</button><button class="alt" id="d-rules">Szabályok</button><button class="alt" id="d-log">Napló</button><button class="alt" id="d-new">Új játék</button><button class="alt" id="d-home">Másik játék</button><button class="go" id="d-close">Vissza a játékhoz</button>`)}
$('dlg').oninput=e=>{if(e.target.id==='o-nick'){opt.nick=e.target.value;save()}if(e.target.dataset.n){opt.names[e.target.dataset.n]=e.target.value;save()}};
$('dlg').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(roomClick(b))return;
  if(b.dataset.o){const o=b.dataset.o,y=$('dlg').scrollTop;opt[o]=/bots|humans/.test(o)?+b.dataset.v:b.dataset.v;opt.fbots=Math.min(opt.fbots,5-opt.humans);save();if(o==='speed')menu();else start();$('dlg').scrollTop=y;return}
  const f={'d-start':()=>{run++;busy=false;back=[];G=E.newGame(seats(),opt.level);G.view=-1;seen=0;ended=false;reset();save();draw();close()},'d-rules':rules,'d-stat':showStats,'d-pass':()=>{G.view=G.turn;reset();save();draw();close()},'d-back':start,'d-close':()=>{if(G.phase==='over')ended=true;save();close()},'d-last':()=>{G.lastSeen=true;save();close()},'d-score':()=>{seen++;save();close()},'d-new':()=>{ended=true;start()},'d-log':showLog,'d-undo':undo,'d-home':()=>{save();location.href='../index.html'}}[b.id];f&&f()};
// ---- Koppintások ----
$('top').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.id==='menu')menu();else showP(+b.dataset.p)};
$('msg').onclick=showLog;
const can=()=>mine()&&G.phase==='act';
$('coins').onclick=e=>{const b=e.target.closest('[data-c]');if(!b||!can())return;const i=+b.dataset.c,o=sel.coins;reset();
  sel.coins=o.includes(i)?o.filter(x=>x!==i):E.takeOk(G,[...o,i])?[...o,i]:[i];draw()};
$('shop').onclick=e=>{const b=e.target.closest('[data-s]');if(!b||!can())return;const i=+b.dataset.s,same=sel.shop===i;reset();
  if(!same){sel.shop=i;const y=E.payment(me().hand,i,G.shop[i].cost);sel.pay=y?y.ids:me().hand.filter(c=>c.c===i).map(c=>c.id)}
  draw();$('hand').querySelector('.on')?.scrollIntoView({block:'nearest',inline:'nearest'})};
$('hand').onclick=e=>{const b=e.target.closest('button');if(!b||!mine())return;
  if(b.dataset.b){sel.bi=+b.dataset.b;sel.spot=null;return draw()}
  if(sel.shop===null||!can())return;const id=+b.dataset.h,c=me().hand.find(x=>x.id===id);if(!c||c.c!==sel.shop)return;
  sel.pay=sel.pay.includes(id)?sel.pay.filter(x=>x!==id):[...sel.pay,id];draw()};
$('land').onclick=e=>{if(!mine())return;const r=e.target.closest('[data-r]');
  if(r){if(!can())return;const i=+r.dataset.r,same=sel.res===i;reset();if(!same)sel.res=i;return draw()}
  const g=e.target.closest('[data-k]');if(!g)return;const k=g.dataset.k,p=me();
  if(G.phase==='place'){if(!p.b[k]&&k!==sel.spot){sel.spot=k;draw()}return}
  if(sel.res!==null){const t=p.res[sel.res];if((p.b[k]?E.swaps(p.b,t):E.spots(p.b,t)).includes(k)){sel.spot=k;draw()}return}
  if(!p.b[k])return;const same=sel.own===k;reset();
  if(!same){if(E.canRemove(p.b,k))sel.own=k;else sel.note=k==='0,0'?'A szökőkút mindig a helyén marad.':'Ezt most nem veheted ki, mert szabálytalan lenne a palota.'}
  draw()};
$('act').onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled)return;
  if(b.id==='g-end')return showEnd();if(on&&seatClick(b.id))return;if(!mine())return;
  if(b.id==='g-back'){reset();return draw()}
  if(b.id==='g-fromres'){const i=fromRes(me());reset();sel.res=i;return draw()}
  const was=JSON.stringify(G),turnKey=[G.round,G.turn,!!G.fin].join();
  const ok={'g-take':()=>E.take(G,sel.coins),'g-buy':()=>E.buy(G,sel.shop,sel.pay),'g-put':()=>E.place(G,sel.bi,sel.spot),'g-res':()=>E.place(G,sel.bi,'res'),'g-dirk':()=>E.place(G,sel.bi,'dirk'),'g-build':()=>E.build(G,sel.res,sel.spot),'g-store':()=>E.store(G,sel.own),'g-skip':()=>E.skip(G)}[b.id]?.();
  if(ok){ // a legutóbbi emberi kör lépései őrződnek meg, lépésenként visszavonhatóan
    if(on){push();return next()}
    if(back.length&&back[0].k!==turnKey)back=[];
    back.push({k:turnKey,g:was,seen,i:JSON.parse(was).turn,t:{'g-take':'pénzfelvétel','g-buy':'vásárlás','g-build':'átépítés','g-store':'átépítés','g-skip':'kör befejezése'}[b.id]||'lerakás'});next()}};
function undo(){
  const b=back.pop();if(!b||G.phase==='over')return;const v=G.view;
  run++;busy=false;stage=null;G=JSON.parse(b.g);seen=b.seen;ended=false;
  if(fam()&&v!==b.i)G.view=-1; // ha már másnál van a telefon, előbb vissza kell adni
  reset();save();draw();close();
}
// ---- Online szoba ----
// Mindig egyvalaki írja a közös állást: az, aki épp lép, robotnál pedig az utolsó emberi lépő telefonja (runner).
// Minden állásnak sorszáma van (seq), a nagyobb nyer, így kapcsolatszakadás után is egyezik mindenkinél.
const ABC='ABCDEFGHJKLMNPRSTUVXYZ',rid=n=>Array.from(crypto.getRandomValues(new Uint32Array(n)),x=>ABC[x%ABC.length]).join('');
const nick=()=>(opt.nick||'').replace(/[<>&"'`]/g,'').trim().slice(0,10),here=id=>id===on.id||Date.now()-(on.ping[id]||on.t0)<25000;
const inRoom=()=>on.R.phase==='lobby'?on.R.members.some(m=>m.id===on.id):on.R.G.p.some(p=>p.id===on.id),isHost=()=>on.R.host===on.id;
function push(){
  if(on){const R=on.R;R.seq++;R.from=R.runner=on.id;R.at=Date.now();if(G&&R.phase==='play'){const{lastSeen,saved,view,...g}=G;R.G=g}Net.state(R);if(G&&R.phase==='play')R.G=G}
  save();
}
function got(S){ // új állás érkezett
  if(!on||S?.v!==1||!Array.isArray(S.members)||Date.now()-S.at>864e5)return;
  on.ping[S.from]=Math.max(on.ping[S.from]||0,S.at>Date.now()-25000?Date.now():0);const c=on.R;
  if(c&&(S.seq<c.seq||S.seq===c.seq&&S.from>=c.from)){ // elavult állás került ki: az utolsó író újraküldi a jót
    if(S.seq<c.seq&&c.from===on.id){clearTimeout(on.heal);on.heal=setTimeout(()=>on&&on.R&&resend(),800)}return}
  on.R=S;queue.push(S);pump();
}
async function pump(){
  if(pumping)return;pumping=true;
  while(on&&queue.length){while(busy)await new Promise(r=>setTimeout(r,30));if(!on)break;await apply(queue.shift())}
  pumping=false;if(on){save();loop()}
}
async function apply(S){
  on.failed=false;
  if(S.phase==='lobby'){if(inRoom())showLobby();else{askIn();showWait()}return}
  if(!S.G.p.some(p=>p.id===on.id)){G=null;return showWait()}
  if(!G||G.gid!==S.G.gid){G=S.G;seen=0;ended=false;reset();stage=null;draw();if($('dlg').dataset.must)close();awake();return}
  const o=G;G=S.G;G.lastSeen=o.lastSeen;G.saved=o.saved;
  if(queue.length<3&&!document.hidden&&o.phase!=='over'&&other(o.turn)){busy=true;const me=on;await reveal(o);if(on!==me)return;busy=false}
  reset();draw();
}
function resend(){const{lastSeen,saved,view,...g}=on.R.G||{};Net.state({...on.R,G:on.R.G?g:undefined})}
function heard(m){
  if(!on||typeof m.id!=='string')return;if(m.t==='bye')on.ping[m.id]=1;else on.ping[m.id]=Date.now();
  const R=on.R;if(!R||queue.length)return;
  if(R.phase==='lobby'&&isHost()){
    const i=R.members.findIndex(x=>x.id===m.id);
    if(m.t==='join'&&i<0&&R.members.length<MAX){let n=String(m.name||'').trim().slice(0,10)||'Vendég';for(let k=2;R.members.some(x=>x.name===n);k++)n=n.replace(/ \d+$/,'').slice(0,8)+' '+k;
      R.members.push({id:m.id,name:n});R.fbots=Math.min(R.fbots,MAX-R.members.length);push();showLobby()}
    if(m.t==='bye'&&i>0){R.members.splice(i,1);push();showLobby()}
  }
  if(m.t==='seat'&&R.phase==='play'&&G&&G.phase!=='over'&&(isBot(G.turn)?R.runner:G.p[G.turn].id)===on.id)sitBack(m.id);
}
function sitBack(id){const p=G.p.find(p=>p.id===id);if(!p?.away)return;p.bot=false;delete p.away;push();if(!busy){draw();loop()}}
function seatClick(id){
  if(queue.length||busy&&id!=='g-seat')return id==='g-sub'||id==='g-seat';
  if(id==='g-sub'){const p=G.p[G.turn];if(!isBot(G.turn)&&!here(p.id)){p.bot=p.away=true;push();next()}return true}
  if(id==='g-seat'){Net.msg({t:'seat',id:on.id});const me=on;setTimeout(()=>{if(on===me&&!queue.length&&!busy&&G?.p[mi()]?.away)sitBack(on.id)},5000);$('act').querySelector('button').disabled=true;return true}
  return false;
}
let ticker=0,lock=null;
async function awake(){try{if(on&&!document.hidden&&(!lock||lock.released))lock=await navigator.wakeLock?.request('screen')}catch{}}
function tick(){
  if(!on)return;Net.msg({t:'ping',id:on.id});askIn();
  if(!on.R&&!on.failed&&Date.now()-on.t0>14000){on.failed=true;showWait()}
  if($('dlg').open){if(on.R?.phase==='lobby'&&inRoom()&&$('d-leave')&&!$('d-close'))showLobby()}
  else if(G&&!busy&&!queue.length&&!mine()&&G.phase!=='over')draw();
}
const askIn=()=>{if(on?.R?.phase==='lobby'&&!inRoom())Net.msg({t:'join',id:on.id,name:on.name})};
function enter(o){ // belépés: a helyi játék félreteszi magát, kilépéskor visszajön
  if(!on)off={G,seen,ended,back};run++;busy=false;queue=[];pumping=false;back=[];stage=null;
  on={ping:{},t0:Date.now(),R:null,...o};G=on.R?.phase==='play'?on.R.G:null;
  clearInterval(ticker);ticker=setInterval(tick,4000);
  const me=on;Net.connect(on.code,{state:S=>on===me&&got(S),msg:m=>on===me&&heard(m),
    link:()=>{if(on!==me)return;Net.msg({t:'ping',id:on.id});if(G&&!busy&&!$('dlg').open&&!queue.length)draw()},
    resend:s=>{if(on===me&&on.R&&s<on.R.seq&&!queue.length)resend()}}).catch(()=>{if(on===me){on.failed=true;showWait()}});
}
function leaveRoom(){
  if(on.R&&isHost()&&(on.R.phase==='lobby'||G?.phase==='over'))Net.clear();
  Net.msg({t:'bye',id:on.id});clearInterval(ticker);run++;busy=false;queue=[];const N=on;on=null;setTimeout(()=>{if(!on||on===N)Net.leave()},400);
  try{localStorage.removeItem(OKEY)}catch{}lock?.release?.().catch(()=>{});lock=null;
  ({G,seen,ended,back}=off||{G:null,seen:0,ended:false,back:[]});off=null;stage=null;if(location.hash)history.replaceState(null,'',location.pathname+location.search);reset();save();if(G)draw();start();
}
const link=()=>location.origin+location.pathname+'#'+on.code;
let formErr='';
function lobbyForm(){
  if(!Net.able())return'<p class="err">Az online játékhoz a játékot https címről kell megnyitni.</p>';
  const c=location.hash.slice(1).toUpperCase();return `<h3>A neved</h3><input id="o-nick" maxlength="10" autocomplete="off" placeholder="Név" aria-label="A neved" value="${esc(opt.nick||'')}">${formErr?`<p class="err">${formErr}</p>`:''}<button class="go" id="o-host">Új szobát nyitok</button><h3>Vagy belépek egy szobába</h3><input id="o-code" maxlength="6" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="KÓD" aria-label="Szobakód" value="${/^[A-Z]{6}$/.test(c)?c:''}"><button class="alt" id="o-join">Belépés a kóddal</button>`;
}
function showWait(){
  const R=on.R;
  if(R?.phase==='play'){const l=R.G.p.filter(p=>p.id);return open(`<h2>${esc(on.code)}</h2><p>Ebben a szobában már megy a játék. Ha te is játszol benne, válaszd ki, ki vagy:</p>${l.map(p=>`<button class="alt" data-me="${p.id}">${p.name}</button>`).join('')}<button class="go" id="d-leave">Mégsem</button>`,1)}
  const full=R&&R.members.length>=MAX;
  open(`<h2>${on.failed?'Nem találom a szobát':'Csatlakozás…'}</h2><div class="code">${esc(on.code)}</div><p>${on.failed?'Ellenőrizd a kódot, és azt, hogy a szobát nyitó telefonon nyitva van-e a játék.':full?`A szoba betelt, legfeljebb ${MAX} játékos fér el.`:R?'Megvan a szoba, várjuk a házigazda telefonját.':'Keresem a szobát.'}</p><button class="go" id="d-leave">${on.failed?'Vissza':'Mégsem'}</button>`,1);
}
const mems=l=>l.map(m=>`<div class="mem"><i class="${here(m.id)?'up':''}"></i>${m.name}${m.id===on.id?' (te)':''}<small>${m.id===on.R.host?'házigazda':here(m.id)?'':'nincs itt'}</small></div>`).join('');
const pickR=(n,l)=>`<div class="pick">${l.map(([v,s])=>`<button data-q="${n}" data-v="${v}" class="${String(on.R[n])===String(v)?'on':''}" aria-pressed="${String(on.R[n])===String(v)}">${s}</button>`).join('')}</div>`;
function showLobby(){
  const R=on.R,n=R.members.length,h=isHost(),host=R.members.find(m=>m.id===R.host),y=$('dlg').scrollTop;
  open(`<h2>Szoba</h2><div class="code">${esc(on.code)}</div><button class="alt" id="o-share">${on.copied?'A link a vágólapon van':'Meghívó küldése'}</button><h3>Játékosok</h3>${mems(R.members)}
${h?`<h3>Robotok</h3>${pickR('fbots',[0,1,2,3].filter(x=>x+n<=MAX).map(x=>[x,x||'Egy sem']))}${R.fbots?`<h3>Milyen erősek a robotok?</h3>${pickR('level',[['easy','Könnyű'],['hard','Nehéz']])}`:''}<button class="go" id="o-start"${n<2?' disabled':''}>${n<2?'Várjuk a többieket':'Játék indítása'}</button>`:`<p>${R.fbots?`Veletek játszik ${R.fbots} robot. `:''}Várjuk, hogy ${host?.name||'a házigazda'} elindítsa a játékot.</p>`}<button class="alt" id="d-leave">Kilépés a szobából</button>`,1);$('dlg').scrollTop=y;
}
function roomMenu(){open(`<h2>Menü</h2><div class="code">${esc(on.code)}</div>${mems(G.p.filter(p=>p.id))}<h3>Robotok tempója</h3>${pick('speed',[['calm','Nyugodt'],['fast','Gyors']])}<button class="alt" id="d-rules">Szabályok</button><button class="alt" id="d-log">Napló</button><button class="alt" id="d-leave">Kilépés a szobából</button><button class="go" id="d-close">Vissza a játékhoz</button>`)}
function roomClick(b){
  if(b.id==='o-host'||b.id==='o-join'){
    if(!nick()){formErr='Írd be a neved.';start();$('o-nick').focus();return true}
    const code=b.id==='o-host'?rid(6):$('o-code').value.toUpperCase().replace(/[^A-Z]/g,'');if(code.length!==6){formErr='A szobakód hat betű.';start();$('o-code').focus();return true}
    formErr='';const id=rid(10),name=nick();
    if(b.id==='o-host'){enter({code,id,name,R:{v:1,seq:1,from:id,at:Date.now(),phase:'lobby',host:id,runner:id,level:opt.level,fbots:0,members:[{id,name}]}});showLobby();save()}
    else{enter({code,id,name});showWait()}
    return true}
  if(!on)return false;
  if(b.id==='d-leave'){leaveRoom();return true}
  if(b.id==='o-share'){const text=`Gyere játszani! Szobakód: ${on.code}`,done=()=>{if(on){on.copied=true;if(on.R?.phase==='lobby')showLobby();setTimeout(()=>on&&(on.copied=false),4000)}};
    if(navigator.share)navigator.share({title:'Palotaépítő',text,url:link()}).catch(()=>{});else navigator.clipboard?.writeText(link()).then(done).catch(()=>{});return true}
  if(b.dataset.q){on.R[b.dataset.q]=b.dataset.q==='fbots'?+b.dataset.v:b.dataset.v;push();showLobby();return true}
  if(b.dataset.me){on.id=b.dataset.me;on.name=b.textContent;G=on.R.G;G.lastSeen=true;seen=G.sc.length;ended=false;reset();save();draw();close();awake();return true}
  if(b.id==='o-start'){const R=on.R,l=R.members;if(l.length<2||queue.length)return true;
    const rob=['Robi','Zita','Ottó','Manó'].filter(n=>!l.some(m=>m.name===n)).slice(0,R.fbots).map(name=>({name,bot:true}));
    G=E.newGame([...l.map(m=>({id:m.id,name:m.name})),...rob],R.level);G.gid=rid(8);R.phase='play';seen=0;ended=false;stage=null;reset();push();draw();close();awake();return true}
  if(b.id==='d-room'){ended=true;save();
    if(isHost()){on.R.phase='lobby';on.R.members=on.R.members.filter(m=>here(m.id));delete on.R.G;push();showLobby()}
    else open(`<h2>Szoba</h2><div class="code">${esc(on.code)}</div><p>Várjuk, hogy a házigazda új partit indítson.</p><button class="alt" id="d-leave">Kilépés a szobából</button>`,1);return true}
  return false;
}
document.addEventListener('visibilitychange',()=>{if(!on)return;if(document.hidden){on.slept=Date.now();return}on.t0=Date.now();on.ping={};Net.wake(Date.now()-(on.slept||Date.now())>10000);awake()});
addEventListener('online',()=>on&&Net.wake());
function boot(d){
  if(!d?.G)try{d=JSON.parse(localStorage.getItem(KEY))}catch{d=null}
  if(d?.opt)opt={...opt,...d.opt};
  if(d?.G?.v===1){G=d.G;seen=d.seen||0;ended=!!d.ended;back=Array.isArray(d.back)?d.back:[];if(fam()&&!d.live)G.view=-1;draw();setTimeout(loop)}
  let s=null;try{s=JSON.parse(localStorage.getItem(OKEY))}catch{}
  const hash=location.hash.slice(1).toUpperCase(),inv=/^[A-Z]{6}$/.test(hash)&&hash!==s?.code;
  if(Net.able()&&s?.R&&!inv&&Date.now()-s.R.at<864e5){enter({code:s.code,id:s.id,name:s.name,R:s.R});seen=s.seen||0;ended=!!s.ended;if(G){G.lastSeen=s.last;G.saved=s.saved;reset();draw();awake()}loop()}
  else if(inv){opt.mode='online';start()}
  else if(!G)start();
}
boot();
if('serviceWorker' in navigator&&location.protocol==='https:'||location.hostname==='localhost')navigator.serviceWorker?.register('../sw.js').catch(()=>{});
}
