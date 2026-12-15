// SimLoire : le modèle hydrologique et les scores. Aucun accès au DOM :
// ce fichier est aussi chargé tel quel par les tests (tests/modele.test.js).

// SimLoire – modèle hydrologique pédagogique (pas de DOM)
// Débits naturels de référence calés sur des ordres de grandeur réels (modules, débits mensuels),
// modulés par un petit modèle pluie-débit (climat, sols, solutions fondées sur la nature).
const CR={aep:0,irr:0,ene:0,ind:0,tour:0};
const MO=['Janv.','Févr.','Mars','Avril','Mai','Juin','Juil.','Août','Sept.','Oct.','Nov.','Déc.'];
const RAIN=[78,66,62,66,78,62,52,55,62,80,84,84];
const PET=[8,14,34,58,88,110,125,110,70,34,14,8];
const AEPS=[.9,.9,.9,.95,1,1.1,1.2,1.2,1.05,.95,.9,.9];
const IRRS=[0,0,0,.05,.2,.7,1,.85,.25,0,0,0];
const ENES=[1,1,1,1,1,1.1,1.2,1.2,1.1,1,1,1];
const WH=[1,1,1,.7,.3,0,0,0,0,0,.3,.8];   // poids « hautes eaux »
const WE=[0,0,0,0,0,.4,.9,1,1,.6,.1,0];   // poids « étiage »
const ZONES=[
 {id:'HL',name:'Loire amont',area:9300,pf:1.3,agri:.35,urb:.06,aep:.8,irr:.8,ene:0,ind:0.3,ref:[250,260,220,185,165,105,50,25,25,55,125,215]},
 {id:'AL',name:'Allier',area:14300,pf:1.12,agri:.5,urb:.07,aep:1.2,irr:6,ene:0,ind:0.6,ref:[255,265,235,200,180,115,60,32,32,70,145,225]},
 {id:'LM',name:'Loire moyenne',area:17000,pf:.95,agri:.65,urb:.08,aep:2,irr:9,ene:3.5,ind:0.8,ref:[220,230,190,150,122,75,40,28,28,44,100,180]},
 {id:'CH',name:'Cher',area:13700,pf:.95,agri:.6,urb:.06,aep:1.2,irr:6,ene:0,ind:0.4,ref:[190,200,160,120,95,55,25,15,15,30,75,150]},
 {id:'VI',name:'Vienne',area:21000,pf:1.1,agri:.5,urb:.05,aep:1.2,irr:4,ene:1,ind:0.4,ref:[380,390,320,250,202,125,70,51,50,82,180,310]},
 {id:'MA',name:'Maine',area:22000,pf:.95,agri:.7,urb:.07,aep:1.8,irr:6,ene:0,ind:0.6,ref:[320,300,220,150,102,60,30,19,20,42,130,260]},
 {id:'LA',name:'Loire aval',area:12000,pf:1,agri:.6,urb:.12,aep:2,irr:3,ene:1,ind:1,ref:[70,75,60,45,36,22,13,9,9,12,30,55]}
];
// points nodaux : fractions des territoires en amont ; dam = barrages situés en amont
const NODES=[
 {id:'DIG',name:'Loire à Nevers',up:{HL:1},dam:['HL'],doe:32,dsa:23,dar:21,dcr:19},
 {id:'VIC',name:'Allier à Cuffy',up:{AL:1},dam:['AL'],doe:29,dsa:17,dar:16,dcr:15.5},
 {id:'GIE',name:'Loire à Gien',up:{HL:1,AL:1,LM:.4},dam:['HL','AL'],doe:60,dsa:50,dar:45,dcr:43},
 {id:'CHE',name:'Cher à Tours',up:{CH:1},dam:[],doe:11,dsa:9,dar:8,dcr:7,approx:1},
 {id:'VIE',name:'Vienne à Nouâtre',up:{VI:1},dam:[],doe:34,dsa:29,dar:26.5,dcr:24,approx:1},
 {id:'MON',name:'Loire à Montjean',up:{HL:1,AL:1,LM:1,CH:1,VI:1,MA:1,LA:1},dam:['HL','AL'],doe:148,dsa:127,dar:113,dcr:100}
];
const CTRL={HL:['DIG'],AL:['VIC'],LM:['GIE'],CH:['CHE'],VI:['VIE'],MA:['MON'],LA:['MON']};
const SOLID={HL:['DIG','GIE','MON'],AL:['VIC','GIE','MON'],LM:['GIE','MON'],CH:['CHE','MON'],VI:['VIE','MON'],MA:['MON'],LA:['MON']};
const HM=2.63; // hm3 par (m3/s x mois)
const lvlQ=(n,v)=>v>=n.doe?0:v>=n.dsa?1:v>=n.dar?2:v>=n.dcr?3:4;

