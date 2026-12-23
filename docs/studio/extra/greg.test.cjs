"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),g=require("./greg.js");
test("addition, subtraction, multiplication stay within display bounds",()=>{
 for(const mode of ["add","subtract","multiply","divide","mixed"]){
  for(const sample of [0,.1,.2,.333,.5,.67,.85,.9999]){
   const q=g.makeQuestion(mode,()=>sample);
   assert.ok(q.answer>=0&&q.answer<=144);
   assert.equal(g.evaluate(q,String(q.answer)),true);
   assert.equal(g.evaluate(q,String(q.answer+1)),false);
  }
 }
});
test("numeric answer parser rejects markup, signs, blank and overly long input",()=>{
 const q=g.makeQuestion("subtract",()=>0);
 for(const value of ["","-1","1.0","1e2"," 3","1234","<script>",null,3])assert.equal(g.evaluate(q,value),null);
 assert.equal(g.evaluate(q,"009"),true);
});
test("unknown modes and invalid RNG rejected",()=>{
 assert.throws(()=>g.makeQuestion("x"));assert.throws(()=>g.makeQuestion("mixed",()=>1));
});
function fakeDocument(){
  function node(){
    return {textContent:"",value:"",dataset:{},listeners:{},classList:{toggle(){}},addEventListener(type,cb){this.listeners[type]=cb;},click(){this.listeners.click?.({target:this});}};
  }
  const fields=Object.fromEntries(["problem","answer","counter","modeLabel","mode","check","feedback","backspace","clear","newProblem","screen","powerOff","memoryScore","skipProblem","go","equal"].map(id=>[id,node()]));
  fields.mode.value="multiply";
  const keys=Array.from({length:10},(_,i)=>Object.assign(node(),{dataset:{digit:String(i)}}));
  const doc={listeners:{},getElementById:id=>fields[id],querySelectorAll:s=>s==="[data-digit]"?keys:[],addEventListener(type,cb){this.listeners[type]=cb;}};
  return {fields,keys,doc,press(key,tagName="BODY"){let prevented=false;doc.listeners.keydown({key,target:{tagName},preventDefault(){prevented=true;}});return prevented;}};
}
test("mount connects visible score, digit input and check/next state",()=>{
 const {fields,keys,doc}=fakeDocument();
 g.mount(doc);
 const p=fields.problem.textContent.match(/^(\d+) × (\d+) = \?$/);
 const ans=String(Number(p[1])*Number(p[2]));
 for(const n of ans)keys[Number(n)].click();
 assert.equal(fields.answer.textContent,ans);
 fields.check.click();assert.equal(fields.feedback.textContent,"CORRECT! Nice work.");
 assert.equal(fields.counter.textContent,"01 ✓ / 01");assert.equal(fields.check.textContent,"NEXT");
 fields.check.click();assert.equal(fields.answer.textContent,"_");assert.equal(fields.counter.textContent,"01 ✓ / 01");
});
test("mounted keyboard digits work from focused calculator button; mode change and clear work",()=>{
 const {fields,doc,press}=fakeDocument();
 g.mount(doc);
 assert.equal(press("7","BUTTON"),true);assert.equal(fields.answer.textContent,"7");
 press("8");press("Backspace");assert.equal(fields.answer.textContent,"7");
 fields.clear.click();assert.equal(fields.answer.textContent,"_");
 fields.mode.value="add";fields.mode.listeners.change();
 assert.match(fields.problem.textContent,/ \+ /);
 assert.equal(fields.modeLabel.textContent,"ADDITION");
 assert.equal(press("9","SELECT"),false);assert.equal(fields.answer.textContent,"_");
});

test("division questions always have exact integer answers",()=>{
 for(const sample of [0,.2,.5,.99]){const q=g.makeQuestion("divide",()=>sample);
 assert.equal(q.symbol,"÷");assert.equal(q.a/q.b,q.answer);}
});
test("power off prevents score changes until ON resets practice",()=>{
 const {fields,keys,doc}=fakeDocument();g.mount(doc);
 fields.powerOff.click();keys[7].click();fields.check.click();
 assert.equal(fields.answer.textContent,"_");assert.equal(fields.counter.textContent,"00 ✓ / 00");
 fields.clear.click();keys[7].click();assert.equal(fields.answer.textContent,"7");
 fields.memoryScore.click();assert.match(fields.feedback.textContent,/Session score/);
});
