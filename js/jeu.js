// SimLoire : l'interface (carte, habitants, panneaux, bilan, quiz).
// Chargé après modele.js et donnees.js.

/* ---------- état ---------- */
let stars={};try{stars=JSON.parse(localStorage.getItem('simloire-stars')||'{}')}catch(e){}
const S={scen:SCEN[0],lvl:0,pick:0,unlocked:false,m:7,sel:'AMONT',stn:'GIE',tab:'hab',play:false,speed:1,tipK:'gestes',zoom:false};
let P=freshP(S.scen,S.lvl),R=null,SC=null;
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const m3=v=>(v<.05?0:Math.round(v*10)*100000).toLocaleString('fr-FR')+' m³';
const fmt=v=>v>=100?Math.round(v).toLocaleString('fr-FR'):v.toFixed(v<10?1:0).replace('.',',');
function spent(){let s=0;PLACES.forEach(z=>{for(const k in P.r[z.id])s+=P.r[z.id][k]*ACTS[k].c*MULT(z.id)});GACT.forEach(k=>s+=P.g[k]*ACTS[k].c);return s;}
function lvlOf(id,q){return lvlQ(NODES.find(x=>x.id==id),q);}

/* ---------- scores ---------- */
function monthMood(id,m){
 const L=Math.max(...NODES.map(n=>R.months[m].lvl[n.id]));
 if(id=='mil')return L;
 if(id=='aep')return Object.values(R.months[m].restr).some(v=>v==4)?3:L>=2?2:L>=1?1:0;
 if(id=='agri'){let g=0,d=0;ZONES.forEach(z=>{g+=R.sup[z.id][m].irrG;d+=R.sup[z.id][m].irrD});const x=d?g/d:1;return x>.97?0:x>.75?1:x>.4?3:4;}
 if(id=='ene')return L>=3?1:0;
 if(id=='ind'){const v=Math.min(...ZONES.map(z=>R.sup[z.id][m].ind));return v>.99?0:v>.85?2:v>.7?3:4;}
 if(id=='loi'){if(m<4||m>9)return 0;const x=Math.min(R.nodes.GIE[m]/NODES[2].doe,R.nodes.MON[m]/NODES[5].doe);return x>=1.1?0:x>=1?1:x>=.85?2:4;}
}
function speech(id,m,L){
 const win=m<4||m>9;
 const T={
  mil:["L'eau est fraîche et bien oxygénée, je nage tranquille !","Le niveau baisse, l'eau se réchauffe un peu…","J'ai du mal à respirer : l'eau est trop chaude et trop basse !","Au secours ! La rivière se coupe en flaques !"],
  aep:[win?"L'eau coule au robinet, merci la Loire !":"Tout va bien au robinet, je fais quand même attention.","On nous demande d'économiser l'eau à la maison.","Arrêté sécheresse : interdit d'arroser le jardin et de laver la voiture !","Arrêté sécheresse : interdit d'arroser le jardin et de laver la voiture !"],
  agri:[win?(P.z[ZONES[1].id].ret+P.z.LM.ret+P.z.CH.ret>0?"Je remplis la retenue pendant que la rivière est haute.":"L'hiver, mes champs boivent la pluie."):"Mes cultures ont assez d'eau.","On m'a demandé de réduire l'arrosage…","Restrictions fortes : mes cultures ont soif !","Interdiction d'irriguer ! Ma récolte est en danger."],
  ene:["La centrale tourne à plein, l'eau refroidit bien les machines.","La Loire est basse, mais le soutien d'étiage garantit l'eau pour refroidir la centrale.","",""],
  ind:["L'usine tourne normalement.","On surveille notre consommation d'eau.","Restrictions : on réduit les prélèvements de l'usine.","Arrêté de crise : l'usine tourne au ralenti."],
  loi:[win?"Trop froid pour le canoë, j'attends l'été !":"Super descente en canoë sur la Loire !","Attention aux bancs de sable…","On porte le canoë plus qu'on ne pagaie !","Baignade et canoë interdits, la rivière est trop basse."]
 };
 return T[id][[0,1,2,2,3][L]];
}

/* ---------- carte ---------- */
function smooth(p){let d=`M${p[0][0]},${p[0][1]}`;for(let i=0;i<p.length-1;i++){const a=p[i-1]||p[i],b=p[i],c=p[i+1],e=p[i+2]||c;
 d+=` C${(b[0]+(c[0]-a[0])/6).toFixed(1)},${(b[1]+(c[1]-a[1])/6).toFixed(1)} ${(c[0]-(e[0]-b[0])/6).toFixed(1)},${(c[1]-(e[1]-b[1])/6).toFixed(1)} ${c[0]},${c[1]}`;}return d;}
function isDark(){const th=document.documentElement.dataset.theme;return th=='dark'||(th!='light'&&matchMedia('(prefers-color-scheme: dark)').matches);}
function regCol(id){return (RCOL[id]||['#d9e6c4','#33452f'])[isDark()?1:0];}
function peak(x,y,s,snow){let h=`<ellipse cx="${x+s*.25}" cy="${y+2}" rx="${s*1.05}" ry="${s*.25}" fill="rgba(20,30,20,.22)"/>`;
 h+=`<path d="M${x-s} ${y}Q${x-s*.45} ${y-s*.7} ${x-s*.08} ${y-s*1.1}Q${x} ${y-s*1.16} ${x+s*.1} ${y-s*1.08}Q${x+s*.5} ${y-s*.6} ${x+s} ${y}Z" fill="var(--rock1)"/>`;
 h+=`<path d="M${x+s*.1} ${y-s*1.08}Q${x+s*.5} ${y-s*.6} ${x+s} ${y}L${x+s*.12} ${y}Q${x+s*.25} ${y-s*.5} ${x+s*.1} ${y-s*1.08}Z" fill="var(--rock2)"/>`;
 if(snow)h+=`<path d="M${x-s*.32} ${y-s*.72}Q${x-s*.15} ${y-s*1} ${x} ${y-s*1.14}Q${x+s*.2} ${y-s*.95} ${x+s*.34} ${y-s*.7}L${x+s*.15} ${y-s*.78}L${x} ${y-s*.68}L${x-s*.15} ${y-s*.8}Z" fill="#fbfdff"/>`;
 return h;}
function tree(x,y,s){return `<ellipse cx="${x+2}" cy="${y+1}" rx="${s*.8}" ry="${s*.25}" fill="rgba(20,30,20,.25)"/><rect x="${x-1}" y="${y-s*.5}" width="2" height="${s*.5}" fill="#6b4a2a"/><circle cx="${x}" cy="${y-s*.9}" r="${s*.6}" fill="#3f8f3a"/><circle cx="${x-s*.18}" cy="${y-s*1.05}" r="${s*.25}" fill="#7cc05a" opacity=".8"/>`;}
function town(x,y){let h=`<ellipse cx="${x+3}" cy="${y+5}" rx="13" ry="4" fill="rgba(20,30,20,.25)"/>`;
 [[-8,0,8,7],[1,-3,9,10],[-2,3,7,5]].forEach(([dx,dy,w,hh])=>{h+=`<path d="M${x+dx} ${y+dy}h${w}v${-hh}h${-w}Z" fill="#f3efe6" stroke="#8a8f8f" stroke-width=".6"/><path d="M${x+dx+w} ${y+dy}l3 -2v${-hh}l-3 2Z" fill="#c9c3b5"/><path d="M${x+dx} ${y+dy-hh}l3 -2h${w}l-3 2Z" fill="#c8553d"/>`;});return h;}
const SOLC={haies:'#3f8f3a',zh:'#2d8fa8',meandre:'#1f74b5',tourb:'#6b8f3a',desimp:'#6b7c85',recharge:'#2d6f99',ret:'#a07c3a'};
function solBuilt(a,x,y,lv){return `<g pointer-events="none"><ellipse cx="${x+2}" cy="${y+14}" rx="16" ry="4.5" fill="rgba(20,30,20,.3)"/><circle cx="${x}" cy="${y}" r="18.5" fill="#fff" stroke="${SOLC[a]}" stroke-width="3"/><use href="#a-${a}" x="${x-15}" y="${y-15}" width="30" height="30"/>${lv>1?`<circle cx="${x+13}" cy="${y-13}" r="8.5" fill="${SOLC[a]}" stroke="#fff" stroke-width="2"/><text x="${x+13}" y="${y-9.5}" text-anchor="middle" font-size="10" font-weight="800" style="fill:#fff;stroke:none">×${lv}</text>`:''}</g>`;}
function solGhost(a,z,x,y){const A=ACTS[a];return `<g class="ghost" data-z="${z}" data-a="${a}" tabindex="0" role="button" aria-label="À envisager : ${esc(A.n)}, ${A.c} points"><title>À envisager : ${esc(A.n)} (${A.c} pts)</title><circle cx="${x}" cy="${y}" r="17" fill="rgba(255,255,255,.85)" stroke="${SOLC[a]}" stroke-width="3" stroke-dasharray="5 3"/><use href="#a-${a}" x="${x-12}" y="${y-12}" width="24" height="24" opacity=".7"/><circle cx="${x+13}" cy="${y-13}" r="7.5" fill="var(--orange)" stroke="#fff" stroke-width="2"/><path d="M${x+13} ${y-17}v8M${x+9} ${y-13}h8" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/></g>`;}
function addSol(z,a){const A=ACTS[a],c=A.c*MULT(z);if(P.r[z][a]>=A.max)return;
 if(S.scen.b-spent()<c){toast("Plus assez de points pour cette solution : retires-en une autre ou choisis-en une moins chère.",'alert');SFX.alert();return;}
 P.r[z][a]++;S.sel=z;S.tipK=a;SFX.buy();toast(`${A.n} : c'est construit ! (−${c} pts)`,'good');recompute();renderPanel();}
function renderSLeg(){const el=$('sLeg');if(!el)return;el.innerHTML=`<span class="slt">Solutions sur la carte :</span>`+ZACT.map(a=>`<span><svg viewBox="0 0 40 40" aria-hidden="true"><use href="#a-${a}"/></svg>${esc(ACTS[a].n)}</span>`).join('')+`<span class="slg"><i></i>En pointillés : à envisager (étape 2)</span>`;}
function drawMap(){
 const svg=$('map');let h='',dk=isDark();
 h+=`<defs><linearGradient id="gSea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--sea1)"/><stop offset="1" style="stop-color:var(--sea2)"/></linearGradient>
 <radialGradient id="gLit" cx=".3" cy=".2" r="1"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".1"/></radialGradient>
 <radialGradient id="gLake" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#bfe6fb"/><stop offset="1" stop-color="#2f86c2"/></radialGradient>
 <pattern id="pWave" width="40" height="22" patternUnits="userSpaceOnUse"><path d="M2 12q6-6 12 0t12 0" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="1.6" stroke-linecap="round"/></pattern>
 <pattern id="pField" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><path d="M0 5h10" stroke="#000" stroke-opacity=".06" stroke-width="3"/></pattern>
 <clipPath id="cBasin"><path d="${GEO.basin}"/></clipPath>
 <filter id="fSh" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="6" stdDeviation="5" flood-color="#0a2a3a" flood-opacity=".3"/></filter></defs>`;
 h+=`<rect width="800" height="580" fill="url(#gSea)"/><rect width="800" height="580" fill="url(#pWave)" opacity=".6"/>`;
 h+=`<path d="${GEO.france}" fill="${dk?'#1d2c30':'#ebe6d6'}"/>`;
 GEO.others.forEach(d=>h+=`<path d="${d}" fill="none" stroke="${dk?'#2b3d42':'#d3cbb3'}" stroke-width="1"/>`);
 h+=`<text x="34" y="430" font-size="15" font-weight="800" style="stroke:none;fill:#2d6f99;font-style:italic">Océan</text><text x="34" y="448" font-size="15" font-weight="800" style="stroke:none;fill:#2d6f99;font-style:italic">Atlantique</text>`;
 h+=`<path d="${GEO.basin}" fill="var(--cliff)" transform="translate(0,18)" filter="url(#fSh)"/><path d="${GEO.basin}" fill="var(--cliff2)" transform="translate(0,9)"/>`;
 REGS.forEach(r=>{const sel=S.sel==r.id;
  h+=`<g class="lift" style="transform:translateY(${sel?-9:0}px)">`;
  if(sel)h+=`<path d="${r.path}" fill="rgba(60,40,10,.45)" transform="translate(0,9)"/>`;
  h+=`<path class="zone${sel?' sel':''}" data-z="${r.id}" d="${r.path}" fill="${regCol(r.id)}" stroke="#fff" stroke-width="2" stroke-linejoin="round" tabindex="0" role="button" aria-label="${r.name}"/>`;
  h+=`<path d="${r.path}" fill="url(#pField)" opacity="${Math.min(1,P.agri)}" pointer-events="none"/><path d="${r.path}" fill="url(#gLit)" pointer-events="none"/></g>`;});
 h+=`<path d="${GEO.basin}" fill="none" stroke="${S.sel=='ALL'?'var(--orange)':'#fff'}" stroke-width="${S.sel=='ALL'?5:3}" stroke-opacity=".9" pointer-events="none"/>`;
 GEO.forest.forEach(([x,y])=>{h+=tree(x-9,y+3,10)+tree(x+5,y-2,12)+tree(x+1,y+8,9)+tree(x+14,y+6,8);});
 GEO.peaks.forEach(p=>h+=peak(...p));
 REGS.forEach(r=>{const sl=r.slots,dy=S.sel==r.id?-9:0;let k=0;
  let urb=0,irr=0;for(const z in r.sz){urb+=ZN[z].urb*(r.sr[z]||0);irr+=ZN[z].irr*r.sz[z];}
  const nU=Math.min(3,Math.round(urb*P.urb*r.area*110)),nP=Math.min(3,Math.round(irr*P.irrig/3));
  for(let i=0;i<nU;i++)h+=`<use href="#i-house" x="${sl[i][0]-8}" y="${sl[i][1]-12+dy}" width="16" height="16" pointer-events="none"/>`;
  for(let i=0;i<nP;i++)h+=`<use href="#i-pivot" x="${sl[3+i][0]-8}" y="${sl[3+i][1]-8+dy}" width="16" height="16" pointer-events="none"/>`;
  const ghosts=S.unlocked&&S.tab=='sol'&&S.sel==r.id;
  ZACT.forEach((a,j)=>{const s=sl[6+j],lv=P.r[r.id][a]+P.r.ALL[a];
   if(lv>0)h+=solBuilt(a,s[0],s[1]+dy,lv);else if(ghosts)h+=solGhost(a,r.id,s[0],s[1]+dy);});});
 {const gb=GACT.filter(k=>P.g[k]>0);if(gb.length){h+=`<text x="24" y="484" font-size="12" font-weight="800">Règles du bassin</text>`;
  gb.forEach((k,i)=>{const x=24+(i%5)*32,y=492+Math.floor(i/5)*34;h+=`<g pointer-events="none"><rect x="${x}" y="${y}" width="28" height="28" rx="8" fill="#fff" stroke="#2d6f99" stroke-width="2"/><use href="#a-${k}" x="${x+3}" y="${y+3}" width="22" height="22"/></g>`;});}}
 SEG.forEach((s,i)=>{const d='M'+s.p.map(p=>p.join(',')).join('L');h+=`<path class="riv" id="rb${i}" d="${d}" style="stroke:#0b4a78;opacity:.3" transform="translate(0,2)"/><path class="riv" id="rv${i}" d="${d}"/><path class="flow" id="rf${i}" d="${d}"/>`;});
 const[vx,vy]=GEO.dams.Villerest,[nx,ny]=GEO.dams.Naussac;
 h+=`<ellipse cx="${vx+4}" cy="${vy+2}" rx="11" ry="5" fill="url(#gLake)" stroke="#fff" stroke-width="1.5"/><rect x="${vx-9}" y="${vy}" width="6" height="5" fill="#b4bec2" stroke="#6b777c" stroke-width=".6"/><text x="${vx+16}" y="${vy+5}" font-size="11" font-weight="800">Villerest</text>`;
 h+=`<ellipse cx="${nx+3}" cy="${ny}" rx="13" ry="7" fill="url(#gLake)" stroke="#fff" stroke-width="1.5"/><text x="${nx+19}" y="${ny+4}" font-size="11" font-weight="800">Naussac</text>`;
 GEO.cities.forEach(([n,x,y])=>h+=town(x,y));
 GEO.nuke.forEach(([x,y])=>h+=`<ellipse cx="${x+3}" cy="${y+2}" rx="8" ry="3" fill="rgba(20,30,20,.3)"/><use href="#i-tower" x="${x-7}" y="${y-16}" width="14" height="18" pointer-events="none"/>`);
 GEO.cities.forEach(([n,x,y])=>{const o=CLOFF[n]||[0,16,'middle'];h+=`<text x="${x+o[0]}" y="${y+o[1]}" font-size="11" text-anchor="${o[2]}">${n}</text>`;});
 REGS.forEach(r=>{const L=RLAB[r.id],dy=S.sel==r.id?-9:0;h+=L?`<text class="zl" x="${L[0]}" y="${L[1]+dy}" text-anchor="middle" pointer-events="none"><tspan x="${L[0]}">${L[2]}</tspan><tspan x="${L[0]}" dy="15">${L[3]}</tspan></text>`:`<text class="zl" x="${r.lab[0]}" y="${r.lab[1]+dy}" text-anchor="middle" pointer-events="none">${r.name}</text>`;});
 NODES.forEach(n=>{const[x,y]=STN[n.id],on=S.stn==n.id,r=on?10:8,hgt=on?22:15;h+=`<g class="stn" data-s="${n.id}" tabindex="0" role="button" aria-label="Point de mesure ${n.name}"><ellipse cx="${x+3}" cy="${y+2}" rx="7" ry="2.5" fill="rgba(10,30,40,.35)"/><path d="M${x} ${y}V${y-hgt}" stroke="#5b6f74" stroke-width="2.5"/><circle id="sc${n.id}" cx="${x}" cy="${y-hgt}" r="${r}" stroke="${on?'var(--ink)':'#fff'}" stroke-width="3"/><circle cx="${x-r*.35}" cy="${y-hgt-r*.35}" r="${r*.3}" fill="#fff" opacity=".6" pointer-events="none"/></g>`;});
 svg.innerHTML=h;
 svg.querySelectorAll('.ghost').forEach(e=>{const f=()=>addSol(e.dataset.z,e.dataset.a);e.onclick=f;e.onkeydown=ev=>{if(ev.key=='Enter'||ev.key==' '){ev.preventDefault();f()}}});
 svg.querySelectorAll('.zone').forEach(e=>{const f=()=>{S.sel=e.dataset.z;if(S.unlocked&&S.tab!='sol'){S.tab='sol';S.tipK='haies';}renderTabs();drawMap();updateMonth();};e.onclick=f;e.onkeydown=ev=>{if(ev.key=='Enter'||ev.key==' '){ev.preventDefault();f()}}});
 svg.querySelectorAll('.stn').forEach(e=>{const f=()=>{S.stn=e.dataset.s;drawMap();renderStations();updateMonth();if(S.tab=='eau')renderPanel();};e.onclick=f;e.onkeydown=ev=>{if(ev.key=='Enter'||ev.key==' '){ev.preventDefault();f()}}});
 updateMonth();
}

