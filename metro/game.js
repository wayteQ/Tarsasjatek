{
const $=i=>document.getElementById(i),E=Game,KEY='metro-1',OKEY='metro-online',SK='metro-stat',MAX=6;
const COL=[['sárga','#ffc400','#161d2e'],['kék','#1f6fd6','#fff'],['narancs','#f0641a','#161d2e'],['zöld','#1b8f4c','#fff'],['lila','#8e3fa8','#fff'],['fekete','#23262d','#fff']];
const cv=i=>`--c:${COL[i][1]};--t:${COL[i][2]}`,dot=i=>`<span class="dot" style="${cv(i)}"></span>`;
// ---- Rajz: egy mező 60 egység ----
const C=60,PX=[[20,0],[40,0],[60,20],[60,40],[40,60],[20,60],[0,40],[0,20]],IN=[[0,1],[-1,0],[0,-1],[1,0]];
const path=(p,q)=>{const a=PX[p],b=PX[q],i=IN[p>>1],j=IN[q>>1],h=p>>1===q>>1?17:Math.min(27,(Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1]))*.45);
  return `M${a[0]} ${a[1]}C${a[0]+i[0]*h} ${a[1]+i[1]*h} ${b[0]+j[0]*h} ${b[1]+j[1]*h} ${b[0]} ${b[1]}`};
