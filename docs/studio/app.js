"use strict";
(function(root,factory){const api=factory();if(typeof module!=="undefined"&&module.exports)module.exports=api;else {root.StudioApp=api;api.init();}})(typeof window!=="undefined"?window:globalThis,()=>{
const APPS=Object.freeze({
 afterglow:{title:"Afterglow",url:"https://jcarter-dev.github.io/jcarter-dev/"},
 aurel:{title:"AUREL | Form in Motion",url:"https://jcarter-dev.github.io/aurel-3d/"},
 java:{title:"Java Workflow Assistant",url:"https://jcarter-dev.github.io/java-workflow-assistant/"},
 linux:{title:"Linux Lab Tutor",url:"https://jcarter-dev.github.io/linux-lab-tutor/"},
 orbital:{title:"ORBITAL | Planetarium",url:"orbital/index.html"},
 screensaver:{title:"ORBITAL | Screen saver",url:"orbital/index.html?screensaver=1"},
 synth:{title:"SYNTH | Virtual instrument",url:"synth/index.html"},
 greg:{title:"Greg the Oracle",url:"extra/index.html"}
});
function command(input,now=new Date()){
 const q=String(input||"").trim().toLowerCase();if(!q)return "";
 switch(q){case "help":return "Available commands: help, projects, about, date, clear, odysseus.";
 case "projects":return "Afterglow — Java Swing palette studio\nAUREL — WebGL exhibition\nJava Workflow Assistant — compiler diagnostics\nLinux Lab Tutor — command practice\nORBITAL — solar system explorer\nSYNTH — browser synthesizer\nGreg the Oracle — collaborative coursework";
 case "about":return "JXSH Studio / Josh Carter\nComputer Science student, Fayetteville State University.\nA.A.S. Computer Programming & Development, FTCC.\nSoftware, graphic design, privacy and local-first tools.";
 case "date":return now.toLocaleString();
 case "odysseus":return "PROJECT ODYSSEUS — UNDER DEVELOPMENT\nVisual Easter egg only. No connection to private systems.";
 case "clear":return null;
 default:return "Unknown command. Type help. This terminal does not execute shell commands."}
}
function init(){
const $=id=>document.getElementById(id),reduce=matchMedia("(prefers-reduced-motion: reduce)"),dialog=$("desktopDialog"),status=$("message"),stage=$("stage");
let guide=null,powered=false,booting=false,bootTimer=null,opened=null,previousFocus=null,lamp=true,radio=false,desk=false,motion=!reduce.matches&&new URLSearchParams(location.search).get("motion")!=="off",clockTimer=null,palettes=[],radioCtx=null,radioTimer=null,radioGain=null;
const scoped=$("desktop"),log=$("terminalLog");
const scene=window.StudioRoom.create($("room"),stage,{pins:{computer:$("pin-computer"),lamp:$("pin-lamp"),radio:$("pin-radio"),gallery:$("pin-art"),synth:$("pin-synth"),greg:$("pin-greg"),orbital:$("pin-orbital"),odysseus:$("pin-odysseus")},onFallback:()=>fallback(),onRestore:()=>restore(),onQualityFallback:()=>{$("quality").value="auto";status.textContent="Cinematic graphics unavailable; Auto restored.";},onObject:key=>{if(["synth","greg","orbital"].includes(key))showDesktop(key);else actions[key]?.()}});
function fallback(){$("renderStatus").textContent="STATIC VIEW";["zoomIn","zoomOut","reset","viewButton","instrumentView","motionButton","quality","roomLight","lampButton","holoForm","holoMaterial"].forEach(i=>$(i).disabled=true);status.textContent="3D graphics are unavailable. The controls and all projects still work."}
function restore(){$("renderStatus").textContent="LIVE 3D / INTERACTIVE";["zoomIn","zoomOut","reset","viewButton","instrumentView","motionButton","quality","roomLight","lampButton","holoForm","holoMaterial"].forEach(i=>$(i).disabled=false)}
if(scene.ready)restore();
scene.setMotion?.(motion);$("motionButton").setAttribute("aria-pressed",String(motion));$("motionButton").textContent=motion?"Motion on":"Motion off";
function notice(s){status.textContent=s}
function panel(which,on){const id=which==="tools"?"roomToolsToggle":"projectsToggle",target=which==="tools"?"controls":"projectsPanel";document.body.classList.toggle(which+"-open",on);$(id).setAttribute("aria-expanded",String(on));$(target).inert=!on;if(on)panel(which==="tools"?"projects":"tools",false)}
$("roomToolsToggle").onclick=()=>panel("tools",!document.body.classList.contains("tools-open"));$("projectsToggle").onclick=()=>panel("projects",!document.body.classList.contains("projects-open"));$("hintsToggle").onclick=()=>{let on=document.body.classList.toggle("hints-on");$("hintsToggle").setAttribute("aria-pressed",String(on));notice(on?"Object hints enabled.":"Object hints hidden.")};
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!dialog.open){panel("tools",false);panel("projects",false);$("holoPanel").hidden=true}});

