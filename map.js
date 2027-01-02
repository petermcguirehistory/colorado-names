import * as maplibregl from './vendor/maplibre-gl.mjs';
const $=s=>document.querySelector(s),base=new URL('.',location.href).href,T={};
const D=await(await fetch('data.json')).json();
const MO=D.moments,ix=Object.fromEntries(MO.map((m,i)=>[m.id,i]));
const box=[[-109.25,36.85],[-101.85,41.15]],phone=()=>innerWidth<=720,still=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
const SAGE='#86b295',EDGE='#4c7359',BLUE='#1b4c78',SIZE=['^',['get','c'],.3];
let mo='native',who='',by='people',open='',els=[],natOn=true,landOn=true,setOn=true,ready=false;
const on=k=>['all',['==',['get','m'],mo],['==',['get','k'],k]],LAND={home:'home',homeedge:'home',held:'held',heldline:'held',taken:'taken'};
// Circle size for a count, in pixels, at a zoom: the same numbers as the 'settle' layer below. Sizes are squeezed (count to the power .3)
// so that a county of 500 and a county of 700,000 can both be seen. The key shows three sizes to read them by.
const fz=z=>z<=4.5?.36:z<=6.5?.36+(z-4.5)/2*.14:z<=10?.5+(z-6.5)/3.5*.3:.8,rad=(c,z)=>fz(z)*c**.3;
const map=new maplibregl.Map({container:'map',attributionControl:false,dragRotate:false,pitchWithRotate:false,maxZoom:11,maxBounds:[[-124,31],[-88,47]],bounds:box,
 fitBoundsOptions:{padding:phone()?{top:120,bottom:8,left:6,right:6}:{top:14,bottom:14,left:innerWidth>1000?325:20,right:20}},
 style:{version:8,sources:{relief:{type:'raster',tiles:[base+'relief/{z}/{x}/{y}.webp'],tileSize:256,minzoom:4,maxzoom:9,bounds:[-110.6,36,-100.6,42]},rivers:{type:'geojson',data:base+'rivers.json'},land:{type:'geojson',data:base+'land.json'},state:{type:'geojson',data:base+'state.json'},settle:{type:'geojson',data:base+'settle.json'}},
 layers:[{id:'bg',type:'background',paint:{'background-color':'#e6eae2'}},
 {id:'relief',type:'raster',source:'relief',paint:{'raster-fade-duration':0}},
 {id:'home',type:'fill',source:'land',filter:on('home'),paint:{'fill-color':SAGE,'fill-opacity':.32}},
 {id:'homeedge',type:'line',source:'land',filter:on('home'),paint:{'line-color':'#f1f3ee','line-width':4,'line-blur':4,'line-opacity':.45}},
 {id:'held',type:'fill',source:'land',filter:on('held'),paint:{'fill-color':SAGE,'fill-opacity':.5}},
 {id:'heldline',type:'line',source:'land',filter:on('held'),paint:{'line-color':EDGE,'line-width':1.4}},
 {id:'taken',type:'line',source:'land',filter:on('taken'),paint:{'line-color':EDGE,'line-width':1.3,'line-dasharray':[3,2.5]}},
 {id:'rivers',type:'line',source:'rivers',layout:{'line-cap':'round'},paint:{'line-color':'#6f9fb8','line-width':['interpolate',['linear'],['zoom'],5,['get','w'],10,['*',2.6,['get','w']]]}},
 {id:'out',type:'fill',source:'state',filter:['==',['get','k'],'out'],paint:{'fill-color':'#fafbf8','fill-opacity':.86}},
 {id:'state',type:'line',source:'state',filter:['==',['get','k'],'in'],paint:{'line-color':'#1f2a26','line-width':1.3}},
 {id:'settle',type:'circle',source:'settle',filter:['==',['get','y'],0],layout:{'circle-sort-key':['-',['get','c']]},paint:{'circle-color':BLUE,'circle-opacity':.2,'circle-stroke-color':BLUE,'circle-stroke-width':1.2,'circle-stroke-opacity':.8,
  'circle-radius':['interpolate',['linear'],['zoom'],4.5,['*',.36,SIZE],6.5,['*',.5,SIZE],10,['*',.8,SIZE]]}}]}});
