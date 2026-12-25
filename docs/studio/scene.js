"use strict";
(function(root,factory){const api=factory();if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.StudioRoom=api;})(typeof window!=="undefined"?window:globalThis,()=>{
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),sub=(a,b)=>a.map((v,i)=>v-b[i]),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],norm=a=>{const d=Math.hypot(...a)||1;return a.map(v=>v/d)},col=s=>[0,2,4].map(i=>parseInt(s.slice(i,i+2),16)/255);
// Synth faces inward from the left desk wing; the center is a clear seating bay.
const SYNTH={x:-3.30,y:1.23,z:.02,angle:Math.PI/2};
const transformSynth=(x,y,z)=>[SYNTH.x+(x+2)*Math.cos(SYNTH.angle)+(z-1.55)*Math.sin(SYNTH.angle),y,SYNTH.z-(x+2)*Math.sin(SYNTH.angle)+(z-1.55)*Math.cos(SYNTH.angle)];
const A={computer:[-.58,2.22,.16],lamp:[2.77,2.36,-.98],radio:[3.28,1.36,-.3],gallery:[1.67,1.84,-.14],synth:transformSynth(-2,1.39,1.79),greg:[-2.13,1.54,.43],orbital:[1.40,3.93,-3.08],odysseus:[2.76,.70,.74],globe:[2.03,1.60,.70],firehouse:[-1.86,1.25,1.23],winterwindow:[-3.75,3.42,-2.77]};
function camera(az=0,el=0,zoom=1,aspect=1.7,desk=false){
  const blend=typeof desk==="number"?clamp(desk,0,1):desk?1:0,eye=[.08+Math.sin(az)*.42,2.25-.05*blend,4.58-1.48*blend],target=[-.18+(aspect<1?.22:0)+Math.sin(az)*4.7,1.85+(aspect<1?.12:0)+el*4.3,-1.20];
  const forward=norm(sub(target,eye)),right=norm(cross(forward,[0,1,0])),up=cross(right,forward);
  return {eye,forward,right,up,f:1.86*zoom*Math.min(1,aspect/.92),aspect};
}
function project(p,c){const d=sub(p,c.eye),z=dot(d,c.forward);if(z<=.1)return null;return [(.5+dot(d,c.right)*c.f/(z*c.aspect*.2e1)),(.5-dot(d,c.up)*c.f/(z*2)),z]}
// Motion uses a bounded adaptive render buffer; pausing motion restores
// high-resolution still rendering without increasing continuous GPU load.
function resolution({quality="auto",motion=true,width,height,dpr=1,autoCap=1.4,cinemaCap=1.3,interacting=false}){
 width=Math.max(1,width);height=Math.max(1,height);const phone=width<760,still=!motion&&!interacting;
 const cap=quality==="eco"?.70:quality==="high"?(still?2.1:1.85):quality==="cinematic"?(still?2.0:Math.min(cinemaCap,phone?1.3:1.4)):(still?2.0:Math.min(autoCap,phone?1.4:1.18));
 const max=quality==="cinematic"?2048:3072,pixels=quality==="cinematic"?2400000:3200000;
 const request=Math.max(dpr,still&&quality!=="eco"?(quality==="cinematic"?1.45:1.25):1);
 const scale=Math.min(request,cap,max/Math.max(width,height),Math.sqrt(pixels/(width*height)));
 return {width:Math.max(1,Math.floor(width*scale)),height:Math.max(1,Math.floor(height*scale)),scale};
}
function mesh(){
const data=[];
function vertex(p,n,c,mode,uv){data.push(...p,...n,...c,mode,...uv)}
function tri(p,q,r,n,c,mode=0,uv=[[0,0],[1,0],[1,1]]){vertex(p,n,c,mode,uv[0]);vertex(q,n,c,mode,uv[1]);vertex(r,n,c,mode,uv[2])}
function quad(p,q,r,s,n,c,mode=0){tri(p,q,r,n,c,mode,[[0,0],[1,0],[1,1]]);tri(p,r,s,n,c,mode,[[0,0],[1,1],[0,1]])}
function box(x,y,z,w,h,d,color,mode=0,rot=0){let c=col(color),cs=Math.cos(rot),sn=Math.sin(rot),vs=[[-w/2,-h/2,-d/2],[w/2,-h/2,-d/2],[w/2,h/2,-d/2],[-w/2,h/2,-d/2],[-w/2,-h/2,d/2],[w/2,-h/2,d/2],[w/2,h/2,d/2],[-w/2,h/2,d/2]].map(([a,b,k])=>[x+a*cs+k*sn,y+b,z-a*sn+k*cs]);for(const [ids,n]of [[[4,5,6,7],[0,0,1]],[[1,0,3,2],[0,0,-1]],[[0,4,7,3],[-1,0,0]],[[5,1,2,6],[1,0,0]],[[7,6,2,3],[0,1,0]],[[0,1,5,4],[0,-1,0]]]){const nn=[n[0]*cs+n[2]*sn,n[1],-n[0]*sn+n[2]*cs];quad(...ids.map(i=>vs[i]),nn,c,mode)}}
function cylinder(x,y,z,r0,r1,h,color,mode=0,axis="y",segments=24){const c=col(color),point=(r,a,b)=>{const p=[r*Math.cos(a),b,r*Math.sin(a)];return axis==="z"?[x+p[0],y+p[2],z+p[1]]:axis==="x"?[x+p[1],y+p[0],z+p[2]]:[x+p[0],y+p[1],z+p[2]]},normal=(a,b=0)=>axis==="z"?[Math.cos(a),Math.sin(a),b]:axis==="x"?[b,Math.cos(a),Math.sin(a)]:[Math.cos(a),b,Math.sin(a)];let bottom=point(0,0,-h/2),top=point(0,0,h/2);for(let i=0;i<segments;i++){const a=i*Math.PI*2/segments,b=(i+1)*Math.PI*2/segments;const p=point(r0,a,-h/2),q=point(r0,b,-h/2),t=point(r1,b,h/2),s=point(r1,a,h/2);quad(p,q,t,s,norm(normal((a+b)/2,(r0-r1)/Math.max(.01,h))),c,mode);tri(bottom,q,p,axis==="z"?[0,0,-1]:axis==="x"?[-1,0,0]:[0,-1,0],c,mode);tri(top,s,t,axis==="z"?[0,0,1]:axis==="x"?[1,0,0]:[0,1,0],c,mode)}}
function front(x,y,z,w,h,mode){quad([x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z],[0,0,1],[1,1,1],mode)}
function shadow(x,z,w,d){for(let i=0;i<3;i++)box(x,.021+i*.001,z,w*(1-i*.14),.001,d*(1-i*.14),["2e332e","292f29","252923"][i]);}
function LED(x,y,z,color="8ed4a2",mode=3){box(x,y,z,.065,.04,.025,color,mode)}
// An original seated-view workstation. All visible objects are actual meshes.
// City is independently generated first so the transparent window overlays it.
// Optional cinematic sky dome backdrop. Ordinary modes discard the plane.
front(0,34,-83,260,130,18);
const city=typeof window!=="undefined"?window.StudioCity:(typeof require==="function"?require("./city.js"):null);
city?.build({box:(x,y,z,w,h,d,c,m,r)=>box(x,-5.5+(y+5.5)*.74,z,w,h*.74,d,c,m,r),cylinder:(x,y,z,r0,r1,h,c,m,a,n)=>cylinder(x,-5.5+(y+5.5)*.74,z,r0,r1,h*.74,c,m,a,n),front});
// Floating vehicles are real 3D bodies translated independently in the vertex shader.
for(let i=0;i<7;i++){const x=-8+i*2.63,y=1.7+((i*7)%5)*.62,z=-10-i*3.5;box(x,y,z,.65,.14,.25,"25384f",15);box(x,y+.02,z+.145,.54,.035,.025,i%2?"b8e4fa":"f2be85",15);}

// Beveled hardware boxes: rounded faces, accurate vertex normals.
function bevel(x,y,z,w,h,d,r,color,mode=6){
 const half=[w/2,h/2,d/2],rr=Math.min(r,...half.map(v=>v*.8)),inner=half.map(v=>v-rr),c=col(color);
 const detailed=rr>.028&&Math.max(w,h,d)>.58;
 const stops=i=>detailed?[-half[i],-inner[i]-rr*.50,-inner[i],inner[i],inner[i]+rr*.50,half[i]]:[-half[i],-inner[i],inner[i],half[i]];
 for(let axis=0;axis<3;axis++)for(let sg of [-1,1]){
  let u=(axis+1)%3,v=(axis+2)%3,us=stops(u),vs=stops(v),steps=us.length-1;
  function point(i,j){const raw=[0,0,0];raw[axis]=sg*half[axis];raw[u]=us[i];raw[v]=vs[j];const center=raw.map((n,k)=>clamp(n,-inner[k],inner[k])),normal=norm(sub(raw,center)),p=center.map((n,k)=>n+normal[k]*rr+[x,y,z][k]);return [p,normal,[i/steps,j/steps]]}
  function face(q){for(let [p,n,uv] of q)vertex(p,n,c,mode,uv)}
  for(let i=0;i<steps;i++)for(let j=0;j<steps;j++){const p=point(i,j),q=point(i+1,j),t=point(i+1,j+1),b=point(i,j+1);face([p,q,t,p,t,b]);}
 }
}
function beam(a,b,width,depth,color,mode=6){const d=norm(sub(b,a)),side=[-d[1]*width/2,d[0]*width/2,0],z=[0,0,depth/2],c=col(color),mk=(p,s,k)=>p.map((v,i)=>v+side[i]*s+z[i]*k),vs=[mk(a,-1,-1),mk(b,-1,-1),mk(b,1,-1),mk(a,1,-1),mk(a,-1,1),mk(b,-1,1),mk(b,1,1),mk(a,1,1)];for(const ids of [[0,1,2,3],[4,7,6,5],[0,4,5,1],[3,2,6,7],[0,3,7,4],[1,5,6,2]]){const [p,q,r,t]=ids.map(i=>vs[i]);quad(p,q,r,t,norm(cross(sub(q,p),sub(r,p))),c,mode)}}
function glassScreen(x,y,z,w,h){const n=28,c=[1,1,1];function p(i,j){let u=i/n*2-1,v=j/n*2-1;let X=u*Math.sqrt(1-v*v*.13),Y=v*Math.sqrt(1-u*u*.13),b=.06*(1-X*X*.5-Y*Y*.5);return [[x+X*w/2,y+Y*h/2,z+b],norm([X*.18,Y*.21,1]),[i/n,j/n]]}
function emit(arr){arr.forEach(([p,n,uv])=>vertex(p,n,c,4,uv))}
for(let i=0;i<n;i++)for(let j=0;j<n;j++){let a=p(i,j),b=p(i+1,j),c=p(i+1,j+1),d=p(i,j+1);emit([a,b,c,a,c,d])}}
// A quiet celestial map outside the panoramic glass, a visual doorway to
// Decorative skyline constellation. Star positions are fictional and driven by original geometry.
const constellation=[[-1.67,5.08],[-1.18,5.57],[-.66,5.40],[-.24,5.73],[.20,5.34],[-.02,4.93],[-.74,4.87],[-1.13,4.61]];
const zStars=-7.8;
for(const [i,j]of [[0,1],[1,2],[2,3],[2,4],[4,5],[5,6],[6,7],[6,2]])beam([...constellation[i],zStars],[...constellation[j],zStars],.014,.006,"72adc8",3);
for(const [i,[x,y]]of constellation.entries()){
 const size=i===2?.088:.044;
 box(x,y,zStars,size,size,.014,i===2?"fff2c4":"c3e9ff",3,Math.PI/4);
 if(i===2){box(x,y,zStars+.012,.22,.014,.008,"cee7f7",3);box(x,y,zStars+.012,.014,.22,.008,"cee7f7",3)}
}


// Vast panoramic glass, structural mullions and overhead lighting.
front(0,4.7,-3.16,14.8,9.7,14);
for(let x of [-6.9,-2.85,2.85,6.9]){beam([x-.36,.38,-3.02],[x+.33,8.25,-3.02],.12,.19,"333e4a",6);beam([x-.30,.50,-2.90],[x+.39,8.12,-2.90],.024,.04,"72a2c4",3)}
box(0,.37,-3.00,14.9,.24,.24,"303a46",6);box(0,.52,-2.85,14.8,.055,.10,"789dc0",3);box(0,8.25,-3.03,15.2,.22,.30,"262e38",6);box(0,8.11,-2.83,15.2,.05,.065,"b5ceef",3);
// No unsupported diagonal brace: every mullion meets the sill and header.
// Ceiling and side graphite frame. Rear wall omitted for camera.
box(0,9.85,-1.0,14.8,.25,4.0,"252d37",6);box(-7.4,4.7,0,.36,9.7,6.5,"262f3a",6);box(7.4,4.7,0,.36,9.7,6.5,"262f3a",6);
// Room sidewalls get inset titanium panels and recessed light rails.
// No panel or leg intrudes into the central seating bay.
for(const sign of [-1,1]){
  const x=sign*7.19,inner=sign*7.11;
  for(let j=0;j<4;j++){
    const z=-2.4+j*1.62;
    box(x,2.56,z,.11,4.56,1.53,"1c2631",16);
    box(inner,2.56,z+.77,.036,4.48,.026,"576778",6);
    box(inner,.31,z,.04,.045,1.44,"456078",6);
  }
  box(inner,3.90,0,.05,.035,6.4,"4f9fca",3);
  box(inner,1.17,0,.05,.023,6.4,"b38a59",3);
  for(let j=0;j<7;j++)box(inner,2.55+j*.075,-2.4,.05,.024,.81,"35404d",6);
}
box(0,-.11,.0,15.0,.22,8.4,"28323c",16);
for(let i=0;i<8;i++)box(-6.8+i*1.9,.012,.25,.015,.006,7.2,"586877",6);
// Titanium desk with smoked glass mat, lit edges and cable tracks.
bevel(0,.98,-.20,8.75,.28,3.16,.09,"39424e",16);
bevel(0,1.13,-.20,8.67,.045,3.10,.012,"262d38",16);
box(0,1.124,1.371,8.54,.028,.025,"80bfe7",3);box(0,.85,1.325,8.43,.065,.035,"5c6876",6);
bevel(-.38,1.159,.75,3.25,.022,1.19,.008,"151f2b",16);
box(-.38,1.174,1.34,3.17,.01,.02,"78c9ed",3);box(-1.98,1.174,.75,.018,.008,1.19,"78c9ed",3);box(1.22,1.174,.75,.018,.008,1.19,"78c9ed",3);
for(let x of [-3.78,3.72])for(let z of [-1.48,1.15])bevel(x,.43,z,.23,.85,.23,.035,"303946",6);
box(0,.67,-1.52,8.04,.15,.16,"394552",6);
box(0,.85,-1.51,8.18,.10,.21,"151f2a",16);
for(let x of [-3.73,3.73]){bevel(x,.055,-.15,.50,.09,2.72,.035,"333e49",6);box(x,.105,-.15,.22,.01,2.38,"405f73",16);}

// Custom futuristic CRT. Beveled graphite case, brushed titanium face and curved phosphor glass.
bevel(-.58,2.01,-.83,2.35,1.78,1.72,.16,"343c47",16);
bevel(-.58,2.03,.045,2.40,1.82,.24,.14,"777d87",6);
bevel(-.58,2.17,.192,2.15,1.45,.13,.12,"252c35",6);
bevel(-.58,2.17,.266,1.97,1.28,.085,.085,"101a25",16);glassScreen(-.58,2.17,.323,1.93,1.23);
bevel(-.58,1.17,-.64,1.70,.13,1.14,.035,"424d55",16);
for(let i=0;i<11;i++)box(-1.49+i*.077,1.405,.187,.027,.145,.032,"151b21");
for(let i=0;i<5;i++)box(.04+i*.049,1.40,.188,.036,.015,.032,"151b21");
cylinder(.43,1.41,.209,.111,.111,.048,"141920",6,"z",32);
cylinder(.43,1.41,.241,.087,.087,.024,"f3a85c",3,"z",32);
cylinder(.43,1.41,.259,.065,.065,.015,"293039",6,"z",32);
box(.43,1.437,.271,.017,.074,.01,"ffd69a",3);
front(-.33,1.404,.179,.44,.105,5); 
for(let i=0;i<9;i++)box(-1.753,1.65+i*.078,-.83,.015,.037,1.03,"151a22");
for(const px of [-1.65,.49])for(const py of [1.27,2.80])cylinder(px,py,.193,.027,.027,.018,"343c46",6,"z",10);
// Tapered keycaps have real chamfers and a slightly inset upper surface.
function keycap(x,y,z,w,d,h,color){
 const cuts=(a,b,k)=>[[-a+k,-b],[a-k,-b],[a,-b+k],[a,b-k],[a-k,b],[-a+k,b],[-a,b-k],[-a,-b+k]];
 const lower=cuts(w/2,d/2,.012).map(([a,b])=>[x+a,y-h/2,z+b]),upper=cuts(w*.39,d*.39,.010).map(([a,b])=>[x+a,y+h/2,z+b]);
 const c=col(color),top=c.map(v=>Math.min(1,v*1.15+.014));
 for(let i=0;i<8;i++){const j=(i+1)%8,p=lower[i],q=lower[j],r=upper[j],t=upper[i],raw=norm(cross(sub(t,p),sub(q,p)));quad(p,q,r,t,raw,c,6);tri([x,y+h/2,z],upper[i],upper[j],[0,1,0],top,6);}
}
// Individually modeled mechanical keyboard, dark keycaps, amber accent and light rail.
bevel(-.42,1.229,.74,2.26,.155,.81,.07,"5f6773",6);
bevel(-.42,1.31,.74,2.19,.035,.75,.025,"151c26",16);
for(let r=0;r<5;r++)for(let k=0;k<15;k++){if(r===4&&k>=4&&k<=10)continue;const xx=-1.42+k*.141,zz=.44+r*.144;keycap(xx,1.357,zz,.122,.119,.084,r===0?"465469":(k===14&&r===2?"d8a45b":"333c4a"));if(r===4&&(k+r)%3===0)box(xx-.028,1.399,zz-.024,.025,.004,.010,"a8cbe8",3)}
box(-.44,1.356,1.015,.97,.076,.115,"4d5661",6);box(-.42,1.19,1.155,2.20,.014,.015,"a8d8ef",3);
bevel(.99,1.21,.89,.30,.095,.49,.07,"3d4b59",6);box(.99,1.264,.8,.022,.018,.12,"86c8f5",3);
// Real readable key legends, texture-mapped to the individual keycaps.
const legends=["1234567890-+=<>","QWERTYUIOP[];/#","ASDFGHJKL;\\'<>?","ZXCVBNM,./?-=<>"];
function keyLegend(x,z,ch){
 const code="ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-+=<>[];'/#,.? \\".indexOf(ch);
 if(code<0)return;
 const u=(code%8)/16,v=.50+(7-Math.floor(code/8))/16,du=1/16,dv=1/16;
 const p=[x-.047,1.401,z+.044],q=[x+.047,1.401,z+.044],r=[x+.047,1.401,z-.044],t=[x-.047,1.401,z-.044],n=[0,1,0],c=[1,1,1];
 tri(p,q,r,n,c,17,[[u,v],[u+du,v],[u+du,v+dv]]);tri(p,r,t,n,c,17,[[u,v],[u+du,v+dv],[u,v+dv]]);
}
for(let row=0;row<4;row++)for(let k=0;k<15;k++)keyLegend(-1.42+k*.141,.44+row*.144,legends[row][k]||" ");
// Greg the Oracle: original Dataman-inspired charcoal/teal housing, yellow
// round function keys, hexagonal operators, rectangular numeric keys.
const gregStart=data.length;
bevel(-2.00,1.215,.60,.72,.15,.92,.055,"343434",6);
bevel(-2.00,1.31,.285,.60,.050,.22,.018,"131c1c",16);
box(-2.00,1.341,.285,.49,.007,.15,"07150c",16);
for(let i=0;i<5;i++)box(-2.12+i*.05,1.345,.285,.026,.004,.023,"71df90",3);
bevel(-2,1.302,.69,.63,.022,.58,.014,"5799a2",6);
for(let side of [-1,1])for(let i=0;i<5;i++)box(-2+side*.36,1.23,.47+i*.062,.045,.06,.045,"373b40",6);
for(let r=0;r<6;r++)for(let k=0;k<4;k++){
 const xx=-2.23+k*.154,zz=.44+r*.091;
 if(k===3&&r<5)cylinder(xx,1.336,zz,.055,.055,.048,"ffca00",0,"y",6);
 else if(r<2)cylinder(xx,1.336,zz,.040,.04,.052,"ffcb00",0,"y",20);
 else bevel(xx,1.336,zz,.116,.051,.073,.007,"ffca00",0);
}
// Tilt toward the viewer; rotate normals with the same transform.
for(let i=gregStart;i<data.length;i+=12){const t=.52,cy=Math.cos(t),sy=Math.sin(t),yy=data[i+1]-1.24,zz=data[i+2]-.60,ny=data[i+4],nz=data[i+5];data[i]=data[i]-.13;data[i+1]=1.47+yy*cy-zz*sy;data[i+2]=.43+yy*sy+zz*cy;data[i+4]=ny*cy-nz*sy;data[i+5]=ny*sy+nz*cy;}
const synthStart=data.length;
// Side-facing synthesizer. Detailed black keybed, illuminated controls and recessed display.
bevel(-2.00,1.23,1.55,2.21,.22,1.02,.08,"333b49",6);
bevel(-2.00,1.36,1.34,2.13,.035,.53,.02,"1b2532",16);
for(let k=0;k<21;k++)box(-3.00+k*.10,1.395,1.78,.092,.048,.53,"b8c1cb",6);
for(let k=0;k<20;k++)if([0,1,3,4,5].includes(k%7))bevel(-2.95+k*.10,1.45,1.625,.062,.075,.34,.008,"181e28",16);
for(let k=0;k<10;k++){cylinder(-2.92+k*.19,1.43,1.14,.064,.055,.13,"353f4d",6,"y",16);box(-2.92+k*.19,1.5,1.14,.012,.013,.075,"a1b6cf",3)}
for(let k=0;k<12;k++)bevel(-2.93+k*.165,1.39,1.38,.106,.04,.083,.012,["eead58","a291ee","85cce9"][k%3],3);
// Inset display, control labels and brass side trim.
bevel(-2,1.405,1.02,.76,.055,.16,.017,"101d24",16);
box(-2,1.437,1.02,.65,.008,.105,"315a63",3);
for(let i=0;i<13;i++)box(-2.29+i*.047,1.444,1.02,.022,.005,.035+(i%4)*.013,"b8e3de",3);
for(let x of [-3.067,-.933])box(x,1.27,1.55,.017,.13,.91,"a08050",6);
for(let i=synthStart;i<data.length;i+=12){
 const p=transformSynth(data[i],data[i+1],data[i+2]),nx=data[i+3],nz=data[i+5];
 data[i]=p[0];data[i+1]=p[1];data[i+2]=p[2];
 data[i+3]=nx*Math.cos(SYNTH.angle)+nz*Math.sin(SYNTH.angle);
 data[i+5]=-nx*Math.sin(SYNTH.angle)+nz*Math.cos(SYNTH.angle);
}
// Floating AUREL hologram display, base and illuminated rings.
cylinder(1.69,1.20,-.19,.56,.52,.15,"303b46",6,"y",48);cylinder(1.69,1.285,-.19,.50,.50,.052,"bb8552",6,"y",48);cylinder(1.69,1.321,-.19,.46,.46,.032,"ffb65c",3,"y",48);cylinder(1.69,1.347,-.19,.38,.38,.025,"263641",16,"y",48);cylinder(1.69,1.368,-.19,.30,.30,.016,"d79a54",3,"y",48);
for(let i=0;i<27;i++){const a=i*2.39996,rad=.10+((i*19)%13)*.022,z=-.19+Math.sin(a)*rad,x=1.69+Math.cos(a)*rad,y=1.40+((i*29)%37)/72;box(x,y,z,.013,.023,.013,i%3?"da9860":"ffe5a0",3);}
// Lamp, ambient radio, vented development machine and plant.
cylinder(2.78,1.19,-.98,.30,.27,.09,"47525e",6);cylinder(2.78,1.77,-.98,.043,.043,1.11,"66727c",6);
cylinder(2.78,2.31,-.98,.32,.17,.32,"4b5561",6,"y",64);cylinder(2.78,2.15,-.98,.30,.30,.026,"d8a56d",6,"y",32);
cylinder(2.78,2.132,-.98,.285,.285,.012,"ffe0a4",9,"y",32);
cylinder(2.78,2.485,-.98,.17,.17,.025,"73818a",6,"y",32);
cylinder(2.78,2.515,-.98,.06,.055,.043,"303845",6,"y",20);
bevel(3.28,1.40,-.15,1.13,.43,.55,.055,"59616a",6);bevel(3.28,1.40,.145,1.08,.39,.035,.012,"303b44",16);for(let i=0;i<15;i++)box(2.79+i*.026,1.40,.17,.010,.25,.012,"76818d",6);box(3.50,1.48,.19,.32,.11,.015,"caa268",3);for(let x of [3.4,3.65])cylinder(x,1.335,.19,.06,.06,.035,"222b33",6,"z",20);
bevel(2.83,.55,.57,1.75,.76,1.39,.06,"394653",16);bevel(2.83,.55,1.285,1.66,.68,.07,.03,"4e5d66",6);
front(2.83,.73,1.34,1.43,.25,10);for(let x of [2.17,2.32,2.47,2.62])LED(x,.42,1.35,x===2.62?"e1a65c":"80d6b8");for(let i=0;i<9;i++)box(3.0+i*.053,.37,1.345,.018,.19,.01,"202a32");
// A small sculptural plant stays behind the instrument, outside its keybed.
cylinder(-3.94,1.35,-1.37,.20,.26,.38,"555b60",6,"y",28);
cylinder(-3.94,1.55,-1.37,.255,.255,.045,"242f31",16);
for(let i=0;i<11;i++){
 const a=i*2.39996,cs=Math.cos(a),sn=Math.sin(a),len=.34+((i*7)%5)*.075,ht=.36+((i*3)%7)*.072;
 const point=(t,side)=>[-3.94+cs*len*t-sn*side*.105*Math.sin(t*Math.PI),1.55+ht*Math.sin(t*2.1),-1.37+sn*len*t+cs*side*.105*Math.sin(t*Math.PI)];
 for(let k=0;k<7;k++){const u=k/7,v=(k+1)/7,p=point(u,-1),q=point(v,-1),r=point(v,1),t=point(u,1),n=norm([-cs*.7,1,-sn*.7]);quad(p,q,r,t,n,col(i%2?"214641":"456b55"),0)}
}
// The seasonal exhibits are small physical objects, not new floating menus.
// A handmade snow globe: brass collar, snow bed, model cottage and tiny firs.
// Transparent shell is rendered after the opaque contents and uses Fresnel-like
// highlights rather than pretending to simulate refraction.
const G={x:2.03,z:.70,y:1.57,r:.285};
cylinder(G.x,1.184,G.z,.30,.30,.085,"554331",6,"y",32);
cylinder(G.x,1.235,G.z,.297,.255,.055,"af8b50",6,"y",32);
cylinder(G.x,1.270,G.z,.253,.253,.021,"e3c88e",6,"y",32);
cylinder(G.x,1.289,G.z,.23,.231,.018,"c1d8dc",0,"y",28);
box(G.x-.075,1.36,G.z,.13,.14,.13,"8c6453",6);
const cottage=G.x-.075;
beam([cottage-.08,1.422,G.z],[cottage,1.487,G.z],.021,.16,"d8e0e0",0);
beam([cottage,1.487,G.z],[cottage+.08,1.422,G.z],.021,.16,"c4d6da",0);
box(cottage-.026,1.368,G.z+.066,.03,.043,.008,"ffd596",3);
box(cottage+.033,1.385,G.z+.066,.028,.032,.008,"ffd596",3);
box(cottage+.035,1.465,G.z-.032,.027,.055,.026,"67504c",6);
for(const [dx,dz,scale]of [[.09,.005,.89],[.15,-.105,.72],[-.15,-.10,.68]]){
 const x=G.x+dx,z=G.z+dz;
 cylinder(x,1.32,z,.012,.012,.052,"714d39",0,"y",8);
 for(let k=0;k<3;k++)cylinder(x,1.354+k*.034*scale,z,(.052-k*.012)*scale,.002,.069*scale,"436a64",0,"y",12);
}
for(let i=0;i<14;i++){const a=i*2.39996,r=.15+((i*7)%5)*.015,y=1.42+((i*13)%18)*.015;if(Math.hypot(r,y-G.y)<G.r*.86)box(G.x+Math.cos(a)*r,y,G.z+Math.sin(a)*r,.012,.012,.012,"e1f0f2",3);}

// A compact hand-held console rests in front of Greg, on the left wing.
// The tiny screen shows a stylized house and a warm status lamp; the real
// keyboard/touch puzzle loads only when the physical device is selected.
const handheldStart=data.length,H={x:-2.06,y:1.32,z:1.08};
bevel(H.x,H.y,H.z,.69,.092,.36,.036,"454d51",6);
bevel(H.x,H.y+.050,H.z,.65,.025,.31,.018,"202a30",16);
bevel(H.x,H.y+.065,H.z,.37,.018,.265,.009,"152f32",6);
box(H.x,H.y+.077,H.z,.33,.008,.225,"243c40",0);
box(H.x,H.y+.083,H.z-.010,.152,.006,.12,"bf7b50",3);
box(H.x,H.y+.087,H.z+.015,.065,.006,.06,"203839",0);
for(const dx of [-.047,.047])box(H.x+dx,H.y+.087,H.z-.04,.025,.006,.035,"f2d094",3);
box(H.x-.222,H.y+.075,H.z,.035,.025,.105,"8c989e",6);
box(H.x-.222,H.y+.075,H.z,.105,.025,.035,"8c989e",6);
for(const [dx,dz,c]of [[.223,-.027,"d3a966"],[.268,.031,"779eb4"]])cylinder(H.x+dx,H.y+.076,H.z+dz,.032,.032,.022,c,6,"y",12);
box(H.x-.28,H.y+.067,H.z-.12,.020,.006,.026,"8be4cf",3);
for(let i=handheldStart;i<data.length;i+=12){
 const t=.55,cy=Math.cos(t),sy=Math.sin(t),yy=data[i+1]-H.y,zz=data[i+2]-H.z,ny=data[i+4],nz=data[i+5];
 data[i+1]=H.y+yy*cy-zz*sy;data[i+2]=H.z+yy*sy+zz*cy;data[i+4]=ny*cy-nz*sy;data[i+5]=ny*sy+nz*cy;
}

// Flush metal fasteners, panel seams and cable guide. Physical shape is readable in close-up.
for(let x of [-3.92,3.92])for(let z of [-1.53,1.18]){
 cylinder(x,1.157,z,.039,.039,.012,"83919d",6,"y",12);
 box(x,1.165,z,.043,.004,.009,"151a20",6);
}
box(-.58,1.168,-1.33,1.78,.012,.045,"0c1620",6);
box(-.58,1.179,-1.33,1.67,.006,.008,"538092",3);
// Small frosted patch in the actual glazing, and front-lit spherical glass.
// Both are low-cost procedural transparency; no external texture is loaded.
front(-3.75,3.42,-2.77,1.16,1.03,20);
const glassColor=col("abc9da"),ring=12,segments=28;
function globePoint(i,j){let phi=Math.PI*i/ring,theta=2*Math.PI*j/segments,n=[Math.sin(phi)*Math.cos(theta),Math.cos(phi),Math.sin(phi)*Math.sin(theta)];return [[G.x+G.r*n[0],G.y+G.r*n[1],G.z+G.r*n[2]],n,[j/segments,i/ring]]}
for(let i=0;i<ring;i++)for(let j=0;j<segments;j++){let a=globePoint(i,j),b=globePoint(i+1,j),c=globePoint(i+1,j+1),d=globePoint(i,j+1);for(let [p,n,uv]of [a,b,c,a,c,d])vertex(p,n,glassColor,19,uv)}
return new Float32Array(data)
}
const VERT=`precision mediump float;attribute vec3 aP,aN,aC;attribute float aM;attribute vec2 aUV;uniform vec3 uEye,uForward,uRight,uUp;uniform float uF,uAspect,uHolo,uSpin,uTime;varying vec3 vP,vN,vC;varying float vM;varying vec2 vUV;void main(){vec3 pos=aP,n=aN;if(uHolo>.5){float c=cos(uSpin),s=sin(uSpin);pos=vec3(aP.x*c+aP.z*s,aP.y,-aP.x*s+aP.z*c)+vec3(1.69,1.99,-.19);n=vec3(aN.x*c+aN.z*s,aN.y,-aN.x*s+aN.z*c);}if(aM>14.5&&aM<15.5)pos.x+=sin(uTime*.15+aP.z*.15)*7.;vec3 p=pos-uEye;float d=dot(p,uForward);gl_Position=vec4(dot(p,uRight)*uF/uAspect,dot(p,uUp)*uF,1.002002*d-.2002002,d);vP=pos;vN=n;vC=aC;vM=aM;vUV=aUV;}`;
const FRAG=`precision mediump float;varying vec3 vP,vN,vC;varying float vM;varying vec2 vUV;uniform float uLamp,uPower,uRoom,uTime;uniform sampler2D uAtlas;uniform vec3 uEye;
float hash(vec2 p){return fract(sin(dot(p,vec2(17.37,47.19)))*4375.1);}
vec2 footprint(vec2 p){
#ifdef STUDIO_AA
 return max(fwidth(p),vec2(.005));
#else
 return vec2(.035);
#endif
}
float detailWeight(vec2 p){vec2 fw=footprint(p);return 1.-smoothstep(.16,.75,max(fw.x,fw.y));}
float contact(vec2 p,vec2 center,vec2 halfSize){vec2 d=max(abs(p-center)-halfSize,vec2(0.));return exp(-dot(d,d)*28.);}
void main(){if(vM>17.5&&vM<18.5)discard;if(vM>13.5&&vM<14.5){vec2 uv=vUV;vec2 rainUV=vec2(uv.x*156.+uv.y*.18,uv.y*24.+uTime*.95);vec2 cell=floor(rainUV);vec2 f=fract(rainUV);float r=hash(cell);vec2 rainFoot=footprint(rainUV);float fade=detailWeight(rainUV);
float line=(1.-smoothstep(.017,.055+min(.08,rainFoot.x*.5),abs(f.x-.5)))*smoothstep(.16,.26,f.y)*(1.-smoothstep(.65,.91,f.y))*step(.67,r)*fade;float drops=(1.-smoothstep(.026,.075,length(vec2((f.x-.5)*.65,(f.y-.30)*1.4))))*step(.94,r)*fade;float reflection=pow(max(0.,1.-abs(uv.x-.14)*7.),2.)*.05+pow(max(0.,1.-abs(uv.x-.74)*9.),2.)*.045;float band=exp(-pow((uv.y-.30+.025*sin(uv.x*16.+uTime*.11))/.055,2.))*.09+exp(-pow((uv.y-.62+.03*sin(uv.x*9.-uTime*.08))/.045,2.))*.055;float glint=pow(max(0.,1.-abs(uv.x-.42)*22.),4.)*.024;
gl_FragColor=vec4(mix(vec3(.36,.53,.77),vec3(.72,.86,1.),clamp(line+drops,0.,1.)),.014+line*.28+drops*.40+reflection+band*.72+glint);return;}
// Seasonal exhibit materials: transparent glass and a feathered ice patch.
if(vM>18.5&&vM<19.5){vec3 n=normalize(vN),v=normalize(uEye-vP);float f=dot(n,v);if(f<=0.)discard;
 float rim=pow(1.-f,2.6);float shine=pow(max(dot(reflect(-normalize(vec3(-.62,.85,.65)),n),v),0.),40.);
 gl_FragColor=vec4(vec3(.69,.86,.96)+shine*.22,.055+.78*rim+.36*shine);return;}
if(vM>19.5&&vM<20.5){vec2 p=vUV*2.-1.;float edge=1.-smoothstep(.72,1.,max(abs(p.x),abs(p.y)));if(edge<.01)discard;
 vec2 q=vUV*48.;vec2 f=fract(q)-.5;float grain=hash(floor(q));float veins=(1.-smoothstep(.025,.08,min(abs(f.x-f.y),abs(f.x+f.y))))*step(.52,grain)*detailWeight(q);
 float inner=smoothstep(.0,.83,length(p));float alpha=edge*(.29+.35*inner+veins*.15);
 gl_FragColor=vec4(vec3(.68,.85,.94)+veins*.05,alpha);return;}
if(vP.z< -3.35){vec3 n=normalize(vN);float key=max(dot(n,normalize(vec3(.25,1.5,1.0))),0.);vec3 color=vC*(.48+.17*key);if(vM>11.5&&vM<12.5){
 float h=abs(n.x)>.5?vP.z:vP.x;
 float building=hash(vec2(floor(vP.z*.35),floor(h*.24)));
 float style=hash(floor(vC.rg*255.+.5));float horizontal=mix(2.0,3.4,style),vertical=mix(2.55,3.6,1.-style);
 vec2 cell=vec2(h*horizontal,vP.y*vertical);
 vec2 p=fract(cell);vec2 id=floor(cell)+floor(vP.z*.38);
 vec2 soft=min(footprint(cell)*.50,vec2(.22));float detailed=detailWeight(cell);
 float win=smoothstep(.11-soft.x,.16+soft.x,p.x)*(1.-smoothstep(.82-soft.x,.87+soft.x,p.x))*smoothstep(.13-soft.y,.18+soft.y,p.y)*(1.-smoothstep(.80-soft.y,.86+soft.y,p.y));
 win=mix(.42,win,detailed);
 float mullion=1.-.42*(1.-smoothstep(.017,.04+soft.x,abs(p.x-.49)))*detailed;
 float halo=smoothstep(.01,.10,p.x)*(1.-smoothstep(.87,.98,p.x))*smoothstep(.03,.13,p.y)*(1.-smoothstep(.86,.96,p.y));
 float rand=hash(id);float floorActivity=hash(vec2(floor(cell.y*.5),floor(vP.z*.41)+floor(h*.21)));float lit=step(mix(.46,.70,floorActivity),rand);float light=mix(.29,lit*(.12+.88*rand),detailed);float hue=hash(id+vec2(5.,17.));
 vec3 tint=mix(vec3(.35,.65,1.),vec3(1.,.74,.43),step(.57,hue));tint=mix(tint,vec3(.54,.38,.86),step(.94,hue));tint=mix(vec3(.59,.66,.77),tint,detailed);
 float interior=.42+.58*smoothstep(.06,.4,p.y);float blinds=.94+.06*sin(p.y*14.+rand*6.)*detailed;
 float columns=.70+.30*smoothstep(.06,.14,abs(fract(h*.52)-.5));
 float floors=.76+.24*smoothstep(.04,.12,abs(fract(cell.y*.25)-.5));
 vec3 reflection=vec3(.055,.096,.19)*(.5+.5*sin(h*.61+vP.y*.09+building*6.));
 color=vC*(.22+.24*key)*columns*floors+win*(reflection+light*tint*interior*blinds*mullion*.86)+halo*light*tint*.065;
 }
if(vM>2.5&&vM<3.5)color=vC*.82+.16;if(vM>12.5&&vM<13.5)color=vC*.90+.06;if(vM>14.5&&vM<15.5)color=vC*1.18;float fog=1.-exp(-max(0.,-vP.z-6.)*.026);vec3 haze=mix(vec3(.045,.09,.19),vec3(.19,.13,.29),smoothstep(-2.,16.,vP.y));color=mix(color,haze,fog*.88);gl_FragColor=vec4(pow(max(color,vec3(0.)),vec3(.83)),1.);return;}
vec3 n=normalize(vN),v=normalize(uEye-vP);float key=max(dot(n,normalize(vec3(.25,1.5,1.0))),0.);float rim=max(dot(n,normalize(vec3(.30,.9,-1.))),0.);vec3 color=vC*(.12+.44*key+.14*rim)*uRoom; color+=vC*vec3(.17,.43,.93)*(.13+.42*rim);
float violet=max(dot(n,normalize(vec3(-.9,.5,-.45))),0.);
color+=vC*vec3(.28,.08,.58)*violet*.35*uRoom;
vec3 lv=vec3(2.78,2.15,-.98)-vP;float ld=length(lv);float lamp=uLamp*max(dot(n,normalize(lv)),.10)/(1.+.70*ld*ld);color+=vC*vec3(1.0,.57,.22)*lamp*2.0;
vec3 hv=vec3(1.69,1.38,-.19)-vP;float hg=max(dot(n,normalize(hv)),.08)/(1.+2.0*dot(hv,hv));color+=vC*vec3(1.,.61,.22)*hg*.88;
vec3 sv=vec3(-.58,2.17,.48)-vP;float glow=max(dot(n,normalize(sv)),.08)/(1.+1.4*dot(sv,sv));color+=vC*vec3(.20,.77,.98)*glow*(.45+.60*uPower);
if(vM>.5&&vM<1.5){float grain=.985+.015*sin(vP.z*35.+sin(vP.x*6.)*2.)*detailWeight(vP.xz*5.);color*=grain;}
if(vM>2.5&&vM<3.5)color=vC*.82+.16;
if(vM>3.5&&vM<4.5){vec2 uv=vec2(vUV.x*.5,vUV.y*.5);vec3 screen=texture2D(uAtlas,uv).rgb;float edge=pow(max(0.,1.-max(abs(vUV.x-.5),abs(vUV.y-.5))*1.6),.27);float stripe=exp(-35.*abs(vUV.x+.18*vUV.y-.78));float flick=.984+.016*sin(vUV.y*270.-uTime*6.);color=screen*edge*flick+vec3(.13,.22,.40)*stripe*.36+vec3(.04,.07,.11)*pow(1.-max(dot(n,v),0.),2.);}
if(vM>4.5&&vM<5.5)color=texture2D(uAtlas,vec2(.50+vUV.x*.5,vUV.y*.5)).rgb*(.7+.26*key);
if((vM>5.5&&vM<6.5)||vM>15.5){float spec=pow(max(dot(reflect(-normalize(vec3(.3,1.5,.8)),n),v),0.),26.);float blue=pow(max(dot(reflect(-normalize(vec3(-.45,.7,-1.)),n),v),0.),14.);float amber=pow(max(dot(reflect(-normalize(vec3(.8,.2,-.3)),n),v),0.),22.);float grainAxis=mix(vP.y,vP.z,abs(n.y));
float brush=.987+.010*sin(grainAxis*92.+sin(vP.x*7.)*2.)*detailWeight(vec2(grainAxis*14.,vP.x))+.006*sin(grainAxis*185.)*detailWeight(vec2(grainAxis*30.,vP.x));
float scratch=pow(max(0.,sin(grainAxis*39.+sin(vP.x*4.)*.3)),16.)*.009;
brush+=scratch;vec3 reflected=reflect(-v,n);
float pane=exp(-pow((reflected.x+.28)/.13,2.))*smoothstep(-.75,-.15,reflected.z);
float rimLight=pow(1.-max(dot(n,v),0.),3.);
color=color*brush+vec3(.32,.38,.50)*spec*.80+vec3(.11,.30,.66)*blue*.70+vec3(.62,.32,.10)*amber*.52;
color+=vec3(.09,.20,.34)*pane*(.26+.74*rimLight);
if(vM>15.5&&n.y>.65&&vP.y>1.08&&vP.y<1.23){float hot=exp(-pow((vP.x-1.68)/.27,2.)-pow((vP.z+.04)/.68,2.));float cool=exp(-pow((vP.x+.58)/.70,4.)-pow((vP.z-.44)/.84,2.));float deskShadow=max(contact(vP.xz,vec2(-.58,-.68),vec2(1.12,.70)),contact(vP.xz,vec2(-.42,.75),vec2(1.10,.40)));
deskShadow=max(deskShadow,contact(vP.xz,vec2(-3.30,.02),vec2(.52,1.12)));
deskShadow=max(deskShadow,contact(vP.xz,vec2(-2.13,.43),vec2(.32,.42)));
deskShadow=max(deskShadow,contact(vP.xz,vec2(1.69,-.19),vec2(.47,.43)));
deskShadow=max(deskShadow,contact(vP.xz,vec2(2.03,.70),vec2(.25,.25)));
deskShadow=max(deskShadow,contact(vP.xz,vec2(-2.06,1.08),vec2(.32,.17)));
float strip=exp(-pow((vP.z-1.29)/.085,2.))*.13;
color*=1.-deskShadow*.58;
float warmPool=exp(-pow((vP.x-2.78)/.70,2.)-pow((vP.z+.98)/.78,2.))*uLamp;
color+=vec3(.44,.20,.055)*hot*(.96+.04*sin(vP.z*40.))+vec3(.035,.17,.34)*cool*.8+vec3(.03,.10,.23)*strip+vec3(.17,.075,.018)*warmPool;} }
if(vM>6.5&&vM<7.5)color=vC*.9+vec3(.035,.06,.08)*vUV.y;
if(vM>7.5&&vM<8.5)color=texture2D(uAtlas,vec2(vUV.x*.5,.50+vUV.y*.5)).rgb;
if(vM>8.5&&vM<9.5)color=mix(vC*.22,vC*1.14,uLamp);
if(vM>9.5&&vM<10.5)color=texture2D(uAtlas,vec2(.5+vUV.x*.5,.5+vUV.y*.5)).rgb;
if(vM>10.5&&vM<11.5){float e=pow(1.-max(dot(n,v),0.),2.5);float hot=pow(max(dot(reflect(-normalize(vec3(.75,1.2,.7)),n),v),0.),24.);color=vC*(.21+.55*key+e*.75)+vec3(.95,.68,.36)*hot+vec3(.35,.23,.1)*pow(max(dot(reflect(-normalize(vec3(-.8,.9,.5)),n),v),0.),8.);}
if(vM>12.5&&vM<13.5)color=vC*.90+.06;
if(vM>14.5&&vM<15.5)color=vC*1.18;

if(vM>16.5&&vM<17.5)color=texture2D(uAtlas,vUV).rgb*(.66+.34*key)+vec3(.012,.020,.040)*rim;
color*=.90+.10*smoothstep(0.,1.2,vP.y);
gl_FragColor=vec4(pow(max(color,vec3(0.)),vec3(.88)),1.);}`;
function makeAtlas(power,orbital=false,phase=0){
const c=document.createElement("canvas");c.width=c.height=1024;const x=c.getContext("2d");
// Canvas y is flipped at upload, so bottom two quadrants are CRT + poster.
const gr=x.createRadialGradient(256,760,30,256,760,350);gr.addColorStop(0,power?"#143745":"#122b36");gr.addColorStop(1,"#060b11");x.fillStyle=gr;x.fillRect(0,512,512,512);
if(power){x.fillStyle="#b7eaff";x.font="bold 52px monospace";x.fillText("JXSH",42,640);x.font="24px monospace";x.fillText("STUDIO SYSTEMS",42,684);if(orbital){x.strokeStyle="#8aac87";for(let i=0;i<4;i++){x.beginPath();x.ellipse(256,806,45+i*45,24+i*24,-.2,0,Math.PI*2);x.stroke()}x.fillStyle="#eac385";x.beginPath();x.arc(260,804,20,0,7);x.fill();x.fillStyle="#bbe1ae";x.beginPath();x.arc(256+126*Math.cos(phase),806+72*Math.sin(phase),11,0,7);x.fill()}else{x.font="22px monospace";x.fillText("PORTFOLIO WORKSTATION",42,750);x.fillText("> READY",42,806);x.fillText("▣ PRESS TO ENTER",42,910)}}
else{x.strokeStyle="#3b6a86";x.lineWidth=3;x.strokeRect(32,550,448,435);x.fillStyle="#91c8e2";x.save();x.strokeStyle="#b4ecff";x.shadowColor="#72d6ff";x.shadowBlur=20;x.lineWidth=12;x.lineCap="square";x.lineJoin="miter";x.beginPath();x.moveTo(104,722);x.lineTo(150,722);x.lineTo(150,773);x.lineTo(101,773);x.lineTo(87,759);x.moveTo(180,722);x.lineTo(237,773);x.moveTo(237,722);x.lineTo(180,773);x.moveTo(324,722);x.lineTo(267,722);x.lineTo(267,747);x.lineTo(324,747);x.lineTo(324,773);x.lineTo(267,773);x.moveTo(354,722);x.lineTo(354,773);x.moveTo(413,722);x.lineTo(413,773);x.moveTo(354,747);x.lineTo(413,747);x.stroke();x.restore();x.font="24px monospace";x.fillText("● STANDBY",156,919)}
for(let y=512;y<1024;y+=8){x.fillStyle="#00000024";x.fillRect(0,y,512,2)}
// Tiny printed equipment plate in the previously unused quadrant.
x.fillStyle="#545b65";x.fillRect(512,512,512,512);x.fillStyle="#111c25";x.fillRect(535,552,466,430);
x.strokeStyle="#89949d";x.lineWidth=5;x.strokeRect(535,552,466,430);
x.save();x.translate(558,590);x.scale(1,3.1);x.fillStyle="#bdd1d8";x.font="bold 39px monospace";x.fillText("JXSH  /  2089",0,53);x.fillStyle="#8eafbf";x.font="19px monospace";x.fillText("PHOSPHOR DISPLAY",0,96);x.restore();
x.fillStyle="#394653";x.fillRect(0,0,512,512);x.fillStyle="#c9dae5";x.font="bold 35px monospace";x.textAlign="center";x.textBaseline="middle";[..."ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-+=<>[];'/#,.? \\"].forEach((ch,i)=>x.fillText(ch,(i%8)*64+32,Math.floor(i/8)*64+32));x.textAlign="start";x.textBaseline="alphabetic";x.fillStyle="#152821";x.fillRect(512,0,512,512);x.fillStyle="#c1d4aa";x.font="bold 48px monospace";x.fillText("PROJECT",540,210);x.fillText("ODYSSEUS",540,275);x.font="bold 28px monospace";x.fillText("UNDER DEVELOPMENT",540,360);return c;
}
// One captured pointer owns the gesture. Once the dead zone is crossed, it
// remains a drag even if the pointer returns to its original position.
function bindPointerControls(canvas,{onMove,onTap,onDragStart,onDragEnd,onHover,onLeave}){
 let drag=null;
 const distance=(e,d)=>Math.hypot(e.clientX-d.sx,e.clientY-d.sy);
 canvas.addEventListener("pointerdown",e=>{
  if(drag||e.isPrimary===false||(e.button!==0&&e.pointerType==="mouse"))return;
  try{canvas.setPointerCapture(e.pointerId)}catch{return}
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY,moved:false};
 });
 canvas.addEventListener("pointermove",e=>{
  if(!drag){if(e.isPrimary!==false)onHover(e);return}
  if(e.pointerId!==drag.id)return;
  if(!drag.moved){if(distance(e,drag)<7)return;drag.moved=true;onDragStart()}
  onMove(e.clientX-drag.x,e.clientY-drag.y);
  drag.x=e.clientX;drag.y=e.clientY;
 });
 canvas.addEventListener("pointerup",e=>{
  if(!drag||e.pointerId!==drag.id)return;
  const completed=drag;drag=null;
  if(completed.moved)onDragEnd();
  else if(distance(e,completed)<7)onTap(e);
 });
 const cancel=e=>{
  if(!drag||e.pointerId!==drag.id)return;
  const moved=drag.moved;drag=null;if(moved)onDragEnd();
 };
 canvas.addEventListener("pointercancel",cancel);
 canvas.addEventListener("lostpointercapture",cancel);
 canvas.addEventListener("pointerleave",onLeave);
}
function create(canvas,stage,options={}){
let gl=null,program=null,baseProgram=null,cinemaProgram=null,cinema=null,texture=null,raf=0,timer=0,alive=true,visible=true,dirty=true,az=0,el=0,zoom=1,desk=false,lamp=true,roomLevel=1,power=false,orbit=false;let lastCamera,staticBuf,holoBuf,holoCount=0,holoForm="entangle",holoMaterial="copper",quality="auto",motion=!matchMedia("(prefers-reduced-motion: reduce)").matches,suspended=false,blend=0,lastFrame=0,lastTexture=0,angle=.4,sceneTime=0,autoCap=stage.clientWidth<760?1.4:1.18,slowFrames=0,focusAz=null,cinemaCap=stage.clientWidth<760?1.3:1.4,cinemaSlow=0,autoDelay=58,cinemaDelay=115,lastMirror=-Infinity,mirrorKey="",aa=false,highp=false,interacting=false;const sizeData=mesh();const pins=options.pins||{};
function shader(type,s){const sh=gl.createShader(type);gl.shaderSource(sh,s);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS)){const err=gl.getShaderInfoLog(sh);gl.deleteShader(sh);throw Error(err)}return sh}
function linkProgram(vs,fs){const p=gl.createProgram();let v=null,f=null;try{v=shader(gl.VERTEX_SHADER,vs);f=shader(gl.FRAGMENT_SHADER,fs);gl.attachShader(p,v);gl.attachShader(p,f);gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));return p}catch(e){gl.deleteProgram(p);throw e}finally{if(v)gl.deleteShader(v);if(f)gl.deleteShader(f)}}
function roomProgram(vs,fs){
 const prefix=aa?"#extension GL_OES_standard_derivatives : enable\n#define STUDIO_AA 1\n":"";
 return linkProgram(vs,prefix+fs);
}
function make(){gl=canvas.getContext("webgl",{alpha:true,antialias:true,premultipliedAlpha:false,powerPreference:"low-power"});if(!gl)throw Error("WebGL unavailable");aa=!!gl.getExtension("OES_standard_derivatives");highp=!!gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER,gl.HIGH_FLOAT)?.precision;
 const vs=highp?VERT.replace("precision mediump float;","precision highp float;"):VERT,fs=highp?FRAG.replace("precision mediump float;","precision highp float;"):FRAG;
 try{baseProgram=program=roomProgram(vs,fs)}catch(err){if(!aa)throw err;aa=false;baseProgram=program=roomProgram(vs,fs)}
 cinemaProgram=null;cinema=null;gl.useProgram(program);staticBuf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,staticBuf);gl.bufferData(gl.ARRAY_BUFFER,sizeData,gl.STATIC_DRAW);holoBuf=gl.createBuffer();uploadHolo();bind(staticBuf);
