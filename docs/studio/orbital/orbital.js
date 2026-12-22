'use strict';
/* Original self-contained procedural solar-system renderer. Scientific values
 * rounded from NASA NSSDC Planetary Fact Sheet (metric) / NASA Science. */
const PLANETS = [
 {name:'Mercury',type:'Terrestrial',diameter:4879,period:88,distance:.39,gravity:3.7,color:'#a5a3a0',haze:'#c4c1b7',kind:'rock',atm:.12,desc:'The innermost planet is a small, cratered world with dramatic temperature differences between day and night.',air:'A tenuous exosphere rather than a substantial atmosphere.'},
 {name:'Venus',type:'Terrestrial',diameter:12104,period:224.7,distance:.72,gravity:8.9,color:'#d7a96c',haze:'#f0c893',kind:'venus',atm:1.3,desc:'A thick cloud cover and powerful greenhouse effect make Venus the hottest planet in the solar system.',air:'Dense carbon dioxide atmosphere with sulfuric acid clouds.'},
 {name:'Earth',type:'Terrestrial',diameter:12756,period:365.2,distance:1,gravity:9.8,color:'#6299cf',haze:'#76d1ed',kind:'earth',atm:1,desc:'Our home world: liquid surface oceans, active geology and the only known biosphere.',air:'Mostly nitrogen and oxygen, with smaller amounts of other gases.'},
 {name:'Mars',type:'Terrestrial',diameter:6792,period:687,distance:1.52,gravity:3.7,color:'#d48460',haze:'#dba284',kind:'mars',atm:.48,desc:'The red planet is a rocky desert world with giant volcanoes, ancient valleys and polar ice caps.',air:'A thin atmosphere dominated by carbon dioxide.'},
 {name:'Jupiter',type:'Gas giant',diameter:142984,period:4331,distance:5.2,gravity:23.1,color:'#c9a688',haze:'#e4c09b',kind:'jupiter',atm:.82,desc:'The largest planet, with fast-moving cloud bands and the long-lived storm known as the Great Red Spot.',air:'Mainly hydrogen and helium with complex cloud layers.'},
 {name:'Saturn',type:'Gas giant',diameter:120536,period:10747,distance:9.58,gravity:9,color:'#e0c895',haze:'#efcca1',kind:'saturn',atm:.68,desc:'Its extensive ring system contains countless icy particles around a banded gas giant.',air:'Hydrogen and helium with trace gases and high-altitude haze.'},
 {name:'Uranus',type:'Ice giant',diameter:51118,period:30589,distance:19.2,gravity:8.7,color:'#9dd3cc',haze:'#97e9e0',kind:'uranus',atm:.85,desc:'Uranus rotates with an unusually large axial tilt, giving the planet extreme seasonal changes.',air:'Hydrogen, helium and methane; methane contributes to its blue-green color.'},
 {name:'Neptune',type:'Ice giant',diameter:49528,period:59800,distance:30.05,gravity:11,color:'#6594ca',haze:'#8cadf3',kind:'neptune',atm:.97,desc:'A cold, distant world with powerful winds and dynamic cloud features.',air:'Mainly hydrogen and helium with methane and volatile compounds.'}
];
const radii=[.115,.21,.31,.415,.54,.68,.82,.96];
const visualSizes=[.033,.045,.052,.041,.087,.075,.058,.055];
const phases=[3.15,5.65,.91,2.22,4.9,1.65,3.9,5.78];
const TAU=Math.PI*2, clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const mod=(v,m)=>((v%m)+m)%m;
function orbitalAngle(i,days){return mod(phases[i]+TAU*days/PLANETS[i].period,TAU);}
function projected(x,z,yaw,tilt){
 const c=Math.cos(yaw),s=Math.sin(yaw),rx=x*c-z*s,rz=x*s+z*c;
 return {x:rx,y:rz*Math.sin(tilt),depth:rz*Math.cos(tilt)};
}
function rgba(hex,a){return 'rgba('+parseInt(hex.slice(1,3),16)+','+parseInt(hex.slice(3,5),16)+','+parseInt(hex.slice(5,7),16)+','+a+')'}
if(typeof module!=='undefined'&&module.exports)module.exports={PLANETS,radii,orbitalAngle,projected,clamp,mod};
if(typeof document!=='undefined')(()=> {
const $=s=>document.getElementById(s), canvas=$('space'), ctx=canvas.getContext('2d'), portrait=$('portrait'), pc=portrait.getContext('2d');
const save=new URLSearchParams(location.search).get('screensaver')==='1';
if(save)document.body.classList.add('screensaver');
if(!ctx){const msg=document.createElement('p');msg.className='canvas-fallback';msg.textContent='Canvas rendering is unavailable. Select a planet below to read its astronomical facts.';$('stage').append(msg);canvas.hidden=true;}
const reduce=window.matchMedia('(prefers-reduced-motion: reduce)');
const state={selected:2,yaw:-.33,tilt:.49,zoom:1,playing:!reduce.matches,days:0,speed:1,labels:!save,focus:false,glow:PLANETS.map(()=>100),tints:PLANETS.map(()=>'natural')};
let width=1,height=1,scale=1,ratio=1,raf=0,last=0,dirty=true,visible=true,drawn=0,drag=null,positions=[],bg=null,clock=0;
const textures=new Map();
function seeded(seed){let a=seed>>>0;return ()=>{a=(Math.imul(a,1664525)+1013904223)>>>0;return a/4294967296}}
const rng=seeded(1138), stars=Array.from({length:560},()=>({x:rng(),y:rng(),s:rng(),a:rng(),w:rng()}));
const blend=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
function noise(x,y,z,k){return .46*Math.sin(x*3.7*k+y*2.5*k+z*3.2*k)+.29*Math.cos(y*5.1*k-z*4.2*k+x*1.8*k)+.15*Math.sin(z*11.2*k+x*5.7*k-y*8.4*k)+.08*Math.cos(x*19.3*k+z*12.9*k+y*11.2*k)}
function planetColor(p,x,y,z){
 let n=noise(x,y,z,1),fine=noise(x,y,z,4);
 if(p.kind==='earth'){
  let lands=noise(x,y,z,.8)+.35*noise(x,y,z,1.7),v=lands>.18?blend([44,84,60],[151,149,87],clamp((lands-.18)*1.7,0,1)):blend([24,61,120],[59,137,180],clamp(.4+n,0,1));
  if(Math.abs(y)>.79+fine*.09)v=blend(v,[224,236,234],clamp((Math.abs(y)-.73)*4,0,1));let clouds=noise(x,y,z,2.5)+.28*noise(x,y,z,6);return blend(v,[218,231,226],clamp((clouds-.30)*1.7,0,.78));
 }
 if(p.kind==='jupiter'||p.kind==='saturn'){
  let bands=.5+.5*Math.sin(y*(p.kind==='jupiter'?30:40)+n*2.8+fine*.7);let c=blend(p.kind==='jupiter'?[120,77,56]:[146,122,87],p.kind==='jupiter'?[225,202,171]:[235,217,171],bands);
  if(p.kind==='jupiter'&&((x-.24)/.25)**2+((y+.26)/.14)**2<1)c=blend(c,[175,91,57],.8);return c;
 }
 if(p.kind==='uranus'||p.kind==='neptune'){
  let bands=.5+.5*Math.sin(y*20+fine*.8+n*1.3);return p.kind==='uranus'?blend([85,155,154],[177,219,208],bands*.5+.2):blend([43,88,158],[131,172,215],bands*.7+.1);
 }
 if(p.kind==='venus')return blend([133,83,48],[235,204,146],clamp(.5+.38*Math.sin(y*15+n*5)+fine*.14,0,1));
 if(p.kind==='mars'){let c=blend([97,49,35],[207,133,86],clamp(.55+n*.6+fine*.18,0,1));return Math.abs(y)>.88?blend(c,[210,209,199],.75):c;}
 return blend([72,67,63],[178,173,159],clamp(.5+n*.65+fine*.25,0,1));
}
function sprite(p,sz=180){const key=p.name+sz;if(textures.has(key))return textures.get(key);const c=document.createElement('canvas');c.width=c.height=sz;const pctx=c.getContext('2d'), im=pctx.createImageData(sz,sz),r=sz/2-1;
 for(let yy=0;yy<sz;yy++)for(let xx=0;xx<sz;xx++){
  const x=(xx-r)/r,y=(r-yy)/r,d=x*x+y*y;if(d>1)continue;const z=Math.sqrt(1-d),light=Math.max(0,-.62*x+.36*y+.69*z),rgb=planetColor(p,x,y,z);const shade=.16+light*.89;
  const i=(yy*sz+xx)*4;for(let k=0;k<3;k++)im.data[i+k]=clamp(rgb[k]*shade,0,255);im.data[i+3]=Math.round(255*clamp((1-Math.sqrt(d))*r,0,1));
 }
 pctx.putImageData(im,0,0);textures.set(key,c);return c;
}
function sunSprite(){const p={name:'Sun',kind:'venus'},s=sprite(p,180);return s}
function ring(c,x,y,r,front){c.save();c.translate(x,y);c.rotate(-.26);c.scale(1,.36);for(let i=0;i<9;i++){const rr=r*(1.34+i*.092);c.strokeStyle=i===5?'#514d41':i%2?'#d8c29d99':'#b5aa98bd';c.lineWidth=Math.max(1,r*.06);c.beginPath();c.arc(0,0,rr,front?0:Math.PI,front?Math.PI:TAU);c.stroke()}c.restore()}
function planet(c,p,x,y,r,glow,sz=180,tint='natural'){
 const haze=({amber:'#e8b979',cyan:'#71e4e9',violet:'#b997ef'})[tint]||p.haze;
 const intensity=glow/100*p.atm;if(intensity>.02){const h=r*(1.09+intensity*.33),g=c.createRadialGradient(x,y,r*.85,x,y,h);g.addColorStop(0,rgba(haze,0));g.addColorStop(.19,rgba(haze,Math.min(.8,intensity*.65)));g.addColorStop(.65,rgba(haze,Math.min(.25,intensity*.21)));g.addColorStop(1,rgba(haze,0));c.fillStyle=g;c.beginPath();c.arc(x,y,h,0,TAU);c.fill()}
 if(p.kind==='saturn')ring(c,x,y,r,false);
 c.drawImage(sprite(p,sz),x-r,y-r,r*2,r*2);
 if(p.kind==='saturn')ring(c,x,y,r,true);
}
function makeBackground(){bg=document.createElement('canvas');bg.width=canvas.width;bg.height=canvas.height;const c=bg.getContext('2d');c.scale(ratio,ratio);c.fillStyle='#030912';c.fillRect(0,0,width,height);
 const g=c.createRadialGradient(width*.58,height*.45,0,width*.48,height*.45,Math.max(width,height)*.75);g.addColorStop(0,'#173145');g.addColorStop(.48,'#0a1c2c');g.addColorStop(1,'#030912');c.fillStyle=g;c.fillRect(0,0,width,height);
 const neb=c.createRadialGradient(width*.24,height*.65,0,width*.24,height*.65,width*.5);neb.addColorStop(0,'#77538824');neb.addColorStop(1,'#77538800');c.fillStyle=neb;c.fillRect(0,0,width,height);
 for(const st of stars){const alpha=.17+st.a*.67;c.fillStyle=st.w>.91?'rgba(241,213,161,'+alpha+')':'rgba(191,227,241,'+alpha+')';const size=st.s>.98?2.2:st.s>.84?1.25:.65;c.fillRect(st.x*width,st.y*height,size,size);if(st.s>.98){c.fillStyle='#a9dbd143';c.fillRect(st.x*width-2,st.y*height+.7,6,.6);c.fillRect(st.x*width+.7,st.y*height-2,.6,6)}}
}
function resize(){if(!ctx)return;const rect=canvas.getBoundingClientRect();width=Math.max(1,rect.width);height=Math.max(1,rect.height);ratio=Math.min(window.devicePixelRatio||1,width<570?1.25:1.6);canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio);scale=Math.min(width*.455,height*.66);makeBackground();dirty=true;requestDraw()}
function currentPositions(){return PLANETS.map((p,i)=>{const a=orbitalAngle(i,state.days),orbit=radii[i],q=projected(orbit*Math.cos(a),orbit*Math.sin(a),state.yaw,state.tilt);return {...q,i,angle:a,r:Math.max(4,visualSizes[i]*scale*state.zoom)}})}
function worldToScreen(x,y,offset){return {x:width/2+(x-offset.x)*scale*state.zoom,y:height*.51+(y-offset.y)*scale*state.zoom}}
function draw(){
 if(!bg)return;ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(bg,0,0);ctx.scale(ratio,ratio);
 const pos=currentPositions(), offset=state.focus?pos[state.selected]:{x:0,y:0};
 for(let i=0;i<radii.length;i++){ctx.strokeStyle=i===state.selected?'#8ed4cda0':'#78a4b638';ctx.lineWidth=i===state.selected?1.3:.7;ctx.beginPath();for(let k=0;k<=90;k++){const a=k/90*TAU,p=projected(radii[i]*Math.cos(a),radii[i]*Math.sin(a),state.yaw,state.tilt),s=worldToScreen(p.x,p.y,offset);if(k===0)ctx.moveTo(s.x,s.y);else ctx.lineTo(s.x,s.y)}ctx.stroke()}
 // Stylized asteroid belt marks between Mars and Jupiter.
 const belt=seeded(8821);ctx.fillStyle='#b3beb947';for(let i=0;i<128;i++){const a=belt()*TAU,r=.47+(belt()-.5)*.07,p=projected(Math.cos(a)*r,Math.sin(a)*r,state.yaw,state.tilt),s=worldToScreen(p.x,p.y,offset);ctx.fillRect(s.x,s.y,.8,.8)}
 const center=worldToScreen(0,0,offset), sr=Math.max(9,scale*.075*state.zoom), sunGlow=ctx.createRadialGradient(center.x,center.y,sr*.2,center.x,center.y,sr*3.2);sunGlow.addColorStop(0,'#ffebbb');sunGlow.addColorStop(.22,'#ffc56d');sunGlow.addColorStop(.42,'#ff9b3940');sunGlow.addColorStop(1,'#ff8b2800');ctx.fillStyle=sunGlow;ctx.beginPath();ctx.arc(center.x,center.y,sr*3.2,0,TAU);ctx.fill();ctx.fillStyle='#f9cc83';ctx.beginPath();ctx.arc(center.x,center.y,sr,0,TAU);ctx.fill();ctx.globalAlpha=.45;ctx.drawImage(sunSprite(),center.x-sr,center.y-sr,sr*2,sr*2);ctx.globalAlpha=1;
 positions=pos.map(p=>({...p,...worldToScreen(p.x,p.y,offset)}));for(const o of positions.slice().sort((a,b)=>a.depth-b.depth)){const p=PLANETS[o.i],r=o.r;planet(ctx,p,o.x,o.y,r,state.glow[o.i],96,state.tints[o.i]);if(o.i===state.selected){ctx.strokeStyle='#b4eee1';ctx.lineWidth=1.3;ctx.beginPath();ctx.arc(o.x,o.y,r+7,0,TAU);ctx.stroke();ctx.strokeStyle='#b4eee19a';for(let k=0;k<4;k++){const a=k*TAU/4;ctx.beginPath();ctx.moveTo(o.x+Math.cos(a)*(r+7),o.y+Math.sin(a)*(r+7));ctx.lineTo(o.x+Math.cos(a)*(r+12),o.y+Math.sin(a)*(r+12));ctx.stroke()}}
 }
 if(state.labels){ctx.font='10px ui-monospace, monospace';ctx.textAlign='center';ctx.textBaseline='top';for(const o of positions){const p=PLANETS[o.i];if(o.x<14||o.x>width-14||o.y<15||o.y>height-25)continue;const y=o.y+o.r+(p.kind==='saturn'?7:4),name=p.name.toUpperCase(),w=ctx.measureText(name).width+7;ctx.fillStyle='#07131bd9';ctx.fillRect(o.x-w/2,y,w,14);ctx.fillStyle=o.i===state.selected?'#c8f6de':'#bed8d7';ctx.fillText(name,o.x,y+2)}}
}
function portraitDraw(){if(!pc)return;const p=PLANETS[state.selected];pc.clearRect(0,0,portrait.width,portrait.height);pc.strokeStyle='#6a99a133';pc.setLineDash([4,8]);for(const f of [65,102,139]){pc.beginPath();pc.arc(200,145,f,0,TAU);pc.stroke()}pc.setLineDash([]);pc.strokeStyle='#82a3a733';pc.beginPath();pc.moveTo(20,145);pc.lineTo(380,145);pc.moveTo(200,10);pc.lineTo(200,285);pc.stroke();planet(pc,p,200,145,p.kind==='saturn'?79:100,state.glow[state.selected],220,state.tints[state.selected]);}
function requestDraw(){if(ctx&&!raf&&visible&&!document.hidden)raf=requestAnimationFrame(frame)}
function frame(t){raf=0;if(!visible||document.hidden)return;const delta=last?Math.min(.1,(t-last)/1000):0;last=t;if(state.playing){state.days+=delta*24*state.speed;dirty=true}if(dirty&&(t-drawn>28||!state.playing)){draw();dirty=false;drawn=t}if(state.playing||dirty)requestDraw()}
function invalidate(){dirty=true;requestDraw()}
function select(i){state.selected=mod(i,PLANETS.length);const p=PLANETS[state.selected];$('planetName').textContent=p.name;$('detailcode').textContent='OBJECT / '+p.name.toUpperCase();$('typeTag').textContent=p.type.toUpperCase();$('index').textContent=String(state.selected+1).padStart(2,'0')+' / 08';$('description').textContent=p.desc;$('diameter').textContent=p.diameter.toLocaleString('en-US')+' km';$('period').textContent=p.period>=1000?(p.period/365.25).toFixed(1)+' yr':p.period+' Earth days';$('distance').textContent=p.distance+' AU';$('gravity').textContent=p.gravity+' m/s²';$('atmosphere').textContent=p.air;$('atmos').value=state.glow[state.selected];$('atmosOut').value=state.glow[state.selected]+'%';$('atmosTint').value=state.tints[state.selected];$('planets').querySelectorAll('button').forEach((b,j)=>b.setAttribute('aria-pressed',String(j===state.selected)));$('liveStatus').textContent=p.name+' selected. '+p.desc;portraitDraw();invalidate()}
function syncPlay(){$('play').setAttribute('aria-pressed',String(state.playing));$('play').textContent=state.playing?'Ⅱ Pause orbit':'▶ Resume orbit'}
function togglePlay(){state.playing=!state.playing;last=0;syncPlay();invalidate()}
function cameraReset(){state.yaw=-.33;state.tilt=.49;state.zoom=1;state.focus=false;$('focus').setAttribute('aria-pressed','false');invalidate()}
function zoom(d){state.zoom=clamp(state.zoom+d,.7,2.6);invalidate()}
function interact(ev){const r=canvas.getBoundingClientRect(),x=ev.clientX-r.left,y=ev.clientY-r.top;let best=-1,m=Infinity;positions.forEach(o=>{const d=Math.hypot(x-o.x,y-o.y);if(d<=Math.max(22,o.r+9)&&d<m){best=o.i;m=d}});if(best>=0)select(best)}
PLANETS.forEach((p,i)=>{const b=document.createElement('button');b.type='button';b.setAttribute('aria-pressed','false');b.innerHTML='<span class="planetdot" aria-hidden="true"></span><span></span>';b.firstElementChild.style.setProperty('--color',p.color);b.lastElementChild.textContent=p.name;b.onclick=()=>select(i);$('planets').append(b)});
$('play').onclick=togglePlay;$('speed').oninput=e=>{state.speed=Number(e.target.value);$('speedOut').value=state.speed.toFixed(1)+'×';};$('labels').onclick=()=>{state.labels=!state.labels;$('labels').setAttribute('aria-pressed',String(state.labels));invalidate()};
$('focus').onclick=()=>{state.focus=!state.focus;$('focus').setAttribute('aria-pressed',String(state.focus));state.zoom=state.focus?1.65:1;invalidate()};
$('zoomIn').onclick=()=>zoom(.18);$('zoomOut').onclick=()=>zoom(-.18);$('resetCamera').onclick=cameraReset;
$('atmos').oninput=e=>{state.glow[state.selected]=Number(e.target.value);$('atmosOut').value=e.target.value+'%';portraitDraw();invalidate()};$('atmosTint').onchange=e=>{state.tints[state.selected]=e.target.value;portraitDraw();invalidate()};$('resetAtmos').onclick=()=>{state.glow[state.selected]=100;state.tints[state.selected]='natural';$('atmos').value=100;$('atmosOut').value='100%';$('atmosTint').value='natural';portraitDraw();invalidate()};
canvas.addEventListener('pointerdown',e=>{drag={id:e.pointerId,x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY,moved:false};canvas.setPointerCapture(e.pointerId)});
canvas.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.hypot(e.clientX-drag.sx,e.clientY-drag.sy)>5)drag.moved=true;if(drag.moved){state.yaw+=dx*.012;state.tilt=clamp(state.tilt+dy*.004,.16,1.35);invalidate()}drag.x=e.clientX;drag.y=e.clientY});
canvas.addEventListener('pointerup',e=>{if(drag&&!drag.moved)interact(e);drag=null});canvas.addEventListener('pointercancel',()=>drag=null);canvas.addEventListener('lostpointercapture',()=>drag=null);
canvas.addEventListener('keydown',e=>{const k=e.key;if(k==='ArrowLeft')select(state.selected-1);else if(k==='ArrowRight')select(state.selected+1);else if(k==='ArrowUp'){state.tilt=clamp(state.tilt+.1,.16,1.35);invalidate()}else if(k==='ArrowDown'){state.tilt=clamp(state.tilt-.1,.16,1.35);invalidate()}else if(k==='+'||k==='=')zoom(.18);else if(k==='-')zoom(-.18);else if(k==='Home')cameraReset();else if(k===' ')togglePlay();else return;e.preventDefault()});
document.addEventListener('visibilitychange',()=>{last=0;if(!document.hidden)invalidate()});if('IntersectionObserver'in window)new IntersectionObserver(e=>{visible=e[0].isIntersecting;last=0;if(visible)invalidate()}).observe(canvas);
if(reduce.addEventListener)reduce.addEventListener('change',e=>{state.playing=!e.matches;syncPlay();invalidate()});
if('ResizeObserver'in window)new ResizeObserver(resize).observe(canvas);else window.addEventListener('resize',resize);
syncPlay();select(2);resize();
})()