map.touchZoomRotate.disableRotation();map.keyboard.disableRotation();
map.addControl(new maplibregl.NavigationControl({showCompass:false}),'bottom-left');
const wrap=$('#labels'),cls={Native:'native',Newcomers:'new',Government:'gov'};
const RG=[['a1914','Arapaho visitors, 1914','Most were told to a mountain club campaigning for a national park.'],['ute','Ute tribes’ own work','A 2021 study the Southern Ute asked for after a mine spill, and a Southern Ute writer.'],['books','Older books, 1853–1916','Written down by soldiers, missionaries and scholars.'],['lists','Later lists','Most don’t say who gave the name.']];
const isNat=n=>n.g==='Native'&&(n.m==='native'||n.m==='1776'),show1=n=>n.nn?'“'+n.mean+'”':n.n;
// For each place on the map: the latest dated name up to this step (main), the step it comes from (j), and its Native names (nat).
function rows(){const r=new Map,i=ix[mo],get=p=>r.get(p)||r.set(p,{j:-1,main:[],nat:[]}).get(p);
 for(const n of D.names){if(!D.places[n.p].lat)continue;
  if(n.m==='native'){if(mo==='native'?!who||(by==='people'?n.w:n.k)===who:natOn)get(n.p).nat.push(n);continue}
  if(mo==='native')continue;const j=ix[n.m];if(j>i||(n.stop&&ix[n.stop]<i))continue;const o=get(n.p);
  if(isNat(n)&&natOn)o.nat.push(n);if(j>o.j){o.j=j;o.main=[n]}else if(j===o.j)o.main.push(n)}
 return r}
function draw(){
 wrap.replaceChildren();els=[];const M=MO[ix[mo]],i=ix[mo],today=mo==='today';let grey=false;
 const mark=e=>{const d=document.createElement('i');d.className='dis';e.append(d)};
 if(landOn)for(const l of D.land.filter(l=>l.m===mo)){const e=document.createElement('div');e.className='landname';e.textContent=l.n;wrap.append(e);els.push({e,ll:[l.x,l.y],land:1,pr:900})}
 for(const[p,o]of rows()){const P=D.places[p],dn=P.dw&&P.d.length?o.nat.find(x=>x.w===P.dw):null;let n,car=false,dis=false,sub='',subNat=false,subDis=false;
  if(mo==='native'){n=(P.d.includes(mo)&&dn)||o.nat.find(x=>!x.nn)||o.nat[0];if(!n)continue;dis=P.d.includes(mo)&&(!P.dw||n===dn);sub=n.w+(o.nat.length>1?' +'+(o.nat.length-1):'')}
  else{n=o.main.find(x=>!x.nn)||o.main[0];const ns=o.nat.filter(x=>!n||(x!==n&&x.n!==n.n)),v=ns.length?(dn&&ns.includes(dn)?dn:ns.find(x=>!x.nn)||ns[0]):null;
   if(n){car=o.j<i&&!(today&&n.n===P.n);dis=!P.dw&&(P.d.includes(mo)||P.d.includes(n.m));if(v){sub=show1(v);subNat=true;subDis=v===dn}else if(today&&car)sub=P.n}
   else if(v){n=v;dis=v===dn;if(today)sub=P.n}else continue}
  const b=document.createElement('button'),t=document.createElement('b');b.className='lb '+cls[n.g]+(P.r?' river':'')+(p===open?' on':'')+(car?' car':'');b.dataset.p=p;t.textContent=show1(n);
  if(car){grey=true;const y=document.createElement('i');y.className='yr';y.textContent=MO[o.j].label;t.append(y)}
  if(dis)mark(t);b.append(t);if(mo==='native'&&by==='rec')b.classList.add('k-'+n.k);
  if(sub){const s=document.createElement('small');s.textContent=sub;if(subNat)s.className='native';if(subDis)mark(s);b.append(s)}
  b.setAttribute('aria-label',(n.nn?n.mean:n.n)+', '+n.w+(car?', written down by '+MO[o.j].label:'')+', now '+P.n+(dis||subDis?', disputed':''));b.onclick=()=>show(p);wrap.append(b);
  els.push({e:b,ll:[P.lon,P.lat],river:P.r,pr:(P.f?100:0)+(mo==='native'?o.nat.length:(o.main.length?(car?40:300):0)+Math.min(o.nat.length,9))})}
 if(mo==='native'&&!who)for(const p in D.places){const P=D.places[p];if(!P.o||!P.lat)continue;const b=document.createElement('button');b.className='ring'+(p===open?' on':'');b.dataset.p=p;const t=document.createElement('span');t.textContent=P.n;b.append(t);b.setAttribute('aria-label',P.n+', no Native name in our sources');b.onclick=()=>show(p);wrap.append(b);els.push({e:b,ll:[P.lon,P.lat],ring:1,pr:-2})}
 els.sort((a,b)=>b.pr-a.pr);for(const o of els){o.e.classList.remove('hid');o.w=o.e.offsetWidth;o.h=o.e.offsetHeight}
 $('#what').textContent=M.what;const L=$('#landnote');L.textContent=M.land;L.hidden=!landOn||!M.land;
 const S=$('#setnote');S.textContent=M.sn;S.className='pl'+(M.census?' sn':'');S.hidden=!M.sn||(!!M.census&&!setOn);$('#sizes').hidden=!(M.census&&setOn);$('#ts').hidden=!M.census;$('#tn').hidden=mo==='native';$('#carnote').hidden=!grey;
 $('#nat').hidden=mo!=='native';$('#mring').hidden=!(mo==='native'&&!who);$('#mdis').hidden=!wrap.querySelector('.dis');const pe=by==='people'&&D.peoples.find(x=>x.n===who),rg=by==='rec'&&RG.find(x=>x[0]===who),N=$('#none');N.textContent=rg?rg[2]:pe&&!pe.c?pe.e:'';N.hidden=!N.textContent;
 if(ready){for(const l in LAND){map.setFilter(l,on(LAND[l]));map.setLayoutProperty(l,'visibility',landOn?'visible':'none')}
  map.setFilter('settle',['==',['get','y'],M.census]);map.setLayoutProperty('settle','visibility',setOn&&M.census?'visible':'none')}
 sizes();place(true);T.names??=performance.now()}
