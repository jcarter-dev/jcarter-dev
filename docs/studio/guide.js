"use strict";
(function(root,factory){
 const api=factory();
 if(typeof module!=="undefined"&&module.exports)module.exports=api;
 else root.StudioGuide=api;
})(typeof window!=="undefined"?window:globalThis,()=>{
const KEY="jxsh.studio.guide.v1";
const STEPS=Object.freeze([
 {id:"welcome",title:"Welcome to 2089.",text:"This is an interactive room, not a video. Drag to look around and tap the objects to try them. Let’s explore together.",button:"Start the tour"},
 {id:"computer",title:"Power up the computer",text:"The vintage terminal is home to the portfolio. Boot it, open any application, then choose Return to room to continue.",button:"Boot terminal",pin:"pin-computer"},
 {id:"synth",title:"Play the synthesizer",text:"The instrument on the left is a real sound synthesizer. Turn on audio and play a few notes, or try its sequencer.",button:"Open SYNTH",pin:"pin-synth"},
 {id:"greg",title:"Meet Greg the Oracle",text:"Try the retro calculator inspired by my first collaborative frontend project with Max.",button:"Open Greg",pin:"pin-greg"},
 {id:"gallery",title:"Discover the hologram",text:"The floating sculpture is a miniature of AUREL. Customize its shape and material, or open the full exhibition.",button:"Open hologram",pin:"pin-art"},
 {id:"orbital",title:"Explore the solar system",text:"From planets to atmospheres, ORBITAL puts a tiny universe inside the workstation.",button:"Open ORBITAL",pin:"pin-orbital"},
 {id:"projects",title:"Make yourself at home",text:"Discover the snow globe, frosted pane and handheld game in the room. Projects has every application and direct links; use Room for lighting and graphics.",button:"Browse all projects"}
].map(Object.freeze));
function shouldOffer(storage,override){
 if(override==="0")return false;
 if(override==="1")return true;
 try{return storage?.getItem(KEY)!=="seen"}catch{return true}
}
function remember(storage){try{storage?.setItem(KEY,"seen")}catch{}}
function stepIndex(i,delta){return Math.max(0,Math.min(STEPS.length-1,i+delta))}
function create(doc,actions,storage,override){
 const $=id=>doc.getElementById(id),card=$("guideCard"),toggle=$("guideToggle"),primary=$("guidePrimary"),skip=$("guideSkip"),back=$("guideBack"),next=$("guideNext");
 let index=0,active=false;
 function render(){
  const s=STEPS[index];
  card.hidden=!active;
  toggle.setAttribute("aria-expanded",String(active));
  $("guideTitle").textContent=s.title;
  $("guideText").textContent=s.text;
  $("guideProgress").textContent=index===0?"STUDIO GUIDE":index===STEPS.length-1?"TOUR COMPLETE":"STOP "+index+" / "+(STEPS.length-2);
  primary.textContent=s.button;
  back.hidden=index===0;
  next.hidden=index===0||index===STEPS.length-1;
  skip.textContent=index===0?"Explore on my own":index===STEPS.length-1?"Finish":"End tour";
  for(const pin of doc.querySelectorAll(".pin.guide-target"))pin.classList.remove("guide-target");
  if(active&&s.pin)$(s.pin)?.classList.add("guide-target");
 }
 function open(focus=false){index=0;active=true;render();if(focus)primary.focus()}
 function end(focus=false){remember(storage);active=false;render();if(focus)toggle.focus()}
 function move(delta){index=stepIndex(index,delta);render();primary.focus()}
 function visit(id){
  if(active&&STEPS[index].id===id){index=stepIndex(index,1);render()}
 }
 toggle.addEventListener("click",()=>{
  if(active&&card.getClientRects().length){end();return}
  actions.reveal?.();
  if(active){render();primary.focus()}else open(true);
 });
 skip.addEventListener("click",()=>end(true));
 back.addEventListener("click",()=>move(-1));
 next.addEventListener("click",()=>move(1));
 primary.addEventListener("click",()=>{
  const id=STEPS[index].id;
  if(id==="welcome"){remember(storage);move(1);return}
  if(id==="projects"){end();actions.projects();return}
  actions[id]?.();
 });
 if(shouldOffer(storage,override))open();else render();
 return {visit,end,get step(){return STEPS[index].id},get active(){return active}};
}
return {KEY,STEPS,shouldOffer,remember,stepIndex,create};
});