/* ---------- habitants ---------- */
function avatar(k){
 const body={lea:'#c8553d',paul:'#3f8f3a',ines:'#1f74b5',tom:'#f08a24',karim:'#5b6f74'}[k];
 let s=`<g class="plumb-g"><path class="plumb" id="pb-${k}" d="M32 2l7 9-7 9-7-9z" stroke="#fff" stroke-width="1.5"/></g>`;
 if(k=='fish')return `<svg viewBox="0 0 64 72">${s}<path d="M8 48c10-14 30-16 44 0-14 16-34 14-44 0z" fill="#c98b4a"/><path d="M52 48l10-9v18z" fill="#a46c33"/><circle cx="18" cy="45" r="3" fill="#14313f"/><circle cx="30" cy="42" r="2" fill="#d63c2f"/><circle cx="38" cy="50" r="2" fill="#d63c2f"/><path d="M4 64c8-4 16 4 24 0s16-4 24 0 8 2 8 2" stroke="#4fa3d6" stroke-width="3" fill="none"/></svg>`;
 s+=`<rect x="18" y="44" width="28" height="26" rx="10" fill="${body}"/><circle cx="32" cy="34" r="11" fill="#f1c39b"/><circle cx="28" cy="34" r="1.6" fill="#14313f"/><circle cx="36" cy="34" r="1.6" fill="#14313f"/><path d="M28 39q4 3 8 0" stroke="#14313f" stroke-width="1.5" fill="none"/>`;
 if(k=='lea')s+=`<path d="M20 34c0-12 6-15 12-15s12 3 12 15c-3-6-6-8-12-8s-9 2-12 8z" fill="#5a3a22"/><rect x="47" y="52" width="9" height="12" rx="2" fill="#bfe3f7" stroke="#4fa3d6"/>`;
 if(k=='paul')s+=`<ellipse cx="32" cy="25" rx="17" ry="4" fill="#e6c25a"/><path d="M23 25c0-7 4-9 9-9s9 2 9 9z" fill="#e6c25a"/>`;
 if(k=='karim')s+=`<path d="M20 30c0-9 5-13 12-13s12 4 12 13z" fill="#f08a24"/><rect x="18" y="28" width="28" height="3" rx="1.5" fill="#c96a12"/><circle cx="45" cy="58" r="6" fill="none" stroke="#9aa7ad" stroke-width="3" stroke-dasharray="3 2"/>`;
 if(k=='ines')s+=`<path d="M20 30c0-9 5-13 12-13s12 4 12 13z" fill="#f2c12e"/><rect x="18" y="28" width="28" height="3" rx="1.5" fill="#d9a400"/>`;
 if(k=='tom')s+=`<path d="M21 27c2-8 7-10 11-10s9 2 11 10z" fill="#1f74b5"/><path d="M10 70L54 48" stroke="#8a6a3c" stroke-width="3"/><ellipse cx="54" cy="47" rx="4" ry="7" fill="#f08a24" transform="rotate(60 54 47)"/>`;
 return `<svg viewBox="0 0 64 72">${s}</svg>`;
}
function renderPeople(){$('people').innerHTML=PEOPLE.map(p=>`<div class="pp">${avatar(p.av)}<div><div class="nm">${p.n}<span>${p.r}</span></div><div class="bar"><i id="br-${p.id}"></i></div><div class="say" id="sy-${p.id}"></div></div></div>`).join('');}

/* ---------- frise ---------- */
function renderMonths(){$('months').innerHTML=MO.map((m,i)=>`<button data-m="${i}" aria-label="${m}">${m.replace('.','')}</button>`).join('');
 $('months').querySelectorAll('button').forEach(b=>b.onclick=()=>{stop();S.m=+b.dataset.m;updateMonth();});}

/* ---------- mise à jour mensuelle ---------- */
function updateMonth(){
 if(!R)return;const m=S.m;
 $('monthTitle').textContent='Le bassin en '+['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'][m];
 SEG.forEach((s,i)=>{const q=s.q(R)[m],L=R.months[m].lvl[s.c],e=$('rv'+i),f=$('rf'+i);if(!e)return;
  const w=Math.max(1.6,Math.sqrt(Math.max(0,q))*.42);e.style.strokeWidth=w;const bk=$('rb'+i);if(bk)bk.style.strokeWidth=w+3;e.style.stroke=L==0?'var(--blue)':LCOL[L];f.style.strokeWidth=Math.max(1,w*.35);f.style.animationDuration=(3.2-Math.min(2.4,q/600))+'s';});
 NODES.forEach(n=>{const c=$('sc'+n.id);if(c)c.style.fill=LCOL[R.months[m].lvl[n.id]];});
 $('months').querySelectorAll('button').forEach((b,i)=>{const L=Math.max(...NODES.map(n=>R.months[i].lvl[n.id]));b.className='l'+L;b.setAttribute('aria-current',i==m);b.title=MO[i]+' : '+LTXT[L];});
 PEOPLE.forEach(p=>{const L=monthMood(p.id,m),pb=$('pb-'+p.av);if(pb)pb.style.fill=LCOL[L];$('sy-'+p.id).textContent=speech(p.id,m,L);
  const v=SC[p.id],b=$('br-'+p.id);b.style.width=v+'%';b.style.background=v>=85?'var(--ok)':v>=65?'var(--warn)':v>=40?'var(--alert)':'var(--crisis)';});
 drawHydro();renderWho();renderRes();
}

/* ---------- hydrogramme ---------- */
const ro=new ResizeObserver(()=>drawHydro());ro.observe($('fig'));
function drawHydro(){
 if(!R)return;const s=$('hydro'),W=s.clientWidth,H=s.clientHeight;if(!W)return;
 const n=NODES.find(x=>x.id==S.stn),q=R.nodes[n.id],qn=R.natNodes[n.id];
 const pl=W<520?34:46,pr=10,pt=12,pb=26,mx=S.zoom?Math.max(n.doe*2.2,Math.min(...q)*1.6):Math.max(...q,...qn,n.doe)*1.08;
 const X=i=>pl+(W-pl-pr)*(i+.5)/12,Y=v=>pt+(H-pt-pb)*(1-v/mx);
 let h=`<defs><clipPath id="hc"><rect x="${pl}" y="${pt}" width="${W-pl-pr}" height="${H-pt-pb}"/></clipPath></defs>`;const ticks=[0,.25,.5,.75,1].map(t=>t*mx);
 ticks.forEach(t=>h+=`<line x1="${pl}" x2="${W-pr}" y1="${Y(t)}" y2="${Y(t)}" stroke="var(--line)"/><text x="${pl-6}" y="${Y(t)+4}" text-anchor="end" font-size="11" fill="var(--mute)">${Math.round(t)}</text>`);
 h+=`<text x="${pl}" y="${pt-2}" font-size="11" fill="var(--mute)">m³/s</text>`;
 h+=`<rect x="${X(S.m)-(W-pl-pr)/24}" y="${pt}" width="${(W-pl-pr)/12}" height="${H-pt-pb}" fill="var(--orange)" opacity=".13"/>`;
 const line=a=>a.map((v,i)=>(i?'L':'M')+X(i).toFixed(1)+','+Y(v).toFixed(1)).join('');
 const bd=[[n.doe,mx*2,0],[n.dsa,n.doe,1],[n.dar,n.dsa,2],[n.dcr,n.dar,3],[0,n.dcr,4]];
 bd.forEach(([lo,hi,k])=>{const y1=Y(Math.min(hi,mx)),y2=Y(lo);if(y2<=pt)return;h+=`<rect x="${pl}" y="${Math.max(pt,y1)}" width="${W-pl-pr}" height="${y2-Math.max(pt,y1)}" fill="${LCOL[k]}" opacity="${k?.2:.1}"/><line x1="${pl}" x2="${W-pr}" y1="${y2}" y2="${y2}" stroke="${LCOL[k]}" stroke-width="${k&&k<4?2:0}"/>`;
  const hh=y2-Math.max(pt,y1);if(hh>=13&&k)h+=`<text x="${W-pr-6}" y="${(Math.max(pt,y1)+y2)/2+4}" text-anchor="end" font-size="11" font-weight="800" fill="var(--ink)" opacity=".8">${LTXT[k]}</text>`;});
 h+=`<text x="${W-pr-6}" y="${Y(n.doe)-6}" text-anchor="end" font-size="12" font-weight="800" fill="var(--ink)">À l'équilibre au-dessus de ${fmt(n.doe)}</text>`;
 h+=`<path d="${line(qn)}" fill="none" stroke="var(--mute)" stroke-width="2" stroke-dasharray="6 5" clip-path="url(#hc)"/><path d="${line(q)}" fill="none" stroke="var(--blue)" stroke-width="3.5" stroke-linejoin="round" clip-path="url(#hc)"/>`;
 q.forEach((v,i)=>{if(v<=mx)h+=`<circle cx="${X(i)}" cy="${Y(v)}" r="${i==S.m?6:3.5}" fill="${LCOL[lvlOf(n.id,v)]}" stroke="var(--panel)" stroke-width="2"/>`;});
 MO.forEach((m,i)=>h+=`<text x="${X(i)}" y="${H-8}" text-anchor="middle" font-size="11" fill="var(--mute)">${W<520?m[0]:m.replace('.','')}</text>`);
 h+=`<text x="${X(S.m)}" y="${Math.min(H-pb-4,Math.max(pt+12,Y(q[S.m])-12))}" text-anchor="middle" font-size="13" font-weight="800" fill="var(--ink)" style="paint-order:stroke;stroke:var(--panel);stroke-width:3px">${fmt(q[S.m])} m³/s</text>`;
 s.innerHTML=h;
 const v=q[S.m],L=lvlOf(n.id,v),bains=Math.round(v*1000/150/10)*10;
 $('kidQ').innerHTML=`En ${esc(['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'][S.m])}, il passe <b>${fmt(v)} m³ d'eau chaque seconde</b>, soit environ <b>${bains.toLocaleString('fr-FR')} baignoires par seconde</b>. <span class="pill" style="background:${LCOL[L]}">${LTXT[L]}</span>`;
 $('thr').innerHTML=THR.map(([k,nm],i)=>`<span><i style="background:${LCOL[[0,2,3,4][i]]}"></i>${nm} : ${fmt(n[k])} m³/s</span>`).join('');
}
function renderStations(){$('stations').innerHTML=NODES.map(n=>`<button class="chip" data-s="${n.id}" aria-pressed="${S.stn==n.id}">${n.name}</button>`).join('');
 $('stations').querySelectorAll('button').forEach(b=>b.onclick=()=>{S.stn=b.dataset.s;renderStations();drawMap();if(S.tab=='eau')renderPanel();});
 $('hTitle').textContent='La rivière : '+NODES.find(x=>x.id==S.stn).name;}
function renderWho(){
 const n=NODES.find(x=>x.id==S.stn),m=S.m;
 const rows=REGS.map(r=>{let c=0;for(const z in r.sz)if(n.up[z])c+=R.sup[z][m].cons*n.up[z]*r.sz[z];return [r.name,c];}).filter(r=>r[1]>.05).sort((a,b)=>b[1]-a[1]);
 const mx=Math.max(.01,...rows.map(r=>r[1]));
 $('whoT').textContent=`Quelles zones prennent de l'eau en ${MO[m].toLowerCase()} avant ce point ?`;
 $('who').innerHTML=rows.length?rows.map(r=>`<div class="row"><span>${esc(r[0])}</span><div><i style="width:${r[1]/mx*100}%"></i></div><span>${fmt(r[1])} m³/s</span></div>`).join(''):'<p class="small">Presque personne ne prélève ce mois-ci.</p>';
 const gap=Math.max(0,R.natNodes[n.id][m]-R.nodes[n.id][m]),dam=n.dam.reduce((a,k)=>a+Math.max(0,R.rel[k][m]),0);
 $('whoNote').textContent=(Object.keys(n.up).length>1?`L'eau prise par les zones du haut manque ici : ce mois-ci, la rivière a ${fmt(gap)} m³/s de moins que si personne ne prenait d'eau.`:`Ce mois-ci, la rivière a ${fmt(gap)} m³/s de moins que si personne ne prenait d'eau.`)+(dam>.05?` Les grands barrages ajoutent aussi ${fmt(dam)} m³/s d'eau gardée depuis l'hiver.`:'');
}

/* ---------- onglets & commandes ---------- */
// l'année sèche de référence du badge « Zéro crise »
const DRY_YEAR={n:'Année sèche',c:{rain:.9,summer:.8,winter:1,dT:1},h:{mod:.9,high:.95,low:.7}};
function renderRes(){const el=$('resv');if(!el||!R)return;const m=S.m;
 const D=[['AL','Naussac','Allier',185],['HL','Villerest','Loire',132.6]];
 el.innerHTML=D.map(([k,n,riv,c0])=>{const cap=P.g.soutien?c0+60*P.g.rehausse:0,v=Math.max(0,R.months[m].dams[k]),r=R.rel[k][m],p=cap?v/cap*100:0;
  const txt=!cap?'soutien coupé':r>.05?`relâche ${fmt(r)} m³/s`:r<-.05?`se remplit (${fmt(-r)} m³/s)`:'en attente';
  return `<div class="res"><svg viewBox="0 0 40 40" aria-hidden="true"><rect x="3" y="4" width="34" height="32" rx="6" fill="var(--line)"/><rect x="3" y="${4+32*(1-p/100)}" width="34" height="${32*p/100}" rx="6" fill="#4fa3d6"/><rect x="3" y="4" width="34" height="32" rx="6" fill="none" stroke="#56646b" stroke-width="2"/></svg><div><b>${n}</b> <span class="small">sur l'${riv}</span><div class="bar"><i style="width:${p}%;background:#4fa3d6"></i></div><span class="small">${Math.round(v)} / ${Math.round(cap)} millions de m³ · ${txt}</span></div></div>`;}).join('');}
const LOCK='<svg viewBox="0 0 16 16" aria-hidden="true" class="lk"><rect x="3" y="7" width="10" height="7" rx="1.5" fill="currentColor"/><path d="M5 7V5a3 3 0 0 1 6 0v2" stroke="currentColor" stroke-width="1.8" fill="none"/></svg>';
const PLAYICO='<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 3l12 7-12 7z" fill="#fff"/></svg>';
const TABS=[['hab','1. Les habitants'],['sol','2. Le bassin versant']];
const HAB_IDS=['aep','agri','ene','ind','loi'];
function renderTabs(){$('tabs').innerHTML=TABS.map(([k,n])=>{const lk=k=='sol'&&!S.unlocked;return `<button role="tab" aria-selected="${S.tab==k}" data-t="${k}"${lk?' class="lock" aria-disabled="true" title="Joue d’abord l’année avec les gestes des habitants"':''}>${lk?LOCK:''}${n}</button>`;}).join('');
 $('tabs').querySelectorAll('button').forEach(b=>b.onclick=()=>{const t=b.dataset.t;if(t=='sol'&&!S.unlocked){toast("D'abord, choisis les gestes des habitants et joue l'année !",'info');return;}
  if(S.tab!=t){S.tab=t;S.tipK=t=='hab'?'gestes':'haies';renderTabs();drawMap();}});
 renderPanel();renderScen();}
const zoneName=id=>id=='ALL'?'tout le bassin':'la '+RN[id].name.toLowerCase();
function habScore0(){const old=Object.assign({},CR);Object.keys(CR).forEach(k=>CR[k]=0);const s0=score(simulate(P),P);Object.assign(CR,old);return s0;}
function renderPanel(){
 let h='';
 if(S.tab=='hab'){const s0=habScore0();
  h+=`<p class="stepi"><b>Étape 1 : les gestes de chacun.</b> Chaque habitant peut économiser l'eau à sa façon. Touche un habitant pour choisir ses gestes, puis joue l'année.</p><div class="hlist">`;
  HAB_IDS.forEach(id=>{const c=CHARS[id],v=Math.round(Math.max(0,cSave(c))*100),st=cStars(c);
   h+=`<button class="hrow" data-c="${id}" style="--cc:${c.col}"><span class="hav ${stCls(c)}">${avatarNoId(c.av)}</span><span class="hmid"><b>${esc(c.name)}</b><small>${esc(c.role)}</small></span><span class="hsv${v>0?' on':''}">${v>0?'−'+v+' % d’eau':'gestes à choisir'}</span><span class="hst" role="img" aria-label="${st} étoile${st>1?'s':''} sur 3">${[0,1,2].map(i=>starSvg(i<st)).join('')}</span></button>`;});
  h+=`</div><div class="hsum"><div><span>Sans les gestes des habitants</span><b>${s0.crisis} mois de crise · équilibre ${s0.glob} / 100</b></div><div><span>Avec tes choix</span><b>${SC.crisis} mois de crise · équilibre ${SC.glob} / 100</b></div></div>
  <button class="btn wide" id="pPlay">${PLAYICO}Jouer l'année avec ces gestes</button>`;
 } else {
  const budLeft=S.scen.b-spent();
  const row=(k,lv,isZ)=>{const a=ACTS[k],c=a.c*(isZ?MULT(S.sel):1);return `<div class="act"><svg><use href="#a-${k}"/></svg><div><b>${a.n}</b><small>${a.kind} · ${c} pts</small></div><div class="stp"><button data-a="${k}" data-d="-1" data-zz="${isZ?1:0}" ${lv<=0?'disabled':''} aria-label="Retirer : ${a.n}">−</button><span class="dots">${Array.from({length:a.max},(_,i)=>`<i class="${i<lv?'on':''}"></i>`).join('')}</span><button data-a="${k}" data-d="1" data-zz="${isZ?1:0}" ${lv>=a.max||budLeft<c?'disabled':''} aria-label="Ajouter : ${a.n}">+</button></div></div>`;};
  h+=`<p class="stepi"><b>Étape 2 : le bassin versant.</b> Les gestes des habitants ne suffisent pas toujours. Avec tes ${S.scen.b} points, aménage le territoire et fixe des règles communes, puis rejoue l'année. Sur la carte, les pastilles en pointillés sont des solutions à envisager.</p>`;
  h+=`<div class="grp" style="margin-top:0">Où agir ?<span>ou touche une zone de la carte</span></div><div class="chips">${PLACES.map(r=>`<button class="chip" data-pl="${r.id}" aria-pressed="${S.sel==r.id}">${esc(r.name)}</button>`).join('')}</div>`;
  h+=`<div class="grp">Aménager ${esc(zoneName(S.sel))}<span>${S.sel=='ALL'?'partout à la fois, coût x3':'budget restant : '+budLeft+' pts'}</span></div>`;
  ZACT.forEach(k=>h+=row(k,P.r[S.sel][k],1));
  h+=`<div class="grp">Collectivités et règles communes<span>budget restant : ${budLeft} pts</span></div>`;
  GACT.forEach(k=>h+=row(k,P.g[k],0));
  h+=`<button class="btn wide" id="pPlay">${PLAYICO}Rejouer l'année</button>`;
 }
 $('panel').innerHTML=h;
 $('panel').querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>openChar(b.dataset.c));
 {const pp=$('pPlay');if(pp)pp.onclick=()=>{$('board').scrollIntoView({behavior:'smooth',block:'center'});if(!S.play)play();};}
 $('panel').querySelectorAll('[data-pl]').forEach(b=>b.onclick=()=>{S.sel=b.dataset.pl;renderPanel();drawMap();});
 $('panel').querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{const k=b.dataset.a,d=+b.dataset.d;
  if(b.dataset.zz=='1')P.r[S.sel][k]=Math.max(0,Math.min(ACTS[k].max,P.r[S.sel][k]+d));else P.g[k]=Math.max(0,Math.min(ACTS[k].max,P.g[k]+d));
  S.tipK=k;recompute();renderPanel();});
 renderRes();renderTip();
}
function renderTip(){const k=S.tipK;const t=k=='gestes'?{n:'Petits gestes, grands effets',t:"Un geste paraît petit, mais multiplié par des millions d'habitants, d'agriculteurs et d'entreprises, il change le débit de la Loire en été. C'est souvent la solution la moins chère."}:k=='soutien'?{n:"Le soutien d'étiage",t:"Naussac, sur l'Allier, et Villerest, sur la Loire, se remplissent en hiver et relâchent de l'eau l'été pour garder un débit suffisant jusqu'à l'aval."}:(ACTS[k]||ACTS.haies);
 $('tip').innerHTML=`<b>Le saviez-vous ? ${esc(t.n)}</b><div style="font-size:15px">${esc(t.t)}</div>`;}