function sizes(){const el=$('#sizes'),z=map.getZoom();el.replaceChildren();for(const c of[1000,25000,500000]){const i=document.createElement('i');i.className='cir';i.style.width=i.style.height=2*rad(c,z)+'px';el.append(i,c.toLocaleString('en-US'))}}
// Which names are shown is decided when the map comes to rest (all=true). While it moves, names only slide with it, so none flicker.
let lastZ=-1;
function place(all){const W=wrap.clientWidth,H=wrap.clientHeight,vis=(x,q)=>x.e.style.visibility=q.x<-150||q.y<-40||q.x>W+20||q.y>H+20?'hidden':'';
 if(!all){for(const x of els){const q=map.project(x.ll);x.e.style.transform=`translate(${Math.round(q.x+x.dx)}px,${Math.round(q.y+x.dy)}px)`;vis(x,q)}return}
 lastZ=map.getZoom();const used=[],k=$('.key'),r=k.getBoundingClientRect(),o=wrap.getBoundingClientRect(),hits=b=>used.some(u=>b[0]<u[2]&&b[2]>u[0]&&b[1]<u[3]&&b[3]>u[1]);used.push([r.left-o.left,r.top-o.top,r.right-o.left,r.bottom-o.top]);
 const near=lastZ>=8.5;if(near)for(const x of els)if(x.ring){const q=map.project(x.ll);used.push([q.x-8,q.y-8,q.x+8,q.y+8])}
 for(const x of els){const q=map.project(x.ll);let l,t;
  if(x.ring){x.e.hidden=!near&&hits([q.x-1,q.y-1,q.x+1,q.y+1]);l=q.x-12;t=q.y-12}
  else{l=q.x+(x.land||x.river?-x.w/2:10);t=q.y-(x.land?x.h/2:11);
   const flip=!x.land&&!x.river&&l+x.w>W-4&&q.x<W;if(flip)l=q.x-x.w-10;x.e.classList.toggle('flip',flip);if((x.river||x.land)&&q.x>0&&q.x<W)l=Math.max(4,Math.min(l,W-x.w-4));
   const b=[l-10,t-1,l+x.w+(flip?10:3),t+x.h+1],hit=hits(b);if(x.land)x.e.hidden=hit;else x.e.classList.toggle('hid',hit);if(!hit)used.push(b);else if(!x.land){l=q.x-4;t=q.y-8}}
  x.dx=l-q.x;x.dy=t-q.y;x.e.style.transform=`translate(${Math.round(l)}px,${Math.round(t)}px)`;vis(x,q)}}
