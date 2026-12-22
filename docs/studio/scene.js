"use strict";
(function(root,factory){const api=factory();if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.StudioRoom=api;})(typeof window!=="undefined"?window:globalThis,()=>{
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),sub=(a,b)=>a.map((v,i)=>v-b[i]),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],norm=a=>{const d=Math.hypot(...a)||1;return a.map(v=>v/d)},col=s=>[0,2,4].map(i=>parseInt(s.slice(i,i+2),16)/255);
const A={computer:[-.58,2.22,.16],lamp:[2.77,2.36,-.98],radio:[3.28,1.36,-.3],gallery:[1.67,1.84,-.14],synth:[-1.55,1.35,1.99],greg:[-2.13,1.54,.43],orbital:[1.40,3.93,-3.08],odysseus:[2.76,.70,.74]};
function camera(az=0,el=0,zoom=1,aspect=1.7,desk=false){
  const blend=typeof desk==="number"?clamp(desk,0,1):desk?1:0,eye=[.08+Math.sin(az)*.42,2.25-.05*blend,4.45-1.48*blend],target=[-.18+(aspect<1?.22:0)+Math.sin(az)*4.7,1.85+(aspect<1?.12:0)+el*4.3,-1.20];
  const forward=norm(sub(target,eye)),right=norm(cross(forward,[0,1,0])),up=cross(right,forward);
  return {eye,forward,right,up,f:1.86*zoom*Math.min(1,aspect/.92),aspect};
}
function project(p,c){const d=sub(p,c.eye),z=dot(d,c.forward);if(z<=.1)return null;return [(.5+dot(d,c.right)*c.f/(z*c.aspect*.2e1)),(.5-dot(d,c.up)*c.f/(z*2)),z]}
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
const city=typeof window!=="undefined"?window.StudioCity:(typeof require==="function"?require("./city.js"):null);
city?.build({box:(x,y,z,w,h,d,c,m,r)=>box(x,-5.5+(y+5.5)*.74,z,w,h*.74,d,c,m,r),cylinder:(x,y,z,r0,r1,h,c,m,a,n)=>cylinder(x,-5.5+(y+5.5)*.74,z,r0,r1,h*.74,c,m,a,n),front});
// Floating vehicles are real 3D bodies translated independently in the vertex shader.
for(let i=0;i<7;i++){const x=-8+i*2.63,y=1.7+((i*7)%5)*.62,z=-10-i*3.5;box(x,y,z,.65,.14,.25,"25384f",15);box(x,y+.02,z+.145,.54,.035,.025,i%2?"b8e4fa":"f2be85",15);}

