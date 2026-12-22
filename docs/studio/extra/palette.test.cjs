"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),StudioPalette=require("./palette.js");
const pack=(palettes)=>JSON.stringify({version:1,palettes});
const basic="#theme=1.190d32.39205c.ff67b4.110";
const extended="#theme=2.190d32.39205c.ff67b4.111.-.ffffff.000000.30.80.100.2";
function receiver(){
  const m=new Map();
  return {m,element:{style:{setProperty:(k,v)=>m.set(k,v),removeProperty:k=>m.delete(k)}}};
}
test("accepts canonical v1 and v2 shelf backup, preserves order",()=>{
  const list=StudioPalette.parse(pack([{name:"Vaporwave",theme:basic},{name:"Violet",theme:extended}]));
  assert.equal(list.length,2);assert.equal(list[0].colors.bg,"#190d32");
  assert.deepEqual(list[0].effects,{gradient:true,neon:true,crt:false});
  assert.deepEqual(list[1].advanced,{inks:["","#ffffff","#000000"],amounts:[30,80,100],density:2});
});
test("matches shelf deduplication and accepts empty backups",()=>{
  const row={name:"Vaporwave",theme:basic};assert.equal(StudioPalette.parse(pack([row,row])).length,1);
  assert.deepEqual(StudioPalette.parse(pack([])),[]);
});
test("rejects unknown fields, wrong versions, noncanonical, invalid CSS, oversized file",()=>{
  for(const raw of [
    "[]",'{"version":2,"palettes":[]}', '{"version":1,"palettes":[],"__proto__":{}}',
    pack([{name:"safe",theme:basic,other:"x"}]),
    pack([{name:" safe ",theme:basic}]),
    pack([{name:"safe\n",theme:basic}]),
    pack([{name:"safe",theme:basic.replace("190d32","url(x)")}]),
    pack([{name:"safe",theme:basic.replace("190d32","190D32")}]),
    pack([{name:"safe",theme:basic.replace(".110",".112")}]),
    pack([{name:"safe",theme:extended.replace(".30.",".101.")}]),
    pack([{name:"safe",theme:"#theme=2.190d32.39205c.ff67b4.110.-.-.-.60.60.60.1"}]),
    pack(Array.from({length:33},(_,i)=>({name:"x"+i,theme:basic}))),
    "x".repeat(16385)
  ])assert.throws(()=>StudioPalette.parse(raw));
});
test("apply emits only allowlisted, scoped CSS values and reset clears them",()=>{
  const {m,element}=receiver();
  assert.equal(StudioPalette.apply(element,StudioPalette.parse(pack([{name:"x",theme:extended}]))[0]).applied,true);
  assert.equal(m.size,10);assert.equal(m.get("--studio-palette-bg"),"#190d32");
  assert.equal(m.get("--studio-palette-accent"),"#ff67b4");
  assert.equal(m.get("--studio-palette-panel-ink"),"#ffffff");
  assert.equal(m.get("--studio-palette-glow"),"0.8");
  assert.equal(m.get("--studio-palette-scan-alpha"),"0.1");
  assert.equal(StudioPalette.apply(element,null).applied,false);assert.equal(m.size,0);
});
test("unsafe custom text is repaired, forged properties ignored, forged theme rejected atomically",()=>{
  const {m,element}=receiver();
  const t="#theme=2.190d32.39205c.ff67b4.111.190d32.39205c.ff67b4.30.80.100.2";
  const p=StudioPalette.parse(pack([{name:"x",theme:t}]))[0];
  p.colors={bg:"url(evil)"};p.advanced={};
  const result=StudioPalette.apply(element,p);
  assert.deepEqual(result.adjustments,["window text","panel text","button text"]);
  assert.equal(m.get("--studio-palette-bg"),"#190d32");
  const before=[...m];assert.throws(()=>StudioPalette.apply(element,{theme:"url(x)"}));assert.deepEqual([...m],before);
});