function concept(z,P){
 const lv=k=>(P.z&&P.z[z.id]&&P.z[z.id][k])||0;
 const agri=z.agri*P.agri, urb=Math.min(.6,z.urb*P.urb)*(1-.25*lv('desimp'));
 let r=Math.max(.04,.10+.45*urb+.07*agri-.012*lv('haies')-.005*lv('zh'));
 const kg=.42*(1-.035*lv('zh')-.025*lv('meandre')-.015*lv('haies'));
 let S=80,G=120,W=0,out=[],bal={p:0,e:0,r:0,i:0};
 for(let y=0;y<4;y++)for(let m=0;m<12;m++){
  const p=RAIN[m]*z.pf*P.rain*(m>=5&&m<=8?P.summer:1)*(m<=2||m>=10?P.winter:1);
  const pet=PET[m]*1.55*(1+.06*P.dT);
  let R=p*r; const wc=Math.min(R,R*.07*lv('zh')+p*.005*lv('meandre')); R-=wc;
  const I=p*(1-r), rch=I*(.1+.01*lv('haies')+.008*lv('zh')+.006*lv('desimp')); S+=I-rch; G+=rch;
  const aet=Math.min(S,pet*Math.min(1,S/70)); S-=aet;
  const perc=Math.max(0,S-100)+(S>50?.12*(S-50):0); S-=perc; G+=perc;
  const qb=G*kg; G-=qb; W+=wc; const wr=W*.16; W-=wr;
  if(y==3){out.push(R+qb+wr); bal.p+=p;bal.e+=aet;bal.r+=R;bal.i+=perc+wc+rch;}
 }
 return {q:out,bal};
}
const BASE={};
function natural(z,P){
 if(!BASE[z.id])BASE[z.id]=concept(z,{rain:1,summer:1,winter:1,dT:0,agri:1,urb:1,z:{}}).q;
 const c=concept(z,Object.assign({},P,{z:{}})),cb=concept(z,P).bal,h=P.hyd||{mod:1,high:1,low:1};
 // solutions fondées sur la nature : l'eau retenue l'hiver est rendue l'été
 const L=(P.z&&P.z[z.id])||{},lv=k=>L[k]||0;
 const up=.04*lv('haies')+.05*lv('zh')+.035*lv('meandre')+.02*lv('desimp')+.045*lv('tourb')+.05*lv('recharge'),dn=.02*(lv('haies')+lv('zh')+lv('meandre'))+.008*lv('desimp')+.015*lv('tourb')+.035*lv('recharge');
 const q=z.ref.map((v,m)=>{const ratio=Math.pow(c.q[m]/BASE[z.id][m],1.4);
  return v*ratio*h.mod*(1+(h.high-1)*WH[m])*(1+(h.low-1)*Math.min(1,WE[m]*(m==5||m==6?(h.early||1):1)))*(1+up*WE[m])*(1-dn*WH[m]);});
 return {q,bal:cb};
}

