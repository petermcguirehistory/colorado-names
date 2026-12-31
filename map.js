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
let mo='native',who='',open='',els=[];const wrap=$('#labels');
const cls={Native:'native',Newcomers:'new',Government:'gov'};
function rows(){const by=new Map;for(const n of D.names)if(n.m===mo&&(!who||n.w===who)&&D.places[n.p].lat){if(!by.has(n.p))by.set(n.p,[]);by.get(n.p).push(n)}return by}
function draw(){
 wrap.replaceChildren();els=[];const M=D.moments.find(m=>m.id===mo);
 for(const l of D.land.filter(l=>l.m===mo&&l.n)){const e=document.createElement('div');e.className='landname';e.textContent=l.n;wrap.append(e);els.push({e,ll:[l.x,l.y],land:1,pr:-1})}
 for(const[p,ns]of rows()){const P=D.places[p],n=ns.find(x=>!x.nn)||ns[0],b=document.createElement('button');b.className='lb '+cls[n.g]+(P.r?' river':'')+(p===open?' on':'');b.dataset.p=p;
  const t=document.createElement('b');t.textContent=n.nn?'“'+n.mean+'”':n.n;b.append(t);
  if(mo==='native'){const s=document.createElement('small');s.textContent=n.w+(ns.length>1?' +'+(ns.length-1):'');b.append(s)}
  b.setAttribute('aria-label',(n.nn?n.mean:n.n)+', '+n.w+', now '+P.n);b.onclick=()=>show(p);wrap.append(b);els.push({e:b,ll:[P.lon,P.lat],pr:(P.f?100:0)+ns.length})}
 els.sort((a,b)=>b.pr-a.pr);for(const o of els){o.e.classList.remove('hid');o.w=o.e.offsetWidth;o.h=o.e.offsetHeight}
 $('#what').textContent=M.what;const L=$('#landnote');L.textContent=M.land;L.className=D.land.some(l=>l.m===mo)?'ln':'';L.hidden=!M.land;
 $('.people').hidden=mo!=='native';for(const l of['land','landline'])if(map.getLayer(l))map.setFilter(l,['==',['get','m'],mo]);place()}
function place(){const used=[],W=wrap.clientWidth,H=wrap.clientHeight,k=$('.key'),r=k.getBoundingClientRect(),o=wrap.getBoundingClientRect();used.push([r.left-o.left,r.top-o.top,r.right-o.left,r.bottom-o.top]);
 for(const x of els){const q=map.project(x.ll);let l=q.x+(x.land?-x.w/2:x.e.classList.contains('river')?-x.w/2:10),t=q.y-(x.land?x.h/2:11);
  const flip=!x.land&&!x.e.classList.contains('river')&&l+x.w>W-4&&q.x<W;if(flip)l=q.x-x.w-10;x.e.classList.toggle('flip',flip);if(x.e.classList.contains('river')&&q.x>0&&q.x<W)l=Math.max(4,Math.min(l,W-x.w-4));const b=[l-10,t-1,l+x.w+(flip?10:3),t+x.h+1],hit=used.some(u=>b[0]<u[2]&&b[2]>u[0]&&b[1]<u[3]&&b[3]>u[1]);if(x.land)x.e.hidden=hit;else x.e.classList.toggle('hid',hit);if(!hit)used.push(b);else if(!x.land){l=q.x-4;t=q.y-8}
  x.e.style.transform=`translate(${Math.round(l)}px,${Math.round(t)}px)`;x.e.style.visibility=q.x<-150||q.y<-40||q.x>W+20||q.y>H+20?'hidden':''}}
map.on('move',place);map.on('resize',place);map.on('load',draw);
async function show(p){open=p;const h=await(await fetch('places/'+p+'.html')).text(),d=new DOMParser().parseFromString(h,'text/html').querySelector('.place');
 d.querySelectorAll('img').forEach(i=>i.src='img/'+i.getAttribute('src').split('/').pop());d.querySelectorAll('a').forEach(a=>{const f=a.getAttribute('href');if(f.startsWith('../'))a.setAttribute('href',f.slice(3))});
 const x=document.createElement('button');x.className='x';x.textContent='×';x.setAttribute('aria-label','Close');x.onclick=close;const P=$('#panel');P.replaceChildren(x,d);P.hidden=false;P.scrollTop=0;x.focus({preventScroll:true});
 document.querySelectorAll('.lb').forEach(e=>e.classList.toggle('on',e.dataset.p===p));const q=D.places[p];if(q.lat)map.easeTo({center:[q.lon,q.lat],padding:phone()?{bottom:innerHeight*.5,top:0,left:0,right:0}:{right:410,left:innerWidth>1000?320:0,top:0,bottom:0},duration:matchMedia('(prefers-reduced-motion:reduce)').matches?0:500});history.replaceState(0,'','#'+p)}
function close(){const p=open;open='';$('#panel').hidden=true;history.replaceState(0,'',location.pathname);map.easeTo({padding:{top:0,bottom:0,left:0,right:0},duration:0});const b=document.querySelector(`.lb[data-p="${p}"]`);b&&(b.classList.remove('on'),b.focus())}
addEventListener('keydown',e=>{if(e.key==='Escape'&&open)close()});
document.querySelectorAll('.times input').forEach(i=>{i.checked=i.value===mo;i.onchange=()=>{mo=i.value;draw()}});
const ps=[...new Set(D.names.filter(n=>n.m==='native'&&n.g==='Native').map(n=>n.w))];for(const w of['',...ps]){const b=document.createElement('button');b.textContent=w||'All';b.setAttribute('aria-pressed',w===who);b.onclick=()=>{who=w;document.querySelectorAll('.people button').forEach(x=>x.setAttribute('aria-pressed',x===b));draw()};$('.people').append(b)}
draw();document.fonts.ready.then(draw);if(D.places[location.hash.slice(1)])show(location.hash.slice(1));
window.__map=map;