function setLamp(v){lamp=v;scene.setLamp(v);$("lampButton").setAttribute("aria-pressed",String(v));$("lampState").textContent=v?"ON":"OFF";notice(v?"Warm desk light on.":"Desk light off.")}
function setDesk(v){desk=v;scene.setDesk(v);$("viewButton").setAttribute("aria-pressed",String(v));$("viewButton").textContent=v?"⌖ Room view":"⌖ Desk view"}
function haltRadio(){if(radioTimer)clearInterval(radioTimer);radioTimer=null;if(radioCtx&&radioCtx.state!=="closed")radioCtx.close().catch(()=>{});radioCtx=null;radioGain=null;radio=false;$("radioButton").setAttribute("aria-pressed","false");$("radioState").textContent="OFF"}
async function toggleRadio(){
 if(radio||radioCtx){haltRadio();notice("Ambient radio paused.");return;}
 const AC=window.AudioContext||window.webkitAudioContext;if(!AC){notice("Audio is unavailable in this browser.");return;}
 try{radioCtx=new AC();const session=radioCtx;await session.resume();if(radioCtx!==session||session.state==="closed")return;radioGain=session.createGain();radioGain.gain.value=Number($("volume").value)/100*.12;radioGain.connect(session.destination);radio=true;let step=0;
 const notes=[[130.81,164.81,196],[110,130.81,164.81],[87.31,130.81,174.61],[98,146.83,196]];
 function play(){if(!radio||!radioCtx)return;let now=radioCtx.currentTime;for(const [i,f]of notes[step++%notes.length].entries()){let osc=radioCtx.createOscillator(),g=radioCtx.createGain();osc.type=i===1?"triangle":"sine";osc.frequency.value=f;g.gain.setValueAtTime(0,now);g.gain.linearRampToValueAtTime(.15,now+.25+i*.09);g.gain.exponentialRampToValueAtTime(.001,now+2.6);osc.connect(g);g.connect(radioGain);osc.start(now);osc.stop(now+2.7)}}
 play();radioTimer=setInterval(play,2800);$("radioButton").setAttribute("aria-pressed","true");$("radioState").textContent="ON";notice("Ambient radio playing: original synthesized chords.");
 }catch{haltRadio();notice("Unable to start audio.")}
}
document.addEventListener("visibilitychange",()=>{if(document.hidden&&radio)haltRadio()});
$("roomLight").addEventListener("input",e=>scene.setRoom?.(Number(e.target.value)/100));$("volume").addEventListener("input",()=>{if(radioGain&&radioCtx)radioGain.gain.setTargetAtTime(Number($("volume").value)/100*.12,radioCtx.currentTime,.05)});
function clock(){$("deskClock").textContent=new Date().toLocaleTimeString([], {hour:"2-digit",minute:"2-digit"})}
function showSection(name){for(const [key,id]of [["home","homeDesktop"],["app","appWindow"],["terminal","terminalWindow"],["settings","settingsWindow"]])$(id).hidden=key!==name}
function clearFrame(){const f=$("appFrameWrap");f.replaceChildren();$("appWindow").classList.remove("local-app");opened=null}
function home(){clearFrame();showSection("home");$("startButton").focus()}
function loadApplication(key){const app=APPS[key];if(!app)return;clearFrame();opened=key;showSection("app");$("appTitle").textContent=app.title;const url=new URL(app.url,location.href);$("appWindow").classList.toggle("local-app",!app.url.startsWith("https:"));$("externalApp").href=url.href;const iframe=document.createElement("iframe");iframe.title=app.title;iframe.src=url.href;
 // Only project-owned, allowlisted pages are navigable. Local audio modules need audio permission.
 iframe.referrerPolicy="no-referrer";iframe.loading="eager";iframe.setAttribute("allow","autoplay 'self'");$("appFrameWrap").append(iframe);
 if(key==="screensaver"||key==="orbital")scene.setOrbital(true);
}
function finishBoot(){if(!booting)return;clearInterval(bootTimer);bootTimer=null;booting=false;$("boot").hidden=true;$("desktop").hidden=false;clock();if(opened)loadApplication(opened);else home();$("startButton").focus()}
function showDesktop(app=null){if(app&&!Object.hasOwn(APPS,app))return;
 guide?.visit(app||"computer");previousFocus=document.activeElement;opened=app;panel("tools",false);panel("projects",false);$("holoPanel").hidden=true;
 if(!dialog.open){dialog.showModal();scene.setSuspended?.(true);clock();clockTimer=setInterval(clock,15000)}
 if(powered){booting=false;$("boot").hidden=true;$("desktop").hidden=false;if(app)loadApplication(app);else home();$("startButton").focus();return}
 powered=true;scene.setPower(true);booting=true;$("desktop").hidden=true;$("boot").hidden=false;const lines=["INITIALIZING VIDEO SYSTEM ...","MEMORY CHECK ................ OK","LOCAL APPLICATIONS .......... OK","NETWORK OPTIONAL ............ OK","BOOTING STUDIO WORKSTATION ..."];
 $("bootText").textContent=lines[0];let n=1;
 if(reduce.matches){finishBoot();return}
 bootTimer=setInterval(()=>{if(n<lines.length){$("bootText").textContent+="\n"+lines[n++];}else finishBoot()},340);$("skipBoot").focus();
}
function closeDesktop(off=false){if(off){powered=false;scene.setPower(false);scene.setOrbital(false)}else if(powered)scene.setOrbital(true);if(bootTimer)clearInterval(bootTimer);bootTimer=null;booting=false;if(clockTimer)clearInterval(clockTimer);clockTimer=null;clearFrame();if(dialog.open)dialog.close();scene.setSuspended?.(false);(previousFocus?.closest("[inert]")?document.querySelector(".immersive-boot button"):previousFocus)?.focus?.()}
dialog.addEventListener("cancel",e=>{e.preventDefault();closeDesktop(false)});
$("skipBoot").onclick=finishBoot;$("closeDesktop").onclick=()=>closeDesktop(false);$("powerOff").onclick=()=>closeDesktop(true);$("startButton").onclick=home;$("closeApp").onclick=home;
$("terminalButton").onclick=()=>{clearFrame();showSection("terminal");if(!log.textContent)log.textContent="JXSH Terminal 1.0 — type help.\n";$("terminalInput").focus()};
$("closeTerminal").onclick=home;$("terminalForm").addEventListener("submit",e=>{e.preventDefault();const input=$("terminalInput"),cmd=input.value.trim();input.value="";if(!cmd)return;const result=command(cmd);if(result===null){log.textContent="";return}log.textContent+="\njxsh:~$ "+cmd+"\n"+result+"\n";if(log.textContent.length>25000)log.textContent=log.textContent.slice(-18000);log.scrollTop=log.scrollHeight;input.focus()});
$("settingsButton").onclick=()=>{clearFrame();showSection("settings")};$("closeSettings").onclick=home;
function displaySettings(){const screen=document.querySelector(".crt-screen");screen.style.setProperty("--crt-scan",Number($("scanlines").value)/100);screen.style.setProperty("--crt-radius",(2+Number($("curvature").value)*.2)+"px");screen.style.boxShadow="inset 0 0 24px #000, 0 0 "+Math.round(Number($("phosphor").value)*.24)+"px #7ecb77"+Math.round(Number($("phosphor").value)*1.2).toString(16).padStart(2,"0")}
for(const id of ["scanlines","phosphor","curvature"])$(id).addEventListener("input",displaySettings);displaySettings();
$("paletteFile").addEventListener("change",async e=>{const f=e.target.files[0];if(!f)return;$("paletteStatus").textContent="";try{if(!window.StudioPalette)throw Error("Importer unavailable");if(f.size>16384)throw Error("Backup exceeds 16 KB.");palettes=window.StudioPalette.parse(await f.text());const sel=$("paletteSelect");sel.replaceChildren(new Option("Choose palette",""));palettes.forEach((p,i)=>sel.add(new Option(p.name,String(i))));sel.disabled=!palettes.length;$("paletteStatus").textContent=palettes.length+" palette(s) available."}catch(err){$("paletteStatus").textContent=err.message}});
$("paletteSelect").addEventListener("change",e=>{if(!e.target.value)return;try{const p=palettes[Number(e.target.value)];if(!p)throw Error("Select a palette");const result=window.StudioPalette.apply(scoped,p);$("scanlines").value=p.effects.crt?p.advanced.amounts[2]:0;$("phosphor").value=p.effects.neon?p.advanced.amounts[1]:0;displaySettings();$("paletteStatus").textContent="Applied "+p.name+(result.adjustments?.length?" with contrast corrections.":".")}catch(err){$("paletteStatus").textContent=err.message}});
$("resetAppearance").onclick=()=>{window.StudioPalette?.apply(scoped,null);$("paletteSelect").value="";$("scanlines").value=18;$("phosphor").value=35;$("curvature").value=40;displaySettings();$("paletteStatus").textContent="Default appearance restored."};
const actions={computer:()=>showDesktop(),lamp:()=>setLamp(!lamp),radio:toggleRadio,gallery:()=>{const p=$("holoPanel");p.hidden=!p.hidden;if(!p.hidden){guide?.visit("gallery");notice(scene.ready?"AUREL miniature: select a form and material.":"3D is unavailable here. Open the full exhibition for its static fallback.");$("holoForm").focus()}},odysseus:()=>notice("PROJECT ODYSSEUS — UNDER DEVELOPMENT. Visual Easter egg only; no private system connected.")};
document.querySelectorAll("[data-action]").forEach(b=>b.addEventListener("click",()=>actions[b.dataset.action]?.()));document.querySelectorAll("[data-app]").forEach(b=>b.addEventListener("click",()=>{const key=b.dataset.app;if(dialog.open&&!booting)loadApplication(key);else showDesktop(key)}));
$("closeHolo").onclick=()=>{$("holoPanel").hidden=true;notice("Gallery controls closed.");if(guide?.active)$("guidePrimary").focus();else $("pin-art").focus()};$("holoForm").onchange=e=>scene.setHoloForm?.(e.target.value);$("holoMaterial").onchange=e=>scene.setHoloMaterial?.(e.target.value);
$("quality").onchange=e=>{const chosen=e.target.value;const actual=scene.setQuality?.(chosen);if(actual)e.target.value=actual;if(chosen==="cinematic"&&actual==="cinematic")notice("Cinematic quality · real shadows and desk reflections.")};
if(scene.ready&&new URLSearchParams(location.search).get("quality")==="cinematic"){$("quality").value=scene.setQuality("cinematic");}$("zoomIn").onclick=()=>scene.zoomBy(.12);$("zoomOut").onclick=()=>scene.zoomBy(-.12);$("reset").onclick=()=>{scene.reset();desk=false;$("viewButton").setAttribute("aria-pressed","false");$("viewButton").textContent="⌖ Desk view";notice("2089 / NIGHT SHIFT")};$("viewButton").onclick=()=>setDesk(!desk);$("instrumentView").onclick=()=>{desk=false;$("viewButton").setAttribute("aria-pressed","false");$("viewButton").textContent="⌖ Desk view";scene.focusInstrument();panel("tools",false);notice("Instrument workstation. Tap SYNTH to play.");};$("motionButton").onclick=()=>{motion=!motion;scene.setMotion?.(motion);$("motionButton").setAttribute("aria-pressed",String(motion));$("motionButton").textContent=motion?"Motion on":"Motion off"};
if(reduce.addEventListener)reduce.addEventListener("change",e=>{motion=!e.matches;scene.setMotion?.(motion);$("motionButton").setAttribute("aria-pressed",String(motion));$("motionButton").textContent=motion?"Motion on":"Motion off"});
let guideStorage;try{guideStorage=window.localStorage}catch{}
guide=window.StudioGuide?.create(document,{
 computer:()=>showDesktop(),synth:()=>showDesktop("synth"),greg:()=>showDesktop("greg"),
 gallery:()=>{if($("holoPanel").hidden)actions.gallery();else guide.visit("gallery")},
 reveal:()=>{panel("tools",false);panel("projects",false);$("holoPanel").hidden=true},
 orbital:()=>showDesktop("orbital"),projects:()=>{panel("projects",true);$("projectsToggle").focus()}
},guideStorage,new URLSearchParams(location.search).get("guide"));
window.addEventListener("pagehide",()=>{haltRadio();clearFrame()});
}
return {APPS,command,init};
});