// Beveled hardware boxes: rounded faces, accurate vertex normals.
function bevel(x,y,z,w,h,d,r,color,mode=6){
 const half=[w/2,h/2,d/2],rr=Math.min(r,...half.map(v=>v*.8)),inner=half.map(v=>v-rr),c=col(color);
 for(let axis=0;axis<3;axis++)for(let sg of [-1,1]){
  let u=(axis+1)%3,v=(axis+2)%3,us=[-half[u],-inner[u],inner[u],half[u]],vs=[-half[v],-inner[v],inner[v],half[v]];
  function point(i,j){const raw=[0,0,0];raw[axis]=sg*half[axis];raw[u]=us[i];raw[v]=vs[j];const center=raw.map((n,k)=>clamp(n,-inner[k],inner[k])),normal=norm(sub(raw,center)),p=center.map((n,k)=>n+normal[k]*rr+[x,y,z][k]);return [p,normal,[i/3,j/3]]}
  function face(q){for(let [p,n,uv] of q)vertex(p,n,c,mode,uv)}
  for(let i=0;i<3;i++)for(let j=0;j<3;j++){const p=point(i,j),q=point(i+1,j),t=point(i+1,j+1),b=point(i,j+1);face([p,q,t,p,t,b]);}
 }
}
function beam(a,b,width,depth,color,mode=6){const d=norm(sub(b,a)),side=[-d[1]*width/2,d[0]*width/2,0],z=[0,0,depth/2],c=col(color),mk=(p,s,k)=>p.map((v,i)=>v+side[i]*s+z[i]*k),vs=[mk(a,-1,-1),mk(b,-1,-1),mk(b,1,-1),mk(a,1,-1),mk(a,-1,1),mk(b,-1,1),mk(b,1,1),mk(a,1,1)];for(const ids of [[0,1,2,3],[4,7,6,5],[0,4,5,1],[3,2,6,7],[0,3,7,4],[1,5,6,2]]){const [p,q,r,t]=ids.map(i=>vs[i]);quad(p,q,r,t,norm(cross(sub(q,p),sub(r,p))),c,mode)}}
function glassScreen(x,y,z,w,h){const n=20,c=[1,1,1];function p(i,j){let u=i/n*2-1,v=j/n*2-1;let X=u*Math.sqrt(1-v*v*.13),Y=v*Math.sqrt(1-u*u*.13),b=.06*(1-X*X*.5-Y*Y*.5);return [[x+X*w/2,y+Y*h/2,z+b],norm([X*.18,Y*.21,1]),[i/n,j/n]]}
function emit(arr){arr.forEach(([p,n,uv])=>vertex(p,n,c,4,uv))}
for(let i=0;i<n;i++)for(let j=0;j<n;j++){let a=p(i,j),b=p(i+1,j),c=p(i+1,j+1),d=p(i,j+1);emit([a,b,c,a,c,d])}}
// Vast panoramic glass, structural mullions and overhead lighting.
front(0,4.7,-3.16,14.8,9.7,14);
for(let x of [-6.9,-2.85,2.85,6.9]){beam([x-.42,-.30,-3.02],[x+.45,9.56,-3.02],.12,.19,"333e4a",6);beam([x-.36,-.30,-2.9],[x+.51,9.56,-2.9],.024,.04,"72a2c4",3)}
box(0,.37,-3.00,14.9,.24,.24,"303a46",6);box(0,.52,-2.85,14.8,.055,.10,"789dc0",3);box(0,8.25,-3.03,15.2,.22,.30,"262e38",6);box(0,8.11,-2.83,15.2,.05,.065,"b5ceef",3);
beam([-7,1.13,-2.80],[-3.90,5.50,-2.80],.18,.28,"303946",6);
beam([-6.9,1.36,-2.66],[-3.8,5.57,-2.66],.027,.06,"a9c7e3",3);
// Ceiling and side graphite frame. Rear wall omitted for camera.
box(0,9.85,-1.0,14.8,.25,4.0,"252d37",6);box(-7.4,4.7,0,.36,9.7,6.5,"262f3a",6);box(7.4,4.7,0,.36,9.7,6.5,"262f3a",6);
box(0,-.11,.0,15.0,.22,8.4,"28323c",16);
for(let i=0;i<8;i++)box(-6.8+i*1.9,.012,.25,.015,.006,7.2,"586877",6);
// Titanium desk with smoked glass mat, lit edges and cable tracks.
bevel(0,.98,-.20,8.75,.28,3.16,.09,"39424e",16);
bevel(0,1.13,-.20,8.67,.045,3.10,.012,"222b35",16);
box(0,1.124,1.371,8.54,.028,.025,"80bfe7",3);box(0,.85,1.325,8.43,.065,.035,"5c6876",6);
bevel(-.38,1.159,.75,3.25,.022,1.19,.008,"151f2b",16);
box(-.38,1.174,1.34,3.17,.01,.02,"78c9ed",3);box(-1.98,1.174,.75,.018,.008,1.19,"78c9ed",3);box(1.22,1.174,.75,.018,.008,1.19,"78c9ed",3);
for(let x of [-3.78,3.72])for(let z of [-1.48,1.15])bevel(x,.43,z,.23,.85,.23,.035,"303946",6);
box(0,.67,-1.52,8.04,.15,.16,"394552",6);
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
for(let i=0;i<9;i++)box(-1.753,1.65+i*.078,-.83,.015,.037,1.03,"151a22");
for(const px of [-1.65,.49])for(const py of [1.27,2.80])cylinder(px,py,.193,.027,.027,.018,"343c46",6,"z",10);
// Individually modeled mechanical keyboard, dark keycaps, amber accent and light rail.
bevel(-.42,1.229,.74,2.26,.155,.81,.07,"5f6773",6);
bevel(-.42,1.31,.74,2.19,.035,.75,.025,"151c26",16);
for(let r=0;r<5;r++)for(let k=0;k<15;k++){if(r===4&&k>=4&&k<=10)continue;const xx=-1.42+k*.141,zz=.44+r*.144;box(xx,1.355,zz,.122,.071,.119,r===0?"465469":(k===14&&r===2?"d8a45b":"333c4a"),6);box(xx,1.394,zz,.09,.008,.085,r===0?"59667a":"3f4958",6);if((k+r)%3===0)box(xx-.028,1.399,zz-.024,.025,.004,.010,"a8cbe8",3)}
box(-.44,1.356,1.015,.97,.076,.115,"4d5661",6);box(-.42,1.19,1.155,2.20,.014,.015,"a8d8ef",3);
bevel(.99,1.21,.89,.30,.095,.49,.07,"3d4b59",6);box(.99,1.264,.8,.022,.018,.12,"86c8f5",3);
// Yellow, retro calculator tribute.
const gregStart=data.length;
bevel(-2.00,1.215,.60,.70,.15,.92,.055,"c49c3d",6);
bevel(-2.00,1.31,.285,.55,.050,.24,.018,"202f27",16);
box(-2.00,1.341,.285,.47,.007,.16,"345e43",3);for(let i=0;i<4;i++)box(-1.9+i*.05,1.345,.285,.026,.004,.028,"b7d9a5",3);
for(let r=0;r<4;r++)for(let k=0;k<3;k++)bevel(-2.18+k*.18,1.32,.47+r*.154,.13,.054,.11,.014,r===3&&k===2?"bb794a":"303a3d",6);
box(-2.01,1.29,1.075,.62,.015,.035,"d7b260",6);
// Tilt toward the viewer; rotate normals with the same transform.
for(let i=gregStart;i<data.length;i+=12){const t=.52,cy=Math.cos(t),sy=Math.sin(t),yy=data[i+1]-1.24,zz=data[i+2]-.60,ny=data[i+4],nz=data[i+5];data[i]=data[i]-.13;data[i+1]=1.47+yy*cy-zz*sy;data[i+2]=.43+yy*sy+zz*cy;data[i+4]=ny*cy-nz*sy;data[i+5]=ny*sy+nz*cy;}
// A separate foreground instrument console supports the synth at seated reach.
bevel(-1.87,.96,2.02,2.57,.18,1.35,.07,"384651",16);box(-1.87,.965,2.71,2.49,.023,.024,"748eb2",3);bevel(-2.87,.43,2.33,.18,.86,.17,.025,"283745",6);
const synthStart=data.length;
// Desk synthesizer. Detailed black keybed, knobs and glowing steps.
bevel(-2.00,1.23,1.55,2.21,.22,1.02,.08,"333b49",6);
bevel(-2.00,1.36,1.34,2.13,.035,.53,.02,"1b2532",16);
for(let k=0;k<21;k++)box(-3.00+k*.10,1.395,1.78,.092,.048,.53,"b8c1cb",6);
for(let k=0;k<20;k++)if([0,1,3,4,5].includes(k%7))bevel(-2.95+k*.10,1.45,1.625,.062,.075,.34,.008,"181e28",16);
for(let k=0;k<10;k++){cylinder(-2.92+k*.19,1.43,1.14,.064,.055,.13,"353f4d",6,"y",16);box(-2.92+k*.19,1.5,1.14,.012,.013,.075,"a1b6cf",3)}
for(let k=0;k<12;k++)bevel(-2.93+k*.165,1.39,1.38,.106,.04,.083,.012,["eead58","a291ee","85cce9"][k%3],3);
for(let i=synthStart;i<data.length;i+=12){data[i]+=.50;data[i+2]+=.54;}
// Floating AUREL hologram display, base and illuminated rings.
cylinder(1.69,1.20,-.19,.56,.52,.15,"303b46",6,"y",48);cylinder(1.69,1.285,-.19,.50,.50,.052,"bb8552",6,"y",48);cylinder(1.69,1.321,-.19,.46,.46,.032,"ffb65c",3,"y",48);cylinder(1.69,1.347,-.19,.38,.38,.025,"263641",16,"y",48);cylinder(1.69,1.368,-.19,.30,.30,.016,"d79a54",3,"y",48);
for(let i=0;i<27;i++){const a=i*2.39996,rad=.10+((i*19)%13)*.022,z=-.19+Math.sin(a)*rad,x=1.69+Math.cos(a)*rad,y=1.40+((i*29)%37)/72;box(x,y,z,.013,.023,.013,i%3?"da9860":"ffe5a0",3);}
// Lamp, ambient radio, vented development machine and plant.
cylinder(2.78,1.19,-.98,.30,.27,.09,"47525e",6);cylinder(2.78,1.77,-.98,.043,.043,1.11,"66727c",6);
cylinder(2.78,2.31,-.98,.32,.17,.32,"4b5561",6);cylinder(2.78,2.15,-.98,.28,.28,.027,"e8b977",9);
bevel(3.28,1.40,-.15,1.13,.43,.55,.055,"59616a",6);bevel(3.28,1.40,.145,1.08,.39,.035,.012,"303b44",16);for(let i=0;i<15;i++)box(2.79+i*.026,1.40,.17,.010,.25,.012,"76818d",6);box(3.50,1.48,.19,.32,.11,.015,"caa268",3);for(let x of [3.4,3.65])cylinder(x,1.335,.19,.06,.06,.035,"222b33",6,"z",20);
bevel(2.83,.55,.57,1.75,.76,1.39,.06,"394653",16);bevel(2.83,.55,1.285,1.66,.68,.07,.03,"4e5d66",6);
front(2.83,.73,1.34,1.43,.25,10);for(let x of [2.17,2.32,2.47,2.62])LED(x,.42,1.35,x===2.62?"e1a65c":"80d6b8");for(let i=0;i<9;i++)box(3.0+i*.053,.37,1.345,.018,.19,.01,"202a32");
cylinder(-3.55,1.41,-.75,.25,.31,.56,"6a7071",6,"y",24);cylinder(-3.55,1.70,-.75,.29,.29,.045,"303b32");for(let i=0;i<10;i++){const angle=i*2.39996,rr=.19+((i*7)%5)*.09,yy=.4+((i*3)%7)*.11;box(-3.55+Math.cos(angle)*rr,1.7+yy/2,-.75+Math.sin(angle)*rr,.035,yy,.04,"536c59",0,angle);bevel(-3.55+Math.cos(angle)*rr*1.45,1.68+yy,-.75+Math.sin(angle)*rr*1.45,.27,.045,.43,.018,i%2?"456b58":"617c5b",6)}
return new Float32Array(data)
}
const VERT=`precision mediump float;attribute vec3 aP,aN,aC;attribute float aM;attribute vec2 aUV;uniform vec3 uEye,uForward,uRight,uUp;uniform float uF,uAspect,uHolo,uSpin,uTime;varying vec3 vP,vN,vC;varying float vM;varying vec2 vUV;void main(){vec3 pos=aP,n=aN;if(uHolo>.5){float c=cos(uSpin),s=sin(uSpin);pos=vec3(aP.x*c+aP.z*s,aP.y,-aP.x*s+aP.z*c)+vec3(1.69,1.99,-.19);n=vec3(aN.x*c+aN.z*s,aN.y,-aN.x*s+aN.z*c);}if(aM>14.5&&aM<15.5)pos.x+=sin(uTime*.15+aP.z*.15)*7.;vec3 p=pos-uEye;float d=dot(p,uForward);gl_Position=vec4(dot(p,uRight)*uF/uAspect,dot(p,uUp)*uF,1.002002*d-.2002002,d);vP=pos;vN=n;vC=aC;vM=aM;vUV=aUV;}`;
const FRAG=`precision mediump float;varying vec3 vP,vN,vC;varying float vM;varying vec2 vUV;uniform float uLamp,uPower,uRoom,uTime;uniform sampler2D uAtlas;uniform vec3 uEye;
float hash(vec2 p){return fract(sin(dot(p,vec2(17.37,47.19)))*4375.1);}
void main(){if(vM>13.5&&vM<14.5){vec2 uv=vUV;vec2 rainUV=vec2(uv.x*135.,uv.y*21.+uTime*.95);vec2 cell=floor(rainUV);vec2 f=fract(rainUV);float r=hash(cell);float line=(1.-smoothstep(.017,.055,abs(f.x-.5)))*smoothstep(.16,.26,f.y)*(1.-smoothstep(.65,.91,f.y))*step(.61,r);float drops=(1.-smoothstep(.026,.075,length(vec2((f.x-.5)*.65,(f.y-.30)*1.4))))*step(.90,r);float reflection=pow(max(0.,1.-abs(uv.x-.14)*7.),2.)*.045+pow(max(0.,1.-abs(uv.x-.74)*9.),2.)*.035;float band=exp(-pow((uv.y-.30+.025*sin(uv.x*16.+uTime*.11))/.055,2.))*.09+exp(-pow((uv.y-.62+.03*sin(uv.x*9.-uTime*.08))/.045,2.))*.055;gl_FragColor=vec4(vec3(.52,.71,.96),.025+line*.54+drops*.64+reflection+band);return;}
if(vP.z< -3.35){vec3 n=normalize(vN);float key=max(dot(n,normalize(vec3(.25,1.5,1.0))),0.);vec3 color=vC*(.48+.17*key);if(vM>11.5&&vM<12.5){float h=abs(n.x)>.5?vP.z:vP.x;vec2 cell=vec2(h*2.3,vP.y*3.05);vec2 p=fract(cell);float win=smoothstep(.18,.22,p.x)*(1.-smoothstep(.56,.61,p.x))*smoothstep(.20,.23,p.y)*(1.-smoothstep(.72,.77,p.y));float halo=smoothstep(.10,.21,p.x)*(1.-smoothstep(.60,.76,p.x))*smoothstep(.10,.22,p.y)*(1.-smoothstep(.76,.88,p.y));float rand=hash(floor(cell)+floor(vP.z*.38));float light=step(.55,rand)*(.35+.65*rand);vec3 tint=mix(vec3(.48,.72,1.),vec3(1.,.65,.37),step(.78,hash(floor(cell)+vec2(5.,17.))));float columns=.84+.16*smoothstep(.06,.16,abs(fract(h*.52)-.5));color=vC*(.36+.18*key)*columns+win*light*tint*.89+halo*light*tint*.075; }
if(vM>2.5&&vM<3.5)color=vC*.82+.16;if(vM>12.5&&vM<13.5)color=vC*.90+.06;if(vM>14.5&&vM<15.5)color=vC*1.18;float fog=1.-exp(-max(0.,-vP.z-6.)*.033);vec3 haze=mix(vec3(.105,.17,.31),vec3(.30,.22,.38),smoothstep(1.,12.,vP.y));color=mix(color,haze,fog*.93);gl_FragColor=vec4(pow(max(color,vec3(0.)),vec3(.83)),1.);return;}
vec3 n=normalize(vN),v=normalize(uEye-vP);float key=max(dot(n,normalize(vec3(.25,1.5,1.0))),0.);float rim=max(dot(n,normalize(vec3(.30,.9,-1.))),0.);vec3 color=vC*(.12+.44*key+.14*rim)*uRoom; color+=vC*vec3(.25,.48,.82)*(.12+.35*rim);
vec3 lv=vec3(2.78,2.15,-.98)-vP;float ld=length(lv);float lamp=uLamp*max(dot(n,normalize(lv)),.10)/(1.+.70*ld*ld);color+=vC*vec3(1.0,.58,.26)*lamp*1.25;
vec3 hv=vec3(1.69,1.38,-.19)-vP;float hg=max(dot(n,normalize(hv)),.08)/(1.+2.0*dot(hv,hv));color+=vC*vec3(1.,.61,.22)*hg*.88;
vec3 sv=vec3(-.58,2.17,.48)-vP;float glow=max(dot(n,normalize(sv)),.08)/(1.+1.4*dot(sv,sv));color+=vC*vec3(.20,.77,.98)*glow*(.45+.60*uPower);
if(vM>.5&&vM<1.5){float grain=.94+.06*sin(vP.z*80.+sin(vP.x*8.)*4.);color*=grain;}
if(vM>2.5&&vM<3.5)color=vC*.82+.16;
if(vM>3.5&&vM<4.5){vec2 uv=vec2(vUV.x*.5,vUV.y*.5);vec3 screen=texture2D(uAtlas,uv).rgb;float edge=pow(max(0.,1.-max(abs(vUV.x-.5),abs(vUV.y-.5))*1.6),.27);float stripe=exp(-35.*abs(vUV.x+.18*vUV.y-.78));float flick=.95+.05*sin(vUV.y*380.-uTime*8.);color=screen*edge*flick+vec3(.13,.22,.40)*stripe*.36+vec3(.04,.07,.11)*pow(1.-max(dot(n,v),0.),2.);}
if(vM>4.5&&vM<5.5)color=texture2D(uAtlas,vec2(.50+vUV.x*.5,vUV.y*.5)).rgb*(.7+.26*key);
if((vM>5.5&&vM<6.5)||vM>15.5){float spec=pow(max(dot(reflect(-normalize(vec3(.3,1.5,.8)),n),v),0.),26.);float blue=pow(max(dot(reflect(-normalize(vec3(-.45,.7,-1.)),n),v),0.),14.);float amber=pow(max(dot(reflect(-normalize(vec3(.8,.2,-.3)),n),v),0.),22.);float brush=.94+.045*sin(vP.y*240.+sin(vP.x*8.)*3.)+.015*sin(vP.y*1100.);color=color*brush+vec3(.32,.38,.50)*spec*.66+vec3(.12,.29,.53)*blue*.64+vec3(.52,.29,.10)*amber*.47;
if(vM>15.5&&n.y>.65&&vP.y>1.08&&vP.y<1.23){float hot=exp(-pow((vP.x-1.68)/.27,2.)-pow((vP.z+.04)/.68,2.));float cool=exp(-pow((vP.x+.58)/.70,4.)-pow((vP.z-.44)/.84,2.));color+=vec3(.38,.16,.045)*hot*(.75+.25*sin(vP.z*80.))+vec3(.045,.15,.26)*cool*.66;} }
if(vM>6.5&&vM<7.5)color=vC*.9+vec3(.035,.06,.08)*vUV.y;
if(vM>7.5&&vM<8.5)color=texture2D(uAtlas,vec2(vUV.x*.5,.50+vUV.y*.5)).rgb;
if(vM>8.5&&vM<9.5)color=mix(vC*.22,vC*1.14,uLamp);
if(vM>9.5&&vM<10.5)color=texture2D(uAtlas,vec2(.5+vUV.x*.5,.5+vUV.y*.5)).rgb;
if(vM>10.5&&vM<11.5){float e=pow(1.-max(dot(n,v),0.),2.5);float hot=pow(max(dot(reflect(-normalize(vec3(.75,1.2,.7)),n),v),0.),24.);color=vC*(.21+.55*key+e*.75)+vec3(.95,.68,.36)*hot+vec3(.35,.23,.1)*pow(max(dot(reflect(-normalize(vec3(-.8,.9,.5)),n),v),0.),8.);}
if(vM>12.5&&vM<13.5)color=vC*.90+.06;
if(vM>14.5&&vM<15.5)color=vC*1.18;

color*=.91+.09*smoothstep(0.,1.2,vP.y);gl_FragColor=vec4(pow(max(color,vec3(0.)),vec3(.83)),1.);}`;
function makeAtlas(power,orbital=false,phase=0){
const c=document.createElement("canvas");c.width=c.height=1024;const x=c.getContext("2d");
// Canvas y is flipped at upload, so bottom two quadrants are CRT + poster.
const gr=x.createRadialGradient(256,760,30,256,760,350);gr.addColorStop(0,power?"#143745":"#122b36");gr.addColorStop(1,"#060b11");x.fillStyle=gr;x.fillRect(0,512,512,512);
if(power){x.fillStyle="#b7eaff";x.font="bold 52px monospace";x.fillText("JXSH",42,640);x.font="24px monospace";x.fillText("STUDIO SYSTEMS",42,684);if(orbital){x.strokeStyle="#8aac87";for(let i=0;i<4;i++){x.beginPath();x.ellipse(256,806,45+i*45,24+i*24,-.2,0,Math.PI*2);x.stroke()}x.fillStyle="#eac385";x.beginPath();x.arc(260,804,20,0,7);x.fill();x.fillStyle="#bbe1ae";x.beginPath();x.arc(256+126*Math.cos(phase),806+72*Math.sin(phase),11,0,7);x.fill()}else{x.font="22px monospace";x.fillText("PORTFOLIO WORKSTATION",42,750);x.fillText("> READY",42,806);x.fillText("▣ PRESS TO ENTER",42,910)}}
else{x.strokeStyle="#3b6a86";x.lineWidth=3;x.strokeRect(32,550,448,435);x.fillStyle="#91c8e2";x.save();x.strokeStyle="#b4ecff";x.shadowColor="#72d6ff";x.shadowBlur=20;x.lineWidth=12;x.lineCap="square";x.lineJoin="miter";x.beginPath();x.moveTo(104,722);x.lineTo(150,722);x.lineTo(150,773);x.lineTo(101,773);x.lineTo(87,759);x.moveTo(180,722);x.lineTo(237,773);x.moveTo(237,722);x.lineTo(180,773);x.moveTo(324,722);x.lineTo(267,722);x.lineTo(267,747);x.lineTo(324,747);x.lineTo(324,773);x.lineTo(267,773);x.moveTo(354,722);x.lineTo(354,773);x.moveTo(413,722);x.lineTo(413,773);x.moveTo(354,747);x.lineTo(413,747);x.stroke();x.restore();x.font="24px monospace";x.fillText("● STANDBY",156,919)}
for(let y=512;y<1024;y+=8){x.fillStyle="#00000024";x.fillRect(0,y,512,2)}
x.fillStyle="#c3bca0";x.fillRect(512,512,512,512);x.fillStyle="#273932";x.fillRect(540,540,456,456);x.strokeStyle="#d6b180";x.lineWidth=6;
for(let i=0;i<11;i++){x.beginPath();x.ellipse(770,758,156-i*9,83+i*2,i*.27,0,Math.PI*2);x.stroke()}
x.fillStyle="#e4d8b4";x.font="bold 24px monospace";x.fillText("FORM IN MOTION",567,586);x.font="16px monospace";x.fillText("AUREL / STUDY 01",568,969);
x.fillStyle="#26392e";x.fillRect(0,0,512,512);x.fillStyle="#c1dab3";x.font="bold 105px monospace";x.fillText("JXSH",40,300);x.fillStyle="#152821";x.fillRect(512,0,512,512);x.fillStyle="#c1d4aa";x.font="bold 48px monospace";x.fillText("PROJECT",540,210);x.fillText("ODYSSEUS",540,275);x.font="bold 28px monospace";x.fillText("UNDER DEVELOPMENT",540,360);return c;
}
function create(canvas,stage,options={}){
let gl=null,program=null,texture=null,raf=0,timer=0,alive=true,visible=true,dirty=true,az=0,el=0,zoom=1,desk=false,lamp=true,roomLevel=1,power=false,orbit=false;let lastCamera,staticBuf,holoBuf,holoCount=0,holoForm="entangle",holoMaterial="copper",quality="auto",motion=!matchMedia("(prefers-reduced-motion: reduce)").matches,suspended=false,blend=0,lastFrame=0,lastTexture=0,angle=.4,sceneTime=0,autoCap=stage.clientWidth<760?.86:1.0,slowFrames=0;const sizeData=mesh();const pins=options.pins||{};
function shader(type,s){const sh=gl.createShader(type);gl.shaderSource(sh,s);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));return sh}
function make(){gl=canvas.getContext("webgl",{alpha:true,antialias:true,premultipliedAlpha:false,powerPreference:"low-power"});if(!gl)throw Error("WebGL unavailable");program=gl.createProgram();let v=shader(gl.VERTEX_SHADER,VERT),f=shader(gl.FRAGMENT_SHADER,FRAG);gl.attachShader(program,v);gl.attachShader(program,f);gl.linkProgram(program);gl.deleteShader(v);gl.deleteShader(f);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));gl.useProgram(program);staticBuf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,staticBuf);gl.bufferData(gl.ARRAY_BUFFER,sizeData,gl.STATIC_DRAW);holoBuf=gl.createBuffer();uploadHolo();bind(staticBuf);
texture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,texture);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);upload();gl.enable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.clearColor(0,0,0,0);stage.classList.add("live");resize();
}
function bind(buffer){gl.bindBuffer(gl.ARRAY_BUFFER,buffer);for(const [name,n,offset]of [["aP",3,0],["aN",3,3],["aC",3,6],["aM",1,9],["aUV",2,10]]){const l=gl.getAttribLocation(program,name);if(l<0)continue;gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,gl.FLOAT,false,48,offset*4)}}
function uploadHolo(){if(!gl||!holoBuf||!window.AurelGeometry)return;const m=window.AurelGeometry.mesh(holoForm,56,12),c=col({chrome:"a8d5c8",copper:"e7b078",violet:"ad89e0",obsidian:"718179"}[holoMaterial]),v=[];for(const i of m.indices){const scale=.33;v.push(m.positions[i*3]*scale,m.positions[i*3+1]*scale,m.positions[i*3+2]*scale,m.normals[i*3],m.normals[i*3+1],m.normals[i*3+2],...c,11,0,0)}gl.bindBuffer(gl.ARRAY_BUFFER,holoBuf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.STATIC_DRAW);holoCount=v.length/12;invalidate()}
function upload(){if(!gl||!texture)return;gl.bindTexture(gl.TEXTURE_2D,texture);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,makeAtlas(power,orbit,lastTexture/1900));invalidate()}
function setU(n,v){const p=gl.getUniformLocation(program,n);if(Array.isArray(v))gl.uniform3fv(p,v);else gl.uniform1f(p,v)}
function resize(){if(!gl)return;const cap=quality==="eco"?.65:quality==="high"?1.65:autoCap;const dpr=Math.min(devicePixelRatio||1,cap);canvas.width=Math.max(1,Math.round(stage.clientWidth*dpr));canvas.height=Math.max(1,Math.round(stage.clientHeight*dpr));gl.viewport(0,0,canvas.width,canvas.height);invalidate()}
function draw(now=performance.now()){raf=0;if(!alive||!visible||suspended||document.hidden||!gl)return;let raw=lastFrame?now-lastFrame:50;
if(quality==="auto"&&motion&&lastFrame&&raw>125&&raw<1500){slowFrames++;if(slowFrames>=3&&autoCap>.57){autoCap=Math.max(.57,autoCap*.82);slowFrames=0;resize()}}else if(raw<105)slowFrames=Math.max(0,slowFrames-1);
let delta=Math.min(110,Math.max(0,raw));lastFrame=now;dirty=false;if(motion){angle+=delta*.00075;sceneTime+=delta*.001;blend+=(Number(desk)-blend)*.15;if(Math.abs(blend-Number(desk))<.005)blend=Number(desk);if(power&&orbit&&now-lastTexture>1000){lastTexture=now;upload()}}else blend=Number(desk);let c=camera(az,el,zoom,canvas.width/canvas.height,blend);lastCamera=c;gl.useProgram(program);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);setU("uEye",c.eye);setU("uForward",c.forward);setU("uRight",c.right);setU("uUp",c.up);setU("uF",c.f);setU("uAspect",c.aspect);setU("uLamp",lamp?1:0);setU("uPower",power?1:0);setU("uRoom",roomLevel);setU("uTime",sceneTime);setU("uHolo",0);bind(staticBuf);gl.drawArrays(gl.TRIANGLES,0,sizeData.length/12);if(holoCount){bind(holoBuf);setU("uHolo",1);setU("uSpin",angle);gl.drawArrays(gl.TRIANGLES,0,holoCount);setU("uHolo",0)}
for(const [key,el]of Object.entries(pins)){const q=project(A[key],c);if(!q||q[0]<.045||q[0]>.955||q[1]<.055||q[1]>.92)el.hidden=true;else{el.hidden=false;el.style.left=(q[0]*100)+"%";el.style.top=(q[1]*100)+"%"}}
if(motion&&!timer)timer=setTimeout(()=>{timer=0;schedule()},quality==="high"?28:quality==="eco"?82:48);
}
function schedule(){if(!raf&&visible&&!suspended&&gl&&!document.hidden)raf=requestAnimationFrame(draw)}function invalidate(){dirty=true;if(timer){clearTimeout(timer);timer=0}schedule()}
function move(dx,dy=0){az=clamp(az+dx,-.80,.80);el=clamp(el+dy,-.43,.58);invalidate()}
function zoomBy(d){zoom=clamp(zoom+d,.80,1.35);invalidate()}
function reset(){az=0;el=0;zoom=1;desk=false;invalidate()}
function setDesk(on){desk=!!on;zoom=1;invalidate()}
let drag=null;
canvas.addEventListener("pointerdown",e=>{if(e.button!==0&&e.pointerType==="mouse")return;drag={x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY,id:e.pointerId};canvas.setPointerCapture(e.pointerId)});
function hoverAt(e){if(!lastCamera)return;const r=canvas.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;let key=null,best=50;for(const [k,p] of Object.entries({...A,computer:[-.58,2.17,.38]})){const q=project(p,lastCamera);if(!q)continue;let d=Math.hypot(q[0]*r.width-x,q[1]*r.height-y);if(d<best){best=d;key=k}}for(const [k,p]of Object.entries(pins))p.classList.toggle("nearby",k===key);canvas.style.cursor=key?"pointer":"grab"}
canvas.addEventListener("pointermove",e=>{if(!drag||drag.id!==e.pointerId){hoverAt(e);return}const dx=e.clientX-drag.x,dy=e.clientY-drag.y;move(-dx*.006,dy*.005);drag.x=e.clientX;drag.y=e.clientY});
canvas.addEventListener("pointerup",e=>{if(drag&&Math.hypot(e.clientX-drag.sx,e.clientY-drag.sy)<7&&lastCamera){const rect=canvas.getBoundingClientRect(),x=e.clientX-rect.left,y=e.clientY-rect.top;let nearest=null,best=55;const points={...A,computer:[-.58,2.17,.38],power:[.43,1.41,.28]};for(const [key,point]of Object.entries(points)){const q=project(point,lastCamera);if(!q)continue;const d=Math.hypot(q[0]*rect.width-x,q[1]*rect.height-y);if(d<best){best=d;nearest=key==="power"?"computer":key}}if(nearest)options.onObject?.(nearest)}drag=null});
canvas.addEventListener("pointerleave",()=>{Object.values(pins).forEach(p=>p.classList.remove("nearby"));canvas.style.cursor="grab"});
for(const event of ["pointercancel","lostpointercapture"])canvas.addEventListener(event,()=>drag=null);
canvas.addEventListener("keydown",e=>{const fn={"ArrowLeft":()=>move(-.10),"ArrowRight":()=>move(.10),"ArrowUp":()=>move(0,.07),"ArrowDown":()=>move(0,-.07),"+":()=>zoomBy(.1),"=":()=>zoomBy(.1),"-":()=>zoomBy(-.1),"Home":reset}[e.key];if(fn){e.preventDefault();fn()}});
const fail=()=>{alive=false;gl=null;stage.classList.remove("live");options.onFallback?.()};canvas.addEventListener("webglcontextlost",e=>{e.preventDefault();fail()});canvas.addEventListener("webglcontextrestored",()=>{try{alive=true;make();options.onRestore?.()}catch{fail()}});
if("ResizeObserver"in window)new ResizeObserver(resize).observe(stage);else window.addEventListener("resize",resize);if("IntersectionObserver"in window)new IntersectionObserver(e=>{visible=e[0].isIntersecting;invalidate()}).observe(stage);document.addEventListener("visibilitychange",invalidate);
if(new URLSearchParams(location.search).get("static")==="1")fail();else try{make()}catch(e){console.warn("Studio static fallback:",e.message);fail()}
return {get ready(){return !!gl},move,zoomBy,reset,setDesk,setLamp:v=>{lamp=!!v;invalidate()},setRoom:v=>{roomLevel=clamp(Number(v)||1,.3,1.3);invalidate()},setPower:v=>{power=!!v;upload()},setOrbital:v=>{orbit=!!v;upload()},setQuality:v=>{if(["eco","auto","high"].includes(v)){quality=v;resize()}},setMotion:v=>{motion=!!v;invalidate()},setSuspended:v=>{suspended=!!v;if(v&&timer){clearTimeout(timer);timer=0}if(!v)invalidate()},setHoloForm:v=>{if(["entangle","threshold","resonance"].includes(v)){holoForm=v;uploadHolo()}},setHoloMaterial:v=>{if(["chrome","copper","violet","obsidian"].includes(v)){holoMaterial=v;uploadHolo()}},getProjection:()=>lastCamera};
}
return {mesh,camera,project,create,anchors:A};
});
