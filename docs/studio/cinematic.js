"use strict";
/* Optional WebGL 1 renderer. Base quality uses the original pipeline.
   All targets are local, bounded render textures; no images, dependencies or services. */
(function(root,factory){const api=factory();if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.StudioCinema=api;})(typeof window!=="undefined"?window:globalThis,()=>{
const PLANE=1.157, LIGHT=[.236,.827,.511], RIGHT=[.908,0,-.419], UP=[-.346,.562,-.751], CENTER=[0,1.2,-.1], SCALE=[5.8,4.8,9.0];
const f=v=>Number(v).toFixed(5), g=v=>"vec3("+v.map(f).join(",")+")";
const lightGLSL=`vec3 lightSpace(vec3 p){vec3 d=p-${g(CENTER)};return vec3(dot(d,${g(RIGHT)})/${f(SCALE[0])},dot(d,${g(UP)})/${f(SCALE[1])},-dot(d,${g(LIGHT)})/${f(SCALE[2])})*.5+.5;}`;
function lightSpace(p){const d=p.map((v,i)=>v-CENTER[i]),dot=(a,b)=>a.reduce((n,v,i)=>n+v*b[i],0);return [.5+.5*dot(d,RIGHT)/SCALE[0],.5+.5*dot(d,UP)/SCALE[1],.5-.5*dot(d,LIGHT)/SCALE[2]]}
function reflectPoint(p){return [p[0],2*PLANE-p[1],p[2]]}
function sizes(w,h,max=2048){w=Math.max(1,Math.min(max,Math.round(w)));h=Math.max(1,Math.min(max,Math.round(h)));const reflection=Math.min(.6,1024/Math.max(w,h));return {main:[w,h],mirror:[Math.max(1,Math.round(w*reflection)),Math.max(1,Math.round(h*reflection))],bloom:[Math.max(1,Math.round(w*.28)),Math.max(1,Math.round(h*.28))],shadow:[Math.min(1024,max),Math.min(1024,max)]}}
function enhanceVertex(src){
 return src.replace("precision mediump float;","precision highp float;uniform float uMirror;varying vec3 vShadow;"+lightGLSL)
   .replace("void main(){vec3 pos",`void main(){if(aM>17.5&&aM<18.5){vec2 d=aUV*2.-1.;gl_Position=vec4(d,.9999,1.);vP=uEye+uForward*90.+uRight*(d.x*90.*uAspect/uF)+uUp*(d.y*90./uF);if(uMirror>.5)vP.y=${f(2*PLANE)}-vP.y;vShadow=vec3(.5);vN=aN;vC=aC;vM=aM;vUV=aUV;return;}vec3 pos`)
   .replace("vec3 p=pos-uEye;","vShadow=lightSpace(pos);vec3 reflected=pos;if(uMirror>.5)reflected.y="+f(2*PLANE)+"-pos.y;vec3 p=reflected-uEye;");
}
function enhanceFragment(src){
 const sky=`
 float cloudHash(vec2 q){return fract(sin(dot(q,vec2(123.3,45.2)))*4327.139);}
 float cloudNoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(cloudHash(i),cloudHash(i+vec2(1,0)),f.x),mix(cloudHash(i+vec2(0,1)),cloudHash(i+vec2(1,1)),f.x),f.y);}
 vec3 nightSky(){vec2 q=vP.xy;float h=smoothstep(-4.,48.,q.y);vec3 sky=mix(vec3(.12,.17,.28),vec3(.018,.032,.081),h);
 float glow=exp(-pow((q.x-14.)/42.,2.)-pow((q.y-7.)/17.,2.));sky+=vec3(.116,.072,.163)*glow;
 float low=cloudNoise(vec2(q.x*.045+uTime*.012,q.y*.13));float wisps=cloudNoise(vec2(q.x*.14+uTime*.018,q.y*.25));float bands=smoothstep(.36,.73,low*.68+wisps*.32)*smoothstep(-8.,12.,q.y)*(1.-smoothstep(31.,58.,q.y));
 sky=mix(sky,vec3(.21,.19,.31),bands*.54);return sky;}
 `;
 const declarations=`uniform float uMirror,uShadowPixel;uniform vec2 uViewport;uniform sampler2D uShadow,uReflection;varying vec3 vShadow;
 float compareShadow(vec2 xy,float d){vec2 rg=texture2D(uShadow,xy).rg;float stored=rg.x+rg.y/255.;return step(d,stored);}
 float visibility(vec3 n){vec3 s=vShadow;if(any(lessThan(s,vec3(.005)))||any(greaterThan(s,vec3(.995))))return 1.;float bias=.0015+.0018*(1.-max(dot(n,${g(LIGHT)}),0.));float depth=s.z-bias;float a=0.;for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)a+=compareShadow(s.xy+vec2(float(x),float(y))*uShadowPixel*1.6,depth);return a/9.;}
 // Cook-Torrance microfacet BRDF: GGX distribution, Schlick Fresnel and Smith masking.
 vec3 microfacet(vec3 n,vec3 v,vec3 l,vec3 f0,float rough){vec3 h=normalize(v+l);float nv=max(dot(n,v),.001),nl=max(dot(n,l),.001),nh=max(dot(n,h),.001),vh=max(dot(v,h),0.);float a=rough*rough,a2=a*a;float d=a2/(3.14159265*pow(nh*nh*(a2-1.)+1.,2.)+.0001);float k=pow(rough+1.,2.)/8.;float g=(nv/(nv*(1.-k)+k))*(nl/(nl*(1.-k)+k));vec3 fr=f0+(1.-f0)*pow(1.-vh,5.);vec3 response=fr*d*g/(4.*nv*nl+.0001)*nl;return response/(1.+response*.8);}
 `;
 return src.replace("precision mediump float;","precision highp float;")
   .replace("float hash(vec2 p)",declarations+sky+"float hash(vec2 p)")
   .replace("void main(){if(vM>17.5&&vM<18.5)discard;", "void main(){if(vM>17.5&&vM<18.5){gl_FragColor=vec4(nightSky(),1.);return;}if(uMirror>.5&&vP.y<"+f(PLANE+.004)+")discard;")
   .replace("float key=max(dot(n,normalize(vec3(.25,1.5,1.0))),0.);float rim",
    "float key=max(dot(n,"+g(LIGHT)+"),0.);float shadow=visibility(n);key*=mix(.24,1.,shadow);float rim")
   .replace("vec3 color=vC*(.12+.44*key+.14*rim)*uRoom;","vec3 color=vC*(.075+.63*key+.12*rim)*uRoom;")
   .replace("color=vC*(.22+.24*key)*columns*floors+win*(reflection+light*tint*interior*blinds*mullion*.86)+halo*light*tint*.065;",`float wet=.007*pow(max(0.,sin(h*6.2+building*3.)),10.)*(.4+.6*hash(vec2(floor(h*3.),floor(vP.z))));color=vC*(.22+.24*key)*columns*floors+win*(reflection*1.16+light*tint*interior*blinds*mullion*.9)+halo*light*tint*.10+vec3(.19,.28,.48)*wet;`)
   .replace("color=mix(color,haze,fog*.88);", "float air=exp(-pow((vP.y-2.)/7.5,2.))*fog*.22;color=mix(color,haze,fog*.88+air);")
   .replace("color=color*brush+vec3(.32,.38,.50)*spec*.80+vec3(.11,.30,.66)*blue*.70+vec3(.62,.32,.10)*amber*.52;",
    `float floorMat=(1.-step(.08,vP.y))*step(.65,n.y);
    float rough=mix(.34+.08*sin(vP.z*85.+vP.x*11.),.73,floorMat);vec3 f0=mix(mix(vec3(.045),vC,.42),vec3(.035),floorMat);
    color=color*brush+microfacet(n,v,${g(LIGHT)},f0,rough)*shadow*2.6+microfacet(n,v,normalize(vec3(-.5,.7,-1.)),f0,.38)*vec3(.18,.35,.88)+microfacet(n,v,normalize(vec3(.8,.3,-.2)),f0,.45)*vec3(.87,.32,.09);
    color+=vec3(.03,.05,.08)*spec*.20+vec3(.09,.22,.42)*blue*.50+vec3(.30,.13,.045)*amber*.44;`)
   .replace("color*=.90+.10*smoothstep(0.,1.2,vP.y);",`
    if(uMirror<.5&&vM>15.5&&vM<16.5&&n.y>.75&&vP.y>1.145&&vP.y<1.185){
      vec2 coord=gl_FragCoord.xy/uViewport;vec2 warp=vec2(sin(vP.z*190.),sin(vP.x*160.))*.00020;
      vec3 reflected=texture2D(uReflection,clamp(coord+warp,vec2(.001),vec2(.999))).rgb;
      float fr=.10+.38*pow(1.-max(dot(n,v),0.),2.);float darkMat=1.-smoothstep(.08,.17,length(vC));
      color=mix(color,reflected*reflected*.85,fr*(1.-.55*darkMat));
    }
    if(vM>3.5&&vM<4.5){float glassF=pow(1.-max(dot(n,v),0.),3.);color+=vec3(.055,.085,.15)*glassF;}
    color*=.90+.10*smoothstep(0.,1.2,vP.y);`);
}
const SHADOW_VERT="precision highp float;attribute vec3 aP;attribute float aM;varying vec3 p;varying float m;"+lightGLSL+"void main(){p=aP;m=aM;vec3 q=lightSpace(aP);gl_Position=vec4(q*2.-1.,1.);}";
const SHADOW_FRAG="precision highp float;varying vec3 p;varying float m;void main(){if(p.z< -3.35||(m>13.5&&m<15.5)||m>18.5)discard;float d=gl_FragCoord.z;float hi=floor(d*255.)/255.;gl_FragColor=vec4(hi,fract(d*255.),0.,1.);}";
const QUAD="precision mediump float;attribute vec2 aQuad;varying vec2 uv;void main(){uv=aQuad*.5+.5;gl_Position=vec4(aQuad,0.,1.);}";
const BRIGHT=`precision mediump float;varying vec2 uv;uniform sampler2D uImage;uniform vec2 uPixel;
vec3 bright(vec2 at){vec3 c=texture2D(uImage,at).rgb;float y=max(c.r,max(c.g,c.b));return c*smoothstep(.53,.92,y);}
void main(){vec3 c=bright(uv)*.24;for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){if(x!=0||y!=0)c+=bright(uv+vec2(float(x),float(y))*uPixel*2.5)*.095;}gl_FragColor=vec4(c,1.);}`;
const COMPOSITE=`precision mediump float;varying vec2 uv;uniform sampler2D uImage,uGlow;uniform vec2 uPixel,uScenePixel;
float luma(vec3 c){return dot(c,vec3(.299,.587,.114));}
void main(){vec4 orig=texture2D(uImage,uv);
vec3 l=texture2D(uImage,uv-vec2(uScenePixel.x,0.)).rgb,r=texture2D(uImage,uv+vec2(uScenePixel.x,0.)).rgb,b=texture2D(uImage,uv-vec2(0.,uScenePixel.y)).rgb,t=texture2D(uImage,uv+vec2(0.,uScenePixel.y)).rgb;float gx=abs(luma(l)-luma(r)),gy=abs(luma(b)-luma(t));float edge=smoothstep(.1,.6,max(gx,gy));
orig.rgb=mix(orig.rgb,gx>gy?(l+r)*.5:(b+t)*.5,edge*.12);vec3 bloom=texture2D(uGlow,uv).rgb*.24;for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){if(x!=0||y!=0)bloom+=texture2D(uGlow,uv+vec2(float(x),float(y))*uPixel*1.6).rgb*.095;}
vec3 average=(l+r+b+t)*.25;vec3 sharpen=clamp(orig.rgb-average,vec3(-.06),vec3(.06))*.12*(1.-edge);vec3 c=orig.rgb+sharpen+bloom*.38;float vignette=1.-.22*smoothstep(.23,.72,length(uv-.5));c=pow(clamp(c*vignette,0.,1.),vec3(1.025));gl_FragColor=vec4(c,max(orig.a,max(bloom.r,max(bloom.g,bloom.b))*.20));}`;
function create(gl,compile,staticBuffer,count){
 const programs=[],targets=[],buffers=[];let shadow,main,mirror,glow,quad,depthProgram,brightProgram,compositeProgram;
 function link(v,f){const p=gl.createProgram(),a=compile(gl.VERTEX_SHADER,v),b=compile(gl.FRAGMENT_SHADER,f);programs.push(p);gl.attachShader(p,a);gl.attachShader(p,b);gl.linkProgram(p);gl.deleteShader(a);gl.deleteShader(b);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));return p;}
 function target(w,h,withDepth,nearest=false){
  const t={w,h,tex:gl.createTexture(),fb:gl.createFramebuffer(),depth:null};targets.push(t);
  gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,t.tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,nearest?gl.NEAREST:gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,nearest?gl.NEAREST:gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.bindFramebuffer(gl.FRAMEBUFFER,t.fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t.tex,0);
  if(withDepth){t.depth=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,t.depth);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,t.depth);}
  if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error("Cinematic render target unavailable");return t;
 }
 function drop(t){if(!t)return;gl.deleteTexture(t.tex);gl.deleteFramebuffer(t.fb);if(t.depth)gl.deleteRenderbuffer(t.depth);const ix=targets.indexOf(t);if(ix>=0)targets.splice(ix,1);}
 function bindTarget(t,w,h){gl.bindFramebuffer(gl.FRAMEBUFFER,t?.fb||null);gl.viewport(0,0,t?.w||w,t?.h||h);}
 function clear(t,w,h){bindTarget(t,w,h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);}
 function onlyAttributes(p,attrs){for(let i=0;i<gl.getParameter(gl.MAX_VERTEX_ATTRIBS);i++)gl.disableVertexAttribArray(i);for(const [name,n,stride,offset] of attrs){const l=gl.getAttribLocation(p,name);if(l<0)continue;gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,gl.FLOAT,false,stride,offset);}}
 function texture(p,name,t,unit){gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t?.tex||null);gl.uniform1i(gl.getUniformLocation(p,name),unit);}
 function dispose(){for(const t of [...targets])drop(t);for(const p of programs)gl.deleteProgram(p);for(const b of buffers)gl.deleteBuffer(b);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.activeTexture(gl.TEXTURE0);gl.enable(gl.DEPTH_TEST);gl.enable(gl.BLEND);}
 try{
  const precision=gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER,gl.HIGH_FLOAT);if(!precision||!precision.precision)throw Error("Cinematic fragment precision unavailable");
  const max=gl.getParameter(gl.MAX_TEXTURE_SIZE);const size=sizes(1,1,max).shadow;
  depthProgram=link(SHADOW_VERT,SHADOW_FRAG);brightProgram=link(QUAD,BRIGHT);compositeProgram=link(QUAD,COMPOSITE);
  quad=gl.createBuffer();buffers.push(quad);gl.bindBuffer(gl.ARRAY_BUFFER,quad);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),gl.STATIC_DRAW);
  shadow=target(...size,true,true);bindTarget(shadow);gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST);gl.clearColor(1,1,1,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(depthProgram);gl.bindBuffer(gl.ARRAY_BUFFER,staticBuffer);onlyAttributes(depthProgram,[["aP",3,48,0],["aM",1,48,36]]);gl.drawArrays(gl.TRIANGLES,0,count);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.clearColor(0,0,0,0);gl.enable(gl.BLEND);
  function resize(w,h){const s=sizes(w,h,max);if(main&&main.w===s.main[0]&&main.h===s.main[1])return;drop(main);drop(mirror);drop(glow);main=mirror=glow=null;main=target(...s.main,true);mirror=target(...s.mirror,true);glow=target(...s.bloom,false);gl.bindFramebuffer(gl.FRAMEBUFFER,null);}
  function pass(p,t,w,h){bindTarget(t,w,h);gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.useProgram(p);gl.bindBuffer(gl.ARRAY_BUFFER,quad);onlyAttributes(p,[["aQuad",2,0,0]]);}
  return {resize,dispose,
    beginMirror(){clear(mirror);gl.enable(gl.DEPTH_TEST);gl.enable(gl.BLEND);return mirror;},
    beginMain(){clear(main);gl.enable(gl.DEPTH_TEST);gl.enable(gl.BLEND);return main;},
    uniforms(p,isMirror,t){texture(p,"uShadow",shadow,1);texture(p,"uReflection",isMirror?null:mirror,2);gl.uniform1f(gl.getUniformLocation(p,"uShadowPixel"),1/shadow.w);gl.uniform1f(gl.getUniformLocation(p,"uMirror"),isMirror?1:0);gl.uniform2f(gl.getUniformLocation(p,"uViewport"),t.w,t.h);gl.activeTexture(gl.TEXTURE0);},
    finish(w,h){pass(brightProgram,glow);texture(brightProgram,"uImage",main,0);gl.uniform2f(gl.getUniformLocation(brightProgram,"uPixel"),1/main.w,1/main.h);gl.drawArrays(gl.TRIANGLES,0,6);pass(compositeProgram,null,w,h);texture(compositeProgram,"uImage",main,0);texture(compositeProgram,"uGlow",glow,1);gl.uniform2f(gl.getUniformLocation(compositeProgram,"uPixel"),1/glow.w,1/glow.h);gl.uniform2f(gl.getUniformLocation(compositeProgram,"uScenePixel"),1/main.w,1/main.h);gl.drawArrays(gl.TRIANGLES,0,6);gl.activeTexture(gl.TEXTURE0);gl.enable(gl.DEPTH_TEST);gl.enable(gl.BLEND);}
  };
 }catch(e){dispose();throw e;}
}
return {create,enhanceVertex,enhanceFragment,reflectPoint,lightSpace,sizes,PLANE};
});