/* ---------- calcul ---------- */
let rt=0;
function recompute(light){P.z=effZ();R=simulate(P);SC=score(R,P);
 $('kDef').textContent=m3(SC.def);$('kScore').textContent=SC.glob+' / 100';$('kBud').textContent=(S.scen.b-spent())+' pts';
 if(light){cancelAnimationFrame(rt);rt=requestAnimationFrame(()=>{drawMapLand();updateMonth();});}else{drawMap();}}
function drawMapLand(){clearTimeout(drawMapLand.t);drawMapLand.t=setTimeout(drawMap,250);}

/* ---------- missions ---------- */
function renderScen(){const L=LEVELS[S.lvl],st=stars[L.id]||0;
 $('mTitle').textContent=`${L.n} · niveau ${L.d.toLowerCase()}`;
 $('mGoal').innerHTML=`Objectif : <strong>aucun mois de crise</strong> et un <strong>bassin équilibré</strong> (${goalOf()} / 100 ou plus).${st?` Ton record : ${'★'.repeat(st)}`:''}`;
 const step=S.tab=='sol'?2:1;
 $('mRules').innerHTML=[[1,"Choisis les gestes des habitants."],[0,"Joue l'année."],[2,`Ça ne passe pas ? Agis sur le bassin versant (${S.scen.b} points).`],[0,"Rejoue pour gagner des étoiles."]].map(([k,x])=>`<li${k==step?' class="on"':''}>${x}</li>`).join('');}
function startGame(i){stop();S.lvl=i;P=freshP(S.scen,S.lvl);S.unlocked=false;S.tab='hab';S.tipK='gestes';S.m=7;S.sel='AMONT';recompute();renderTabs();}
function setScen(){startGame(S.lvl);}

/* ---------- lecture de l'année ---------- */
let timer=0;
function stop(){S.play=false;clearInterval(timer);$('pTxt').textContent="Jouer l'année";$('pIco').setAttribute('d','M5 3l12 7-12 7z');}
function play(){if(S.play){stop();return;}S.play=true;S.m=0;updateMonth();$('pTxt').textContent='Pause';$('pIco').setAttribute('d','M5 3h4v14H5zM11 3h4v14h-4z');
 timer=setInterval(()=>{if(S.m>=11){stop();bilan();return;}S.m++;updateMonth();},1100/S.speed);}
$('bPlay').onclick=play;
$('b3d').onclick=()=>{const b=$('board'),on=!b.classList.contains('d3');b.classList.toggle('d3',on);$('b3d').setAttribute('aria-pressed',on);$('b3d').textContent=on?'Vue 3D':'Vue à plat';};
$('bSpeed').onclick=()=>{S.speed=S.speed==1?2:S.speed==2?4:1;$('bSpeed').textContent='x'+S.speed;if(S.play){clearInterval(timer);S.play=false;S.m=Math.max(0,S.m-1);S.play=true;timer=setInterval(()=>{if(S.m>=11){stop();bilan();return;}S.m++;updateMonth();},1100/S.speed);}};

/* ---------- bilan ---------- */
function starSvg(on){return `<svg viewBox="0 0 24 24"><path d="M12 2l3 7 7 .6-5.4 4.7 1.7 7.2L12 17.8 5.7 21.5l1.7-7.2L2 9.6 9 9z" fill="${on?'#f2c12e':'var(--line)'}" stroke="${on?'#c99a00':'none'}"/></svg>`;}
function evalRun(){const c0=SC.crisis==0,ok=c0&&SC.glob>=goalOf();return {ok,n:(c0?1:0)+(ok?1:0)+(ok&&SC.glob>=goalOf()+5?1:0)};}
function bilan(){
 const L=LEVELS[S.lvl],{ok,n}=evalRun(),basin=spent()>0;
 if(n>(stars[L.id]||0)){stars[L.id]=n;try{localStorage.setItem('simloire-stars',JSON.stringify(stars))}catch(e){}}
 S.unlocked=true;
 $('dStars').innerHTML=[0,1,2].map(i=>starSvg(i<n)).join('');
 $('dT').textContent=ok?(basin?'Ça passe ! Bravo !':'Ça passe déjà avec les gestes des habitants !'):'Ça ne passe pas encore…';
 $('dSc').innerHTML=[['Mois de crise',SC.crisis,''],['Équilibre du bassin',SC.glob,' / 100'],['Fario la truite (rivières)',SC.mil,' / 100'],['Léa (eau du robinet)',SC.aep,' / 100'],['Paul (agriculture)',SC.agri,' / 100'],['Inès (énergie)',SC.ene,' / 100'],['Karim (industrie)',SC.ind,' / 100'],['Tom (loisirs)',SC.loi,' / 100']].map(([a,b,u])=>`<span>${a}</span><b>${b}${u}</b>`).join('')+`<span>Eau manquante dans les rivières</span><b>${m3(SC.def)}</b>`;
 const msg=[];
 if(!ok&&!basin)msg.push("Les gestes des habitants ont aidé, mais ça ne suffit pas. Passe à l'étape 2 : agis sur tout le bassin versant !");
 else if(!ok)msg.push(SC.crisis?"Il reste des mois de crise. Essaie d'autres solutions sur le bassin versant, ou des gestes plus ambitieux pour les habitants.":`Plus de crise, mais l'équilibre du bassin est à ${SC.glob} / 100 : il en faut ${goalOf()} pour réussir.`);
 else if(n<3)msg.push(`Pour la 3e étoile, il faut un équilibre du bassin de ${goalOf()+5} / 100 ou plus.`);
 else if(S.lvl<2)msg.push("Trois étoiles ! Essaie maintenant une année plus difficile depuis le menu.");
 if(SC.crisis)msg.push(`${SC.crisis} mois de crise : les arrêtés sécheresse ont coupé l'irrigation et ralenti les usines.`);
 if(SC.def>=.05)msg.push(`Il a manqué environ ${m3(SC.def)} d'eau dans les rivières pour rester au débit d'équilibre.`);
 const down=[6,7,8].some(m=>R.months[m].lvl.MON>=2||R.months[m].lvl.GIE>=2),up=[6,7].some(m=>R.months[m].restr.AL==0||R.months[m].restr.HL==0);
 if(basin&&down&&!P.g.partage&&up)msg.push("Pendant que l'aval manquait d'eau, l'amont a continué de prélever normalement. Un plan de partage solidaire répartit l'effort entre tous.");
 const NAT=['haies','zh','meandre','tourb','desimp','recharge'];let nb=0;PLACES.forEach(z=>NAT.forEach(k=>nb+=P.r[z.id][k]));
 if(nb){const P0=JSON.parse(JSON.stringify(P));ZONES.forEach(z=>NAT.forEach(k=>P0.z[z.id][k]=0));const r0=simulate(P0);const g=R.nodes.MON[7]-r0.nodes.MON[7];
  msg.push(`Tes ${nb} aménagements sur le territoire ont ${g>=0?'rendu':'retiré'} ${fmt(Math.abs(g))} m³/s à la Loire à Montjean en août.`);}
 msg.push("Il n'y a pas de solution magique : gestes de chacun, nature, stockage et partage fonctionnent mieux ensemble.");
 $('dMsg').innerHTML=msg.map(x=>`<li>${esc(x)}</li>`).join('');
 $('dNext').hidden=S.tab!='hab';$('dNext').textContent=ok?'Aller plus loin : le bassin versant':'Passer au bassin versant';
 renderTabs();
 $('dlg').classList.add('open');($('dNext').hidden?$('dAgain'):$('dNext')).focus();
}
$('dAgain').onclick=()=>{$('dlg').classList.remove('open');play();};
$('dClose').onclick=()=>{$('dlg').classList.remove('open');$('tabs').scrollIntoView({behavior:'smooth',block:'start'});};
$('dNext').onclick=()=>{$('dlg').classList.remove('open');S.tab='sol';S.tipK='haies';renderTabs();drawMap();$('tabs').scrollIntoView({behavior:'smooth',block:'start'});};
document.addEventListener('keydown',e=>{if(e.key=='Escape')$('dlg').classList.remove('open');});
$('dlg').onclick=e=>{if(e.target.id=='dlg')$('dlg').classList.remove('open');};

/* ---------- démarrage ---------- */
renderPeople();renderMonths();renderStations();R=simulate(P);SC=score(R,P);renderScen();recompute();

/* =================== SimLoire : couche « vrai jeu » =================== */
const MOIS=['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];
const CHECK='<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.5l3 3 7-7" stroke="currentColor" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const CROSS='<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>';
const COIN='<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="8" fill="#f2c12e" stroke="#b88600" stroke-width="1.5"/><path d="M10 5.5v9" stroke="#b88600" stroke-width="1.6" stroke-linecap="round"/></svg>';
const avatarNoId=k=>avatar(k).replace(/ id="pb-[a-z]+"/,' fill="#3bb54a"');

/* ---------- son ---------- */
let AC=null,SND=true;try{SND=localStorage.getItem('simloire-snd')!=='0'}catch(e){}
function tone(f,d,type,v,dl){if(!SND)return;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();const t=AC.currentTime+(dl||0),o=AC.createOscillator(),g=AC.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f,t);g.gain.setValueAtTime(v||.07,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+d+.05);}catch(e){}}
const SFX={buy(){tone(660,.09,'triangle');tone(990,.12,'triangle',.06,.07)},sell(){tone(392,.14,'triangle',.06)},pick(){tone(880,.06,'sine',.05)},
 alert(){tone(440,.16,'square',.03);tone(349,.22,'square',.03,.16)},good(){tone(587,.1,'triangle',.06);tone(784,.14,'triangle',.06,.09)},
 win(){[523,659,784,1047].forEach((f,i)=>tone(f,.3,'triangle',.08,i*.12))},lose(){[392,330,262].forEach((f,i)=>tone(f,.3,'triangle',.05,i*.16))},
 star(){[784,988,1319].forEach((f,i)=>tone(f,.2,'sine',.06,i*.08))}};
function sndIco(on){return `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/>${on?'<path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/>':'<path d="M16 9.5l5 5M21 9.5l-5 5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'}</svg>`;}
function setSnd(on){SND=on;try{localStorage.setItem('simloire-snd',on?'1':'0')}catch(e){}const b=$('bSnd');b.setAttribute('aria-label',on?'Couper le son':'Activer le son');b.dataset.on=on?'1':'0';b.innerHTML=sndIco(on);}

/* ---------- effets visuels ---------- */
let popT=0;
function clearPops(){clearTimeout(popT);$('pops').innerHTML='';}
function popHab(id,txt){if(S.play)return;clearPops();const c=CHARS[id],b=document.createElement('div');b.className='popc';b.style.setProperty('--cc',c.col);b.innerHTML=avatarNoId(c.av)+`<span>${esc(txt)}</span>`;b.onclick=clearPops;$('pops').appendChild(b);
 popT=setTimeout(()=>{b.classList.add('out');popT=setTimeout(clearPops,400);},7000);}
function toast(txt,kind){if(S.play)return;const box=$('toasts'),t=document.createElement('div');t.className='toast '+(kind||'info');t.textContent=txt;box.appendChild(t);
 while(box.children.length>3)box.firstChild.remove();setTimeout(()=>t.classList.add('out'),2800);setTimeout(()=>t.remove(),3300);}
function floatAt(el,txt,col){if(!el)return;const r=el.getBoundingClientRect(),f=document.createElement('div');f.className='floaty';f.textContent=txt;f.style.left=(r.left+r.width/2)+'px';f.style.top=r.top+'px';f.style.color=col||'var(--orange)';document.body.appendChild(f);setTimeout(()=>f.remove(),1100);}
function confetti(){if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;const c=document.createElement('canvas');c.className='confetti';document.body.appendChild(c);
 const W=c.width=innerWidth,H=c.height=innerHeight,x=c.getContext('2d'),cols=['#1f74b5','#f08a24','#3bb54a','#f2c12e','#9fd0f0','#e2582b'];
 const ps=Array.from({length:150},()=>({x:W/2+(Math.random()-.5)*W*.5,y:H*.3,vx:(Math.random()-.5)*13,vy:-Math.random()*13-4,r:Math.random()*7+5,c:cols[Math.random()*6|0],a:Math.random()*6,va:(Math.random()-.5)*.3}));
 const t0=performance.now();(function f(t){x.clearRect(0,0,W,H);ps.forEach(p=>{p.vy+=.32;p.vx*=.99;p.x+=p.vx;p.y+=p.vy;p.a+=p.va;x.save();x.translate(p.x,p.y);x.rotate(p.a);x.fillStyle=p.c;x.fillRect(-p.r/2,-p.r/4,p.r,p.r/2);x.restore();});if(t-t0<3000)requestAnimationFrame(f);else c.remove();})(t0);}

/* ---------- badges ---------- */
let BG={};try{BG=JSON.parse(localStorage.getItem('simloire-badges')||'{}')}catch(e){}
function earn(id){if(BG[id])return false;BG[id]=1;try{localStorage.setItem('simloire-badges',JSON.stringify(BG))}catch(e){}return true;}
const BADGES=[
 {id:'poissons',n:'Ami des poissons',d:'Fario la truite à 90 ou plus à la fin de l’année',ic:'a-zh',c:'#3f8f3a'},
 {id:'zero',n:'Zéro crise',d:'Une année sèche sans aucun mois de crise',ic:'a-sobr',c:'#e2582b'},
 {id:'sobre',n:'As de la sobriété',d:'3 habitants ou plus avec 3 étoiles',ic:'a-effic',c:'#f08a24'},
 {id:'solid',n:'Solidaire',d:'Le plan de partage solidaire est activé',ic:'a-partage',c:'#7b5ea7'},
 {id:'nature',n:'Main verte',d:'6 aménagements nature ou plus',ic:'a-haies',c:'#56a845'},
 {id:'equil',n:'Bassin équilibré',d:'Équilibre du bassin à 85 ou plus',ic:'a-meandre',c:'#1f74b5'},
 ...PEOPLE.filter(p=>p.id!='mil').map(p=>({id:'c-'+p.id,n:p.n.replace(' la truite',''),d:'Trois étoiles en jouant '+p.n,av:p.av,c:'#c8553d'}))
];
function medal(b,on){const inner=b.av?avatarNoId(b.av).replace('<svg ','<svg x="16" y="20" width="28" height="31" '):`<use href="#${b.ic}" x="17" y="23" width="26" height="26"/>`;
 return `<div class="medal${on?'':' off'}" title="${esc(b.d)}"><svg viewBox="0 0 60 64" aria-hidden="true"><path d="M20 0h20l-5 20h-10z" fill="${b.c}"/><circle cx="30" cy="38" r="22" fill="${on?'#f2c12e':'#cfd6d9'}" stroke="${on?'#c99a00':'#aab4b8'}" stroke-width="3"/><circle cx="30" cy="38" r="16" fill="#fff"/>${inner}</svg><b>${esc(b.n)}</b></div>`;}
function nbNat(){let n=0;PLACES.forEach(z=>n+=P.r[z.id].haies+P.r[z.id].zh+P.r[z.id].meandre+P.r[z.id].desimp+P.r[z.id].tourb);return n;}
function basinBadges(){const dry=P.summer<1||P.dT>0||P.hyd.low<1||P.rain<1;
 const t={poissons:SC.mil>=90,zero:dry&&SC.crisis==0,sobre:HAB_IDS.filter(id=>cStars(CHARS[id])>=3).length>=3,solid:P.g.partage>0,nature:nbNat()>=6,equil:SC.glob>=85};
 return Object.keys(t).filter(k=>t[k]&&earn(k));}

/* ---------- objectif en direct et efforts des habitants ---------- */
const CRN={aep:'Léa',irr:'Paul',ene:'Inès',ind:'Karim',tour:'Tom'};
const CRL={aep:"d'eau au robinet",irr:"d'eau d'irrigation",ene:"d'eau évaporée par les centrales",ind:"d'eau dans les usines",tour:"d'eau dans les campings"};
function objUpdate(){const el=$('mObj');if(!el||!SC)return;
 const it=[[`Mois de crise : ${SC.crisis}`,SC.crisis==0],[`Équilibre : ${SC.glob} / 100 (objectif ${goalOf()})`,SC.glob>=goalOf()]];
 el.innerHTML='<span class="ol">En direct :</span>'+it.map(([t,ok])=>`<span class="oc ${ok?'ok':'ko'}">${ok?CHECK:CROSS}${esc(t)}</span>`).join('');}
function renderCR(){if(S.tab=='hab')renderPanel();}

/* ---------- saisons, météo et flash info ---------- */
const SIC={
 Hiver:'<svg viewBox="0 0 40 40"><path d="M10 22a7 7 0 0 1 3-13 9 9 0 0 1 17 3 6 6 0 0 1 1 10z" fill="#c8d5dc"/><path d="M14 27l-2 5M21 27l-2 5M28 27l-2 5" stroke="#4fa3d6" stroke-width="2.5" stroke-linecap="round"/></svg>',
 Printemps:'<svg viewBox="0 0 40 40"><path d="M20 36V20" stroke="#3f8f3a" stroke-width="2.5"/><path d="M20 30c-5 0-8-3-8-6 4 0 7 2 8 6z" fill="#56a845"/>'+[0,72,144,216,288].map(a=>`<circle cx="20" cy="9" r="5" fill="#f4a6c0" transform="rotate(${a} 20 15)"/>`).join('')+'<circle cx="20" cy="15" r="3.5" fill="#f2c12e"/></svg>',
 'Été':'<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="8" fill="#f2c12e"/>'+[0,45,90,135,180,225,270,315].map(a=>`<path d="M20 4v6" stroke="#f2c12e" stroke-width="3" stroke-linecap="round" transform="rotate(${a} 20 20)"/>`).join('')+'</svg>',
 Automne:'<svg viewBox="0 0 40 40"><path d="M20 6c9 4 13 12 9 20-3 6-11 7-16 3C8 24 9 12 20 6z" fill="#e2852b"/><path d="M12 31L26 13" stroke="#8a4b15" stroke-width="2"/></svg>'};
