/* Deterministic instrument math and pattern validation. Works in a browser or Node. */
(function(root,factory){"use strict";const api=factory();if(typeof module==="object"&&module.exports)module.exports=api;else root.JxshSynthLogic=api})(typeof globalThis!=="undefined"?globalThis:this,function(){"use strict";
 const NAMES=["C","C♯","D","D♯","E","F","F♯","G","G♯","A","A♯","B"],BLACK=new Set([1,3,6,8,10]),WAVES=new Set(["sine","triangle","square","sawtooth"]);
 const clamp=(n,min,max)=>Math.max(min,Math.min(max,Number.isFinite(+n)?+n:min));
 const midiToFrequency=n=>440*2**((clamp(n,0,127)-69)/12);
 const noteName=n=>NAMES[Math.floor(clamp(n,0,127))%12]+(Math.floor(clamp(n,0,127)/12)-1);
 const intervalForTempo=bpm=>60/clamp(bpm,55,180)/4;
 const timeFromKnob=(v,min,max)=>min*(max/min)**(clamp(v,0,100)/100);
 const hzFromKnob=v=>timeFromKnob(v,100,12000);
 const waveform=w=>WAVES.has(w)?w:"sine";
 const keyboardKeys=["a","w","s","e","d","f","t","g","y","h","u","j","k","o","l","p",";"];
 function keyboardLayout(base=60,count=25){base=clamp(Math.round(base/12)*12,36,84);let white=0;return Array.from({length:count===13?13:25},(_,offset)=>{const midi=base+offset,isBlack=BLACK.has(offset%12),position=isBlack?white:white++;return {midi,label:noteName(midi),short:NAMES[midi%12],isBlack,position,shortcut:keyboardKeys[offset]||""}})}
 function preset(){const values=[48,55,60,55,51,58,63,58,46,53,58,53,43,50,55,50];return values.map((midi,i)=>({midi,on:[0,2,3,4,6,8,10,12,14,15].includes(i)}))}
 function normalizePattern(pattern){return Array.from({length:16},(_,i)=>{const s=pattern&&pattern[i]||{};return {midi:Math.round(clamp(s.midi??60,36,84)),on:s.on===true}})}
 function newPattern(rng=Math.random){const scale=[0,3,5,7,10,12];const roots=[48,51,46,43];return Array.from({length:16},(_,i)=>({midi:roots[Math.floor(i/4)]+scale[Math.floor(clamp(rng(),0,.999999)*scale.length)],on:i%4===0||rng()>.35}))}
 function params(raw={}){return {waveA:waveform(raw.waveA),waveB:waveform(raw.waveB),mix:clamp(raw.mix,0,100)/100,tune:clamp(raw.tune,-12,12),cutoff:hzFromKnob(raw.cutoff),resonance:clamp(raw.resonance,0,100)*.095+.5,attack:timeFromKnob(raw.attack,.008,.8),decay:timeFromKnob(raw.decay,.03,1.3),sustain:clamp(raw.sustain,0,100)/100,release:timeFromKnob(raw.release,.04,1.6),delay:clamp(raw.delay,0,100)*.0045,volume:clamp(raw.volume,0,100)*.7/100}}
 return {NAMES,clamp,midiToFrequency,noteName,intervalForTempo,timeFromKnob,hzFromKnob,waveform,keyboardKeys,keyboardLayout,preset,normalizePattern,newPattern,params};
});