function simulate(P){
 const nat={},bal={};
 ZONES.forEach(z=>{const n=natural(z,P);nat[z.id]=n.q;bal[z.id]=n.bal;});
 const dem={};
 ZONES.forEach(z=>{
  dem[z.id]=MO.map((_,m)=>({
   aep:z.aep*P.pop*(1-.15*P.g.sobr)*(1-.08*(P.g.fuites||0))*(1-CR.aep)*(1-.15*CR.tour)*AEPS[m],
   irr:z.irr*P.irrig*(1+.15*P.dT)*(1-.2*P.g.effic)*(1-.25*P.g.cult)*(1-.06*(P.g.reut||0))*(1-.12*(P.g.ptge||0))*(1-CR.irr)*IRRS[m],
   ene:z.ene*P.ener*(1-.2*P.g.refr)*(1-CR.ene)*ENES[m],
   ind:z.ind*P.indu*(1-.25*P.g.recyc)*(1-.05*(P.g.reut||0))*(1-CR.ind)*AEPS[m]
  }));
 });
 const st={};ZONES.forEach(z=>st[z.id]={ret:(P.z[z.id].ret||0)*10*.5});
 const gb=P.g.gestbar||0,dams={HL:{v:0,cap:P.g.soutien?(132.6+60*P.g.rehausse):0},AL:{v:0,cap:P.g.soutien?(185+60*P.g.rehausse):0}};
 for(const k in dams)dams[k].v=dams[k].cap*(.4+.15*gb);
 const res={zones:{},nodes:{},natNodes:{},sup:{},months:[],rel:{HL:[],AL:[]}};
 NODES.forEach(n=>{res.nodes[n.id]=[];res.natNodes[n.id]=[];});
 ZONES.forEach(z=>{res.zones[z.id]=[];res.sup[z.id]=[];});
 const nodeQ=(q,rel)=>{const o={};NODES.forEach(n=>{let s=0;for(const k in n.up)s+=q[k]*n.up[k];n.dam.forEach(k=>s+=rel[k]||0);o[n.id]=Math.max(.2,s)});return o;};
 const nodeOf=id=>NODES.find(x=>x.id==id);
 for(let m=0;m<12;m++){
  const winter=(m<=3||m>=10);
  const nn={};ZONES.forEach(z=>nn[z.id]=nat[z.id][m]);
  const restr={};ZONES.forEach(z=>restr[z.id]=0);
  let q,sup,nq,lvl,dv,rel;
  for(let pass=0;pass<2;pass++){
   q={};sup={};dv={};
   ZONES.forEach(z=>{
    const id=z.id,d=dem[id][m],cap=(P.z[id].ret||0)*10,f=nat[id][m],R=restr[id];
    let fill=0,fromRet=0;
    if(cap>0){
     if(winter&&m!==3)fill=Math.min(cap-st[id].ret,cap/5,Math.max(0,f*.1)*HM);
     if(d.irr>0)fromRet=Math.min(st[id].ret*.88/HM,d.irr,cap*.88*IRRS[m]/3.05/HM);
    }
    const irrW=Math.max(0,(d.irr-fromRet)*(1-[0,.2,.4,.7,1][R]));
    const irrGot=irrW+fromRet,eneW=d.ene,indW=d.ind*(1-[0,0,.1,.2,.4][R]),aepW=d.aep*(1-(P.g.interco?0:[0,0,0,0,.05][R]));
    dv[id]={fill,fromRet};
    sup[id]={aep:aepW/d.aep,irr:d.irr>0?irrGot/d.irr:1,ene:1,ind:d.ind>0?indW/d.ind:1,irrD:d.irr,irrG:irrGot,cons:irrW+eneW+aepW+indW};
    q[id]=Math.max(f*.05,f-fill/HM-irrW-eneW-aepW-indW);
   });
   // grands ouvrages : Naussac (Allier) et Villerest (Loire)
   rel={HL:0,AL:0};
   const N=dams.AL,V=dams.HL;
   if(m<=4||m>=11){
    rel.AL=-Math.min(N.cap-N.v,Math.min(12,q.AL*.33*.3)*HM)/HM;
    rel.HL=-Math.min(V.cap-V.v,Math.min(25,q.HL*.3)*HM)/HM;
   } else if(m>=5&&m<=10&&(N.cap||V.cap)){
    const base=nodeQ(q,{});
    const vic=nodeOf('VIC'),gie=nodeOf('GIE');
    // les gestionnaires étalent la réserve sur tout l'été (jusqu'en octobre) au lieu de la vider d'un coup
    const left=11-m,fl=.25-.12*gb,span=Math.max(1,left-1)*.8,cV=Math.max(0,(V.v-fl*V.cap)/HM/span),cN=Math.max(0,(N.v-fl*N.cap)/HM/span);
    rel.AL=Math.min(cN,Math.max(0,vic.doe*1.05-base.VIC));
    let need=Math.max(0,gie.doe*1.05-(base.GIE+rel.AL));
    rel.HL=Math.min(cV,Math.max(need,nodeOf('DIG').doe*1.05-base.DIG));need-=rel.HL;
    rel.AL+=Math.min(cN-rel.AL,Math.max(0,need));
    // s'il reste de la réserve, les ouvrages aident aussi l'aval (Montjean), sans vider le stock trop tôt
    const mon=nodeOf('MON');
    let needM=Math.max(0,mon.doe*1.03-(base.MON+rel.AL+rel.HL));
    const avV=Math.min(Math.max(0,cV-rel.HL),Math.max(0,(V.v-rel.HL*HM-fl*V.cap)/HM/Math.max(1,left-1))),avN=Math.min(Math.max(0,cN-rel.AL),Math.max(0,(N.v-rel.AL*HM-fl*N.cap)/HM/Math.max(1,left-1)));
    const xV=Math.min(avV,needM*V.cap/(V.cap+N.cap||1)),xN=Math.min(avN,needM-xV);rel.HL+=xV;rel.AL+=Math.max(0,xN);
   }
   nq=nodeQ(q,rel);
   lvl={};NODES.forEach(n=>lvl[n.id]=lvlQ(n,nq[n.id]));
   if(pass==0){ZONES.forEach(z=>{
     let L=lvl[CTRL[z.id][0]];
     if(P.g.partage)L=Math.max(L,Math.min(3,Math.max(...SOLID[z.id].map(x=>lvl[x]))));
     restr[z.id]=L;});
   } else {
    ZONES.forEach(z=>{st[z.id].ret=Math.max(0,st[z.id].ret+dv[z.id].fill-dv[z.id].fromRet*HM/.88);});
    dams.AL.v-=rel.AL*HM;dams.HL.v-=rel.HL*HM;
   }
  }
  ZONES.forEach(z=>{res.zones[z.id].push(q[z.id]+(rel[z.id]||0));res.sup[z.id].push(sup[z.id]);});
  const natW=nodeQ(nn,rel);
  NODES.forEach(n=>{res.nodes[n.id].push(nq[n.id]);res.natNodes[n.id].push(natW[n.id]);});
  res.rel.HL.push(rel.HL);res.rel.AL.push(rel.AL);
  res.months.push({lvl,restr,dams:{HL:dams.HL.v,AL:dams.AL.v}});
 }
 res.bal=bal;res.nat=nat;
 return res;
}