const seasonOf=m=>m==11||m<2?'Hiver':m<5?'Printemps':m<8?'Été':'Automne';
function wxOf(m){if(m<=2||m>=9)return 'rain';if(m<=4)return 'showers';return (m==6||m==7)&&(P.dT>=1||P.summer<.9||P.hyd.low<.8)?'hot':'sun';}
function newsFor(m){const lv=n=>R.months[m].lvl[n.id],L=Math.max(...NODES.map(lv)),L0=m?Math.max(...NODES.map(n=>R.months[m-1].lvl[n.id])):0;
 const w=NODES.reduce((a,n)=>lv(n)>lv(a)?n:a,NODES[0]),M=MOIS[m][0].toUpperCase()+MOIS[m].slice(1);
 if(L>L0&&L>=2)return[L>=4?'crisis':'alert',`${M} : ${w.name} passe en ${LTXT[L].toLowerCase()} !${L>=4?" Seules l'eau du robinet et la rivière comptent.":L==3?' Arroser son jardin est interdit.':" On limite l'arrosage des champs."}`];
 if(L0>=2&&L<2)return['good',`${M} : ouf, les rivières remontent !`];
 const rl=k=>(R.rel.HL[k]||0)+(R.rel.AL[k]||0);
 if(rl(m)>2&&!(m>0&&rl(m-1)>2))return['info',`${M} : Naussac et Villerest ouvrent les vannes pour aider la Loire.`];
 const F={0:"Janvier : il pleut, les nappes se remplissent.",2:"Mars : les rivières sont hautes, les barrages font le plein.",4:"Mai : les cultures commencent à avoir soif.",6:"Juillet : il fait chaud, tout le monde a besoin d'eau en même temps.",9:"Octobre : les pluies d'automne reviennent.",11:"Décembre : fin de l'année, place au bilan !"};
 return F[m]?['info',F[m]]:null;}
let lastM=-1;
function fxMonth(){if(!R)return;const m=S.m,s=seasonOf(m),sc=$('season');if(sc)sc.innerHTML=SIC[s]+'<span>'+s+'</span>';
 const wx=$('wx');if(wx)wx.className='wx '+wxOf(m);
 if(S.play&&m!==lastM){const n=newsFor(m);if(n){if(n[0]=='crisis'||n[0]=='alert')SFX.alert();else if(n[0]=='good')SFX.good();}}
 lastM=m;
 document.querySelectorAll('#people .say').forEach(x=>{if(x.dataset.t!==x.textContent){x.dataset.t=x.textContent;x.classList.remove('pop');void x.offsetWidth;x.classList.add('pop');}});}

/* ---------- branchements sur le jeu existant ---------- */
const _um=updateMonth;updateMonth=function(){_um();fxMonth();};
const _rc=recompute;recompute=function(l){_rc(l);objUpdate();};
const _play=play;play=function(){if(!S.play){clearPops();$('toasts').innerHTML='';lastM=-1;SFX.pick();}_play();};
$('bPlay').onclick=()=>play();
const _bil=bilan;bilan=function(){_bil();$('toasts').innerHTML='';const {ok}=evalRun();
 if(ok){SFX.win();confetti();}else SFX.lose();
 const nb=basinBadges();let box=$('dBadges');if(!box){box=document.createElement('div');box.id='dBadges';$('dMsg').before(box);}
 box.innerHTML=nb.length?`<p class="nbt">${nb.length>1?'Nouveaux badges':'Nouveau badge'} !</p><div class="medals">${nb.map(id=>medal(BADGES.find(b=>b.id==id),true)).join('')}</div>`:'';
 const eff=HAB_IDS.filter(id=>cSave(CHARS[id])>0);if(eff.length){const li=document.createElement('li');li.textContent='Gestes des habitants pris en compte : '+eff.map(id=>`${CHARS[id].name} −${Math.round(cSave(CHARS[id])*100)} %`).join(', ')+'.';$('dMsg').prepend(li);}
 document.querySelectorAll('#people .pp').forEach(p=>{p.classList.remove('jump');void p.offsetWidth;p.classList.add('jump');});};
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#panel [data-a]');if(!b||b.disabled)return;
 const k=b.dataset.a,d=+b.dataset.d,c=ACTS[k].c*(b.dataset.zz=='1'?MULT(S.sel):1);
 floatAt(b,(d>0?'−':'+')+c+' pts',d>0?'var(--orange)':'var(--ok)');d>0?SFX.buy():SFX.sell();
 if(d>0&&b.dataset.zz=='1')setTimeout(()=>{const z=document.querySelector(`#map .zone[data-z="${S.sel}"]`);if(z)z.classList.add('glow');},80);},true);

/* ---------- les habitants jouables ---------- */
const IC={
 shower:'<path d="M8 8h14a6 6 0 0 1 6 6v2" stroke="#6b7c85" stroke-width="3" fill="none"/><path d="M21 16h14l-2 4H23z" fill="#9aa7ad"/><path d="M25 24l-2 7M29 24l-1 8M33 24v7" stroke="#4fa3d6" stroke-width="2.5" stroke-linecap="round"/>',
 wc:'<rect x="9" y="5" width="12" height="13" rx="2" fill="#dfe5e8" stroke="#6b7c85" stroke-width="1.5"/><path d="M7 19h26a9 9 0 0 1-9 9h-4l2 7H12l2-7a9 9 0 0 1-7-9z" fill="#fff" stroke="#6b7c85" stroke-width="1.5"/><circle cx="15" cy="11" r="2" fill="#4fa3d6"/>',
 dish:'<ellipse cx="20" cy="27" rx="15" ry="6" fill="#fff" stroke="#6b7c85" stroke-width="1.5"/><ellipse cx="20" cy="26" rx="8" ry="3" fill="#dfe5e8"/><circle cx="12" cy="13" r="3.5" fill="#bfe3f7"/><circle cx="20" cy="8" r="2.6" fill="#bfe3f7"/><circle cx="27" cy="14" r="3.2" fill="#bfe3f7"/>',
 wash:'<rect x="8" y="5" width="24" height="30" rx="4" fill="#f4f6f7" stroke="#6b7c85" stroke-width="1.5"/><circle cx="20" cy="22" r="8" fill="#bfe3f7" stroke="#6b7c85" stroke-width="1.5"/><path d="M13 23q3.5-3 7 0t7 0" stroke="#4fa3d6" stroke-width="2" fill="none"/><circle cx="13" cy="10" r="1.6" fill="#6b7c85"/>',
 leak:'<path d="M5 11h17v5h-4v4h-6v-4H5z" fill="#9aa7ad"/><rect x="11" y="6" width="5" height="5" fill="#6b7c85"/><path d="M15 23c-2 3-3 5-3 6.5a3 3 0 0 0 6 0c0-1.5-1-3.5-3-6.5z" fill="#4fa3d6"/><path d="M28 17c-2 3-3 5-3 6.5a3 3 0 0 0 6 0c0-1.5-1-3.5-3-6.5z" fill="#4fa3d6" opacity=".55"/>',
 garden:'<path d="M9 16h16v14a3 3 0 0 1-3 3H12a3 3 0 0 1-3-3z" fill="#56a845"/><path d="M25 21l9-7" stroke="#56a845" stroke-width="3" stroke-linecap="round"/><path d="M13 16a5 5 0 0 1 8-4" stroke="#3f8f3a" stroke-width="2.5" fill="none"/><path d="M34 18v4M37 16v5" stroke="#4fa3d6" stroke-width="2" stroke-linecap="round"/>',
 tooth:'<rect x="22" y="16" width="11" height="17" rx="2" fill="#bfe3f7" stroke="#6b7c85" stroke-width="1.5"/><path d="M12 35V13" stroke="#f08a24" stroke-width="3.5" stroke-linecap="round"/><rect x="9" y="4" width="6" height="9" rx="1.5" fill="#fff" stroke="#6b7c85"/>',
 crop:'<path d="M20 37V8" stroke="#3f8f3a" stroke-width="2.5"/><ellipse cx="20" cy="15" rx="4.5" ry="8" fill="#f2c12e"/><path d="M20 31c-7-1-11-6-11-12 6 1 10 6 11 12zM20 27c6-1 10-6 10-11-6 1-9 5-10 11z" fill="#56a845"/>',
 pivot:'<use href="#i-pivot" x="2" y="2" width="36" height="36"/>',
 clock:'<circle cx="20" cy="20" r="14" fill="#fff" stroke="#16495f" stroke-width="3"/><path d="M20 11v10l6 4" stroke="#16495f" stroke-width="3" stroke-linecap="round" fill="none"/>',
 probe:'<rect x="4" y="26" width="32" height="10" rx="2" fill="#8a6a3c"/><rect x="18" y="9" width="4" height="23" fill="#6b7c85"/><rect x="13" y="4" width="14" height="8" rx="2" fill="#f08a24"/><path d="M26 30l4 3M14 30l-4 3" stroke="#bfe3f7" stroke-width="2"/>',
 soil:'<rect x="4" y="24" width="32" height="12" rx="2" fill="#8a6a3c"/><path d="M6 24c2-7 4-7 6 0M14 24c2-9 4-9 6 0M22 24c2-7 4-7 6 0M29 24c1.5-6 3.5-6 5 0" fill="#56a845"/>',
 reservoir:'<use href="#a-ret" width="40" height="40"/>',
 tower:'<use href="#i-tower" x="8" y="2" width="24" height="34"/>',
 sun:'<circle cx="20" cy="20" r="8" fill="#f2c12e"/>'+[0,45,90,135,180,225,270,315].map(a=>`<path d="M20 4v6" stroke="#f2c12e" stroke-width="3" stroke-linecap="round" transform="rotate(${a} 20 20)"/>`).join(''),
 bulb:'<path d="M20 5a10 10 0 0 0-6 18v5h12v-5A10 10 0 0 0 20 5z" fill="#f2c12e"/><rect x="15" y="29" width="10" height="5" rx="1.5" fill="#9aa7ad"/>',
 gear:'<circle cx="20" cy="20" r="10" fill="#9aa7ad" stroke="#6b7c85" stroke-width="6" stroke-dasharray="4 3.85"/><circle cx="20" cy="20" r="4.5" fill="#fff"/>',
 recyc:'<use href="#a-recyc" width="40" height="40"/>',
 broom:'<path d="M27 4L17 24" stroke="#8a6a3c" stroke-width="3" stroke-linecap="round"/><path d="M12 21l9 4-3 11H5z" fill="#f2c12e"/>',
 rain:'<path d="M10 22a7 7 0 0 1 3-13 9 9 0 0 1 17 3 6 6 0 0 1 1 10z" fill="#c8d5dc"/><path d="M14 27l-2 5M21 27l-2 5M28 27l-2 5" stroke="#4fa3d6" stroke-width="2.5" stroke-linecap="round"/>',
 pool:'<rect x="5" y="15" width="30" height="18" rx="4" fill="#4fa3d6"/><path d="M8 23q4-3 8 0t8 0 8 0" stroke="#bfe3f7" stroke-width="2" fill="none"/><path d="M27 5v15M32 5v15M27 9h5M27 14h5" stroke="#9aa7ad" stroke-width="2"/>',
 tree:'<rect x="18" y="20" width="4" height="12" fill="#7a5530"/><circle cx="20" cy="15" r="10" fill="#3f8f3a"/><path d="M3 35h34" stroke="#4fa3d6" stroke-width="4" stroke-linecap="round"/>',
 drop:'<path d="M20 4C14 14 8 20 8 26a12 12 0 0 0 24 0C32 20 26 14 20 4Z" fill="#4fa3d6"/><path d="M14 27a6 6 0 0 0 6 6" stroke="#fff" stroke-width="2.5" fill="none" stroke-linecap="round"/>',
 meandre:'<use href="#a-meandre" width="40" height="40"/>',
 egg:'<rect x="4" y="27" width="32" height="8" rx="3" fill="#b9a98a"/><circle cx="13" cy="25" r="3.2" fill="#f08a24"/><circle cx="20" cy="26" r="3.2" fill="#f08a24"/><circle cx="27" cy="25" r="3.2" fill="#f08a24"/><path d="M6 14c6-6 12 6 18 0s8-4 10-2" stroke="#4fa3d6" stroke-width="3" fill="none"/>',
 dam:'<use href="#i-dam" x="4" y="10" width="32" height="20"/>',
 zh:'<use href="#a-zh" width="40" height="40"/>'
};
const CHARS={
 mil:{name:'Fario la truite',av:'fish',role:'Les milieux aquatiques',col:'#3f8f3a',hab:true,coins:10,tease:"Je vis dans la Loire : de quoi ai-je besoin pour être bien ?",
  intro:"Moi, je ne consomme pas d'eau : je vis dedans ! J'ai besoin d'une eau fraîche, propre, assez haute en été, et d'endroits pour me cacher et pondre.",
  defi:"Fais monter mon bien-être à 90 avec tes 10 pièces pour gagner 3 étoiles.",
  acts:[
   {id:'ombre',n:"L'ombre sur la rivière",ic:'tree',info:"Les arbres au bord de l'eau gardent la rivière fraîche : une truite a besoin d'une eau en dessous d'environ 20 °C.",opts:[['Berges sans arbres',0],["Arbres plantés au bord de l'eau",20,3]],def:0},
   {id:'eau',n:"L'eau qu'on me laisse",ic:'drop',info:"Quand les humains économisent l'eau, il en reste plus dans la rivière en été.",opts:[['Chacun prend sans compter',0],["Les humains économisent l'eau",25,1]],def:0},
   {id:'virages',n:'Les virages de la rivière',ic:'meandre',info:"Une rivière qui serpente a des coins calmes, des trous d'eau profonds et des zones fraîches.",opts:[['Rivière toute droite',0],['Rivière reméandrée',20,4]],def:0},
   {id:'frayere',n:'Les graviers pour pondre',ic:'egg',info:"Je ponds mes œufs en hiver dans des graviers propres. La boue venue des champs les étouffe.",opts:[['Graviers couverts de boue',0],['Bandes enherbées le long des champs',15,2]],def:0},
   {id:'obstacle',n:'Les obstacles',ic:'dam',info:"Un seuil infranchissable m'empêche de remonter vers mes zones de ponte.",opts:[['Seuil infranchissable',0],['Passe à poissons',20,4]],def:0},
   {id:'zh',n:'Les zones humides',ic:'zh',info:"Les zones humides rendent de l'eau fraîche à la rivière pendant l'été.",opts:[['Prairies drainées',0],['Zones humides restaurées',15,3]],def:0}]},
 aep:{name:'Léa',av:'lea',role:"L'eau du robinet",col:'#c8553d',unit:'litres par jour en été',short:'L',key:'aep',who:'habitants',coins:6,tease:"Douche, toilettes, jardin : où part l'eau de ma maison ?",
  intro:"Chez moi, l'eau sert à boire, me laver, cuisiner, laver le linge et arroser le jardin. Aide-moi à en utiliser moins, sans me priver !",
  defi:"Utilise au moins 45 % d'eau en moins avec tes 6 pièces pour gagner 3 étoiles.",
  acts:[
   {id:'bain',n:'Se laver',ic:'shower',info:"Une douche de 5 minutes utilise environ 3 fois moins d'eau qu'un bain.",opts:[['Un bain tous les jours',150],['Douche de 10 minutes',100],['Douche de 5 minutes',50],['Douche de 5 minutes et pommeau économe',30,1]],def:1},
   {id:'wc',n:'Les toilettes',ic:'wc',info:"La chasse d'eau n'a pas besoin d'eau potable : l'eau de pluie suffit.",opts:[['Chasse classique de 9 litres',36],['Chasse à double bouton',20,2],["Chasse à l'eau de pluie",4,4]],def:0},
   {id:'vaisselle',n:'La vaisselle',ic:'dish',info:"Sous un robinet ouvert, il coule environ 10 litres par minute.",opts:[['À la main, robinet ouvert',20],['À la main, dans une bassine',8],['Lave-vaisselle plein, programme éco',5,3]],def:0},
   {id:'linge',n:'Le linge',ic:'wash',info:"Un lave-linge à moitié vide consomme presque autant d'eau qu'un lave-linge plein.",opts:[['Lave-linge à moitié vide',20],['Lave-linge plein, programme éco',10]],def:0},
   {id:'fuite',n:'Les fuites',ic:'leak',info:"Un robinet qui goutte peut perdre plus de 100 litres par jour, une chasse d'eau qui fuit encore plus.",opts:[['Le robinet goutte',15],['Je répare la fuite',0,1]],def:0},
   {id:'jardin',n:'Le jardin',ic:'garden',info:"Arroser à midi, c'est arroser le soleil : une grande partie de l'eau s'évapore.",opts:[['Au jet, en plein midi',40],["À l'arrosoir, le soir",15],['Paillage et eau de pluie',3,2]],def:0},
   {id:'dents',n:'Le brossage des dents',ic:'tooth',info:"Un robinet ouvert pendant 2 minutes, c'est environ 12 litres d'eau.",opts:[['Robinet ouvert',12],['Avec un gobelet',1]],def:0}]},
 agri:{name:'Paul',av:'paul',role:"L'agriculture",col:'#3f8f3a',mul:true,base:40000,unit:'m³ pris dans la rivière cet été',short:'m³',key:'irr',who:'agriculteurs irrigants',coins:10,tease:"Mes cultures ont soif en plein été. Comment arroser mieux ?",
  intro:"J'irrigue 20 hectares. C'est en juillet et août, quand la rivière est la plus basse, que mes plantes ont le plus soif. Comment prendre moins d'eau à la rivière ?",
  defi:"Prends au moins 45 % d'eau en moins à la rivière avec tes 10 pièces pour gagner 3 étoiles.",
  acts:[
   {id:'culture',n:'Ce que je cultive',ic:'crop',info:"Le maïs a très soif en plein été. Le sorgho résiste mieux à la sécheresse, et les cultures d'hiver sont récoltées avant les fortes chaleurs.",opts:[['Maïs',1],['Sorgho',.65],["Céréales d'hiver et légumineuses",.35]],def:0},
   {id:'materiel',n:"Le matériel d'arrosage",ic:'pivot',info:"Un canon arrose large, mais une partie s'envole avec le vent. Le goutte-à-goutte apporte l'eau au pied des plantes.",opts:[['Canon-enrouleur',1],['Pivot basse pression',.85,3],['Goutte-à-goutte',.7,6]],def:0},
   {id:'heure',n:"Quand j'arrose",ic:'clock',info:"La nuit, il fait plus frais et il y a moins de vent : moins d'eau s'évapore.",opts:[['En plein midi',1],['La nuit',.9]],def:0},
   {id:'pilotage',n:'Comment je décide',ic:'probe',info:"Des sondes dans le sol et la météo disent quand la plante a vraiment soif.",opts:[['Au calendrier, toujours pareil',1],['Sondes dans le sol et météo',.85,2]],def:0},
   {id:'sol',n:'Mon sol',ic:'soil',info:"Un sol couvert de végétaux et protégé par des haies garde mieux l'humidité.",opts:[['Sol nu, sans haies',1],['Couverts végétaux et haies',.9,2]],def:0},
   {id:'source',n:"D'où vient l'eau l'été",ic:'reservoir',info:"Une retenue remplie l'hiver permet de moins pomper dans la rivière l'été. Mais une partie s'évapore, et on ne la remplit que quand la rivière est haute.",opts:[['Pompage dans la rivière',1],["Retenue remplie l'hiver",.5,5]],def:0}]},
 ene:{name:'Inès',av:'ines',role:"L'énergie",col:'#1f74b5',mul:true,base:80000,unit:'m³ évaporés par jour en été',short:'m³',key:'ene',who:'centrales électriques',coins:8,tease:"Ma centrale évapore de l'eau pour se refroidir.",
  intro:"Ma centrale fabrique de l'électricité. Pour refroidir ses machines, elle prend de l'eau à la Loire, et une partie s'envole en vapeur par les grandes tours.",
  steps:[10,20,30],defi:"Évapore au moins 30 % d'eau en moins avec tes 8 pièces pour gagner 3 étoiles.",
  acts:[
   {id:'tours',n:'Les tours de refroidissement',ic:'tower',info:"La vapeur qui sort des tours, c'est de l'eau qui ne revient pas à la rivière.",opts:[['Réglages standard',1],['Tours entretenues et optimisées',.92,3]],def:0},
   {id:'canicule',n:'Pendant la canicule',ic:'sun',info:"Les jours les plus chauds, d'autres moyens de production peuvent prendre le relais pour soulager la rivière.",opts:[['Production à plein régime',1],['Production adaptée les jours très chauds',.85,1]],def:0},
   {id:'clients',n:"L'électricité des habitants",ic:'bulb',info:"Moins d'électricité consommée, c'est moins d'eau à évaporer pour la produire.",opts:[["Personne n'économise",1],['On éteint lumières et appareils',.94,1],['Bâtiments mieux isolés',.82,4]],def:0},
   {id:'site',n:"L'eau du site",ic:'rain',info:"Lavage, bureaux, espaces verts : la centrale utilise aussi de l'eau pour son site.",opts:[['Eau de la rivière pour tout',1],['Eau de pluie récupérée',.98,1]],def:0}]},
 ind:{name:'Karim',av:'karim',role:"L'industrie",col:'#5b6f74',unit:'m³ par jour',short:'m³',key:'ind',who:'usines',coins:10,tease:"Mon usine lave, refroidit, nettoie… avec beaucoup d'eau.",
  intro:"Mon usine fabrique des pièces de vélo. L'eau sert à laver les pièces, refroidir les machines et nettoyer les ateliers. Aide-moi à en utiliser moins !",
  defi:"Utilise au moins 45 % d'eau en moins avec tes 10 pièces pour gagner 3 étoiles.",
  acts:[
   {id:'lavage',n:'Le lavage des pièces',ic:'gear',info:"Une eau filtrée peut servir plusieurs fois avant d'être rejetée.",opts:[['Eau neuve à chaque lavage',200],['Eau filtrée et réutilisée',60,4]],def:0},
   {id:'machines',n:'Le refroidissement des machines',ic:'recyc',info:"En circuit fermé, la même eau tourne en boucle au lieu d'être pompée puis rejetée.",opts:[['Circuit ouvert',180],['Circuit fermé',20,6]],def:0},
   {id:'sols',n:'Le nettoyage des ateliers',ic:'broom',info:"Balayer d'abord, puis laver au nettoyeur haute pression, utilise beaucoup moins d'eau qu'un jet.",opts:[["Au jet d'eau",50],['Balayage puis haute pression',15,1]],def:0},
   {id:'fuites',n:'Les fuites',ic:'leak',info:"Des compteurs dans chaque atelier aident à repérer vite une fuite.",opts:[['Pas de compteurs',40],['Compteurs et chasse aux fuites',5,2]],def:0},
   {id:'pluie',n:'Toilettes et espaces verts',ic:'rain',info:"Ils n'ont pas besoin d'eau potable : l'eau de pluie suffit.",opts:[['Eau du réseau',30],['Eau de pluie récupérée',10,2]],def:0}]},
 loi:{name:'Tom',av:'tom',role:'Les loisirs et le tourisme',col:'#f08a24',unit:'m³ par jour en été',short:'m³',key:'tour',who:'campings et lieux de loisirs',coins:7,tease:"Mon camping accueille les vacanciers… quand la Loire est basse.",
  intro:"Je tiens un camping au bord de la Loire et je loue des canoës. L'été, les vacanciers arrivent… juste quand la rivière est la plus basse !",
  defi:"Utilise au moins 45 % d'eau en moins avec tes 7 pièces pour gagner 3 étoiles.",
  acts:[
   {id:'douches',n:'Les douches des campeurs',ic:'shower',info:"Des pommeaux économes et des boutons-poussoirs divisent par deux l'eau des douches.",opts:[['Douches classiques',25],['Pommeaux économes et boutons-poussoirs',12,3]],def:0},
   {id:'piscine',n:'La piscine',ic:'pool',info:"Une bâche posée la nuit limite l'évaporation : on rajoute moins d'eau.",opts:[['Sans bâche',15],['Bâche la nuit',8,2]],def:0},
   {id:'pelouse',n:'Les pelouses',ic:'garden',info:"Une prairie fleurie reste belle sans arrosage et attire les papillons.",opts:[['Arrosées tous les jours',12],['Prairie fleurie, non arrosée',1,2]],def:0},
   {id:'linge',n:'Le linge des chalets',ic:'wash',info:"Changer draps et serviettes seulement à la demande économise eau et lessive.",opts:[['Changé tous les jours',6],['Changé à la demande',2]],def:0},
   {id:'wc',n:'Les sanitaires',ic:'wc',info:"Des toilettes à double bouton consomment deux fois moins.",opts:[['Chasses classiques',8],['Doubles boutons',4,2]],def:0}]}
};
Object.keys(CHARS).forEach(k=>CHARS[k].id=k);
let CSEL={},CSTAR={},CUR=null;
try{CSEL=JSON.parse(localStorage.getItem('simloire-csel')||'{}');CSTAR=JSON.parse(localStorage.getItem('simloire-cstars')||'{}')}catch(e){}
const selOf=(c,a)=>{const s=CSEL[c.id];return s&&s[a.id]!=null&&a.opts[s[a.id]]?s[a.id]:a.def;};
function cVal(c,pick){let v=c.mul?c.base:c.hab?10:0;c.acts.forEach(a=>{const o=a.opts[pick?pick(a):a.def][1];v=c.mul?v*o:v+o;});return c.hab?Math.min(100,v):v;}
const cNow=c=>cVal(c,a=>selOf(c,a)),cBase=c=>cVal(c);
const cSpent=c=>c.acts.reduce((s,a)=>s+(a.opts[selOf(c,a)][2]||0),0);
const cSave=c=>c.hab?0:1-cNow(c)/cBase(c);
const stepsOf=c=>c.steps||(c.hab?[50,70,90]:[15,30,45]);
// fond derrière l'habitant : vert = 3 étoiles, orange = 1 ou 2, rouge = aucune
const stCls=c=>{const n=cStars(c);return n>=3?'s3':n?'s1':'s0';};
const cStars=c=>{const v=c.hab?cNow(c):cSave(c)*100;return stepsOf(c).filter(t=>v>=t-1e-9).length;};
function optVal(c,o){return c.hab?(o[1]?`+${o[1]} de bien-être`:'rien ne change'):c.mul?(o[1]==1?'au départ':`−${Math.round((1-o[1])*100)} % d'eau`):`${Math.round(o[1]).toLocaleString('fr-FR')} ${c.short}`;}
function dryP(){const Y=DRY_YEAR,Q=JSON.parse(JSON.stringify(P));Object.assign(Q,Y.c);Q.hyd=Object.assign({},Y.h);return Q;}