texture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,texture);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);upload();gl.enable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.clearColor(0,0,0,0);stage.classList.add("live");resize();
}
function bind(buffer){gl.bindBuffer(gl.ARRAY_BUFFER,buffer);for(const [name,n,offset]of [["aP",3,0],["aN",3,3],["aC",3,6],["aM",1,9],["aUV",2,10]]){const l=gl.getAttribLocation(program,name);if(l<0)continue;gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,gl.FLOAT,false,48,offset*4)}}
function uploadHolo(){if(!gl||!holoBuf||!window.AurelGeometry)return;const m=window.AurelGeometry.mesh(holoForm,56,12),c=col({chrome:"a8d5c8",copper:"e7b078",violet:"ad89e0",obsidian:"718179"}[holoMaterial]),v=[];for(const i of m.indices){const scale=.33;v.push(m.positions[i*3]*scale,m.positions[i*3+1]*scale,m.positions[i*3+2]*scale,m.normals[i*3],m.normals[i*3+1],m.normals[i*3+2],...c,11,0,0)}gl.bindBuffer(gl.ARRAY_BUFFER,holoBuf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.STATIC_DRAW);holoCount=v.length/12;invalidate()}
function upload(){if(!gl||!texture)return;gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,texture);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,makeAtlas(power,orbit,lastTexture/1900));gl.generateMipmap(gl.TEXTURE_2D);invalidate()}
function setU(n,v){const p=gl.getUniformLocation(program,n);if(Array.isArray(v))gl.uniform3fv(p,v);else gl.uniform1f(p,v)}
function releaseCinema(){lastMirror=-Infinity;mirrorKey="";if(cinema){cinema.dispose();cinema=null}if(cinemaProgram){gl.deleteProgram(cinemaProgram);cinemaProgram=null}program=baseProgram;gl.activeTexture(gl.TEXTURE0);}
function cinemaFailed(e){console.warn("Studio cinematic fallback:",e.message);releaseCinema();quality="auto";stage.dataset.quality=quality;options.onQualityFallback?.();}
function prepareCinema(){if(cinema)return;const engine=window.StudioCinema;if(!engine)throw Error("Cinematic module unavailable");cinemaProgram=roomProgram(engine.enhanceVertex(VERT),engine.enhanceFragment(FRAG));cinema=engine.create(gl,shader,staticBuf,sizeData.length/12);}
function setQuality(v){if(!["eco","auto","high","cinematic"].includes(v)||!gl)return quality;if(v!=="cinematic"&&cinema)releaseCinema();quality=v;if(v==="cinematic"){cinemaCap=stage.clientWidth<760?1.3:1.4;cinemaSlow=0;cinemaDelay=115;lastFrame=0}else if(v==="auto"){autoCap=stage.clientWidth<760?1.4:1.18;slowFrames=0;autoDelay=58;lastFrame=0}stage.dataset.quality=v;resize();return quality}
function resize(){if(!gl)return;const size=resolution({quality,motion,width:stage.clientWidth,height:stage.clientHeight,dpr:devicePixelRatio||1,autoCap,cinemaCap,interacting});
 const changed=canvas.width!==size.width||canvas.height!==size.height;
 if(changed){canvas.width=size.width;canvas.height=size.height;}
 if(quality==="cinematic"){try{prepareCinema();cinema.resize(canvas.width,canvas.height);if(changed){lastMirror=-Infinity;mirrorKey=""}}catch(e){cinemaFailed(e);resize();return}}
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,canvas.width,canvas.height);invalidate()}