const rail=(p,q)=>`<path d="${path(p,q)}" fill="none" stroke="#fffdf6" stroke-width="11"/><path d="${path(p,q)}" fill="none" stroke="#a3aab8" stroke-width="6"/>`;
const line=(p,q,c,thin)=>`<path d="${path(p,q)}" fill="none" stroke="#161d2e" stroke-width="${thin?7:11}"/><path d="${path(p,q)}" fill="none" stroke="${c}" stroke-width="${thin?4.500:8}"/>`;
const bed='<path d="M0 0h60v60H0z" fill="#fffdf6" stroke="#c3c9d4"/>';
const tile=t=>`<svg viewBox="0 0 60 60" aria-hidden="true">${bed}${[0,2,4,6].map(p=>rail(p,E.link(t,p))).join('')}</svg>`;
const BACK='<svg viewBox="0 0 60 60" aria-hidden="true"><path d="M0 0h60v60H0z" fill="#1f5fd0"/><path d="M7 7h46v46H7z" fill="none" stroke="#fff" stroke-width="3"/><path d="M17 43V18l13 15 13-15v25" fill="none" stroke="#fff" stroke-width="6" stroke-linejoin="round"/></svg>';
let brick='';for(let r=0;r<2;r++)brick+=`<path d="M${r?-12:0} ${r*13}h24v13h-24zM${r?12:24} ${r*13}h24v13h-24z${r?'M36 13h24v13H36z':''}" fill="#f3f5f8" stroke="#ccd3de"/>`;
// s: {b,own,fin}; o.cells: választható mezők, o.ghost: {k,t}, o.st: kiemelt állomás, o.pop: új lapka, o.flash: most elkészült vonalak
function board(s,o={}){
  const b=o.ghost?{...s.b,[o.ghost.k]:{t:o.ghost.t}}:s.b,on={},top=[];
  for(let i=1;i<33;i++){if(s.own[i]<0&&i!==o.st)continue;const l=E.trace(b,i);
    for(const [k,p,q] of l.c)((on[k]=on[k]||[])).push({p,q,i,c:s.own[i]<0?'#cfd5df':COL[s.own[i]][1],thin:!!s.fin[i]})}
  const at=(k,h,x='')=>{const [X,Y]=E.xy(k);return `<g transform="translate(${X*C} ${Y*C})"${x}>${h}</g>`};
  let h='<path d="M0 0h480v480H0z" fill="#8f9bb3"/>';
  for(const k of E.CELLS)if(!b[k])h+=at(k,`<path d="M0 0h60v60H0z" fill="#8f9bb3" stroke="#7583a0"/>${o.cells?.includes(k)?'<path d="M5 5h50v50H5z" fill="#ffffff70" stroke="#fff" stroke-width="2.500" stroke-dasharray="7 5"/>':''}`,` data-k="${k}"`);
  for(const k in b){const L=on[k]||[],t=b[k].t,g=[0,2,4,6].filter(p=>!L.some(x=>x.p===p)).map(p=>rail(p,E.link(t,p))).join('');
    top.push([k,L]);h+=at(k,`<g${o.pop===k?' class="pop"':''}>${bed}${g}</g>`,` data-k="${k}"`)}
  for(const [k,L] of top)h+=at(k,[...L].sort((a,z)=>z.thin-a.thin||(a.i===o.st)-(z.i===o.st)).map(x=>`<g${o.flash?.includes(x.i)?' class="flash"':''}${o.st&&x.i!==o.st?' opacity=".22"':''}>${line(x.p,x.q,x.c,x.thin&&x.i!==o.st&&!o.flash?.includes(x.i))}</g>`).join(''),' pointer-events="none"');
  if(o.ghost)h+=at(o.ghost.k,'<path d="M1.500 1.500h57v57h-57z" fill="none" stroke="#e0218a" stroke-width="4"/>',' pointer-events="none"');
  // középső állomások: ide érve dupla a pont
  h+='<path d="M180 180h120v120H180z" fill="#1f5fd0"/><path d="M188 188h104v104H188z" fill="none" stroke="#fff" stroke-width="3"/><text x="240" y="253" font-size="40" fill="#fff">2×</text>';
  for(let d=0;d<4;d++)for(const x of [20,80])h+=`<g transform="rotate(${d*90} 240 240) translate(${180+x} 180)"><path d="M-7 0v-1h14v1a7 9 0 0 1-14 0z" fill="#161d2e"/></g>`;
  h+='<path d="M0 0h480v480H0z" fill="none" stroke="#161d2e" stroke-width="3"/>';
  for(let i=1;i<33;i++){const a=E.ST[i],d=a.p>>1,w=s.own[i],f=s.fin[i],g=i===o.st,c=w<0?['','#cfd5df','#161d2e']:COL[w];
    const [px,py]=PX[a.p],[qx,qy]=PX[a.p+1],X=a.x*C,Y=a.y*C,v=[[0,-1],[1,0],[0,1],[-1,0]][d],cx=X+px+v[0]*19,cy=Y+py+v[1]*19;
    h+=`<g data-s="${i}" role="button" aria-label="${i}. állomás, ${E.NAMES[i]}"><path d="M0 0h60v38H0z" transform="${['translate('+X+' '+(Y-38)+')','translate('+(X+98)+' '+Y+') rotate(90)','translate('+X+' '+(Y+60)+')','translate('+X+' '+Y+') rotate(90)'][d]}" fill="#0000"/>
<path d="M${X+px} ${Y+py}l${v[0]*8} ${v[1]*8}" stroke="${f?'#a3aab8':'#161d2e'}" stroke-width="10"/><g transform="translate(${X+qx} ${Y+qy}) rotate(${d*90})"><path d="M-7 1v-6a7 8 0 0 1 14 0v6z" fill="#161d2e"/></g>
<path d="M${cx-12} ${cy-12}h24v24h-24z" fill="${f?'#fffdf6':c[1]}" stroke="${g?'#e0218a':f?c[1]:'#161d2e'}" stroke-width="${g||f?4:1.500}"/><text x="${cx}" y="${cy+6}" font-size="17" fill="${f?'#161d2e':c[2]}">${i}</text></g>`}
  return `<svg viewBox="${o.crop||'-36 -36 552 552'}"${o.crop?' preserveAspectRatio="xMidYMid slice"':''} font-family="Barlow Condensed,Arial Narrow,Arial,sans-serif" font-weight="700" text-anchor="middle"><defs><pattern id="wall${o.crop?2:''}" width="48" height="26" patternUnits="userSpaceOnUse">${brick}</pattern></defs><path d="M-36-36h552v552H-36z" fill="url(#wall${o.crop?2:''})"/>${h}</svg>`;
}
// ---- Állapot ----
let G=null,ended=false,timer=0,busy=false,run=0,back=null,sel={},opt={mode:'solo',bots:2,level:'hard',humans:2,fbots:0,names:[],speed:'calm',nick:'',hand:1,free:0,open:0};
let on=null,off=null,queue=[],pumping=false; // on: online szoba, off: a félretett helyi játék
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const reset=()=>sel={id:null,k:null,r:0,st:0};reset();
const save=()=>{try{
  if(on?.R){if(on.R.phase==='play'&&!queue.length&&!pumping&&G)on.R.G=G;localStorage.setItem(OKEY,JSON.stringify({code:on.code,id:on.id,name:on.name,R:on.R,ended,saved:!!G?.saved}))}
  localStorage.setItem(KEY,JSON.stringify(on?{...off,opt}:{G,ended,opt,back}))}catch{}};