function setMode(m){S.mode=m;document.body.dataset.mode=m;
 document.querySelectorAll('.modes [data-mode]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode==m));
 window.scrollTo({top:0,behavior:'smooth'});}
function openChar(id){if(id=='mil'){popHab('mil',"Fario ne prend pas d'eau : il a besoin qu'on lui en laisse ! Regarde son humeur pendant l'année.");return;}clearPops();
 CUR=CHARS[id];if(S.mode!='basin')setMode('basin');$('charMode').hidden=false;document.body.style.overflow='hidden';SFX.pick();renderChar();$('charMode').scrollTop=0;setTimeout(()=>{const b=$('cmBack');if(b)b.focus();},50);}
function closeChar(){if($('charMode').hidden)return;const c=CUR;$('charMode').hidden=true;document.body.style.overflow='';CUR=null;
 if(S.tab=='hab')renderPanel();
 if(c){const v=Math.round(Math.max(0,cSave(c))*100);popHab(c.id,v>0?`${c.name} utilise ${v} % d'eau en moins. Joue l'année pour voir l'effet sur la Loire !`:`${c.name} n'a pas encore choisi de gestes économes.`);}}
function renderChar(){const c=CUR,el=$('cmPlay');el.style.setProperty('--cc',c.col);
 const nx=CHARS[HAB_IDS[(HAB_IDS.indexOf(c.id)+1)%HAB_IDS.length]];
 el.innerHTML=`<div class="cm-top card"><div class="cm-nav"><button class="btn ghost" id="cmBack">← Revenir au bassin</button><button class="btn ghost" id="cmNext">Habitant suivant : ${esc(nx.name)} →</button></div><div class="cm-hero"><span class="cav ${stCls(c)}" id="cAv">${avatarNoId(c.av)}</span><div><h2>${esc(c.name)} <small>${esc(c.role)}</small></h2><p class="bubble">${esc(c.intro)}</p><p class="defi"><b>Ton défi :</b> ${esc(c.defi)}</p></div></div></div>
 <div class="cm-grid"><div><div class="cm-acts" id="cmActs"></div><p class="cnote">Chiffres arrondis : ce sont des ordres de grandeur pour le jeu.</p></div><aside class="cm-side card" id="cmSide"></aside></div>`;
 $('cmBack').onclick=closeChar;$('cmNext').onclick=()=>openChar(nx.id);
 renderActs();renderSide();}
function renderActs(){const c=CUR,left=c.coins-cSpent(c);
 $('cmActs').innerHTML=c.acts.map(a=>{const s=selOf(c,a),free=left+(a.opts[s][2]||0);
  return `<div class="act-c"><div class="ah"><span class="aic"><svg viewBox="0 0 40 40" aria-hidden="true">${IC[a.ic]||''}</svg></span><h3>${esc(a.n)}</h3></div><div class="opts">${a.opts.map((o,i)=>{const cost=o[2]||0,dis=i!==s&&cost>free;
   return `<button class="opt" data-a="${a.id}" data-o="${i}" aria-pressed="${i==s}" ${dis?'disabled':''}><span class="onm">${esc(o[0])}</span><span class="ov">${optVal(c,o)}</span>${cost?`<span class="oc2">${COIN}${cost}</span>`:'<span class="oc2 free">gratuit</span>'}</button>`}).join('')}</div><p class="ainfo">${esc(a.info)}</p></div>`;}).join('');
 $('cmActs').querySelectorAll('.opt').forEach(b=>b.onclick=()=>pickOpt(b.dataset.a,+b.dataset.o));}
function pickOpt(aid,o){const c=CUR,a=c.acts.find(x=>x.id==aid);if(selOf(c,a)===o)return;
 const s0=cStars(c),v0=c.hab?cNow(c):cSave(c);(CSEL[c.id]=CSEL[c.id]||{})[a.id]=o;try{localStorage.setItem('simloire-csel',JSON.stringify(CSEL))}catch(e){}
 if(!c.hab){CR[c.key]=Math.min(.9,Math.max(0,cSave(c)));recompute(true);}
 const s1=cStars(c),v1=c.hab?cNow(c):cSave(c);renderActs();renderSide();
 const nb=document.querySelector(`#cmActs .opt[data-a="${a.id}"][data-o="${o}"]`),up=v1>=v0;
 floatAt(nb,c.hab?`${up?'+':'−'}${Math.abs(Math.round(v1-v0))} bien-être`:`${up?'−':'+'}${Math.abs(Math.round((v1-v0)*100))} % d'eau`,up?'var(--ok)':'var(--crisis)');
 if(s1>s0){SFX.star();if(s1>(CSTAR[c.id]||0)){CSTAR[c.id]=s1;try{localStorage.setItem('simloire-cstars',JSON.stringify(CSTAR))}catch(e){}}
  const nb3=s1==3&&earn('c-'+c.id);popHab(c.id,nb3?`${c.name} a ses 3 étoiles ! Nouveau badge gagné.`:`${c.name} gagne une étoile !`);if(nb3)confetti();}
 else (up?SFX.pick:SFX.sell)();}
function renderSide(){const c=CUR,now=cNow(c),base=cBase(c),st=cStars(c),sp=cSpent(c);let h='';
 if(c.hab){h+=`<h3>Le bien-être de Fario</h3><b class="bign">${Math.round(now)} <small>/ 100</small></b><div class="habbar"><i style="width:${now}%"></i>${[50,70,90].map(t=>`<u style="left:${t}%"><em>${t}</em></u>`).join('')}</div>`;}
 else{const sv=cSave(c),lvl=Math.max(.06,Math.min(1,now/Math.max(base,now))),y=12+106*(1-lvl);
  h+=`<h3>Mon eau</h3><div class="tankrow"><svg class="tank" viewBox="0 0 100 130" aria-hidden="true"><defs><clipPath id="tk"><rect x="12" y="12" width="76" height="106" rx="8"/></clipPath></defs><rect x="8" y="8" width="84" height="114" rx="12" fill="var(--panel)" stroke="var(--line)" stroke-width="4"/><g clip-path="url(#tk)"><rect x="0" y="${y}" width="100" height="120" fill="#4fa3d6"/><path class="wave" d="M0 ${y}q12.5-6 25 0t25 0 25 0 25 0 25 0 25 0v8H0z" fill="#7cc3f0"/></g></svg>
  <div><b class="bign">${Math.round(now).toLocaleString('fr-FR')}</b><span class="unit">${esc(c.unit)}</span><span class="was">Au départ : ${Math.round(base).toLocaleString('fr-FR')}</span><span class="sv ${sv>=0?'up':'down'}">${sv>=0?'−':'+'}${Math.abs(Math.round(sv*100))} %</span></div></div>
  <div class="savebar"><i style="width:${Math.max(0,Math.min(60,sv*100))/60*100}%"></i>${stepsOf(c).map(t=>`<u style="left:${t/60*100}%"><em>${t} %</em></u>`).join('')}</div>`;}
 h+=`<div class="stars3" role="img" aria-label="${st} étoile${st>1?'s':''} sur 3">${[0,1,2].map(i=>starSvg(i<st)).join('')}</div>`;
 h+=`<div class="coins"><span>Pièces</span>${Array.from({length:c.coins},(_,i)=>`<i class="${i<sp?'used':''}"></i>`).join('')}<b>${c.coins-sp} / ${c.coins}</b></div>`;
 h+=effectBox(c);
 h+=`<button class="btn wide" id="cmApply">Valider ces gestes</button><button class="btn ghost wide" id="cmReset">Recommencer</button>`;
 $('cmSide').innerHTML=h;$('cAv').className='cav '+stCls(c);$('cmApply').onclick=closeChar;
 $('cmReset').onclick=()=>{CSEL[c.id]={};try{localStorage.setItem('simloire-csel',JSON.stringify(CSEL))}catch(e){}if(!c.hab){CR[c.key]=0;recompute(true);}renderActs();renderSide();SFX.sell();};}
function effectBox(c){
 if(c.hab){const o=['aep','agri','ene','ind','loi'].map(k=>[CHARS[k].name,Math.round(cSave(CHARS[k])*100)]);
  return `<div class="eff"><b>Ce que Fario attend des humains</b><p style="margin:6px 0">Je ne prends pas d'eau : j'ai besoin qu'on m'en laisse. Quand les autres habitants économisent, la rivière reste plus haute l'été.</p><ul>${o.map(([n,v])=>`<li><span>${esc(n)}</span><strong>${v>0?'−'+v+' %':'pas encore joué'}</strong></li>`).join('')}</ul></div>`;}
 const v=Math.min(.9,Math.max(0,cSave(c))),Q=P,old=CR[c.key];
 CR[c.key]=0;const r0=simulate(Q);CR[c.key]=v;const r1=simulate(Q);CR[c.key]=old;
 let saved=0;ZONES.forEach(z=>{for(let m=5;m<9;m++)saved+=(r0.sup[z.id][m].cons-r1.sup[z.id][m].cons)*HM;});
 const dq=r1.nodes.MON[7]-r0.nodes.MON[7],d0=score(r0,P).def,d1=score(r1,P).def,pis=Math.round(Math.max(0,saved)*1e6/2500);
 return `<div class="eff"><b>Si tous les ${esc(c.who)} du bassin faisaient comme ${esc(c.name)}, avec l'année « ${esc(LEVELS[S.lvl].n)} » :</b><ul>
  <li><span>Eau économisée de juin à septembre</span><strong>${m3(Math.max(0,saved))}</strong></li>
  <li><span>C'est comme</span><strong>${pis.toLocaleString('fr-FR')} piscines olympiques</strong></li>
  <li><span>La Loire à Montjean en août</span><strong>${dq>=.05?'+'+fmt(dq)+' m³/s':'presque pareil'}</strong></li>
  <li><span>Eau qui manque aux rivières</span><strong>${m3(d0)} → ${m3(d1)}</strong></li></ul></div>`;}
function applyChar(){closeChar();}

/* ---------- écran d'accueil ---------- */
function renderIntro(){const n=BADGES.filter(b=>BG[b.id]).length;
 $('iLev').innerHTML=LEVELS.map((L,i)=>`<button class="lvc lv${i}" role="radio" aria-checked="${S.pick==i}" data-l="${i}"><span class="lvd">${L.d}</span><b>${L.n}</b><small>${L.t}</small><span class="pst" role="img" aria-label="Record : ${stars[L.id]||0} étoile${(stars[L.id]||0)>1?'s':''}">${[0,1,2].map(k=>starSvg(k<(stars[L.id]||0))).join('')}</span></button>`).join('');
 $('iLev').querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>{S.pick=+b.dataset.l;SFX.pick();renderIntro();const f=$('iLev').querySelector(`[data-l="${S.pick}"]`);if(f)f.focus();});
 $('iAv').innerHTML=PEOPLE.map(p=>`<button data-c="${p.id}" aria-label="${p.id=='mil'?esc(p.n):'Jouer et choisir les gestes de '+esc(p.n)}" title="${esc(p.n)}">${avatarNoId(p.av)}</button>`).join('');
 $('iAv').querySelectorAll('button').forEach(b=>b.onclick=()=>{closeIntro();startGame(S.pick);setMode('basin');openRules(()=>openChar(b.dataset.c));});
 $('iBad').innerHTML=`<p>Mes badges : <b>${n} / ${BADGES.length}</b></p><div class="medals sm">${BADGES.map(b=>medal(b,!!BG[b.id])).join('')}</div>`;}
