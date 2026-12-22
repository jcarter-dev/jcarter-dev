/* Web Audio graph: two oscillators per voice → voice filter and ADSR → master → compressor.
   Delay is shared, bounded, and opt-in with the main instrument. No external media. */
(function(root,factory){"use strict";const api=factory(typeof module==="object"&&module.exports?require("./logic.js"):root.JxshSynthLogic);if(typeof module==="object"&&module.exports)module.exports=api;else root.JxshSynthAudio=api})(typeof globalThis!=="undefined"?globalThis:this,function(L){"use strict";
 class SynthEngine {
  constructor(Context){this.Context=Context;this.ctx=null;this.active=new Map();this.all=new Set();this.limit=18;this.on=false;this.p=L.params({waveA:"sawtooth",waveB:"triangle",mix:25,tune:-12,cutoff:64,resonance:17,attack:6,decay:35,sustain:65,release:38,delay:15,volume:42});this.analyser=null;}
  async enable(){if(!this.Context)throw Error("Web Audio is unavailable");if(!this.ctx||this.ctx.state==="closed"){const c=this.ctx=new this.Context();this.bus=c.createGain();this.delay=c.createDelay(1);this.feedback=c.createGain();this.wet=c.createGain();this.master=c.createGain();this.limiter=c.createDynamicsCompressor();this.analyser=c.createAnalyser();
    this.bus.gain.value=.60;this.delay.delayTime.value=.235;this.feedback.gain.value=.28;this.wet.gain.value=this.p.delay;this.master.gain.value=this.p.volume;this.limiter.threshold.value=-15;this.limiter.knee.value=12;this.limiter.ratio.value=12;this.limiter.attack.value=.005;this.limiter.release.value=.24;this.analyser.fftSize=512;
    this.bus.connect(this.master);this.bus.connect(this.delay);this.delay.connect(this.feedback);this.feedback.connect(this.delay);this.delay.connect(this.wet);this.wet.connect(this.master);this.master.connect(this.limiter);this.limiter.connect(this.analyser);this.analyser.connect(c.destination);
   }await this.ctx.resume();if(this.ctx.state!=="running")throw Error("Audio did not start");this.on=true;this.setParams(this.p);return true;}
  setParams(p){this.p=p;if(!this.ctx)return;const t=this.ctx.currentTime;this.master.gain.setTargetAtTime(p.volume,t,.02);this.wet.gain.setTargetAtTime(p.delay,t,.02);for(const v of this.all){if(v.done)continue;v.filter.frequency.setTargetAtTime(Math.min(this.ctx.sampleRate*.42,p.cutoff),t,.035);v.filter.Q.setTargetAtTime(p.resonance,t,.035);}}
  start(source,midi,when){if(!this.on||this.ctx.state!=="running")return null;const c=this.ctx,t=Math.max(c.currentTime,Number.isFinite(when)?when:c.currentTime),p=this.p;
   if(this.active.has(source))this.release(source,t,.04);
   if(this.all.size>=this.limit){const oldest=this.all.values().next().value;if(oldest)this.kill(oldest);}
   const o1=c.createOscillator(),o2=c.createOscillator(),g1=c.createGain(),g2=c.createGain(),filter=c.createBiquadFilter(),env=c.createGain();
   o1.type=p.waveA;o2.type=p.waveB;o1.frequency.value=L.midiToFrequency(midi);o2.frequency.value=L.midiToFrequency(midi+p.tune);g1.gain.value=1-p.mix;g2.gain.value=p.mix;filter.type="lowpass";filter.frequency.value=Math.min(c.sampleRate*.42,p.cutoff);filter.Q.value=p.resonance;
   // Bounded voice peak with shared compression; no maximizing volume on a chord.
   const peak=.115,endAttack=t+p.attack,endDecay=endAttack+p.decay,sustain=peak*p.sustain;
   env.gain.setValueAtTime(0,t);env.gain.linearRampToValueAtTime(peak,endAttack);env.gain.linearRampToValueAtTime(sustain,endDecay);
   o1.connect(g1);o2.connect(g2);g1.connect(filter);g2.connect(filter);filter.connect(env);env.connect(this.bus);
   const v={source,midi,o1,o2,g1,g2,filter,env,start:t,endAttack,endDecay,sustain,peak,released:false,done:false};this.all.add(v);this.active.set(source,v);
   o1.onended=()=>this.remove(v);o1.start(t);o2.start(t);return v;
  }
  levelAt(v,t){if(t<=v.start)return 0;if(t<v.endAttack)return v.peak*(t-v.start)/(v.endAttack-v.start);if(t<v.endDecay)return v.peak+(v.sustain-v.peak)*(t-v.endAttack)/(v.endDecay-v.endAttack);return v.sustain;}
  release(source,when,overrideRelease){const v=this.active.get(source);if(!v)return;const c=this.ctx,t=Math.max(c.currentTime,Number.isFinite(when)?when:c.currentTime),r=Math.max(.015,overrideRelease??this.p.release);
   this.active.delete(source);v.released=true;const level=this.levelAt(v,t);
   // Use a calculated envelope value rather than reading AudioParam.value,
   // which may not reflect a scheduled future ramp.
   try{if(typeof v.env.gain.cancelAndHoldAtTime==="function"){v.env.gain.cancelAndHoldAtTime(t)}else{v.env.gain.cancelScheduledValues(t);if(t>v.start&&t<v.endDecay)v.env.gain.linearRampToValueAtTime(level,t);else v.env.gain.setValueAtTime(level,t)}v.env.gain.linearRampToValueAtTime(0,t+r);v.o1.stop(t+r+.015);v.o2.stop(t+r+.015);}catch{this.kill(v);}
  }
  remove(v){if(v.done)return;v.done=true;this.all.delete(v);if(this.active.get(v.source)===v)this.active.delete(v.source);for(const node of [v.o1,v.o2,v.g1,v.g2,v.filter,v.env]){try{node.disconnect()}catch{}}}
  kill(v){if(!v||v.done)return;const t=this.ctx.currentTime;try{v.env.gain.cancelScheduledValues(t);v.env.gain.setValueAtTime(0,t);v.o1.stop(t);v.o2.stop(t)}catch{}this.remove(v);}
  stopSequence(){for(const v of [...this.all])if(String(v.source).startsWith("seq:"))this.kill(v);}
  panic(){for(const v of [...this.all])this.kill(v);this.active.clear();if(this.ctx){const t=this.ctx.currentTime;this.wet.gain.cancelScheduledValues(t);this.wet.gain.setValueAtTime(0,t);this.feedback.gain.cancelScheduledValues(t);this.feedback.gain.setValueAtTime(0,t);if(this.on){this.wet.gain.setValueAtTime(this.p.delay,t+.45);this.feedback.gain.setValueAtTime(.28,t+.45);}}}
  async disable(){this.on=false;this.panic();const c=this.ctx;this.ctx=null;this.analyser=null;if(c&&c.state!=="closed")await c.close();}
  get voiceCount(){return this.all.size;}
 }
 return {SynthEngine};
});