function renderScene(c,mirror=false,target=null){
 gl.useProgram(program);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,texture);gl.uniform1i(gl.getUniformLocation(program,"uAtlas"),0);
 setU("uEye",c.eye);setU("uForward",c.forward);setU("uRight",c.right);setU("uUp",c.up);setU("uF",c.f);setU("uAspect",c.aspect);setU("uLamp",lamp?1:0);setU("uPower",power?1:0);setU("uRoom",roomLevel);setU("uTime",sceneTime);
 if(cinema&&target)cinema.uniforms(program,mirror,target);
 setU("uHolo",0);bind(staticBuf);gl.drawArrays(gl.TRIANGLES,0,sizeData.length/12);
 if(holoCount){bind(holoBuf);setU("uHolo",1);setU("uSpin",angle);gl.drawArrays(gl.TRIANGLES,0,holoCount);setU("uHolo",0)}
}
function render(c,now){
 if(quality==="cinematic"&&cinema){try{program=cinemaProgram;
 const key=[...c.eye,...c.forward,c.f,c.aspect,lamp,roomLevel,power,orbit,holoForm,holoMaterial,canvas.width,canvas.height].join("|");
 if(key!==mirrorKey||(motion&&now-lastMirror>380)){renderScene(c,true,cinema.beginMirror());lastMirror=now;mirrorKey=key;}
 renderScene(c,false,cinema.beginMain());cinema.finish(canvas.width,canvas.height);return}catch(e){cinemaFailed(e);resize();}}
 program=baseProgram;gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,canvas.width,canvas.height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);renderScene(c);
}
function draw(now=performance.now()){raf=0;if(!alive||!visible||suspended||document.hidden||!gl)return;let raw=lastFrame?now-lastFrame:50;
if(quality==="cinematic"&&motion&&lastFrame&&raw>Math.max(260,cinemaDelay*2)&&raw<6000){if(++cinemaSlow>=3){cinemaDelay=Math.min(190,cinemaDelay+25);const next=Math.max(stage.clientWidth<760?.96:.84,cinemaCap*.88);cinemaSlow=0;if(next<cinemaCap-.02){cinemaCap=next;resize()}}}else if(quality==="cinematic"&&raw<cinemaDelay+65){cinemaSlow=Math.max(0,cinemaSlow-1)}
if(quality==="auto"&&motion&&lastFrame&&raw>Math.max(155,autoDelay*2)&&raw<4500){if(++slowFrames>=3){autoDelay=Math.min(155,autoDelay+18);const next=Math.max(stage.clientWidth<760?1.0:.84,autoCap*.90);slowFrames=0;if(next<autoCap-.02){autoCap=next;resize()}}}else if(raw<autoDelay+60)slowFrames=Math.max(0,slowFrames-1);
let delta=Math.min(110,Math.max(0,raw));lastFrame=now;dirty=false;if(focusAz!==null){az=motion?az+(focusAz-az)*.20:focusAz;if(Math.abs(focusAz-az)<.006){az=focusAz;focusAz=null;}}if(motion){angle+=delta*.00075;sceneTime+=delta*.001;blend+=(Number(desk)-blend)*.15;if(Math.abs(blend-Number(desk))<.005)blend=Number(desk);if(power&&orbit&&now-lastTexture>1000){lastTexture=now;upload()}}else blend=Number(desk);let c=camera(az,el,zoom,canvas.width/canvas.height,blend);lastCamera=c;render(c,now);
for(const [key,el]of Object.entries(pins)){const q=project(A[key],c);if(!q||q[0]<.045||q[0]>.955||q[1]<.055||q[1]>.92)el.hidden=true;else{el.hidden=false;el.style.left=(q[0]*100)+"%";el.style.top=(q[1]*100)+"%"}}
if(motion&&!timer)timer=setTimeout(()=>{timer=0;schedule()},quality==="cinematic"?cinemaDelay:quality==="high"?36:quality==="eco"?95:autoDelay);
}
function schedule(){if(!raf&&visible&&!suspended&&gl&&!document.hidden)raf=requestAnimationFrame(draw)}function invalidate(){dirty=true;if(timer){clearTimeout(timer);timer=0}schedule()}
function move(dx,dy=0){focusAz=null;az=clamp(az+dx,-.80,.80);el=clamp(el+dy,-.43,.58);invalidate()}
function zoomBy(d){zoom=clamp(zoom+d,.80,1.35);invalidate()}
function reset(){focusAz=null;az=0;el=0;zoom=1;desk=false;invalidate()}
function setDesk(on){focusAz=null;desk=!!on;zoom=1;invalidate()}
function focusInstrument(){desk=false;zoom=stage.clientWidth<760?1.24:1.08;el=-.12;focusAz=-.62;invalidate()}
function hoverAt(e){if(!lastCamera)return;const r=canvas.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;let key=null,best=50;for(const [k,p] of Object.entries({...A,computer:[-.58,2.17,.38]})){const q=project(p,lastCamera);if(!q)continue;let d=Math.hypot(q[0]*r.width-x,q[1]*r.height-y);if(d<best){best=d;key=k}}for(const [k,p]of Object.entries(pins))p.classList.toggle("nearby",k===key);canvas.style.cursor=key?"pointer":"grab"}
function tapAt(e){if(!lastCamera)return;const rect=canvas.getBoundingClientRect(),x=e.clientX-rect.left,y=e.clientY-rect.top;let nearest=null,best=55;const points={...A,computer:[-.58,2.17,.38],power:[.43,1.41,.28]};for(const [key,point]of Object.entries(points)){const q=project(point,lastCamera);if(!q)continue;const d=Math.hypot(q[0]*rect.width-x,q[1]*rect.height-y);if(d<best){best=d;nearest=key==="power"?"computer":key}}if(nearest)options.onObject?.(nearest)}
bindPointerControls(canvas,{
 onMove:(dx,dy)=>move(-dx*.006,dy*.005),onTap:tapAt,onHover:hoverAt,
 onDragStart:()=>{interacting=true;if(!motion)resize()},
 onDragEnd:()=>{interacting=false;if(!motion)resize()},
 onLeave:()=>{Object.values(pins).forEach(p=>p.classList.remove("nearby"));canvas.style.cursor="grab"}
});
canvas.addEventListener("keydown",e=>{const fn={"ArrowLeft":()=>move(-.10),"ArrowRight":()=>move(.10),"ArrowUp":()=>move(0,.07),"ArrowDown":()=>move(0,-.07),"+":()=>zoomBy(.1),"=":()=>zoomBy(.1),"-":()=>zoomBy(-.1),"Home":reset}[e.key];if(fn){e.preventDefault();fn()}});
const fail=()=>{alive=false;cinema=null;cinemaProgram=null;baseProgram=null;gl=null;stage.classList.remove("live");options.onFallback?.()};canvas.addEventListener("webglcontextlost",e=>{e.preventDefault();fail()});canvas.addEventListener("webglcontextrestored",()=>{try{alive=true;make();options.onRestore?.()}catch{fail()}});
if("ResizeObserver"in window)new ResizeObserver(resize).observe(stage);else window.addEventListener("resize",resize);if("IntersectionObserver"in window)new IntersectionObserver(e=>{visible=e[0].isIntersecting;invalidate()}).observe(stage);document.addEventListener("visibilitychange",invalidate);
if(new URLSearchParams(location.search).get("static")==="1")fail();else try{make()}catch(e){console.warn("Studio static fallback:",e.message);fail()}
return {get ready(){return !!gl},move,zoomBy,reset,setDesk,focusInstrument,setLamp:v=>{lamp=!!v;invalidate()},setRoom:v=>{roomLevel=clamp(Number(v)||1,.3,1.3);invalidate()},setPower:v=>{power=!!v;upload()},setOrbital:v=>{orbit=!!v;upload()},setQuality,setMotion:v=>{motion=!!v;lastFrame=0;resize()},setSuspended:v=>{suspended=!!v;if(v&&timer){clearTimeout(timer);timer=0}if(!v)invalidate()},setHoloForm:v=>{if(["entangle","threshold","resonance"].includes(v)){holoForm=v;uploadHolo()}},setHoloMaterial:v=>{if(["chrome","copper","violet","obsidian"].includes(v)){holoMaterial=v;uploadHolo()}},getProjection:()=>lastCamera};
}
return {mesh,camera,project,create,anchors:A,transformSynth,resolution,bindPointerControls};
});