function openIntro(){stop();closeChar();clearPops();S.pick=S.lvl;renderIntro();$('intro').hidden=false;$('iHowBox').hidden=true;$('intro').scrollTop=0;setTimeout(()=>$('iQuiz').focus({preventScroll:true}),50);}
function goYears(){openIntro();SFX.pick();$('iYear').scrollIntoView({block:'start'});setTimeout(()=>$('iBasin').focus({preventScroll:true}),60);}
function closeIntro(){$('intro').hidden=true;}
let rNext=null;
function openRules(next){const L=LEVELS[S.lvl];rNext=next||null;clearPops();
 $('rLvl').textContent=`${L.n} · niveau ${L.d.toLowerCase()}`;
 $('rList').innerHTML=["<strong>Choisis les gestes des habitants</strong> pour économiser l'eau.","<strong>Joue l'année</strong> : les mois défilent et les rivières passent du bleu (tout va bien) au rouge (crise).",`<strong>Ça ne passe pas ?</strong> Agis sur le bassin versant avec tes ${S.scen.b} points.`,"<strong>Rejoue l'année</strong> pour gagner jusqu'à 3 étoiles."].map((x,i)=>`<li><b>${i+1}</b><span>${x}</span></li>`).join('');
 $('rGoal').innerHTML=`<strong>Ton objectif :</strong> aucun mois de crise et un bassin équilibré (${goalOf()} / 100 ou plus).`;
 $('rdlg').classList.add('open');$('rdlg').firstElementChild.scrollTop=0;setTimeout(()=>$('rGo').focus({preventScroll:true}),60);}
function closeRules(){if(!$('rdlg').classList.contains('open'))return;$('rdlg').classList.remove('open');const f=rNext;rNext=null;if(f)f();}
$('rGo').onclick=()=>{SFX.pick();closeRules();};
$('rdlg').onclick=e=>{if(e.target.id=='rdlg')closeRules();};
document.addEventListener('keydown',e=>{if(e.key=='Escape')closeRules();});
$('iBasin').onclick=()=>{closeIntro();startGame(S.pick);setMode('basin');SFX.pick();openRules();};
$('iHow').onclick=()=>{const b=$('iHowBox');b.hidden=!b.hidden;SFX.pick();};
$('iHowBack').onclick=()=>{$('iHowBox').hidden=true;};
function resetAll(){['simloire-stars','simloire-badges','simloire-csel','simloire-cstars'].forEach(k=>{try{localStorage.removeItem(k)}catch(e){}});
 stars={};BG={};CSEL={};CSTAR={};CUR=null;Object.keys(CR).forEach(k=>CR[k]=0);
 S.stn='GIE';startGame(S.pick||0);renderStations();renderIntro();SFX.sell();toast('Nouvelle partie : tout est remis à zéro !','good');}
{let armed=0,tm=0;const b=$('iReset');b.onclick=()=>{if(!armed){armed=1;b.textContent='Sûr ? Tout effacer (étoiles, badges, choix)';clearTimeout(tm);tm=setTimeout(()=>{armed=0;b.textContent='Recommencer à zéro';},4000);return;}
 armed=0;clearTimeout(tm);b.textContent='Recommencer à zéro';resetAll();};}
$('intro').addEventListener('keydown',e=>{if(e.key=='Escape'){closeIntro();setMode('basin');}});
document.querySelectorAll('.modes [data-mode]').forEach(b=>b.onclick=()=>{setMode(b.dataset.mode);SFX.pick();});
document.addEventListener('keydown',e=>{if(e.key=='Escape'&&!$('charMode').hidden)closeChar();});
$('charMode').onclick=e=>{if(e.target.id=='charMode')closeChar();};
$('bMenu').onclick=openIntro;
$('bSnd').onclick=()=>{setSnd(!SND);if(SND)SFX.pick();};

/* =================== Quiz « C'est quoi ton niv'eau ? » =================== */
const QTH=[
 {id:'eau',n:"L'eau",col:'#1f74b5',ic:IC.drop},
 {id:'part',n:"Le partage de l'eau",col:'#c96a12',ic:'<use href="#a-partage" width="40" height="40"/>'},
 {id:'riv',n:'Les rivières',col:'#3f8f3a',ic:'<use href="#a-meandre" width="40" height="40"/>'},
 {id:'clim',n:'Le climat',col:'#c8553d',ic:'<circle cx="20" cy="20" r="17" fill="#fde2d6"/><rect x="16.5" y="5" width="7" height="21" rx="3.5" fill="#fff" stroke="#c8553d" stroke-width="2"/><rect x="18.5" y="12" width="3" height="15" fill="#c8553d"/><circle cx="20" cy="29" r="5.5" fill="#c8553d"/>'}];
// [niveau, question, bonne réponse, 3 mauvaises réponses, explication]
const QB={
eau:[
[1,"À quelle température l'eau pure se transforme-t-elle en glace ?","0 °C","10 °C","−20 °C","100 °C","L'eau gèle à 0 °C et bout à 100 °C, au niveau de la mer."],
[1,"De quoi le corps d'un adulte est-il fait en majorité ?","D'eau, environ 60 %","D'os","De muscles","De graisse","Notre corps contient environ 60 % d'eau : il faut boire chaque jour pour remplacer celle qu'on perd."],
[2,"Qu'est-ce qui utilise le plus d'eau ?","Un bain","Une douche de 5 minutes","Se brosser les dents avec un gobelet","Boire un verre d'eau","Un bain demande environ 150 litres, une douche de 5 minutes environ 50 litres."],
[2,"Quand l'eau bout, elle se transforme en…","Vapeur d'eau","Glace","Sel","Poussière","La vapeur, c'est de l'eau à l'état de gaz. L'eau existe sous trois états : liquide, solide et gazeux."],
[3,"Sur toute l'eau de la Terre, quelle part est de l'eau douce ?","Environ 3 %","Environ 30 %","La moitié","Presque toute","Plus de 97 % de l'eau de la planète est salée, et la plus grande partie de l'eau douce est bloquée dans les glaces."],
[3,"Comment appelle-t-on l'eau stockée sous terre, dans les roches ?","Une nappe souterraine","Un estuaire","Un glacier","Un méandre","Les nappes se remplissent quand la pluie s'infiltre. Elles alimentent les sources et les rivières, même en été."],
[4,"Combien de litres d'eau potable un habitant utilise-t-il en moyenne par jour à la maison, en France ?","Environ 150 litres","Environ 15 litres","Environ 1 500 litres","Environ 5 litres","Surtout pour la douche, les toilettes et le linge. On n'en boit que 1 à 2 litres."],
[4,"Combien pèse 1 m³ d'eau, c'est-à-dire 1 000 litres ?","1 tonne","1 kilo","10 kilos","100 tonnes","Un litre d'eau pèse 1 kg : 1 000 litres pèsent donc 1 tonne, autant qu'une petite voiture."],
[5,"Comment appelle-t-on l'eau que les plantes rejettent dans l'air par leurs feuilles ?","La transpiration","La condensation","Le ruissellement","L'infiltration","Avec l'évaporation du sol, on parle d'évapotranspiration. Plus il fait chaud, plus elle est forte."],
[5,"Où nettoie-t-on les eaux usées avant de les rendre à la rivière ?","Dans une station d'épuration","Dans un château d'eau","Dans une nappe souterraine","Dans un barrage","La station d'épuration retire une grande partie de la pollution avant de rendre l'eau au milieu naturel."],
[6,"D'où vient la plus grande partie de l'eau du robinet en France ?","Des nappes souterraines","De la mer","De l'eau de pluie récupérée","Des glaciers","Environ deux tiers de l'eau potable sont pompés dans les nappes, le reste dans les rivières et les lacs."],
[6,"En France, quelle part de l'eau potable se perd dans les fuites des tuyaux ?","Environ 1 litre sur 5","Presque rien","Environ 1 litre sur 2","Environ 9 litres sur 10","Environ 20 % de l'eau mise en distribution n'arrive jamais au robinet."],
[7,"En France, quelle part de la pluie repart dans l'air, par évaporation et par les plantes ?","Environ 60 %","Environ 10 %","Environ 30 %","Environ 95 %","Plus de la moitié de la pluie repart dans l'atmosphère. Seul le reste alimente les rivières et les nappes."],
[7,"Combien coûte en moyenne 1 m³ d'eau du robinet en France, assainissement compris ?","Environ 4 €","Environ 4 centimes","Environ 40 centimes","Environ 40 €","Autour de 4 € les 1 000 litres, soit moins d'un demi-centime le litre. Ce prix paie le traitement, les tuyaux et l'épuration."],
[8,"Quel usage prélève le plus d'eau en France, même s'il en rend la plus grande partie ?","Le refroidissement des centrales électriques","L'eau potable","L'irrigation","Les piscines","Les centrales prélèvent environ la moitié de l'eau, mais en rendent l'essentiel à la rivière, un peu réchauffée."],
[8,"Quel usage consomme le plus d'eau en France, c'est-à-dire de l'eau qui ne revient pas à la rivière ?","L'agriculture","L'industrie","Le refroidissement des centrales","Les loisirs","L'agriculture représente plus de la moitié de l'eau consommée, surtout pour l'irrigation en été."],
[9,"Combien de temps une molécule d'eau reste-t-elle en moyenne dans l'atmosphère ?","Environ 9 jours","Environ 9 heures","Environ 9 mois","Environ 9 ans","L'eau ne reste qu'une dizaine de jours dans l'air avant de retomber : le cycle de l'eau y est très rapide."],
[9,"Selon les estimations les plus citées, combien faut-il d'eau pour produire 1 kg de bœuf ?","Environ 15 000 litres","Environ 15 litres","Environ 150 litres","Environ 1 500 litres","C'est l'« empreinte eau » : surtout de l'eau de pluie qui fait pousser l'herbe et les céréales mangées par l'animal."],
[10,"Qu'est-ce que l'évapotranspiration potentielle (ETP) ?","L'eau que perdrait un couvert végétal s'il ne manquait jamais d'eau","L'eau qui s'évapore réellement d'un champ sec","La part de la pluie qui atteint la nappe","L'eau évaporée par les barrages","L'ETP dépend de la température, du soleil, du vent et de l'humidité de l'air. Elle augmente avec le réchauffement."],
[10,"Quelle part des eaux usées traitées est réutilisée en France, pour irriguer ou arroser ?","Moins de 1 %","Environ 10 %","Environ 30 %","Plus de la moitié","La réutilisation reste très faible en France. Le plan Eau de 2023 veut la développer fortement d'ici 2030."]
],
part:[
[1,"Qui a besoin de l'eau des rivières ?","Tout le monde : humains, plantes et animaux","Seulement les poissons","Seulement les agriculteurs","Seulement les villes","Poissons, arbres, champs, villes, usines : toute la vie du bassin dépend de la même eau."],
[1,"Quand il y a peu d'eau, que faut-il faire ?","L'économiser et la partager","En prendre le plus possible","Remplir sa piscine","Laisser couler le robinet","Quand l'eau manque, chacun fait un effort pour qu'il en reste pour les autres et pour la rivière."],
[2,"Sur une rivière, que veut dire « en amont » ?","Du côté de la source","Du côté de la mer","Au fond de l'eau","Sur la rive droite","L'amont, c'est vers la source. L'aval, c'est vers l'embouchure, là où va l'eau."],
[2,"Si une ville en amont prend beaucoup d'eau dans la rivière, que se passe-t-il en aval ?","Il en reste moins pour ceux d'en bas","Il y en a plus en aval","Rien ne change","La rivière remonte vers la source","L'eau prise en amont ne coule plus vers l'aval : c'est pour ça qu'on parle de solidarité amont-aval."],
[3,"En cas de grave sécheresse, quel usage passe en premier ?","L'eau potable des habitants","Le lavage des voitures","L'arrosage des pelouses","Le remplissage des piscines","L'eau pour boire et pour l'hygiène reste prioritaire, avec la survie de la rivière."],
[3,"Pendant une alerte sécheresse, qu'est-ce qui peut être interdit ?","Arroser son jardin en journée","Boire l'eau du robinet","Prendre une douche","Faire la vaisselle","Les restrictions visent d'abord les usages non essentiels : arrosage, lavage des voitures, remplissage des piscines."],
[4,"Qui prend les arrêtés de restriction d'eau dans un département ?","Le préfet","Le directeur de Météo-France","Le président de la République","Le gardien du barrage","Le préfet prend des « arrêtés sécheresse » quand les rivières ou les nappes passent sous certains seuils."],
[4,"Que veut dire « solidarité amont-aval » ?","Le haut et le bas de la rivière partagent l'effort","L'aval décide seul","Chacun garde l'eau qui passe chez lui","On construit des barrages partout","On partage la même rivière : quand l'aval manque d'eau, l'amont fait aussi des efforts."],
[5,"Combien y a-t-il d'agences de l'eau en France métropolitaine ?","6","1","13","101","Une par grand bassin : Adour-Garonne, Artois-Picardie, Loire-Bretagne, Rhin-Meuse, Rhône-Méditerranée-Corse et Seine-Normandie."],
[5,"Les niveaux de gestion sécheresse sont : vigilance, alerte, alerte renforcée et…","Crise","Catastrophe","Tempête","Panique","Au niveau crise, seuls les usages prioritaires restent permis : eau potable, santé, sécurité et besoins de la rivière."],
[6,"Qu'est-ce que le soutien d'étiage ?","Relâcher l'été l'eau gardée l'hiver dans un barrage","Interdire la pêche en été","Creuser le lit de la rivière","Pomper l'eau de mer","Sur la Loire et l'Allier, Villerest et Naussac relâchent de l'eau l'été pour garder un débit suffisant."],
[6,"Comment surnomme-t-on le comité de bassin, qui réunit élus, usagers et État ?","Le parlement de l'eau","Le tribunal de l'eau","La banque de l'eau","Le club des barrages","Le comité de bassin débat et vote les grandes orientations de la gestion de l'eau du bassin."],
[6,"Qu'est-ce qu'une retenue de substitution ?","Un bassin rempli l'hiver pour irriguer l'été sans pomper dans la rivière","Un barrage hydroélectrique","Une piscine municipale","Un réservoir d'eau potable sur un toit","Elle se remplit quand l'eau est abondante. Son intérêt et le partage de son eau se discutent collectivement."],
[7,"Que signifie DOE ?","Débit objectif d'étiage","Débit officiel d'été","Dépense d'origine écologique","Document d'orientation sur l'eau","Au-dessus du DOE, la rivière fonctionne bien et tous les usages peuvent être satisfaits, en moyenne 8 années sur 10."],
[7,"Que veut dire SDAGE ?","Schéma directeur d'aménagement et de gestion des eaux","Service départemental d'analyse des grandes eaux","Syndicat des agriculteurs et gestionnaires de l'eau","Système de détection des alertes et des grands étiages","Le SDAGE fixe pour six ans les grandes orientations de la gestion de l'eau d'un bassin, comme Loire-Bretagne."],
[7,"Qui perçoit les redevances sur l'eau pour financer des actions de protection ?","L'agence de l'eau","Météo-France","Les fédérations de pêche","La SNCF","Les redevances, payées notamment sur la facture d'eau, financent des aides pour économiser et protéger l'eau."],
[8,"Que veut dire PTGE ?","Projet de territoire pour la gestion de l'eau","Plan technique des grands équipements","Protocole de traitement des grandes eaux","Programme de tarification de l'eau","Un PTGE réunit les usagers d'un territoire pour trouver ensemble un équilibre durable entre besoins et ressource."],
[8,"Sous le débit de crise, quels besoins peut-on encore satisfaire ?","Eau potable, santé, sécurité et survie de la rivière","Tous les usages, sans limite","Seulement l'irrigation","Seulement les loisirs","Sous ce seuil, seules la santé, la salubrité, la sécurité civile, l'eau potable et les besoins des milieux comptent."],
[8,"Quelle directive européenne de 2000 demande d'atteindre le « bon état » des eaux ?","La directive-cadre sur l'eau","La directive Habitats","La directive Nitrates","La directive Oiseaux","La DCE fixe un objectif de bon état pour les rivières, les lacs, les eaux littorales et les nappes."],
[8,"Quelle assemblée locale élabore un SAGE ?","La commission locale de l'eau (CLE)","Le conseil des ministres","Le Sénat","La chambre de commerce","La CLE réunit élus, usagers et services de l'État pour écrire le schéma d'aménagement et de gestion des eaux d'un sous-bassin."],
[9,"Que signifie HMUC ?","Hydrologie, Milieux, Usages, Climat","Hauteur maximale utile des crues","Hydraulique, Mesures, Urbanisme, Canaux","Habitats marins et usages côtiers","Une étude HMUC fait le bilan de l'eau disponible, des besoins des milieux et des usages, en tenant compte du climat futur."],
[9,"Quelle loi a créé les agences de l'eau ?","La loi sur l'eau de 1964","La loi sur l'eau de 1992","La loi sur l'eau et les milieux aquatiques de 2006","La loi Climat et résilience de 2021","La loi du 16 décembre 1964 organise la gestion de l'eau par grands bassins, avec agences et comités de bassin."],
[9,"Quel objectif le plan Eau de 2023 fixe-t-il pour les prélèvements d'eau d'ici 2030 ?","10 % de moins","1 % de moins","La moitié de moins","Deux fois plus","Le plan Eau vise 10 % d'eau prélevée en moins d'ici 2030, grâce à la sobriété dans tous les usages."],
[10,"Que fait un organisme unique de gestion collective (OUGC) ?","Il répartit entre les irrigants le volume d'eau autorisé","Il fixe le prix de l'eau du robinet","Il construit les barrages","Il mesure la pollution des rivières","Il détient une autorisation de prélèvement unique pour un territoire et la partage entre les agriculteurs irrigants."],
[10,"Qu'est-ce qu'une zone de répartition des eaux (ZRE) ?","Une zone où les ressources manquent durablement par rapport aux besoins","Une zone inondable","Une zone où l'eau potable est gratuite","Une zone réservée à la pêche","En ZRE, le déficit est structurel : les prélèvements y sont plus strictement encadrés pour retrouver l'équilibre."],
[10,"Le volume prélevable doit permettre de respecter le débit objectif d'étiage…","En moyenne 8 années sur 10","Chaque jour, sans exception","1 année sur 10","1 année sur 2","C'est la référence nationale : les prélèvements sont fixés pour que le DOE soit respecté en moyenne 8 années sur 10."]
],
riv:[
[1,"Où la Loire se jette-t-elle ?","Dans l'océan Atlantique","Dans la mer Méditerranée","Dans la Manche","Dans le lac Léman","La Loire rejoint l'océan Atlantique par son estuaire, près de Saint-Nazaire."],
[1,"Quel est le plus long fleuve de France ?","La Loire","La Seine","Le Rhône","La Garonne","Avec environ 1 000 km, la Loire est le plus long fleuve de France, et elle coule entièrement dans le pays."],
[2,"Comment appelle-t-on une rivière qui se jette dans une autre ?","Un affluent","Un estuaire","Un barrage","Une source","L'Allier, le Cher, la Vienne ou la Maine sont des affluents de la Loire."],
[2,"Quel oiseau bleu et orange pêche des petits poissons au bord des rivières ?","Le martin-pêcheur","Le pigeon","Le corbeau","Le moineau","Le martin-pêcheur plonge depuis une branche. Il a besoin d'une eau claire et de berges pour creuser son nid."],
[3,"Quelle unité utilise-t-on pour mesurer le débit d'une rivière ?","Le mètre cube par seconde (m³/s)","Le kilomètre par heure","Le degré Celsius","Le kilogramme","Le débit, c'est la quantité d'eau qui passe à un endroit chaque seconde."],
[3,"Qu'est-ce qu'un estuaire ?","L'embouchure où le fleuve rencontre la mer et la marée","La source d'une rivière","Une cascade","Un petit lac de montagne","Dans l'estuaire de la Loire, entre Nantes et Saint-Nazaire, l'eau douce se mélange à l'eau salée."],
[4,"Où la Loire prend-elle sa source ?","Au pied du mont Gerbier-de-Jonc","Au sommet du mont Blanc","Dans le lac Léman","Dans les Pyrénées","La Loire naît en Ardèche, au pied du mont Gerbier-de-Jonc, à environ 1 400 m d'altitude."],
[4,"Quel animal, qui construit des barrages de branches, a été réintroduit dans la Loire ?","Le castor","Le loup","L'ours","Le phoque","Le castor avait presque disparu. Réintroduit près de Blois dans les années 1970, il vit aujourd'hui le long du fleuve."],
[5,"Quel affluent rejoint la Loire juste après Nevers ?","L'Allier","La Seine","La Dordogne","Le Lot","L'Allier, venu du Massif central, rejoint la Loire au Bec d'Allier, juste en aval de Nevers."],
[5,"Quel grand barrage, près de Roanne, soutient le débit de la Loire en été ?","Villerest","Serre-Ponçon","Génissiat","Vouglans","Villerest, sur la Loire, et Naussac, dans le bassin de l'Allier, relâchent de l'eau l'été pour soutenir l'étiage."],
[5,"Quelle ville est traversée par l'Allier ?","Vichy","Tours","Angers","Orléans","L'Allier traverse notamment Vichy et Moulins avant de rejoindre la Loire."],
[6,"Quel poisson migrateur remonte la Loire puis l'Allier sur près de 900 km ?","Le saumon atlantique","Le poisson-chat","La carpe","Le brochet","Le saumon de l'Allier fait l'une des plus longues migrations d'Europe pour pondre dans les rivières de montagne."],
[6,"Qu'est-ce qu'une ripisylve ?","La végétation qui borde une rivière","Un poisson des rivières","Un type de barrage","Une crue d'automne","Les arbres des berges font de l'ombre, tiennent les berges et abritent beaucoup d'animaux."],
[6,"Quel affluent de la Loire traverse Limoges ?","La Vienne","Le Cher","La Mayenne","L'Arroux","La Vienne naît sur le plateau de Millevaches, traverse Limoges et rejoint la Loire à Candes-Saint-Martin."],
[7,"Où naissent les anguilles qui vivent dans la Loire ?","Dans la mer des Sargasses","À la source de la Loire","Dans le lac de Villerest","En Méditerranée","Les jeunes anguilles traversent l'Atlantique depuis la mer des Sargasses, près des Antilles, pour gagner nos rivières."],
[7,"Quel est à peu près le débit moyen de la Loire près de son embouchure ?","Environ 900 m³/s","Environ 9 m³/s","Environ 90 m³/s","Environ 9 000 m³/s","C'est une moyenne : beaucoup moins en été, plusieurs milliers de m³/s pendant les grandes crues."],
[7,"Près de quelle grande ville le Cher rejoint-il la Loire ?","Tours","Nevers","Nantes","Orléans","Le Cher longe Tours par le sud et rejoint la Loire un peu en aval, vers Villandry."],
[8,"La Maine naît de la réunion de deux rivières. Lesquelles ?","La Mayenne et la Sarthe","Le Cher et l'Indre","La Vienne et la Creuse","L'Allier et la Dore","La Mayenne et la Sarthe, rejointe par le Loir, forment la Maine, qui traverse Angers avant de rejoindre la Loire."],
[8,"Qu'appelle-t-on le lit majeur d'une rivière ?","L'espace qu'elle occupe lors des grandes crues","Le fond de la rivière en été","Son plus grand affluent","Sa partie la plus profonde","Le lit mineur, c'est là où l'eau coule d'habitude. Le lit majeur, c'est tout l'espace que la rivière peut inonder."],
[9,"Quelle partie de la Loire est inscrite au patrimoine mondial de l'UNESCO ?","Le Val de Loire, de Sully-sur-Loire à Chalonnes","L'estuaire, de Nantes à Saint-Nazaire","Les gorges de la Loire en Haute-Loire","Le lac de Villerest","Le Val de Loire est inscrit depuis 2000 comme paysage culturel, avec ses châteaux, ses villes et ses levées."],
[9,"Qu'est-ce que le module d'une rivière ?","Son débit moyen sur de nombreuses années","Son débit le plus fort jamais mesuré","Sa largeur moyenne","Sa longueur totale","Le module est le débit moyen interannuel. Il sert de repère pour comparer les rivières entre elles."],
[10,"Que représente le QMNA5 d'une rivière ?","Un débit d'étiage : le mois le plus sec passe sous cette valeur une année sur cinq en moyenne","Le débit de crue qui revient tous les 5 ans","La moyenne des débits sur 5 ans","Le débit autorisé pour 5 usages","C'est le débit mensuel minimal de fréquence quinquennale sèche, une référence pour encadrer rejets et prélèvements."],
[10,"Avec 1846 et 1866, quelle année a connu l'une des trois grandes crues de la Loire au XIXᵉ siècle ?","1856","1910","1789","1999","Ces crues ont rompu les levées et inondé le Val. Elles ont conduit à créer des déversoirs, puis, plus tard, des barrages comme Villerest."],
[10,"Où se trouve le Conservatoire national du saumon sauvage ?","À Chanteuges, au bord de l'Allier","À Nantes, sur l'estuaire","À Orléans, sur la Loire","À Limoges, sur la Vienne","Il élève de jeunes saumons issus de l'Allier pour soutenir une population qui fait l'une des plus longues migrations d'Europe."]
],
clim:[
[1,"Quand il fait très chaud, l'eau des flaques et des rivières s'évapore…","Plus vite","Moins vite","Pas du tout","Seulement la nuit","La chaleur accélère l'évaporation : en été, une partie de l'eau repart dans l'air."],
[1,"Que devient une rivière après une longue période sans pluie ?","Son niveau baisse","Elle déborde","Elle devient salée","Elle gèle","Sans pluie, la rivière n'est plus nourrie que par les nappes, qui se vident peu à peu."],
[2,"Qu'est-ce qu'une canicule ?","Plusieurs jours et nuits de très fortes chaleurs","Une grosse tempête de neige","Un orage de grêle","Une longue période de brouillard","Pendant une canicule, il fait très chaud le jour et la nuit ne rafraîchit pas, plusieurs jours de suite."],
[2,"Quel gaz, rejeté quand on brûle du pétrole, du gaz ou du charbon, réchauffe le climat ?","Le dioxyde de carbone (CO₂)","L'oxygène","L'azote","L'hélium","Le CO₂ est le principal gaz à effet de serre émis par les activités humaines."],
[3,"Avec le réchauffement, comment devraient évoluer les débits d'été de la Loire ?","Ils devraient baisser","Ils devraient doubler","Ils ne changeront pas","La Loire coulera vers sa source","Plus de chaleur, c'est plus d'évaporation : les études prévoient des étiages plus sévères et plus longs."],
[3,"Que veut dire être sobre avec l'eau ?","En utiliser moins, sans la gaspiller","En boire beaucoup","Ne plus jamais se laver","Mettre des glaçons partout","La sobriété, c'est ajuster ses usages pour consommer moins. C'est souvent la solution la moins chère."],
[4,"Avec le réchauffement, la neige en montagne fond…","Plus tôt dans l'année","Plus tard dans l'année","Jamais","Seulement en hiver","Il y a moins de neige et elle fond plus tôt : l'eau arrive plus tôt dans les rivières et manque davantage l'été."],
[4,"Pendant la sécheresse de 2022, comment beaucoup de communes privées d'eau au robinet ont-elles été ravitaillées ?","Par camions-citernes ou bouteilles","Par bateau sur la Loire","Par hélicoptère uniquement","Elles n'ont rien reçu","En 2022, des centaines de communes ont dû être ravitaillées en eau potable."],
[4,"Que veut dire « s'adapter » au changement climatique ?","Se préparer aux effets d'un climat qui change","Faire comme si rien ne changeait","Arrêter de boire de l'eau","Déménager sur la Lune","S'adapter, c'est par exemple économiser l'eau, planter des arbres ou changer de cultures."],
[5,"Pourquoi une eau trop chaude est-elle dangereuse pour les poissons ?","Elle contient moins d'oxygène","Elle devient salée","Elle devient trop lourde","Elle fait fondre les écailles","Plus l'eau est chaude, moins elle contient d'oxygène, alors que les poissons en ont besoin pour respirer."],
[5,"Que veut dire « atténuer » le changement climatique ?","Réduire les émissions de gaz à effet de serre","S'habituer à la chaleur","Construire des digues","Planter des cactus","Atténuer, c'est agir sur les causes. S'adapter, c'est se préparer aux effets qu'on ne peut plus éviter."],
[5,"Que stockent les zones humides, en plus de l'eau ?","Du carbone","Du pétrole","Du sel","De l'électricité","Les tourbières et zones humides gardent beaucoup de carbone dans leurs sols, tant qu'on ne les assèche pas."],
[6,"De combien la France s'est-elle réchauffée depuis le début du XXᵉ siècle ?","Environ +1,7 °C","Environ +0,1 °C","Environ +5 °C","Environ +10 °C","Météo-France estime ce réchauffement à environ 1,7 °C depuis 1900, plus que la moyenne de la planète."],
[6,"Que veut dire GIEC ?","Groupe d'experts intergouvernemental sur l'évolution du climat","Grand institut européen du climat","Groupement international des écoles de climatologie","Gestion intégrée des eaux et du climat","Le GIEC rassemble les connaissances scientifiques sur le climat et publie des rapports de référence."],
[6,"Qu'est-ce qu'un îlot de chaleur urbain ?","Une ville plus chaude que la campagne autour","Une île au milieu de la Loire","Un radiateur public","Une piscine chauffée","Bitume et béton gardent la chaleur. Arbres, eau et sols perméables rafraîchissent la ville."],
[7,"Pourquoi les étiages s'aggravent-ils avec le réchauffement, même si la pluie de l'année change peu ?","Plus d'eau s'évapore et les plantes boivent plus","Les rivières deviennent plus larges","La Lune attire plus l'eau","Les poissons boivent plus","L'évapotranspiration augmente : une plus petite part de la pluie rejoint les nappes et les rivières, surtout l'été."],
[7,"Pourquoi les centrales au bord de la Loire doivent-elles parfois baisser leur production l'été ?","La rivière est trop chaude ou trop basse pour recevoir leur eau réchauffée","Il y a trop de touristes","Il y a trop de vent","Les barrages sont fermés","Des règles limitent l'échauffement de la rivière : quand l'eau est déjà chaude et basse, la centrale doit produire moins."],
[8,"À quel réchauffement possible en 2100 la France se prépare-t-elle avec la trajectoire de référence (TRACC) ?","+4 °C","+0,5 °C","+1 °C","+10 °C","La TRACC demande de préparer la France métropolitaine à +4 °C en 2100, pour ne pas sous-estimer les risques."],
[8,"Quand ce sont les rivières et les nappes qui sont très basses, on parle de sécheresse…","Hydrologique","Météorologique","Agricole","Volcanique","On distingue la sécheresse météorologique (manque de pluie), agricole (sols secs) et hydrologique (rivières et nappes basses)."],
[9,"Parmi ces scénarios du GIEC, lequel mène au réchauffement le plus fort ?","RCP 8.5","RCP 2.6","RCP 4.5","RCP 6.0","Le RCP 8.5 suppose des émissions qui continuent d'augmenter. Le RCP 2.6 correspond à une forte baisse des émissions."],
[9,"Depuis les années 1980, comment a évolué la température de la Loire moyenne en été ?","Elle a augmenté d'environ 1 à 2 °C","Elle a baissé","Elle n'a pas changé","Elle a augmenté de 10 °C","Un air plus chaud et des débits d'été plus faibles réchauffent l'eau, ce qui stresse les poissons comme la truite et le saumon."],
[10,"Quel projet de recherche français a publié en 2024 des projections de l'avenir de l'eau en France au XXIᵉ siècle ?","Explore2","Apollo","Galileo","Argo","Après Explore 2070, Explore2 a simulé débits, nappes et sécheresses avec de nombreux modèles de climat et d'hydrologie."],
[10,"Dans la TRACC, à quel réchauffement mondial correspondent +4 °C en France en 2100 ?","Environ +3 °C","Environ +1 °C","Environ +4 °C","Environ +6 °C","Les continents se réchauffent plus vite que les océans : la France se réchauffe plus que la moyenne de la planète."]
]};
const QCOL=['#1f74b5','#f08a24','#3bb54a','#7b5ea7'],QDEF=['Goutte bleue','Goutte orange','Goutte verte','Goutte violette'],QMAX=10,QEND=30;
const QLM={0:'Source',3:'Le Puy',6:'Villerest',9:'Nevers',12:'Gien',14:'Orléans',16:'Blois',18:'Tours',22:'Saumur',24:'Angers',27:'Nantes',30:'Océan'};
const QBAND=L=>L<=3?['Facile','#bfe8b0']:L<=6?['Moyen','#f7dc6f']:L<=8?['Difficile','#f5a54d']:['Expert','#f08a70'];
const qStars=n=>n<=6?3:n<=8?2:1;
const shuf=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]];}return a;};
const qReduce=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
let QZ=null,qN=1,qNames=QDEF.slice(),QUSED=new Set(),qBusy=false,qKbd=false,QBEST=0;
try{QBEST=+(localStorage.getItem('simloire-quiz')||0)}catch(e){}
document.addEventListener('keydown',()=>{qKbd=true;});document.addEventListener('pointerdown',()=>{qKbd=false;});
BADGES.push(
 {id:'q-ocean',n:"Jusqu'à l'océan",d:"Amener sa goutte jusqu'à l'océan au quiz",ic:'a-quiz',c:'#16495f'},
 {id:'q-expert',n:"Expert de l'eau",d:'Réussir une question de niveau 10 au quiz',ic:'a-quiz',c:'#7b5ea7'},
 {id:'q-parfait',n:'Sans faute',d:"Atteindre l'océan seul au quiz, sans aucune erreur",ic:'a-quiz',c:'#3f8f3a'});
