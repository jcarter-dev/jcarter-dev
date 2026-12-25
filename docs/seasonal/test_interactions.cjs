// Runs the exact inline scripts from the standalone HTML pages against a
// small DOM/canvas test double. This tests event/state logic, not real rendering.
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const path = require('node:path');
const root = __dirname;
let checks=0;
const check=(actual,expected)=>{assert.equal(actual,expected);checks++};
const scripts=name=>Array.from(fs.readFileSync(path.join(root,name+'.html'),'utf8').matchAll(/<script>([\s\S]*?)<\/script>/g),m=>m[1]);
class El{
 constructor(id){this.id=id;this.listeners={};this.style={};this.dataset={};const classes=new Set();this.classList={toggle(c,on){if(on===undefined)on=!classes.has(c);on?classes.add(c):classes.delete(c);return on},add(c){classes.add(c)},remove(c){classes.delete(c)},contains(c){return classes.has(c)}};this.paused=true;this.currentTime=0;this.playedCalls=0;this.attrs={};this.width=this.height=400;}
 addEventListener(ev,cb){(this.listeners[ev]??=[]).push(cb)}
 removeEventListener(ev,cb){this.listeners[ev]=(this.listeners[ev]||[]).filter(x=>x!==cb)}
 emit(ev,e={}){for(const fn of this.listeners[ev]||[])fn(e);return this['on'+ev]?.(e)}
 setAttribute(k,v){this.attrs[k]=String(v)}
 removeAttribute(k){delete this.attrs[k]}
 append(){}
 focus(){this.focused=true}
 showModal(){this.open=true}
 close(){this.open=false;this.emit('close')}
 play(){this.paused=false;this.playedCalls++;return Promise.resolve()}
 pause(){this.paused=true}
 getBoundingClientRect(){return {width:400,height:400,left:0,top:0}}
 getContext(){return new Proxy({createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}})},{get(t,p){return p in t?t[p]:()=>{}},set(t,p,v){t[p]=v;return true}})}
 setPointerCapture(){}
}
function setup(name, reduceMotion=true){
 const els={}, get=id=>(els[id]??=new El(id));
 const doc=new El('document');doc.documentElement=get('html');
 doc.getElementById=get;doc.createElementNS=()=>new El('svg');doc.querySelector=get;
 doc.querySelectorAll=()=>[new El('r1'),new El('r2'),new El('r3')];doc.dispatchEvent=e=>doc.emit(e.type,e);
 const win=new El('window');
 const reduce={matches:reduceMotion,addEventListener(){}};
 let timerId=0;const timers=new Map();const context=vm.createContext({document:doc,window:win,devicePixelRatio:1,matchMedia:()=>reduce,ResizeObserver:class{observe(){}},
  requestAnimationFrame:()=>1,cancelAnimationFrame(){},setTimeout:(fn,ms)=>{timers.set(++timerId,{fn,ms});return timerId},clearTimeout:id=>timers.delete(id),Event:class{constructor(type){this.type=type}},console});
 for(const script of scripts(name))vm.runInContext(script,context,{filename:name+'.html'});
 return {get,doc,win,context,timers};
}
(async()=>{
 // Globe: no audio dependency; stars and scene initialize; button, key, drag,
 // permission fallback and accessible dialog work with reduced motion enabled.
 {
 const {get}=setup('globe');
 get('shake').emit('click');checks++;
 get('stage').emit('keydown',{key:'Enter',preventDefault(){}});checks++;
 get('stage').emit('pointerdown',{clientX:50,clientY:40,pointerId:1});
 get('stage').emit('pointermove',{clientX:160,clientY:160,pointerId:1});
 get('stage').emit('pointerup',{pointerId:1});checks++;
 await get('motion').listeners.click[0]();check(get('status').textContent.includes("Motion isn't available"),true);
 get('reveal').emit('click');check(get('letter').open,true);check(get('letter-title').focused,true);
 get('close').emit('click');check(get('letter').open,false);check(get('reveal').focused,true);
 }
 // Frost: prime one licensed sound clip, wipe along a real series of strokes,
 // ensure repeated strokes and incidental touches don't duplicate the saved trace.
 {
 const {get,context}=setup('window');const pane=get('frost'), audio=get('wipe-sfx');
 get('begin-wipe').emit('click');await Promise.resolve();check(get('begin-wipe').hidden,true);check(audio.paused,true);
 pane.emit('pointerdown',{pointerId:1,clientX:30,clientY:40});pane.emit('pointermove',{pointerId:1,clientX:360,clientY:40});
 let progress=parseInt(get('status').textContent,10);assert(progress>0&&progress<82);checks++;
 const before=vm.runInContext('trail.length',context);
 pane.emit('pointerdown',{pointerId:2,clientX:100,clientY:300});pane.emit('pointermove',{pointerId:2,clientX:300,clientY:300});
 check(vm.runInContext('trail.length',context),before);
 pane.emit('pointerup',{pointerId:1});check(audio.paused,true);
 for(let i=0;i<6;i++){pane.emit('pointerdown',{pointerId:1,clientX:30,clientY:40});pane.emit('pointermove',{pointerId:1,clientX:360,clientY:40});pane.emit('pointerup',{pointerId:1})}
 check(vm.runInContext('trail.length',context),before);
 for(let y=20;y<=380;y+=40){
  if(vm.runInContext('complete',context))break;
  pane.emit('pointerdown',{pointerId:1,clientX:10,clientY:y});pane.emit('pointermove',{pointerId:1,clientX:390,clientY:y});pane.emit('pointerup',{pointerId:1});
 }
 check(get('status').textContent,'100% cleared');check(vm.runInContext('complete',context),true);check(audio.paused,true);
 get('reset').emit('click');check(get('status').textContent,'0% cleared');check(vm.runInContext('trail.length',context),0);
 get('wipe-toggle').emit('click'); const n=audio.playedCalls;
 pane.emit('pointerdown',{pointerId:1,clientX:30,clientY:40});pane.emit('pointerup',{pointerId:1});check(audio.playedCalls,n);
 get('reveal').emit('click');check(get('status').textContent,'100% cleared');
 }
 // Firehouse: reject wrong sequence; repeatedly play identified sound; hint,
 // completion dialogue, mute, reopening and reset without skipping states.
 {
 const {get,timers,win}=setup('firehouse');
 const truck=get('truck'),scene=get('scene'),clip=get('sfx-truck');
 const active=()=>scene.classList.contains('truck-active');
 const tap=()=>truck.emit('click');
 tap();check(active(),true);check(truck.attrs['aria-pressed'],'true');check(clip.paused,false);check(scene.dataset.step,0);
 tap();check(active(),false);check(clip.paused,true);check(truck.attrs['aria-pressed'],'false');check(timers.size,0);
 tap();check(clip.playedCalls,2);const timer=[...timers.values()].find(t=>t.ms===3300);check(!!timer,true);timer.fn();check(active(),false);check(clip.paused,true);
 tap();get('sound').emit('click');check(active(),false);check(clip.paused,true);
 tap();check(active(),true);check(clip.playedCalls,3);get('reset').emit('click');check(active(),false);check(scene.dataset.step,0);
 get('sound').emit('click');tap();win.emit('pagehide');check(active(),false);check(clip.paused,true);
 tap();get('bell').emit('click');check(active(),false);check(clip.paused,true);check(scene.dataset.step,0);
 get('sfx-bell').playedCalls=0;
 get('bell').emit('click');check(get('scene').dataset.step,0);check(get('sfx-bell').playedCalls,1);
 get('hint').emit('click');check(get('feedback').textContent,'Look beside the left-hand door.');
 get('lantern').emit('click');get('lantern').emit('click');check(get('scene').dataset.step,1);check(get('sfx-lantern').playedCalls,2);
 get('bell').emit('click');check(get('scene').dataset.step,2);
 get('mark').emit('click');check(get('scene').dataset.step,3);check(get('letter').open,true);check(get('message').hidden,false);
 get('close').emit('click');check(get('letter').open,false);
 get('mark').emit('click');check(get('letter').open,false);check(get('sfx-mark').playedCalls,2);
 get('message').emit('click');check(get('letter').open,true);
 get('close').emit('click');get('sound').emit('click');get('mark').emit('click');check(get('sfx-mark').playedCalls,2);
 get('reset').emit('click');check(get('scene').dataset.step,0);check(get('message').hidden,true);
 }
 console.log('PASS: '+checks+' interaction assertions across all three exact inline scripts.');
})().catch(err=>{console.error(err);process.exitCode=1});