/* ---------- scores ---------- */
// P : l'état de la partie (climat, usages, aménagements), comme pour simulate().
function score(r,P){
 let a=0,n=0,def=0;
 NODES.forEach(nd=>r.nodes[nd.id].forEach((q,m)=>{def+=Math.max(0,nd.doe-q)*HM;if(m>=5&&m<=9){n++;a+=q>=nd.doe?1:q>=nd.dcr?.4+.6*(q-nd.dcr)/(nd.doe-nd.dcr):.2*q/nd.dcr;}}));
 let nb=0;ZONES.forEach(z=>nb+=P.z[z.id].zh+P.z[z.id].meandre+P.z[z.id].haies*.5);
 const mil=Math.min(100,Math.round(a/n*100+Math.min(8,nb)));
 const crisis=r.months.filter(m=>Object.values(m.lvl).some(v=>v==4)).length;
 const aep=Math.max(0,100-(P.g.interco?16:22)*r.months.filter(m=>Object.values(m.restr).some(v=>v==4)).length);
 let ig=0,id=0,eg=0,ed=0,ng=0,nd=0;ZONES.forEach(z=>r.sup[z.id].forEach((s,m)=>{ig+=s.irrG;id+=s.irrD;const d=z.ene*P.ener;ed+=d;eg+=d*s.ene;const di=z.ind*P.indu;nd+=di;ng+=di*s.ind;}));
 const agri=Math.round(id?ig/id*100:100),ene=Math.round(ed?eg/ed*100:100),ind=Math.round(nd?ng/nd*100:100);
 let l=0;[6,7].forEach(m=>['GIE','CHE','VIE','MON'].forEach(k=>{l+=Math.min(1,r.nodes[k][m]/NODES.find(x=>x.id==k).doe)}));
 const loi=Math.round(Math.max(0,Math.min(1,(l/8-.6)/.4))*100);
 const glob=Math.round(.3*mil+.2*aep+.2*agri+.1*ene+.1*ind+.1*loi);
 return {mil,aep,agri,ene,ind,loi,glob,def,crisis};
}