const pawn=(c,n)=>`<path d="M0 -16C-5 -8 -9 -4 -9 2a9 9 0 0 0 18 0c0-6-4-10-9-18Z" fill="${c}" stroke="#fff" stroke-width="2"/>${n?`<text y="6" text-anchor="middle" font-size="10" font-weight="800" fill="#fff">${n}</text>`:''}`;
const pawnSvg=(c,n)=>`<svg class="qpawn" viewBox="-11 -18 22 31" aria-hidden="true">${pawn(c,n)}</svg>`;
const qInner=t=>`<svg viewBox="0 0 40 40" aria-hidden="true">${t.ic}</svg><div><span class="small">Thème</span><b>${esc(t.n)}</b></div>`;
function qPos(i){return i<=10?[570-50*i,58]:i<=20?[70+(i-11)*500/9,153]:[570-(i-21)*500/9,248];}
function qXY(k){const n=QZ.pl.length,[x,y]=qPos(Math.min(QEND,QZ.pl[k].shown));return[+(x+(k-(n-1)/2)*12).toFixed(1),y-24];}
function qPick(th,lv){const bank=QB[th],at=L=>bank.map((_,i)=>i).filter(i=>bank[i][0]==L),take=i=>{QUSED.add(th+i);return bank[i];};
 for(const d of [0,-1,1]){const free=at(lv+d).filter(i=>!QUSED.has(th+i));if(free.length)return take(free[Math.random()*free.length|0]);}
 const ids=at(lv);ids.forEach(i=>QUSED.delete(th+i));return take(ids[Math.random()*ids.length|0]);}

/* ---------- plateau : la Loire de la source à l'océan ---------- */
function qBoardSvg(){const D='M570,58 H70 A47.5,47.5 0 0 0 70,153 H570 A47.5,47.5 0 0 1 570,248 H70';
 let h=`<defs><linearGradient id="qSea" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9fd2ef"/><stop offset="1" stop-color="#1f74b5"/></linearGradient></defs><rect width="640" height="300" fill="var(--land1)"/>`;
 h+=`<path d="M0 196C30 192 54 210 50 240S34 290 62 300H0Z" fill="url(#qSea)"/><path d="M6 262q5-4 10 0t10 0M4 284q5-4 10 0t10 0" stroke="#fff" stroke-opacity=".7" stroke-width="2" fill="none" stroke-linecap="round"/>`;
 h+=peak(616,50,20,1)+`<path d="M600 46Q588 54 570 58" stroke="#4fa3d6" stroke-width="4" fill="none" stroke-linecap="round"/>`;
 h+=`<path d="${D}" fill="none" stroke="#4fa3d6" stroke-width="20" stroke-linecap="round" stroke-linejoin="round" opacity=".5"/><path class="qflow" d="${D}" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="3" stroke-dasharray="2 14" stroke-linecap="round"/>`;
 for(let i=0;i<=QEND;i++){const[x0,y]=qPos(i),x=x0.toFixed(1),lm=QLM[i],end=i==QEND;
  h+=`<circle cx="${x}" cy="${y}" r="${end?17:lm?14:12}" fill="${end?'#1f74b5':lm?'#fff3cf':'var(--panel)'}" stroke="${end?'#fff':'#2d6f99'}" stroke-width="2.5"/><text x="${x}" y="${y+4}" text-anchor="middle" font-size="${end?13:11}" font-weight="800" fill="${end?'#fff':lm?'#14313f':'var(--ink)'}">${i}</text>`;
  if(lm)h+=`<text class="qlm" x="${x}" y="${y+(end?32:30)}" text-anchor="middle">${lm}</text>`;}
 const[rx,ry]=qPos(Math.min(QEND,QZ.pl[QZ.cur].shown));
 h+=`<circle id="qRing" cx="${rx}" cy="${ry}" r="20" fill="none" stroke="var(--orange)" stroke-width="3" stroke-dasharray="5 4"${QZ.phase=='end'?' style="display:none"':''}/>`;
 QZ.pl.forEach((p,k)=>{const[x,y]=qXY(k);h+=`<g class="qp" id="qp${k}" style="transform:translate(${x}px,${y}px)">${pawn(p.col,QZ.pl.length>1?k+1:'')}</g>`;});
 return h;}
function qPlace(){if(!QZ)return;QZ.pl.forEach((p,k)=>{const g=$('qp'+k);if(g){const[x,y]=qXY(k);g.style.transform=`translate(${x}px,${y}px)`;}});
 const r=$('qRing');if(r){const[x,y]=qPos(Math.min(QEND,QZ.pl[QZ.cur].shown));r.setAttribute('cx',x);r.setAttribute('cy',y);r.style.display=QZ.phase=='end'?'none':'';}}