map.on('move',()=>place(Math.abs(map.getZoom()-lastZ)>.12));map.on('moveend',()=>place(true));map.on('resize',()=>place(true));map.on('zoomend',sizes);
map.on('load',()=>{ready=true;draw()});map.once('idle',()=>{T.map=performance.now();(window.requestIdleCallback||setTimeout)(async()=>{try{PAN=await(await fetch('panels.json')).json()}catch{}})});
// The text for every place is fetched once, after the map is drawn, so a click opens at once.
let PAN=null;
async function show(p){open=p;let d;
 if(PAN&&PAN[p])d=new DOMParser().parseFromString(PAN[p],'text/html').querySelector('.place');
 else{d=new DOMParser().parseFromString(await(await fetch('places/'+p+'.html')).text(),'text/html').querySelector('.place');if(open!==p)return;
  d.querySelectorAll('img').forEach(i=>i.src='img/'+i.getAttribute('src').split('/').pop());d.querySelectorAll('a').forEach(a=>{const f=a.getAttribute('href');if(f.startsWith('../'))a.setAttribute('href',f.slice(3))})}
 const x=document.createElement('button');x.className='x';x.textContent='×';x.setAttribute('aria-label','Close');x.onclick=close;const P=$('#panel');P.replaceChildren(x,d);P.hidden=false;P.scrollTop=0;x.focus({preventScroll:true});
 document.querySelectorAll('.lb,.ring').forEach(e=>e.classList.toggle('on',e.dataset.p===p));history.replaceState(0,'','#'+p);
 // move the map only if the panel or the key would hide the place
 const q=D.places[p];if(!q.lat)return;const pt=map.project([q.lon,q.lat]),W=wrap.clientWidth,H=wrap.clientHeight,f=phone()?[16,70,W-16,H*.38-24]:[innerWidth>1000?330:16,24,W-430,H-40];
 if(pt.x<f[0]||pt.x>f[2]||pt.y<f[1]||pt.y>f[3])map.easeTo({center:[q.lon,q.lat],offset:[(f[0]+f[2])/2-W/2,(f[1]+f[3])/2-H/2],duration:still()?0:450})}
function close(){const p=open;open='';$('#panel').hidden=true;history.replaceState(0,'',location.pathname+location.search);const b=document.querySelector(`.lb[data-p="${p}"],.ring[data-p="${p}"]`);b&&(b.classList.remove('on'),b.focus({preventScroll:true}))}
addEventListener('keydown',e=>{if(e.key==='Escape'&&open)close()});
document.querySelectorAll('.times input').forEach(i=>{i.checked=i.value===mo;i.onchange=()=>{mo=i.value;draw()}});
for(const[id,flip]of[['tn',()=>natOn=!natOn],['tl',()=>landOn=!landOn],['ts',()=>setOn=!setOn]])$('#'+id).onclick=e=>{e.currentTarget.setAttribute('aria-pressed',flip());draw()};
function chips(){const B=$('.people');B.replaceChildren();const L=by==='people'?[['','All'],...D.peoples.map(p=>[p.n,p.n])]:[['','All'],...RG];
 for(const[v,t]of L){const b=document.createElement('button');b.textContent=t;if(by==='rec'&&v)b.className='k-'+v;b.setAttribute('aria-pressed',v===who);b.onclick=()=>{who=v;B.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));draw()};B.append(b)}}
document.querySelectorAll('.by button').forEach(b=>b.onclick=()=>{by=b.dataset.by;who='';document.querySelectorAll('.by button').forEach(x=>x.setAttribute('aria-pressed',x===b));chips();draw()});chips();
draw();document.fonts.ready.then(draw);if(D.places[location.hash.slice(1)])show(location.hash.slice(1));
// Add ?timing to the address to see how fast the page is on this screen.
if(new URLSearchParams(location.search).has('timing')){const el=document.createElement('p');el.id='timing';document.body.append(el);let worst=0,last=0,run=0;const s=v=>v?(v/1000).toFixed(1)+' s':'…';
 const say=()=>el.textContent=`Names shown ${s(T.names)} · Map drawn ${s(T.map)} · Slowest frame while moving ${worst?Math.round(worst)+' ms':'move the map'}`;
 const tick=t=>{if(last)worst=Math.max(worst,t-last);last=t;say();if(run)requestAnimationFrame(tick)};map.on('movestart',()=>{if(!run){run=1;last=0;requestAnimationFrame(tick)}});map.on('moveend',()=>run=0);map.once('idle',say);say()}
window.__map=map;window.__t=T;
