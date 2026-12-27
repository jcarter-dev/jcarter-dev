const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const Room=require('./scene.js'),App=require('./app.js'),Aurel=require('./aurel-geometry.js');
test('room mesh has finite vertex positions, normals, colors and UVs',()=>{const m=Room.mesh();assert.equal(m.length%36,0);assert.ok(m.length>12000);assert.ok(m.every(Number.isFinite));for(let i=0;i<m.length;i+=12){assert.ok(Math.abs(Math.hypot(...m.slice(i+3,i+6))-1)<.0001);for(const c of m.slice(i+6,i+9))assert.ok(c>=0&&c<=1)}});
test('camera axes remain normalized and perpendicular across views',()=>{for(const az of [-.8,0,.8])for(const el of [-.43,0,.58])for(const d of [0,.5,1]){const c=Room.camera(az,el,1,1.4,d);for(const axis of [c.right,c.up,c.forward])assert.ok(Math.abs(Math.hypot(...axis)-1)<1e-6);assert.ok(Math.abs(c.right.reduce((a,v,i)=>a+v*c.forward[i],0))<1e-6);assert.ok(Room.project(Room.anchors.computer,c).every(Number.isFinite))}});
test('first-person camera puts the CRT and orbital anchor on screen at all tested aspect ratios',()=>{for(const aspect of [.35,.45,.8,1.2,2.1]){const cam=Room.camera(0,0,1,aspect);for(const key of ["computer","orbital"]){const p=Room.project(Room.anchors[key],cam);assert.ok(p&&p[0]>0&&p[0]<1&&p[1]>0&&p[1]<1)}}});
test('panorama generation is deterministic and remains modest in size',()=>{const City=require('./city.js');const generate=()=>{const a=[];City.build({box:(...v)=>a.push(['box',...v]),cylinder:(...v)=>a.push(['cylinder',...v]),front:(...v)=>a.push(['front',...v])});return a};const first=generate();assert.deepEqual(first,generate());assert.ok(first.length>100&&first.length<250);for(const v of first){assert.ok(v.slice(1,7).every(Number.isFinite));assert.ok(v[4]>0&&v[5]>0&&v[6]>0)}});
test('objects behind camera cannot be picked',()=>{const c=Room.camera();assert.equal(Room.project(c.eye.map((v,i)=>v-c.forward[i]),c),null)});
test('embedded application registry is fixed and local routes exist',()=>{assert.equal(Object.keys(App.APPS).length,11);for(const v of Object.values(App.APPS)){if(v.url.startsWith('https:'))assert.equal(new URL(v.url).origin,'https://jcarter-dev.github.io');else if(!v.url.startsWith('../'))assert.ok(fs.existsSync(path.join(__dirname,v.url.split('?')[0]))) } assert.equal(App.APPS.screensaver.url,'orbital/index.html?screensaver=1');assert.deepEqual([App.APPS.globe.url,App.APPS.winterwindow.url,App.APPS.firehouse.url],['../seasonal/globe.html','../seasonal/window.html','../seasonal/firehouse.html'])});
test('terminal uses known commands, never executes arbitrary shell',()=>{assert.match(App.command('help'),/Available commands/);assert.match(App.command('odysseus'),/Visual Easter egg only/);assert.match(App.command('projects'),/SYNTH/);assert.equal(App.command('clear'),null);assert.match(App.command('rm -rf /'),/Unknown command/);assert.equal(App.command(' '),'')});
test('miniature uses finite original AUREL geometric forms',()=>{for(const k of Object.keys(Aurel.models)){const m=Aurel.mesh(k,56,12);assert.ok(m.positions.every(Number.isFinite));assert.ok(m.normals.every(Number.isFinite));assert.ok(m.indices.every(i=>i<m.positions.length/3));}});
test('all application and action buttons map to known controls',()=>{const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8'),ids=[...html.matchAll(/\[?\bid="([^"]+)"/g)].map(m=>m[1]);assert.equal(ids.length,new Set(ids).size);for(const m of html.matchAll(/data-app="([^"]+)"/g))assert.ok(Object.hasOwn(App.APPS,m[1]));});
test('instrument is seated on left wing without occupying PC seating bay',()=>{
 for(const x of [-3.105,-.895])for(const z of [1.04,2.06]){
   const p=Room.transformSynth(x,1.23,z);
   assert.ok(p[0]<-2.7&&p[0]>-4.3);
   assert.ok(p[2]>-1.70&&p[2]<1.37);
   assert.equal(p[1],1.23);
 }
 assert.ok(Room.anchors.synth[0]<-2.7);
 for(const a of [.35,.45,.8,1.45,2.1]){
    const p=Room.project(Room.anchors.synth,Room.camera(-.62,-.10,1,a));
    assert.ok(p&&p[0]>.05&&p[0]<.95&&p[1]>.05&&p[1]<.92);
 }
});
test('physical key legend UVs stay inside their dedicated atlas quadrant',()=>{
 const m=Room.mesh();let count=0;
 for(let i=0;i<m.length;i+=12)if(m[i+9]===17){assert.ok(m[i+10]>=0&&m[i+10]<=.5);assert.ok(m[i+11]>=.5&&m[i+11]<=1);count++;}
 assert.equal(count,4*15*6);
});
const Cinema=require('./cinematic.js');
test('cinematic render targets are bounded, nonzero and preserve reflection aspect',()=>{
 for(const [w,h] of [[1363,936],[412,870],[4096,2160],[1,1]]){const s=Cinema.sizes(w,h);for(const [x,y] of Object.values(s))assert.ok(x>=1&&y>=1&&x<=2048&&y<=2048);assert.ok(Math.max(...s.mirror)<=1024);assert.ok(s.bloom[0]<=s.main[0]&&s.bloom[1]<=s.main[1]);}
 assert.deepEqual(Cinema.sizes(800,600).mirror,[480,360]);
});
test('planar mirror is involutive and fixes the desktop plane',()=>{
 for(const p of [[0,Cinema.PLANE,0],[2,2.5,-3],[-4,-.1,1]])assert.ok(Cinema.reflectPoint(Cinema.reflectPoint(p)).every((v,i)=>Math.abs(v-p[i])<1e-10));
 assert.deepEqual(Cinema.reflectPoint([2,Cinema.PLANE,4]),[2,Cinema.PLANE,4]);
});
test('light-space comparison puts overhead objects nearer the shadow camera',()=>{
 const p=Cinema.lightSpace([0,1.2,-.1]);assert.deepEqual(p,[.5,.5,.5]);
 const above=Cinema.lightSpace([0,2.2,-.1]);assert.ok(above[2]<p[2]);
});
test('cinematic shaders inject mirror, PCF shadow and optical passes, not into the base renderer',()=>{
 const text=fs.readFileSync(path.join(__dirname,'scene.js'),'utf8');
 const v=text.match(/const VERT=`([\s\S]*?)`;/)[1],f=text.match(/const FRAG=`([\s\S]*?)`;/)[1];
 const cv=Cinema.enhanceVertex(v),cf=Cinema.enhanceFragment(f);
 assert.ok(cv.includes('vShadow=lightSpace(pos)')&&cv.includes('reflected.y=')&&cv.includes('gl_Position=vec4(d,.9999,1.)'));
 for(const marker of ['visibility(n)','compareShadow','microfacet(n,v','texture2D(uReflection','nightSky()','if(uMirror>.5&&vP.y<'])assert.ok(cf.includes(marker),marker);
 assert.ok(cf.includes('gl_FragColor=vec4(nightSky(),1.)'));
 assert.ok(!v.includes('uMirror')&&!f.includes('uShadow'));
});
test('window frame has continuous mullions and no isolated diagonal brace; power icon is vector',()=>{
 const scene=fs.readFileSync(path.join(__dirname,'scene.js'),'utf8'),html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8');
 assert.match(scene,/beam\(\[x-\.36,\.38,-3\.02\],\[x\+\.33,8\.25,-3\.02\]/);
 assert.doesNotMatch(scene,/beam\(\[-7,1\.13/);
 assert.equal((html.match(/<svg class="power-symbol"/g)||[]).length,3);assert.ok(!html.includes("⏻"));
});
test('high-density phone uses sharper Auto and still targets within pixel budgets',()=>{
 const phone={width:412,height:870,dpr:2.625};
 const auto=Room.resolution(phone),still=Room.resolution({...phone,quality:"cinematic",motion:false}),eco=Room.resolution({...phone,quality:"eco"});
 assert.equal(auto.width,576);assert.equal(auto.height,1218);
 assert.equal(still.width,824);assert.equal(still.height,1740);
 assert.ok(eco.width<auto.width&&still.width>auto.width);
 assert.ok(still.width*still.height<=2400000);
});
test('stationary supersampling is bounded on large displays and returns to moving resolution during drag',()=>{
 for(const q of ["eco","auto","high","cinematic"])for(const [width,height,dpr]of [[1363,936,1],[3840,2160,2],[320,640,3],[0,0,1]]){
  const r=Room.resolution({width,height,dpr,quality:q,motion:false});
  assert.ok(r.width>=1&&r.height>=1&&r.width*r.height<=(q==="cinematic"?2400000:3200000));
  assert.ok(Math.max(r.width,r.height)<=(q==="cinematic"?2048:3072));
 }
 const opts={width:412,height:870,dpr:3,quality:"cinematic",motion:false};
 assert.ok(Room.resolution(opts).width>Room.resolution({...opts,interacting:true}).width);
});
test('only an available derivative extension enables footprint filtering; mipmapped atlas is local',()=>{
 const code=fs.readFileSync(path.join(__dirname,'scene.js'),'utf8');
 assert.match(code,/getExtension\("OES_standard_derivatives"\)/);
 assert.match(code,/#ifdef STUDIO_AA/);
 assert.match(code,/return max\(fwidth\(p\),vec2\(\.005\)\)/);
 assert.match(code,/gl.generateMipmap\(gl.TEXTURE_2D\)/);
 assert.ok(Room.mesh().length/12<100000);
});

const Guide=require('./guide.js');
function guideFixture(override=null,seen=false){
 let storageValue=seen?"seen":null;
 const storage={getItem:k=>storageValue,setItem:(k,v)=>{assert.equal(k,Guide.KEY);storageValue=v}};
 function node(id){const listeners={},classes=new Set();return {id,hidden:false,textContent:"",attrs:{},classes,focused:false,classList:{add:k=>classes.add(k),remove:k=>classes.delete(k)},setAttribute(k,v){this.attrs[k]=v},addEventListener(k,v){listeners[k]=v},click(){listeners.click?.()},focus(){this.focused=true},getClientRects(){return this.hidden||this.concealed?[]:[{}]}}}
 const ids=["guideCard","guideToggle","guidePrimary","guideSkip","guideBack","guideNext","guideTitle","guideText","guideProgress",...Guide.STEPS.filter(s=>s.pin).map(s=>s.pin)];
 const nodes=Object.fromEntries(ids.map(id=>[id,node(id)]));
 const doc={getElementById:id=>nodes[id],querySelectorAll:()=>Object.values(nodes).filter(n=>n.classes.has("guide-target"))};
 const calls=[];let guide;const actions={projects:()=>calls.push("projects"),reveal:()=>{nodes.guideCard.concealed=false}};
 for(const s of Guide.STEPS.filter(s=>s.pin))actions[s.id]=()=>{calls.push(s.id);guide.visit(s.id)};
 guide=Guide.create(doc,actions,storage,override);return {guide,nodes,calls,storage};
}
test('visitor guide is offered only before a local choice and can be forced or disabled',()=>{
 let f=guideFixture();assert.equal(f.guide.active,true);assert.equal(f.guide.step,"welcome");
 f.nodes.guideSkip.click();assert.equal(f.guide.active,false);assert.equal(f.storage.getItem(Guide.KEY),"seen");
 assert.equal(guideFixture(null,true).guide.active,false);
 assert.equal(guideFixture("1",true).guide.active,true);
 assert.equal(guideFixture("0",false).guide.active,false);
 assert.equal(Guide.shouldOffer({getItem(){throw Error("disabled")}},null),true);
 assert.doesNotThrow(()=>Guide.remember({setItem(){throw Error("disabled")}}));
});
test('tour visits five real entry points, marks one object at a time, then opens projects',()=>{
 const {guide,nodes,calls}=guideFixture();nodes.guidePrimary.click();assert.equal(guide.step,"computer");
 assert.equal(nodes["pin-computer"].classes.has("guide-target"),true);
 guide.visit("greg");assert.equal(guide.step,"computer");
 for(const id of ["computer","synth","greg","gallery","orbital"]){assert.equal(guide.step,id);nodes.guidePrimary.click()}
 assert.equal(guide.step,"projects");assert.ok(Object.values(nodes).every(n=>!n.classes.has("guide-target")));
 nodes.guidePrimary.click();assert.equal(guide.active,false);assert.deepEqual(calls,["computer","synth","greg","gallery","orbital","projects"]);
});
test('guide skip/back and manual object interaction work; concealed guide resumes from menu',()=>{
 const {guide,nodes,calls}=guideFixture();nodes.guidePrimary.click();nodes.guideNext.click();assert.equal(guide.step,"synth");nodes.guideBack.click();assert.equal(guide.step,"computer");
 guide.visit("computer");assert.equal(guide.step,"synth");assert.equal(calls.length,0);
 nodes.guideCard.concealed=true;nodes.guideToggle.click();assert.equal(guide.active,true);assert.equal(guide.step,"synth");
 nodes.guideToggle.click();assert.equal(guide.active,false);nodes.guideToggle.click();assert.equal(guide.step,"welcome");
});

test('expansion exhibits map to fixed physical anchors and are visible in desktop default view',()=>{const keys=['globe','winterwindow','firehouse'];const c=Room.camera(0,0,1,1.5);for(const k of keys){const p=Room.project(Room.anchors[k],c);assert.ok(p&&p[0]>.045&&p[0]<.955&&p[1]>.055&&p[1]<.92)}assert.ok(Room.anchors.globe[1]>1.15);assert.ok(Room.anchors.firehouse[0]<-1.5);assert.ok(Room.anchors.winterwindow[2]>-3.16)});
test('all new exhibits have keyboard-reachable spatial buttons and direct full page routes',()=>{const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8');for(const k of ['globe','winterwindow','firehouse']){assert.match(html,new RegExp('id="pin-'+k+'"[^>]+data-app="'+k+'"'));assert.ok(html.includes('href="'+App.APPS[k].url+'"'));assert.ok((html.match(new RegExp('data-app="'+k+'"','g'))||[]).length>=3)}});
test('glass and ice use bounded vertex geometry and translucent materials excluded from cinematic shadow pass',()=>{const mesh=Room.mesh();let glass=0,ice=0;for(let i=0;i<mesh.length;i+=12){if(mesh[i+9]===19)glass++;if(mesh[i+9]===20)ice++}assert.equal(glass,12*28*6);assert.equal(ice,6);const shader=fs.readFileSync(path.join(__dirname,'cinematic.js'),'utf8');assert.match(shader,/m>18\.5/)});
test('radio is silent and instrument pattern does not compose or prepopulate active notes',()=>{const source=fs.readFileSync(path.join(__dirname,'app.js'),'utf8');assert.doesNotMatch(source,/createOscillator|radioTimer|const notes=/);const L=require('./synth/logic.js');assert.ok(L.preset().every(s=>!s.on));assert.ok(L.newPattern().every(s=>!s.on))});

function pointerFixture(){
 const handlers={},events=[],captures=[];
 const canvas={addEventListener:(name,fn)=>handlers[name]=fn,setPointerCapture:id=>captures.push(id)};
 Room.bindPointerControls(canvas,{
  onMove:(dx,dy)=>events.push(['move',dx,dy]),onTap:e=>events.push(['tap',e.pointerId]),
  onDragStart:()=>events.push(['start']),onDragEnd:()=>events.push(['end']),
  onHover:e=>events.push(['hover',e.pointerId]),onLeave:()=>events.push(['leave'])
 });
 const emit=(type,x=0,y=0,other={})=>handlers[type]({pointerId:1,isPrimary:true,button:0,pointerType:"touch",clientX:x,clientY:y,...other});
 return {emit,events,captures,canvas};
}
test('pointer jitter is a tap without camera drift',()=>{
 const f=pointerFixture();
 f.emit('pointerdown',100,100);f.emit('pointermove',104,103);f.emit('pointerup',98,100);
 assert.deepEqual(f.events,[['tap',1]]);assert.deepEqual(f.captures,[1]);
});
test('a drag that returns to its starting point does not activate a hotspot',()=>{
 const f=pointerFixture();
 f.emit('pointerdown');f.emit('pointermove',15,0);f.emit('pointermove',0,0);f.emit('pointerup');
 assert.deepEqual(f.events,[['start'],['move',15,0],['move',-15,0],['end']]);
});
test('unrelated fingers cannot replace, finish or cancel the captured pointer',()=>{
 const f=pointerFixture(),extra={pointerId:2,isPrimary:false};
 f.emit('pointerdown');f.emit('pointerdown',0,0,extra);f.emit('pointermove',100,0,extra);
 f.emit('pointerup',0,0,extra);f.emit('pointercancel',0,0,extra);f.emit('lostpointercapture',0,0,extra);
 f.emit('pointermove',20,0);f.emit('pointerup',20,0);
 assert.deepEqual(f.events,[['start'],['move',20,0],['end']]);assert.deepEqual(f.captures,[1]);
});
test('cancel and lost capture end movement once and allow a later tap',()=>{
 for(const kind of ['pointercancel','lostpointercapture']){
  const f=pointerFixture();f.emit('pointerdown');f.emit('pointermove',7,0);f.emit(kind);f.emit('pointerup',7,0);
  f.emit('pointerdown');f.emit('pointerup');
  assert.deepEqual(f.events,[['start'],['move',7,0],['end'],['tap',1]]);
 }
});
test('right clicks, secondary-only touches and uncaptured gestures cannot activate objects',()=>{
 const f=pointerFixture();
 f.emit('pointerdown',0,0,{pointerType:'mouse',button:2});f.emit('pointerup');
 f.emit('pointerdown',0,0,{isPrimary:false});f.emit('pointerup');f.canvas.setPointerCapture=()=>{throw Error('no capture')};
 f.emit('pointerdown');f.emit('pointerup');assert.deepEqual(f.events,[]);
});
test('pointer release far from the initial point is not a tap even if no moves were delivered',()=>{
 const f=pointerFixture();f.emit('pointerdown');f.emit('pointerup',12,0);
 assert.deepEqual(f.events,[]);
});
test('constellation is emitted behind room glass in depth order',()=>{const source=fs.readFileSync(path.join(__dirname,'scene.js'),'utf8');assert.ok(source.indexOf('const constellation=')<source.indexOf('front(0,4.7,-3.16'));});

// Exercise the actual browser entry point with disposable file/DOM doubles.
function paletteImportFixture(){
 const vm=require('node:vm'),nodes=new Map();
 const node=id=>{
  if(!nodes.has(id)){
   const handlers={},props=new Map();
   nodes.set(id,{id,handlers,props,options:[],value:'',textContent:'',disabled:false,
    style:{setProperty:(k,v)=>props.set(k,v),removeProperty:k=>props.delete(k)},
    setAttribute(){},addEventListener(k,v){handlers[k]=v},
    replaceChildren(...children){this.options=children;this.value=children[0]?.value||''},
    add(option){this.options.push(option)},focus(){},classList:{toggle(){},contains(){return false},remove(){}}
   });
  }
  return nodes.get(id);
 };
 const document={getElementById:node,querySelector:node,querySelectorAll:()=>[],addEventListener(){},body:node('body')};
 const window={StudioRoom:{create:()=>({ready:false})},StudioPalette:require('./extra/palette.js'),addEventListener(){}};
 vm.runInNewContext(fs.readFileSync(path.join(__dirname,'app.js'),'utf8'),{window,document,matchMedia:()=>({matches:false}),location:{search:''},URLSearchParams,Option:function(text,value){this.text=text;this.value=value}});
 const select=node('paletteSelect'),status=node('paletteStatus'),desktop=node('desktop');
 const importFile=(file)=>node('paletteFile').handlers.change({target:{files:file?[file]:[]}});
 const backup=name=>JSON.stringify({version:1,palettes:[{name,theme:'#theme=1.111111.222222.ffeeaa.000'}]});
 const file=name=>({size:100,text:async()=>backup(name)});
 return {select,status,desktop,importFile,file,backup};
}
test('invalid replacement cannot leave an earlier palette selectable or change the applied appearance',async()=>{
 const f=paletteImportFixture();
 await f.importFile(f.file('First'));
 f.select.value='0';f.select.handlers.change({target:f.select});
 const applied=[...f.desktop.props];assert.ok(applied.length>0);
 await f.importFile({size:10,text:async()=>'{bad json'});
 assert.equal(f.select.disabled,true);assert.equal(f.select.options.length,1);
 assert.match(f.status.textContent,/not a valid/i);
 assert.deepEqual([...f.desktop.props],applied);
});
test('late completion of an older file cannot overwrite a newer palette selection or error',async()=>{
 const f=paletteImportFixture();
 let resolve;
 const older=f.importFile({size:100,text:()=>new Promise(r=>resolve=r)});
 await f.importFile(f.file('Newest'));
 resolve(f.backup('Old'));await older;
 assert.equal(f.select.options[1]?.text,'Newest');
 let reject;
 const pending=f.importFile({size:100,text:()=>new Promise((_,r)=>reject=r)});
 await f.importFile(f.file('Keep'));
 reject(Error('old failure'));await pending;
 assert.equal(f.select.options[1]?.text,'Keep');
 assert.match(f.status.textContent,/1 palette/);
});
test('palette selection stays disabled during a pending or empty read and oversized files never read',async()=>{
 const f=paletteImportFixture();
 await f.importFile(f.file('First'));
 let resolve;const pending=f.importFile({size:50,text:()=>new Promise(r=>resolve=r)});
 assert.equal(f.select.disabled,true);assert.equal(f.select.options.length,1);assert.match(f.status.textContent,/Reading/);
 resolve(JSON.stringify({version:1,palettes:[]}));await pending;
 assert.equal(f.select.disabled,true);assert.match(f.status.textContent,/No saved palettes/);
 await f.importFile({size:16385,text:()=>{throw Error('must not call text')}});
 assert.equal(f.select.disabled,true);assert.match(f.status.textContent,/exceeds 16 KB/);
});

test('palette backup file picker has a specific accessible name and linked help',()=>{
 const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8');
 const input=html.match(/<input\b[^>]*\bid="paletteFile"[^>]*>/)?.[0];
 assert.ok(input,'palette file input exists');
 assert.match(input,/\btype="file"/);
 assert.match(input,/\baria-label="Afterglow palette backup file"/);
 assert.match(input,/\baria-describedby="paletteHelp"/);
 assert.match(html,/<p id="paletteHelp">Import a local Afterglow palette backup[^<]+<\/p>/);
 assert.doesNotMatch(input,/\b(?:tabindex|disabled|hidden)(?:=|\s|>)/);
 assert.match(html,/<p id="paletteStatus" role="status"><\/p>/);
});