function qPlayers(){const el=$('qPl');if(!el||!QZ)return;
 el.innerHTML=QZ.pl.map((p,k)=>`<span class="qpl${k==QZ.cur&&QZ.phase!='end'?' on':''}" style="--pc:${p.col}">${pawnSvg(p.col,QZ.pl.length>1?k+1:'')}<b>${esc(p.name)}</b>case ${Math.min(QEND,p.pos)} / ${QEND}</span>`).join('');}

/* ---------- écrans ---------- */
function renderQzSetup(){const el=$('quizMode');
 el.innerHTML=`<div class="qset card"><h2>C'est quoi ton niv'eau ?</h2>
 <p class="lead2">Le quiz de l'eau. À chaque tour, un thème est tiré au sort. Tu choisis ton niveau, de 1 à 10, selon ce que tu sais sur ce thème. Plus ton niveau est haut, plus la question est difficile… et plus ta goutte avance vers l'océan si tu réponds juste !</p>
 <div class="qthemes">${QTH.map(t=>`<div class="qth" style="--tc:${t.col}"><svg viewBox="0 0 40 40" aria-hidden="true">${t.ic}</svg>${esc(t.n)}</div>`).join('')}</div>
 <div class="grp">Combien de joueurs ?</div>
 <div class="qnb" role="group" aria-label="Nombre de joueurs">${[1,2,3,4].map(n=>`<button data-n="${n}" aria-pressed="${n==qN}">${n}</button>`).join('')}</div>
 <div class="qnames">${qNames.slice(0,qN).map((nm,k)=>`<label>${pawnSvg(QCOL[k],qN>1?k+1:'')}<input type="text" maxlength="16" data-k="${k}" value="${esc(nm)}" aria-label="Nom du joueur ${k+1}"></label>`).join('')}</div>
 ${qN>1?`<p class="small" style="margin:0">À plusieurs : chacun son tour. La première goutte qui arrive à l'océan gagne.</p>`:''}
 ${QBEST?`<p style="margin:0;display:flex;align-items:center;gap:8px">Ton record en solo : <span class="pst">${[0,1,2].map(i=>starSvg(i<QBEST)).join('')}</span></p>`:''}
 <div><button class="btn big" id="qGo">C'est parti !</button></div></div>`;
 el.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>{qN=+b.dataset.n;SFX.pick();renderQzSetup();});
 el.querySelectorAll('input[data-k]').forEach(i=>i.oninput=()=>{qNames[+i.dataset.k]=i.value;});
 $('qGo').onclick=qStart;}
function qStart(){QZ={pl:qNames.slice(0,qN).map((nm,k)=>({name:(nm||'').trim()||QDEF[k],col:QCOL[k],pos:0,shown:0,ok:0,tot:0})),cur:0,asked:0,phase:'draw',th:null,lv:0,q:null,ord:null,pick:-1,win:-1,newB:[]};
 qBusy=false;SFX.pick();renderQzGame();window.scrollTo({top:0,behavior:'smooth'});}
function renderQzGame(){const el=$('quizMode');
 el.innerHTML=`<div class="qtop"><h2>C'est quoi ton niv'eau ?</h2><button class="btn ghost" id="qQuit">Nouvelle partie</button></div>
 <div class="qgame"><section class="card qboard" aria-label="Parcours de la goutte"><svg id="qMap" viewBox="0 0 640 300" role="img" aria-label="La Loire, de sa source jusqu'à l'océan, en ${QEND} cases">${qBoardSvg()}</svg><div class="qplayers" id="qPl"></div></section>
 <section class="card qturn" id="qTurn" aria-live="polite"></section></div>`;
 $('qQuit').onclick=()=>{QZ=null;renderQzSetup();SFX.sell();};
 qPlayers();qTurn();}
function qTurn(){const el=$('qTurn');if(!el||!QZ)return;const Z=QZ;
 if(Z.phase=='end'){qEndView(el);return;}
 const p=Z.pl[Z.cur],solo=Z.pl.length==1,t=Z.th,num=Z.phase=='draw'||Z.phase=='bet'?Z.asked+1:Z.asked;
 let h=`<div class="qwho">${pawnSvg(p.col,solo?'':Z.cur+1)}<span>${solo?'À toi de jouer !':'Au tour de '+esc(p.name)}</span>${solo?`<span class="qcount">Question ${num} / ${QMAX}</span>`:''}</div>`;
 if(Z.phase=='draw'){
  h+=`<div class="qtheme" id="qBox" style="--tc:var(--line)"><svg viewBox="0 0 40 40" aria-hidden="true"><text x="20" y="30" text-anchor="middle" font-size="28" font-weight="800" fill="var(--mute)">?</text></svg><div><span class="small">Thème</span><b>Tiré au sort</b></div></div>
  <p style="margin:0">Un thème va être tiré au hasard. Ensuite, tu choisis ton niveau, de 1 à 10.</p><button class="btn big" id="qDraw">Tirer un thème</button>`;
 } else {
  h+=`<div class="qtheme" style="--tc:${t.col}">${qInner(t)}</div>`;
  if(Z.phase=='bet'){
   h+=`<h3 class="qq">C'est quoi ton niv'eau ?</h3><div class="qbet">${Array.from({length:10},(_,i)=>`<button data-l="${i+1}" style="background:${QBAND(i+1)[1]}" aria-label="Niveau ${i+1}, ${QBAND(i+1)[0].toLowerCase()}">${i+1}</button>`).join('')}</div><div class="qband"><span>1 : facile</span><span>10 : expert</span></div><p class="small" style="margin:0">Si tu réponds juste, ta goutte avance d'autant de cases que le nombre choisi.</p>`;
  } else {
   const q=Z.q,bd=QBAND(Z.lv),res=Z.phase=='res';
   h+=`<div><span class="qlv" style="background:${bd[1]}">Niveau ${Z.lv} · ${bd[0]}</span></div><p class="qq">${esc(q[1])}</p><div class="qans">${Z.ord.map((o,j)=>`<button class="qa${res?(o==0?' good':j==Z.pick?' bad':''):''}" data-j="${j}"${res?' disabled':''}><i>${'ABCD'[j]}</i><span>${esc(q[2+o])}</span></button>`).join('')}</div>`;
   if(res){const ok=Z.ord[Z.pick]==0,over=p.pos>=QEND||(solo&&Z.asked>=QMAX),nx=Z.pl[(Z.cur+1)%Z.pl.length];
    h+=`<div class="qres ${ok?'ok':'ko'}"><b>${ok?`Bonne réponse ! Ta goutte avance de ${Z.lv} case${Z.lv>1?'s':''}.`:'Raté, ta goutte reste sur place.'}</b>${ok?'':`La bonne réponse : <strong>${esc(q[2])}</strong>. `}${esc(q[6])}</div><button class="btn big" id="qNext"${qBusy?' disabled':''}>${over?'Voir le bilan':solo?'Question suivante':'Au tour de '+esc(nx.name)}</button>`;}
  }
 }
 el.innerHTML=h;el.style.setProperty('--tc',t?t.col:'var(--blue)');
 const d=$('qDraw');if(d)d.onclick=qDraw;
 el.querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>qBet(+b.dataset.l));
 el.querySelectorAll('.qa:not(:disabled)').forEach(b=>b.onclick=()=>qAns(+b.dataset.j));
 const n=$('qNext');if(n)n.onclick=qNext;
 if(qKbd){const f=el.querySelector('button:not(:disabled)');if(f)f.focus({preventScroll:true});}}
function qEndView(el){const Z=QZ,solo=Z.pl.length==1,w=Z.win>=0?Z.pl[Z.win]:null,p0=Z.pl[0];let h='<div class="qend">';
 if(solo){const st=w?qStars(Z.asked):0,miss=QEND-p0.pos;
  h+=`<h2>${w?"Bravo, ta goutte a rejoint l'océan !":'Presque !'}</h2><div class="stars3" role="img" aria-label="${st} étoile${st>1?'s':''} sur 3">${[0,1,2].map(i=>starSvg(i<st)).join('')}</div>
  <p style="margin:0">${w?`Tu as atteint l'océan en <b>${Z.asked} question${Z.asked>1?'s':''}</b>.`:`Ta goutte s'est arrêtée à la case <b>${p0.pos}</b> : il manquait ${miss} case${miss>1?'s':''}.`} Bonnes réponses : <b>${p0.ok} / ${p0.tot}</b>.</p>
  <p class="small" style="margin:0">${w?'3 étoiles en 6 questions ou moins, 2 étoiles en 8, 1 étoile en 10.':'Astuce : choisis un niveau plus haut sur les thèmes que tu connais bien !'}</p>`;}
 else{const rk=Z.pl.map((p,k)=>[p,k]).sort((a,b)=>b[0].pos-a[0].pos);
  h+=`<h2>${esc(w.name)} gagne !</h2><p style="margin:0">Sa goutte arrive la première à l'océan.</p><ol class="qrank">${rk.map(([p,k])=>`<li>${pawnSvg(p.col,k+1)}${esc(p.name)}<span>case ${Math.min(QEND,p.pos)} · ${p.ok} / ${p.tot} bonnes réponses</span></li>`).join('')}</ol>`;}
 if(Z.newB.length)h+=`<p class="nbt">${Z.newB.length>1?'Nouveaux badges':'Nouveau badge'} !</p><div class="medals">${Z.newB.map(id=>medal(BADGES.find(b=>b.id==id),true)).join('')}</div>`;
 h+=`<div class="ibtns"><button class="btn big" id="qGame">Passer au jeu complet</button><button class="btn big ghost2" id="qAgain">Refaire le quiz</button><button class="btn big ghost2" id="qSet">Changer de joueurs</button><button class="btn big ghost2" id="qMenu">Retour au menu</button></div></div>`;
 el.innerHTML=h;el.style.setProperty('--tc','var(--blue)');
 $('qGame').onclick=()=>{QZ=null;goYears();};$('qMenu').onclick=()=>{QZ=null;renderQzSetup();openIntro();SFX.pick();};$('qAgain').onclick=qStart;$('qSet').onclick=()=>{QZ=null;renderQzSetup();SFX.pick();};
 if(qKbd)$('qGame').focus({preventScroll:true});}

/* ---------- déroulé d'un tour ---------- */
function qDraw(){const Z=QZ;if(!Z||qBusy||Z.phase!='draw')return;const t=QTH[Math.random()*QTH.length|0],ti=QTH.indexOf(t),n=qReduce()?0:9+(Math.random()*4|0);let i=0;
 qBusy=true;$('qDraw').disabled=true;
 const step=()=>{if(QZ!==Z){qBusy=false;return;}
  if(i>=n){qBusy=false;Z.th=t;Z.phase='bet';SFX.good();qTurn();return;}
  const s=QTH[(ti-(n-i)+40)%QTH.length],b=$('qBox');if(b){b.style.setProperty('--tc',s.col);b.innerHTML=qInner(s);}
  tone(600+i*25,.04,'square',.02);i++;setTimeout(step,60+i*14);};
 step();}
function qBet(lv){const Z=QZ;if(!Z||Z.phase!='bet')return;Z.lv=lv;Z.q=qPick(Z.th.id,lv);Z.ord=shuf([0,1,2,3]);Z.pick=-1;Z.phase='ask';Z.asked++;Z.pl[Z.cur].tot++;SFX.pick();qTurn();}
function qAns(j){const Z=QZ;if(!Z||Z.phase!='ask')return;const p=Z.pl[Z.cur],ok=Z.ord[j]==0;Z.pick=j;Z.phase='res';
 if(ok){p.ok++;p.pos+=Z.lv;qBusy=true;SFX.good();if(Z.lv==10&&earn('q-expert'))setTimeout(()=>toast("Nouveau badge : Expert de l'eau !",'good'),900);}
 else{tone(330,.18,'triangle',.05);tone(247,.3,'triangle',.05,.16);}
 qTurn();
 if(ok)qMove(Z.cur,()=>{if(QZ!==Z)return;qPlayers();const n=$('qNext');if(n){n.disabled=false;if(qKbd)n.focus({preventScroll:true});}});}
function qMove(k,done){const Z=QZ,p=Z.pl[k],to=Math.min(QEND,p.pos);qBusy=true;
 if(qReduce()||p.shown>=to){p.shown=to;qPlace();qBusy=false;done();return;}
 const t=setInterval(()=>{if(QZ!==Z){clearInterval(t);qBusy=false;return;}
  p.shown++;qPlace();tone(480+p.shown*15,.06,'sine',.04);
  if(p.shown>=to){clearInterval(t);qBusy=false;if(to>=QEND)tone(1047,.35,'triangle',.06,.05);done();}},180);}
function qNext(){const Z=QZ;if(!Z||Z.phase!='res'||qBusy)return;const p=Z.pl[Z.cur],solo=Z.pl.length==1;
 if(p.pos>=QEND){Z.win=Z.cur;qFinish();return;}
 if(solo&&Z.asked>=QMAX){qFinish();return;}
 if(!solo)Z.cur=(Z.cur+1)%Z.pl.length;
 Z.phase='draw';Z.th=null;SFX.pick();qPlace();qPlayers();qTurn();}
function qFinish(){const Z=QZ,solo=Z.pl.length==1;Z.phase='end';Z.newB=[];
 if(Z.win>=0){if(earn('q-ocean'))Z.newB.push('q-ocean');
  if(solo){const st=qStars(Z.asked);if(st>QBEST){QBEST=st;try{localStorage.setItem('simloire-quiz',String(st))}catch(e){}}
   if(Z.pl[0].ok==Z.pl[0].tot&&earn('q-parfait'))Z.newB.push('q-parfait');}
  SFX.win();confetti();} else SFX.lose();
 qPlace();qPlayers();qTurn();}

/* ---------- branchements ---------- */
const _sm=setMode;setMode=function(m){if(m=='quiz')stop();_sm(m);$('quizMode').hidden=m!=='quiz';if(m=='quiz'){if(QZ)renderQzGame();else renderQzSetup();}};
const _ra=resetAll;resetAll=function(){try{localStorage.removeItem('simloire-quiz')}catch(e){}QBEST=0;QZ=null;QUSED.clear();_ra();};
$('iQuiz').onclick=()=>{closeIntro();setMode('quiz');SFX.pick();};

/* ---------- retour en balayant vers la gauche (écrans tactiles) ---------- */
function backTarget(){
 if(!$('intro').hidden)return $('iHowBox').hidden?null:['Fermer',()=>{$('iHowBox').hidden=true;}];
 if($('rdlg').classList.contains('open'))return ['Fermer les règles',closeRules];
 if($('dlg').classList.contains('open'))return ['Fermer le bilan',()=>$('dlg').classList.remove('open')];
 if(!$('charMode').hidden)return ['Revenir au bassin',closeChar];
 if(S.mode=='quiz')return ['Menu',openIntro];
 if(S.tab=='sol')return ['Étape 1 : les habitants',()=>{S.tab='hab';S.tipK='gestes';renderTabs();drawMap();$('tabs').scrollIntoView({behavior:'smooth',block:'start'});}];
 return ['Menu',openIntro];}
{const hint=document.createElement('div');hint.className='swhint';hint.setAttribute('aria-hidden','true');document.body.appendChild(hint);
 let t0=null;
 const reset=()=>{hint.style.transition='';hint.style.transform='';hint.style.opacity='';t0=null;};
 document.addEventListener('touchstart',e=>{t0=null;if(e.touches.length!=1)return;const el=e.target;
  if(el&&el.closest&&el.closest('input,textarea,select,.scroll'))return;const b=backTarget();if(!b)return;
  const p=e.touches[0];t0={x:p.clientX,y:p.clientY,t:Date.now(),b,lock:0};
  hint.innerHTML=`<svg viewBox="0 0 20 20"><path d="M12 4l-6 6 6 6" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>${esc(b[0])}`;},{passive:true});
 document.addEventListener('touchmove',e=>{if(!t0)return;const p=e.touches[0],dx=p.clientX-t0.x,dy=p.clientY-t0.y;
  if(!t0.lock&&(Math.abs(dx)>12||Math.abs(dy)>12))t0.lock=dx<0&&Math.abs(dx)>Math.abs(dy)*1.5?1:-1;
  if(t0.lock!==1)return;
  const k=Math.max(0,Math.min(1,-dx/90));hint.style.transition='none';hint.style.opacity=k;hint.style.transform=`translate(${(1-k)*100}%,-50%)`;},{passive:true});
 document.addEventListener('touchend',e=>{if(!t0)return;const p=e.changedTouches[0],dx=p.clientX-t0.x,dy=p.clientY-t0.y,b=t0.b,
  ok=t0.lock===1&&dx<-90&&Math.abs(dy)<Math.abs(dx)*.6&&Date.now()-t0.t<900;reset();if(ok){SFX.pick();b[1]();}},{passive:true});
 document.addEventListener('touchcancel',reset,{passive:true});}

/* ---------- démarrage de la couche jeu ---------- */
{const sc=document.createElement('span');sc.className='season';sc.id='season';$('monthTitle').insertAdjacentElement('afterend',sc);}
HAB_IDS.forEach(id=>{const c=CHARS[id];CR[c.key]=Math.min(.9,Math.max(0,cSave(c)));});recompute();renderTabs();renderSLeg();
document.querySelectorAll('#people .pp').forEach((el,i)=>{el.tabIndex=0;el.setAttribute('role','button');el.setAttribute('aria-label',PEOPLE[i].id=='mil'?PEOPLE[i].n:'Choisir les gestes de '+PEOPLE[i].n);
 el.onclick=()=>openChar(PEOPLE[i].id);el.onkeydown=e=>{if(e.key=='Enter'||e.key==' '){e.preventDefault();openChar(PEOPLE[i].id);}};});
setSnd(SND);setMode('basin');objUpdate();renderCR();fxMonth();openIntro();

/* ---------- accessibilité : garder le focus clavier dans les fenêtres ouvertes ---------- */
(function(){
 const MODALS=['rdlg','dlg','charMode','intro'];// de la plus haute à la plus basse
 const isOpen=el=>el&&(el.classList.contains('dlg')?el.classList.contains('open'):!el.hidden);
 const top=()=>MODALS.map(id=>$(id)).find(isOpen);
 const focusables=el=>[...el.querySelectorAll('a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])')].filter(e=>e.getClientRects().length);
 document.addEventListener('keydown',e=>{if(e.key!=='Tab')return;const m=top();if(!m)return;const f=focusables(m);
  if(!f.length){e.preventDefault();return;}
  const i=f.indexOf(document.activeElement);
  if(e.shiftKey&&i<=0){e.preventDefault();f[f.length-1].focus();}
  else if(!e.shiftKey&&(i<0||i==f.length-1)){e.preventDefault();f[0].focus();}});
 // à l'ouverture, amener le focus dans la fenêtre ; à la fermeture, le rendre là où il était
 let cur=top()||null,back=null;
 const sync=()=>{const m=top()||null;if(m===cur)return;
  if(m){if(!cur)back=document.activeElement;if(!m.contains(document.activeElement)){const f=focusables(m);if(f.length)f[0].focus();}}
  else if(back&&document.contains(back)&&back!==document.body){back.focus();back=null;}
  cur=m;};
 const obs=new MutationObserver(()=>setTimeout(sync));
 MODALS.forEach(id=>{const el=$(id);if(el)obs.observe(el,{attributes:true,attributeFilter:['class','hidden']});});
})();
