import * as maplibregl from './vendor/maplibre-gl.mjs';
const $=s=>document.querySelector(s),base=new URL('.',location.href).href;
const D=await(await fetch('data.json')).json();
const box=[[-109.25,36.85],[-101.85,41.15]];
const phone=()=>innerWidth<=720;
const map=new maplibregl.Map({container:'map',attributionControl:false,dragRotate:false,pitchWithRotate:false,maxZoom:11,maxBounds:[[-124,31],[-88,47]],bounds:box,
 fitBoundsOptions:{padding:phone()?{top:120,bottom:8,left:6,right:6}:{top:14,bottom:14,left:innerWidth>1000?325:20,right:20}},
 style:{version:8,sources:{dem:{type:'raster-dem',tiles:[base+'terrain/{z}/{x}/{y}.png'],encoding:'terrarium',tileSize:256,minzoom:4,maxzoom:9,bounds:[-110.6,36,-100.6,42]},rivers:{type:'geojson',data:base+'rivers.json'},land:{type:'geojson',data:base+'land.json'},state:{type:'geojson',data:base+'state.json'}},
 layers:[{id:'bg',type:'background',paint:{'background-color':'#e6eae2'}},
 {id:'hill',type:'hillshade',source:'dem',paint:{'hillshade-exaggeration':.38,'hillshade-shadow-color':'#6d7c74','hillshade-highlight-color':'#ffffff','hillshade-accent-color':'#9aa79f'}},
 {id:'land',type:'fill',source:'land',filter:['==',['get','m'],''],paint:{'fill-color':'#86b295','fill-opacity':.42}},
 {id:'landline',type:'line',source:'land',filter:['==',['get','m'],''],paint:{'line-color':'#4c7359','line-width':1.4}},
 {id:'rivers',type:'line',source:'rivers',layout:{'line-cap':'round'},paint:{'line-color':'#6f9fb8','line-width':['interpolate',['linear'],['zoom'],5,['get','w'],10,['*',2.6,['get','w']]]}},
 {id:'out',type:'fill',source:'state',filter:['==',['get','k'],'out'],paint:{'fill-color':'#fafbf8','fill-opacity':.86}},
 {id:'state',type:'line',source:'state',filter:['==',['get','k'],'in'],paint:{'line-color':'#1f2a26','line-width':1.3}}]}});
map.touchZoomRotate.disableRotation();map.keyboard.disableRotation();
map.addControl(new maplibregl.NavigationControl({showCompass:false}),'bottom-left');
let mo='native',who='',by='people',open='',els=[];const wrap=$('#labels');
const cls={Native:'native',Newcomers:'new',Government:'gov'};
const RG=[['a1914','Arapaho visitors, 1914','Most were told to a mountain club campaigning for a national park.'],['ute','Ute tribes’ own work','A 2021 study the Southern Ute asked for after a mine spill, and a Southern Ute writer.'],['books','Older books, 1853–1916','Written down by soldiers, missionaries and scholars.'],['lists','Later lists','Most don’t say who gave the name.']];
const isNat=n=>n.g==='Native'&&(n.m==='native'||n.m==='1776');
function rows(){const r=new Map,put=n=>{if(!D.places[n.p].lat)return;if(!r.has(n.p))r.set(n.p,[]);r.get(n.p).push(n)};
 for(const n of D.names)if(n.m===mo&&(mo!=='native'||!who||(by==='people'?n.w:n.k)===who))put(n);
 if(mo==='today')for(const n of D.names)if(isNat(n))put(n);return r}