const mi=()=>on&&G?G.p.findIndex(p=>p.id===on.id):-1,isBot=i=>!!G.p[i].bot,other=i=>isBot(i)||!!on&&i!==mi(); // mi: a saját helyem; other: nem ezen a gépen lép
const people=()=>G.p.map((_,i)=>i).filter(i=>!isBot(i)),fam=()=>!on&&people().length>1;
// G.view: családi módban kinél van a telefon (-1: még senkinél); seat(): kinek a lapkái látszanak
const seat=()=>on?Math.max(0,mi()):fam()?!isBot(G.turn)?G.turn:G.view>=0?G.view:people()[0]:people()[0]??0;
const hidden=()=>fam()&&!G.open&&G.phase!=='over'&&(isBot(G.turn)?!(G.view>=0):G.view!==G.turn);
const mine=()=>!!G&&!busy&&!queue.length&&G.phase!=='over'&&!other(G.turn)&&!hidden(),me=()=>G.p[seat()];
const cur=()=>{const l=E.options(G);return l.find(t=>t.id===sel.id)||l[0]};
const spots=()=>{const t=cur(),u=E.turnTile(t.t,sel.r);return E.moves(G,t.t).filter(m=>m.t===u).map(m=>m.k)};
function news(){const l=[];for(let i=G.log.length-1;i>=0&&G.log[i].i!==seat();i--)l.unshift(`${G.p[G.log[i].i].name} ${G.log[i].text}`);return l}
const who=i=>!fam()&&i===seat()?'te':G.p[i].name;
function lineInfo(s){
  const w=G.own[s],f=G.fin[s],l=E.trace(G.b,s);
  return `<b>${s}. ${E.NAMES[s]}</b> `+(w<0?'senkié, nem ér pontot.':`– ${!fam()&&w===seat()?'a te vonalad':G.p[w].name+' vonala'}, ${f?`kész: ${f.v} pont${f.mid?' (duplán)':''}.`:l.c.length?`eddig ${l.c.length} pont, még nyitott.`:'még nem indult el.'}`);
}
function top(){$('top').innerHTML=G.p.map((q,i)=>`<button id="p${i}" data-p="${i}" style="${cv(i)}" class="${G.turn===i&&G.phase!=='over'?'on':''}" aria-label="${q.name}, ${q.score} pont, részletek">${q.name}<b>${q.score}</b></button>`).join('')+'<button id="menu">Menü</button>'}
function draw(){
  top();const hid=hidden(),act=mine(),p=me(),t=act?cur():null,u=t&&E.turnTile(t.t,sel.r),cells=act?spots():[];
  if(sel.k&&!cells.includes(sel.k))sel.k=null;
  $('land').innerHTML=board(G,{cells,ghost:sel.k?{k:sel.k,t:u}:null,st:sel.st,pop:null});
  const l=hid?[]:act&&G.drawn?[G.drawn,...p.hand]:p.hand;
  $('hand').innerHTML=(hid?G.p[G.turn].hand.map(()=>`<span class="ht">${BACK}</span>`).join(''):l.map(x=>{const on=act&&x===t,can=act&&E.options(G).includes(x);
    return `<button class="ht ${on?'on':''}" data-t="${x.id}"${can?'':' disabled'} aria-label="Vágánylapka">${tile(on?u:x.t)}</button>`}).join(''))+
   `<div class="side">${act&&G.free?'<button class="alt" id="g-turn">Forgatom</button>':act&&E.canDraw(G)?'<button class="alt" id="g-draw">Mást húzok</button>':''}<span>${act&&G.drawn?'A húzott lapkát kell letenned.':G.bag.length?`Még ${G.bag.length} lapka van a pakliban`:G.phase==='over'?'':'Elfogyott a pakli'}</span></div>`;
  let m='',a='',n=news().slice(-G.p.length*2).join(' · ');
  const go=(id,s,off)=>`<button class="go" id="${id}"${off?' disabled':''}>${s}</button>`;
  if(G.phase==='over'){m='Vége a játéknak.';a=go('g-end','Eredmény')}
  else if(on&&G.p[mi()]?.away){m='Most robot játszik helyetted.';a=go('g-seat','Visszaülök a helyemre')}
  else if(!act){const q=G.p[G.turn],gone=on&&Net.online()&&!isBot(G.turn)&&!here(q.id);
    m=gone?`${q.name} telefonja nem elérhető.`:isBot(G.turn)||on?`${q.name} gondolkodik…`:`${q.name} következik.`;
    a=gone?go('g-sub','Robot lépjen helyette'):go('g-no',isBot(G.turn)?'Robotok lépnek':on?`${q.name} lép`:'Add tovább a telefont',1)}
  else{
    if(sel.k){const r=E.results(G,sel.k,u);n='';
      m=r.length?'Itt elkészül: '+r.map(x=>`${dot(x.i)}${who(x.i)} +${x.v}${x.mid?' (dupla)':''}`).join(', '):'Itt még egy vonal sem készül el.'}
    else m=`${fam()?p.name+', te jössz':'Te jössz'}: ${cells.length?'koppints egy világos mezőre.':'így nem fér le sehová, forgasd el a lapkát.'}`;
    a=go('g-put','Ide teszem',!sel.k)+(G.free&&E.canDraw(G)?'<button class="alt" id="g-draw">Mást húzok</button>':'')}
  if(sel.st){m=lineInfo(sel.st);n='Koppints újra az állomásra a teljes térképhez.'}
  if(on&&!Net.online())n='Nincs kapcsolat, újracsatlakozás…';
  $('msg').innerHTML=`<span>${m}</span>${n?`<small>${n}</small>`:''}`;$('act').innerHTML=a;
}
const wait=ms=>new Promise(r=>setTimeout(r,ms*(opt.speed==='fast'?.35:1)));
// Egy lépés bemutatása: o a lépés előtti állás, G már az új
async function reveal(o){
  const my=++run,p=G.p[o.turn],fresh=G.ln-o.ln>0?G.log.slice(-Math.min(G.log.length,G.ln-o.ln)):[],done=Object.keys(G.fin).filter(s=>!o.fin[s]).map(Number);
  top();$('land').innerHTML=board(G,{pop:G.n>o.n?G.last:null,flash:done});
  $('msg').innerHTML=`<span><b>${p.name}</b> ${fresh.map(l=>l.text).join(', ')}</span>`;$('act').innerHTML='<button class="go" disabled>…</button>';
  G.p.forEach((q,i)=>q.score>o.p[i].score&&$('p'+i).classList.add('got'));
  await wait(done.length?2300+500*Math.min(3,done.length-1):G.n>o.n?1000:600);return my===run;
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
  if(G.phase==='over'){record();if(!ended)showEnd();return}
  if(on&&isBot(G.turn)&&on.R.runner!==on.id)timer=setTimeout(botStep,14000+4000*Math.max(0,mi())); // ha a robotokat léptető telefon elmegy, másik veszi át
  else if(isBot(G.turn))timer=setTimeout(botStep,450*(opt.speed==='fast'?.35:1));
  else if(hidden())showPass();
}
// ---- Ablakok ----
function open(h,must){clearTimeout(timer);const d=$('dlg');if(must)d.dataset.must=1;else delete d.dataset.must;d.innerHTML=h;if(!d.open)d.showModal();d.scrollTop=0}
const close=()=>$('dlg').close();
$('dlg').addEventListener('close',()=>{if(!G&&!on)return start();loop()});
$('dlg').addEventListener('cancel',e=>{if(!G||$('dlg').dataset.must||hidden()&&!isBot(G.turn))e.preventDefault()});
function showPass(){const n=news(),p=G.p[G.turn];open(`<div class="pass"><p>Add tovább a telefont neki:</p><h2>${p.name}</h2></div>${n.length?`<h3>Mióta legutóbb nálad volt</h3>${n.map(x=>`<p>${x}</p>`).join('')}`:''}<button class="go" id="d-pass">Én vagyok ${p.name}</button><button class="alt" id="d-new">Új játék</button>`)}
// ---- Eredmények: ezen az eszközön tárolva ----
let stat=[];try{stat=JSON.parse(localStorage.getItem(SK))||[]}catch{}
stat=Array.isArray(stat)?stat.filter(g=>g&&Array.isArray(g.p)&&g.p.length):[];
const lines=i=>Object.entries(G.fin).filter(([s])=>G.own[s]===i).map(([s,f])=>({s:+s,...f})).sort((a,b)=>b.v-a.v);
function record(){
  if(G.saved)return;G.saved=true;
  stat.push({at:Date.now(),fam:fam()||!!on,level:G.level,p:G.p.map((p,i)=>({n:p.name,bot:!!p.bot,s:p.score,l:lines(i)[0]?.v||0}))});
  try{localStorage.setItem(SK,JSON.stringify(stat.slice(-400)))}catch{}save();
}
const won=(g,x)=>g.p.every(q=>q===x||q.s<x.s);
function showStats(){
  const row=(n,l)=>`<tr><th>${esc(n)}</th><td><b>${l.length}</b></td><td><b>${l.filter(a=>won(...a)).length}</b></td><td><b>${Math.max(...l.map(a=>+a[1].s||0))}</b></td></tr>`,all=stat.flatMap(g=>g.p.filter(x=>!x.bot).map(x=>[g,x]));
  const head='<thead><tr><th></th><th>Parti</th><th>Győzelem</th><th>Legjobb</th></tr></thead>',solo=[['easy','Könnyű'],['hard','Nehéz']].map(([l,n])=>[n,all.filter(a=>!a[0].fam&&a[0].level===l)]).filter(a=>a[1].length);
  const f=all.filter(a=>a[0].fam),names=[...new Set(f.map(a=>a[1].n))].map(n=>[n,f.filter(a=>a[1].n===n)]).sort((a,b)=>b[1].filter(x=>won(...x)).length-a[1].filter(x=>won(...x)).length);
  const best=k=>all.reduce((a,b)=>!a||+b[1][k]>+a[1][k]?b:a,null),bs=best('s'),bl=best('l');
  open(`<h2>Eredmények</h2>${!all.length?'<p>Még nincs befejezett parti. Az első végeredmény itt fog megjelenni.</p>':`<div class="rank"><span>Legtöbb pont (${esc(bs[1].n)})</span><b>${+bs[1].s}</b></div><div class="rank"><span>Legtöbbet érő vonal (${esc(bl[1].n)})</span><b>${+bl[1].l}</b></div>${solo.length?`<h3>Egyedül, robotok ellen</h3><table>${head}<tbody>${solo.map(a=>row(...a)).join('')}</tbody></table>`:''}${names.length?`<h3>Családi és online partik</h3><table>${head}<tbody>${names.map(a=>row(...a)).join('')}</tbody></table>`:''}<h3>Legutóbbi partik</h3>${stat.slice(-10).reverse().map(g=>`<p><b>${new Date(+g.at).toLocaleDateString('hu-HU',{month:'short',day:'numeric'})}</b> ${[...g.p].sort((a,b)=>b.s-a.s).map(x=>`${esc(x.n)} ${+x.s}`).join(', ')}</p>`).join('')}`}<button class="go" id="${G?'d-close':'d-back'}">Vissza</button>`);
}
function showEnd(){
  const r=G.p.map((p,i)=>({p,i,l:lines(i)})).sort((a,b)=>b.p.score-a.p.score),t=r.filter(x=>x.p.score===r[0].p.score);
  open(`<h2>${t.length>1?'Döntetlen az élen':!fam()&&t[0].i===seat()?'Nyertél!':`${t[0].p.name} nyert`}</h2>${r.map(x=>`<div class="rank"><span>${dot(x.i)}${x.p.name}<small>Legjobb vonala: ${x.l[0].v} pont, középre ért: ${x.l.filter(y=>y.mid).length}</small></span><b>${x.p.score}</b></div>`).join('')}${on?'<button class="go" id="d-room">Vissza a szobába</button>':'<button class="go" id="d-new">Új játék</button>'}<button class="alt" id="d-stat">Eredmények</button><button class="alt" id="d-close">Megnézem a térképet</button>`);
}
const pick=(n,l)=>`<div class="pick">${l.map(([v,s])=>`<button data-o="${n}" data-v="${v}" class="${String(opt[n])===String(v)?'on':''}" aria-pressed="${String(opt[n])===String(v)}">${s}</button>`).join('')}</div>`;
const HANDS=[[1,'1'],[2,'2'],[3,'3']],FREE=[[0,'Nem'],[1,'Igen']];
const DEMO={fin:{},own:Array(33).fill(-1),b:{'7,0':{t:'3715'},'6,0':{t:'5731'},'5,0':{t:'3751'},'4,0':{t:'5173'},'3,0':{t:'3517'},'2,0':{t:'5713'},'1,0':{t:'5371'},'0,0':{t:'3715'},'6,1':{t:'3571'},'5,1':{t:'7513'},'4,1':{t:'5317'},'3,1':{t:'7531'},'2,1':{t:'3175'}}};E.OWN[4].forEach((l,i)=>l.forEach(s=>DEMO.own[s]=i));
function start(){
  const o=opt,rob=[0,1,2,3,4].filter(n=>n+o.humans<=MAX);
  open(`<div class="hero">${board(DEMO,{crop:'20 -36 440 156'})}</div><h1>Metróépítő</h1><p>Kösd össze az állomásaidat minél hosszabb, kanyargós vonalakkal, és vágd rövidre a többiekét.</p>${pick('mode',[['solo','Egyedül'],['fam','Családi'],['online','Online']])}${o.mode==='online'?lobbyForm():(o.mode==='solo'?`<h3>Hány robot ellen?</h3>${pick('bots',[1,2,3,4,5].map(n=>[n,n]))}`:`<h3>Hányan játszotok?</h3>${pick('humans',[2,3,4,5,6].map(n=>[n,n]))}<div class="names">${Array.from({length:o.humans},(_,i)=>`<input id="n${i}" data-n="${i}" maxlength="10" autocomplete="off" placeholder="${i+1}. játékos" aria-label="${i+1}. játékos neve" value="${esc(o.names[i]||'')}">`).join('')}</div>${rob.length>1?`<h3>Hány robot játsszon veletek?</h3>${pick('fbots',rob.map(n=>[n,n||'Nem kell']))}`:''}<h3>Láthatjátok egymás lapkáját?</h3>${pick('open',[[0,'Nem, titkos'],[1,'Igen']])}`)}${o.mode==='online'?'':(o.mode==='solo'||o.fbots?`<h3>Milyen erősek a robotok?</h3>${pick('level',[['easy','Könnyű'],['hard','Nehéz']])}`:'')+`<details${o.adv?' open':''}><summary>Játékváltozatok</summary><h3>Hány lapka legyen kézben?</h3>${pick('hand',HANDS)}<h3>Elforgathatók a lapkák?</h3>${pick('free',FREE)}</details><button class="go" id="d-start">Játék indítása</button>`}<button class="alt" id="d-stat">Eredmények</button><button class="alt" id="d-rules">Szabályok</button><button class="alt" id="d-home">Másik játék</button>${G?'<button class="alt" id="d-close">Vissza a játékhoz</button>':''}`);
}
function rules(){open(`<h2>Így játssz</h2><h3>A cél</h3><p>A tábla szélén a te színeddel jelölt állomásokról indulnak a vonalaid. Minél több lapkán halad át egy vonal, mielőtt állomásra ér, annál többet kapsz érte.</p>
<h3>A köröd</h3><p>Leteszed a kezedben lévő lapkát, majd húzol egy újat. Ha nem tetszik, választhatod a „Mást húzok” gombot, de akkor a frissen húzott lapkát mindenképp le kell tenned, a régi pedig nálad marad.</p>
<h3>Lerakás</h3><p>A lapka a tábla szélére vagy egy már lent lévő lapka mellé kerülhet. Nem forgatható. Más vonalát is építheted, így lezárhatod, mielőtt hosszúra nőne.</p><p>Egyetlen lapkából nem lehet kész vonal, vagyis a széleken nem fordíthatod vissza rögtön az induló vonalat. Ez csak akkor szabad, ha a lapka másképp sehová nem fér le. A játék mindig csak a szabályos mezőket mutatja.</p>
<h3>Pontok</h3><p>Amint egy vonal állomásra ér, elkészült: minden áthaladásért 1 pont jár a gazdájának. Ha ugyanazon a lapkán többször megy át, az többször számít. Ha a tábla közepén lévő állomások egyikére ér, a vonal pontja duplázódik.</p>
<h3>Vonalak nézegetése</h3><p>Koppints egy állomásra, és csak az onnan induló vonal marad kiemelve. A felső sávban egy névre koppintva az összes állomása és pontja látszik. A kész vonalak elvékonyodnak, az állomásuk fehér lesz. A szürke állomás senkié.</p>
<h3>A játék vége</h3><p>A parti akkor ér véget, amikor mind a 60 lapka lekerült. Akinek a legtöbb pontja van, nyer.</p>
<h3>Játékváltozatok</h3><p>Lehet 2 vagy 3 lapkát kézben tartani, és engedélyezhető a forgatás is. Mindkettő több választási lehetőséget ad.</p>
<h3>Családi mód</h3><p>Egy eszközön játszotok. Titkos lapkáknál a játék két ember között megvárja, hogy a következő játékos átvegye. Ha láthatjátok egymás lapkáját, megállás nélkül megy tovább.</p>
<h3>Online</h3><p>Az egyik telefonon szobát nyitsz, a többiek a hatbetűs kóddal lépnek be, legfeljebb hatan. Ha valakinek a telefonja kiesik, egy robot léphet helyette, amíg vissza nem ül. Online nincs visszavonás.</p><button class="go" id="${G?'d-close':'d-back'}">Értem</button>`)}
function showP(i){const p=G.p[i];open(`<h2>${p.name}: ${p.score} pont</h2><table><thead><tr><th class="l">Állomás</th><th>Pont</th></tr></thead><tbody>${G.own.map((w,s)=>{if(w!==i)return'';const f=G.fin[s],l=E.trace(G.b,s).c.length;return `<tr><td class="l"><span class="num" style="${cv(i)}">${s}</span>${E.NAMES[s]}</td><td>${f?`<b>${f.v}</b>${f.mid?' (dupla)':''}`:l?`nyitott, ${l}`:'–'}</td></tr>`}).join('')}</tbody></table><button class="go" id="d-close">Vissza a játékhoz</button>`)}
function showLog(){open(`<h2>Napló</h2>${[...G.log].reverse().map(l=>`<p><b>${G.p[l.i].name}</b> ${l.text}</p>`).join('')||'<p>Még nem történt semmi.</p>'}<button class="go" id="d-close">Vissza a játékhoz</button>`)}
const ROB=['Robi','Zita','Ottó','Manó','Lili'];
function seats(){
  if(opt.mode==='solo')return[{name:'Te'},...ROB.slice(0,opt.bots).map(name=>({name,bot:true}))];
  const out=[];for(let i=0;i<opt.humans;i++){let n=(opt.names[i]||'').replace(/[<>&"'`]/g,'').trim()||`${i+1}. játékos`;while(out.some(s=>s.name===n))n+=' '+(i+1);out.push({name:n})}
  return[...out,...ROB.filter(n=>!out.some(s=>s.name===n)).slice(0,opt.fbots).map(name=>({name,bot:true}))];
}
function menu(){if(on)return roomMenu();const u=G.phase!=='over'&&back;open(`<h2>Menü</h2><button class="alt" id="d-undo"${u?'':' disabled'}>${u?`Utolsó lerakás visszavonása${fam()?` (${G.p[u.i].name})`:''}`:'Nincs visszavonható lépés'}</button><h3>Robotok tempója</h3>${pick('speed',[['calm','Nyugodt'],['fast','Gyors']])}<button class="alt" id="d-stat">Eredmények</button><button class="alt" id="d-rules">Szabályok</button><button class="alt" id="d-log">Napló</button><button class="alt" id="d-new">Új játék</button><button class="alt" id="d-home">Másik játék</button><button class="go" id="d-close">Vissza a játékhoz</button>`)}
$('dlg').oninput=e=>{if(e.target.id==='o-nick'){opt.nick=e.target.value;save()}if(e.target.dataset.n){opt.names[e.target.dataset.n]=e.target.value;save()}};
$('dlg').addEventListener('toggle',e=>{if(e.target.tagName==='DETAILS')opt.adv=e.target.open},true);
$('dlg').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(roomClick(b))return;
  if(b.dataset.o){const o=b.dataset.o,y=$('dlg').scrollTop;opt[o]=/^(bots|humans|fbots|hand|free|open)$/.test(o)?+b.dataset.v:b.dataset.v;opt.fbots=Math.min(opt.fbots,MAX-opt.humans);save();if(o==='speed')menu();else start();$('dlg').scrollTop=y;return}
  const f={'d-start':()=>{run++;busy=false;back=null;G=E.newGame(seats(),{level:opt.level,hand:opt.hand,free:opt.free,open:opt.mode==='fam'&&opt.open});G.view=-1;ended=false;reset();save();draw();close()},'d-rules':rules,'d-stat':showStats,'d-pass':()=>{G.view=G.turn;reset();save();draw();close()},'d-back':start,'d-close':()=>{if(G.phase==='over')ended=true;save();close()},'d-new':()=>{ended=true;start()},'d-log':showLog,'d-undo':undo,'d-home':()=>{save();location.href='../index.html'}}[b.id];f&&f()};
// ---- Koppintások ----
$('top').onclick=e=>{const b=e.target.closest('button');if(!b||!G)return;if(b.id==='menu')menu();else showP(+b.dataset.p)};
$('msg').onclick=()=>G&&showLog();
$('land').onclick=e=>{
  if(!G||busy||queue.length)return;const s=e.target.closest('[data-s]');
  if(s){const n=+s.dataset.s;sel.st=sel.st===n?0:n;return draw()}
  const g=e.target.closest('[data-k]');if(sel.st){sel.st=0;if(!g||!mine())return draw()}
  if(!g||!mine())return;const k=g.dataset.k;if(spots().includes(k))sel.k=k;else sel.k=null;draw()};
$('hand').onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled||!mine())return;
  if(b.id==='g-draw')return pull();
  if(b.id==='g-turn'){sel.r=(sel.r+1)%4;sel.st=0;return draw()}
  const id=+b.dataset.t;if(cur().id===id&&G.free)sel.r=(sel.r+1)%4;else if(cur().id!==id){sel.id=id;sel.r=0}sel.st=0;draw()};