function draw(){
 wrap.replaceChildren();els=[];const M=D.moments.find(m=>m.id===mo);
 for(const l of D.land.filter(l=>l.m===mo&&l.n)){const e=document.createElement('div');e.className='landname';e.textContent=l.n;wrap.append(e);els.push({e,ll:[l.x,l.y],land:1,pr:-1})}
 for(const[p,ns]of rows()){const P=D.places[p],dn=P.d.includes(mo)&&P.dw&&ns.find(x=>x.w===P.dw&&isNat(x)),dis=P.d.includes(mo)&&(!P.dw||dn),n=(mo==='today'&&ns.find(x=>x.m==='today'))||dn||ns.find(x=>!x.nn)||ns[0],b=document.createElement('button');b.className='lb '+cls[n.g]+(P.r?' river':'')+(p===open?' on':'');b.dataset.p=p;
  const t=document.createElement('b');t.textContent=n.nn?'“'+n.mean+'”':n.n;const mark=e=>{const i=document.createElement('i');i.className='dis';e.append(i)};if(dis&&(!dn||n===dn))mark(t);b.append(t);if(mo==='native'&&by==='rec')b.classList.add('k-'+n.k);
  if(mo==='native'){const s=document.createElement('small');s.textContent=n.w+(ns.length>1?' +'+(ns.length-1):'');b.append(s)}
  if(mo==='today'){const o=dn||ns.find(x=>x!==n&&isNat(x)&&!x.nn)||ns.find(x=>x!==n&&isNat(x)),s=document.createElement('small');if(n.m!=='today')s.textContent=P.n;else if(o){s.className='native';s.textContent=o.nn?'“'+o.mean+'”':o.n;if(o===dn&&dis)mark(s)}if(s.textContent)b.append(s)}
  b.setAttribute('aria-label',(n.nn?n.mean:n.n)+', '+n.w+', now '+P.n+(dis?', disputed':''));b.onclick=()=>show(p);wrap.append(b);els.push({e:b,ll:[P.lon,P.lat],pr:(P.f?100:0)+ns.length})}
 if(mo==='native'&&!who)for(const p in D.places){const P=D.places[p];if(!P.o||!P.lat)continue;const b=document.createElement('button');b.className='ring'+(p===open?' on':'');b.dataset.p=p;const t=document.createElement('span');t.textContent=P.n;b.append(t);b.setAttribute('aria-label',P.n+', no Native name in our sources');b.onclick=()=>show(p);wrap.append(b);els.push({e:b,ll:[P.lon,P.lat],ring:1,pr:-2})}
 els.sort((a,b)=>b.pr-a.pr);for(const o of els){o.e.classList.remove('hid');o.w=o.e.offsetWidth;o.h=o.e.offsetHeight}
 $('#what').textContent=M.what;const L=$('#landnote');L.textContent=M.land;L.className=D.land.some(l=>l.m===mo)?'ln':'';L.hidden=!M.land;
 $('#nat').hidden=mo!=='native';$('#mring').hidden=!(mo==='native'&&!who);$('#mdis').hidden=!wrap.querySelector('.dis');const pe=by==='people'&&D.peoples.find(x=>x.n===who),rg=by==='rec'&&RG.find(x=>x[0]===who),N=$('#none');N.textContent=rg?rg[2]:pe&&!pe.c?pe.e:'';N.hidden=!N.textContent;for(const l of['land','landline'])if(map.getLayer(l))map.setFilter(l,['==',['get','m'],mo]);place()}
function place(){const used=[],W=wrap.clientWidth,H=wrap.clientHeight,k=$('.key'),r=k.getBoundingClientRect(),o=wrap.getBoundingClientRect();used.push([r.left-o.left,r.top-o.top,r.right-o.left,r.bottom-o.top]);
 const near=map.getZoom()>=8.5;if(near)for(const x of els)if(x.ring){const q=map.project(x.ll);used.push([q.x-8,q.y-8,q.x+8,q.y+8])}
 for(const x of els){const q=map.project(x.ll);if(x.ring){const c=[q.x-1,q.y-1,q.x+1,q.y+1];x.e.hidden=!near&&used.some(u=>c[0]<u[2]&&c[2]>u[0]&&c[1]<u[3]&&c[3]>u[1]);x.e.style.transform=`translate(${Math.round(q.x-12)}px,${Math.round(q.y-12)}px)`;x.e.style.visibility=q.x<0||q.y<0||q.x>W||q.y>H?'hidden':'';continue}let l=q.x+(x.land?-x.w/2:x.e.classList.contains('river')?-x.w/2:10),t=q.y-(x.land?x.h/2:11);
  const flip=!x.land&&!x.e.classList.contains('river')&&l+x.w>W-4&&q.x<W;if(flip)l=q.x-x.w-10;x.e.classList.toggle('flip',flip);if(x.e.classList.contains('river')&&q.x>0&&q.x<W)l=Math.max(4,Math.min(l,W-x.w-4));const b=[l-10,t-1,l+x.w+(flip?10:3),t+x.h+1],hit=used.some(u=>b[0]<u[2]&&b[2]>u[0]&&b[1]<u[3]&&b[3]>u[1]);if(x.land)x.e.hidden=hit;else x.e.classList.toggle('hid',hit);if(!hit)used.push(b);else if(!x.land){l=q.x-4;t=q.y-8}
  x.e.style.transform=`translate(${Math.round(l)}px,${Math.round(t)}px)`;x.e.style.visibility=q.x<-150||q.y<-40||q.x>W+20||q.y>H+20?'hidden':''}}
map.on('move',place);map.on('resize',place);map.on('load',draw);
let cam;async function show(p){if(!open)cam={center:map.getCenter(),zoom:map.getZoom()};open=p;const h=await(await fetch('places/'+p+'.html')).text(),d=new DOMParser().parseFromString(h,'text/html').querySelector('.place');
 d.querySelectorAll('img').forEach(i=>i.src='img/'+i.getAttribute('src').split('/').pop());d.querySelectorAll('a').forEach(a=>{const f=a.getAttribute('href');if(f.startsWith('../'))a.setAttribute('href',f.slice(3))});
 const x=document.createElement('button');x.className='x';x.textContent='×';x.setAttribute('aria-label','Close');x.onclick=close;const P=$('#panel');P.replaceChildren(x,d);P.hidden=false;P.scrollTop=0;x.focus({preventScroll:true});
 document.querySelectorAll('.lb,.ring').forEach(e=>e.classList.toggle('on',e.dataset.p===p));const q=D.places[p];if(q.lat)map.easeTo({center:[q.lon,q.lat],padding:phone()?{bottom:innerHeight*.5,top:0,left:0,right:0}:{right:410,left:innerWidth>1000?320:0,top:0,bottom:0},duration:matchMedia('(prefers-reduced-motion:reduce)').matches?0:500});history.replaceState(0,'','#'+p)}
function close(){const p=open;open='';$('#panel').hidden=true;history.replaceState(0,'',location.pathname);map.jumpTo({...cam,padding:{top:0,bottom:0,left:0,right:0}});const b=document.querySelector(`.lb[data-p="${p}"],.ring[data-p="${p}"]`);b&&(b.classList.remove('on'),b.focus())}
addEventListener('keydown',e=>{if(e.key==='Escape'&&open)close()});
document.querySelectorAll('.times input').forEach(i=>{i.checked=i.value===mo;i.onchange=()=>{mo=i.value;draw()}});
function chips(){const B=$('.people');B.replaceChildren();const L=by==='people'?[['','All'],...D.peoples.map(p=>[p.n,p.n])]:[['','All'],...RG];
 for(const[v,t]of L){const b=document.createElement('button');b.textContent=t;if(by==='rec'&&v)b.className='k-'+v;b.setAttribute('aria-pressed',v===who);b.onclick=()=>{who=v;B.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));draw()};B.append(b)}}
document.querySelectorAll('.by button').forEach(b=>b.onclick=()=>{by=b.dataset.by;who='';document.querySelectorAll('.by button').forEach(x=>x.setAttribute('aria-pressed',x===b));chips();draw()});chips();
draw();document.fonts.ready.then(draw);if(D.places[location.hash.slice(1)])show(location.hash.slice(1));
window.__map=map;