function pull(){if(E.drawTile(G)){back=null;reset();push();draw()}}
$('act').onclick=async e=>{const b=e.target.closest('button');if(!b||b.disabled)return;
  if(b.id==='g-end')return showEnd();if(on&&seatClick(b.id))return;if(!mine())return;
  if(b.id==='g-draw')return pull();
  if(b.id!=='g-put'||!sel.k)return;
  const o=JSON.parse(JSON.stringify(G)),i=G.turn;
  if(!E.place(G,cur().id,sel.k,sel.r))return;
  if(!on)back={g:JSON.stringify(o),i};if(fam())G.view=i;push();reset();busy=true; // a lépés mentve van, utána mutatjuk meg, mi készült el
  if(Object.keys(G.fin).length>Object.keys(o.fin).length&&!await reveal(o))return;busy=false;next()};
function undo(){
  if(!back||on||G.phase==='over')return;const v=G.view,i=back.i;
  run++;busy=false;G=JSON.parse(back.g);back=null;ended=false;
  if(fam()&&v!==i)G.view=-1; // ha már másnál van a telefon, előbb vissza kell adni
  reset();save();draw();close();
}
// ---- Online szoba ----
// Mindig egyvalaki írja a közös állást: az, aki épp lép, robotnál pedig az utolsó emberi lépő telefonja (runner).
// Minden állásnak sorszáma van (seq), a nagyobb nyer, így kapcsolatszakadás után is egyezik mindenkinél.
const ABC='ABCDEFGHJKLMNPRSTUVXYZ',rid=n=>Array.from(crypto.getRandomValues(new Uint32Array(n)),x=>ABC[x%ABC.length]).join('');
const nick=()=>(opt.nick||'').replace(/[<>&"'`]/g,'').trim().slice(0,10),here=id=>id===on.id||Date.now()-(on.ping[id]||on.t0)<25000;
const inRoom=()=>on.R.phase==='lobby'?on.R.members.some(m=>m.id===on.id):on.R.G.p.some(p=>p.id===on.id),isHost=()=>on.R.host===on.id;
function push(){
  if(on){const R=on.R;R.seq++;R.from=R.runner=on.id;R.at=Date.now();if(G&&R.phase==='play'){const{saved,view,...g}=G;R.G=g}Net.state(R);if(G&&R.phase==='play')R.G=G}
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
  if(!G||G.gid!==S.G.gid){G=S.G;ended=false;reset();draw();if($('dlg').dataset.must)close();awake();return}
  const o=G;G=S.G;G.saved=o.saved;
  if(queue.length<3&&!document.hidden&&o.phase!=='over'&&other(o.turn)){busy=true;const me=on;await reveal(o);if(on!==me)return;busy=false}
  reset();draw();
}
function resend(){const{saved,view,...g}=on.R.G||{};Net.state({...on.R,G:on.R.G?g:undefined})}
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
  if(!on)off={G,ended,back};run++;busy=false;queue=[];pumping=false;back=null;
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
  ({G,ended,back}=off||{G:null,ended:false,back:null});off=null;if(location.hash)history.replaceState(null,'',location.pathname+location.search);reset();save();if(G)draw();start();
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
${h?`<h3>Robotok</h3>${pickR('fbots',[0,1,2,3,4].filter(x=>x+n<=MAX).map(x=>[x,x||'Egy sem']))}${R.fbots?`<h3>Milyen erősek a robotok?</h3>${pickR('level',[['easy','Könnyű'],['hard','Nehéz']])}`:''}<h3>Hány lapka legyen kézben?</h3>${pickR('hand',HANDS)}<h3>Elforgathatók a lapkák?</h3>${pickR('free',FREE)}<button class="go" id="o-start"${n<2?' disabled':''}>${n<2?'Várjuk a többieket':'Játék indítása'}</button>`:`<p>${R.fbots?`Veletek játszik ${R.fbots} robot. `:''}${R.hand>1?`${R.hand} lapka lesz kézben. `:''}${R.free?'A lapkák elforgathatók. ':''}Várjuk, hogy ${host?.name||'a házigazda'} elindítsa a játékot.</p>`}<button class="alt" id="d-leave">Kilépés a szobából</button>`,1);$('dlg').scrollTop=y;
}
function roomMenu(){open(`<h2>Menü</h2><div class="code">${esc(on.code)}</div>${mems(G.p.filter(p=>p.id))}<h3>Robotok tempója</h3>${pick('speed',[['calm','Nyugodt'],['fast','Gyors']])}<button class="alt" id="d-rules">Szabályok</button><button class="alt" id="d-log">Napló</button><button class="alt" id="d-leave">Kilépés a szobából</button><button class="go" id="d-close">Vissza a játékhoz</button>`)}
function roomClick(b){
  if(b.id==='o-host'||b.id==='o-join'){
    if(!nick()){formErr='Írd be a neved.';start();$('o-nick').focus();return true}
    const code=b.id==='o-host'?rid(6):$('o-code').value.toUpperCase().replace(/[^A-Z]/g,'');if(code.length!==6){formErr='A szobakód hat betű.';start();$('o-code').focus();return true}
    formErr='';const id=rid(10),name=nick();
    if(b.id==='o-host'){enter({code,id,name,R:{v:1,seq:1,from:id,at:Date.now(),phase:'lobby',host:id,runner:id,level:opt.level,fbots:0,hand:1,free:0,members:[{id,name}]}});showLobby();save()}
    else{enter({code,id,name});showWait()}
    return true}
  if(!on)return false;
  if(b.id==='d-leave'){leaveRoom();return true}
  if(b.id==='o-share'){const text=`Gyere játszani! Szobakód: ${on.code}`,done=()=>{if(on){on.copied=true;if(on.R?.phase==='lobby')showLobby();setTimeout(()=>on&&(on.copied=false),4000)}};
    if(navigator.share)navigator.share({title:'Metróépítő',text,url:link()}).catch(()=>{});else navigator.clipboard?.writeText(link()).then(done).catch(()=>{});return true}
  if(b.dataset.q){on.R[b.dataset.q]=b.dataset.q==='level'?b.dataset.v:+b.dataset.v;push();showLobby();return true}
  if(b.dataset.me){on.id=b.dataset.me;on.name=b.textContent;G=on.R.G;ended=false;reset();save();draw();close();awake();return true}
  if(b.id==='o-start'){const R=on.R,l=R.members;if(l.length<2||queue.length)return true;
    const rob=ROB.filter(n=>!l.some(m=>m.name===n)).slice(0,R.fbots).map(name=>({name,bot:true}));
    G=E.newGame([...l.map(m=>({id:m.id,name:m.name})),...rob],{level:R.level,hand:R.hand,free:R.free});G.gid=rid(8);R.phase='play';ended=false;reset();push();draw();close();awake();return true}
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
  if(d?.G?.v===1){G=d.G;ended=!!d.ended;back=d.back||null;if(fam()&&!G.open)G.view=-1;draw();setTimeout(loop)}
  let s=null;try{s=JSON.parse(localStorage.getItem(OKEY))}catch{}
  const hash=location.hash.slice(1).toUpperCase(),inv=/^[A-Z]{6}$/.test(hash)&&hash!==s?.code;
  if(Net.able()&&s?.R&&!inv&&Date.now()-s.R.at<864e5){enter({code:s.code,id:s.id,name:s.name,R:s.R});ended=!!s.ended;if(G){G.saved=s.saved;reset();draw();awake()}loop()}
  else if(inv){opt.mode='online';start()}
  else if(!G)start();
}
boot();
if('serviceWorker' in navigator&&location.protocol==='https:'||location.hostname==='localhost')navigator.serviceWorker?.register('../sw.js').catch(()=>{});
}
