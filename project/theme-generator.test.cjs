const {test}=require("node:test"), assert=require("node:assert/strict"), fs=require("node:fs"), vm=require("node:vm");
const html=fs.readFileSync(require("node:path").join(__dirname,"../docs/index.html"),"utf8");
const [engine, ui]=[...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function setup(hash=''){
 const elements={}, files=[], copies=[], urls=[], examples=[{dataset:{example:"accent violet"}},{dataset:{example:"background #190d32, panel #39205c, accent #ff67d4",effects:"gradient neon"}}];
 function element(){
   const node={children:[],events:{},dataset:{},checked:false,style:{setProperty(k,v){this[k]=v;}},parentElement:{},textContent:"",value:"",
    append(...x){this.children.push(...x);},replaceChildren(){this.children=[];},remove(){this.removed=true;},click(){this.clicked=true;},addEventListener(k,f){this.events[k]=f;}};
   return node;
 }
 const document={getElementById:id=>(elements[id]??=element()),createElement:()=>element(),createTextNode:x=>x,body:element(),querySelectorAll:()=>examples.map(x=>Object.assign(x,{addEventListener(k,f){this[k]=f;}}))};
 const navigator={clipboard:{writeText:async txt=>{copies.push(txt);}}};
 const context=vm.createContext({document,navigator,location:{protocol:'https:',origin:'https://example.test',pathname:'/',hash}, Blob,URL:{createObjectURL:b=>{files.push(b);return "blob:test";},revokeObjectURL:url=>urls.push(url)},setTimeout:fn=>fn()});
 vm.runInContext(engine+"\n"+ui,context);
 return {context,e:elements,files,copies,urls,document,navigator,examples,theme:s=>vm.runInContext("themeFrom("+JSON.stringify(s)+")",context)};
}
test("recognizes named colors in either order and maps exact distinct roles",()=>{
 const a=setup().theme("navy background, amber buttons, panels slate");
 assert.equal(a.bg,"#14213d");assert.equal(a.accent,"#fca311");assert.equal(a.panel,"#334155");
});
test("supports exact hex, short hex, and flags invalid hex",()=>{
 const a=setup().theme("background #abc, accent #123456, panel #12345");
 assert.equal(a.bg,"#aabbcc");assert.equal(a.accent,"#123456");assert.equal(a.invalid,true);
});
test("auto text contrast on light, dark and midtone surfaces",()=>{
 const {context}=setup();
 for(const s of ["background #777777, panel #ffffff, button #000000","light theme with teal accents","dark theme with cream panels"]){
  assert.equal(vm.runInContext("(()=>{const t=themeFrom("+JSON.stringify(s)+"); return ratio(t.ink,t.bg)>=4.5&&ratio(t.panelInk,t.panel)>=4.5&&ratio(t.accentInk,t.accent)>=4.5})()",context),true);
 }
});
test("changing the request updates preview and generated Java from the same palette",()=>{
 const {e}=setup();
 e.prompt.value="background navy, accent amber";e.prompt.events.input();assert.match(e.status.textContent,/Draft changed/);
 e.form.events.submit({preventDefault(){}});
 assert.equal(e.preview.style["--accent"],"#fca311");
 assert.match(e.code.textContent,/public class ThemePreview/);assert.match(e.code.textContent,/new Color\(0xFCA311\)/);
 assert.equal(e.swatches.children.length,4);assert.equal(e.status.textContent,"");
});
test("custom prompts do not become Java source; examples work",()=>{
 const {e,examples}=setup();
 e.prompt.value="<script>UNTRUSTED_MARKER</script>";e.form.events.submit({preventDefault(){}});
 assert.doesNotMatch(e.code.textContent,/UNTRUSTED_MARKER/);
 assert.match(e.status.textContent,/No named colors found/);
 examples[0].click();assert.equal(e.preview.style["--accent"],"#8b5cf6");
});
test("download and copy use current generated content; blocked clipboard reveals source",async()=>{
 const {e,files,copies,urls,document,navigator}=setup();
 e.prompt.value="accent mint";e.form.events.submit({preventDefault(){}});
 e.download.events.click();
 assert.equal(document.body.children[0].download,"ThemePreview.java");
 assert.equal(await files[0].text(),e.code.textContent);assert.deepEqual(urls,["blob:test"]);
 await e.copy.events.click();assert.equal(copies[0],e.code.textContent);
 navigator.clipboard.writeText=async()=>{throw Error("blocked")};await e.copy.events.click();
 assert.match(e["export-status"].textContent,/Clipboard unavailable/);assert.equal(e.code.parentElement.open,true);
});

test("effect toggles update both browser state and Java, independently",()=>{
 const {e}=setup(); e.gradient.checked=true;e.gradient.events.change();
 e.crt.checked=true;e.crt.events.change();
 assert.equal(e.preview.dataset.gradient,"true");assert.equal(e.preview.dataset.crt,"true");assert.equal(e.preview.dataset.neon,"false");
 assert.match(e.code.textContent,/GRADIENT = true/);assert.match(e.code.textContent,/CRT = true/);assert.match(e.code.textContent,/NEON = false/);
 e.gradient.checked=false;e.gradient.events.change();assert.match(e.code.textContent,/GRADIENT = false/);
});
test("presets load both exact colors and effect selections",()=>{
 const {e,examples}=setup();examples[1].click();
 assert.equal(e.preview.style["--accent"],"#ff67d4");assert.equal(e.preview.dataset.neon,"true");assert.equal(e.preview.dataset.crt,"false");
 examples[0].click();assert.equal(e.preview.dataset.neon,"false");
});
test("gradient protects contrast on dark, light, and difficult palettes",()=>{
 const {context}=setup();
 for(const s of ["background #777777, accent #884488","background #333333, accent #EEEEEE","white background, red accent","black background, lime accent"]){
  const code="(()=>{const t=themeFrom("+JSON.stringify(s)+");return Array.from({length:21},(_,i)=>ratio(t.ink,mix(t.bg,effectStyle(t).end,i/20))).every(x=>x>=4.5);})()";
  assert.equal(vm.runInContext(code,context),true);
 }
});

test("hex and picker edits update one exact color and preserve effects",()=>{
 const {e}=setup();e.neon.checked=true;e.neon.events.change();
 e["hex-bg"].value="#aBc";e["hex-bg"].events.change();
 assert.equal(e["pick-bg"].value,"#aabbcc");assert.equal(e.preview.dataset.neon,"true");assert.match(e.code.textContent,/0xAABBCC/);
 e["pick-panel"].value="#123456";e["pick-panel"].events.input();assert.equal(e["hex-panel"].value,"#123456");
 e["hex-bg"].value="oops";e["hex-bg"].events.change();assert.equal(e.preview.style["--bg"],"#aabbcc");
});
test("share and reopen preserves only palette and effect choices",async()=>{
 const {e,copies}=setup();e.prompt.value="accent lime, PRIVATE_NOTE";e.form.events.submit({preventDefault(){}});
 e.neon.checked=true;e.neon.events.change();await e.share.events.click();
 const url=new URL(copies[0]);assert.equal(url.search,"");assert.doesNotMatch(url.href,/PRIVATE_NOTE/);
 assert.match(url.hash,/^#theme=1\.101728\.[0-9a-f]{6}\.a3e635\.010$/);
 const reopened=setup(url.hash).e;
 assert.equal(reopened.preview.style["--accent"],"#a3e635");
 assert.equal(reopened.preview.dataset.neon,"true");
 assert.equal(setup("#theme=1.bad.2a3140.A3E635.010").e.preview.dataset.neon,"false");
});

test("advanced share links keep custom colors, bounded amounts, and density",async()=>{
 const {e,copies}=setup();
 e["ink-window"].value="#abc";e["ink-window"].events.change();
 e["ink-panel"].value="#123456";e["ink-panel"].events.change();
 e["amount-neon"].value="23";e["amount-neon"].events.input();
 e["theme-density"].value="2";e["theme-density"].events.change();
 await e.share.events.click();
 const hash=new URL(copies.at(-1)).hash;
 assert.match(hash,/^#theme=2\..*\.aabbcc\.123456\.-\.60\.23\.60\.2$/);
 const again=setup(hash).e;
 assert.equal(again.preview.dataset.density,"2");
 assert.equal(again.preview.style["--panelInk"],"#123456");
 assert.match(again.code.textContent,/0x123456/);
 again["reset-advanced"].events.click();
 assert.equal(again["ink-panel"].value,"");
 assert.equal(again["amount-neon"].value,"60");
 assert.equal(again.preview.dataset.density,"1");
});

test("advanced decoding rejects mismatched versions, out-of-range amounts and trailing data",()=>{
 const {context}=setup();
 const base="101728.2a3140.a3e635.010";
 const good="#theme=2."+base+".aabbcc.-.-.60.23.60.2";
 const bad=["#theme=1."+base+".aabbcc.-.-.60.23.60.2","#theme=2."+base,good.replace(".23.",".101."),good+"\n",good+"extra",good.replace("aabbcc","NOPE")];
 for (const value of bad){
   assert.equal(vm.runInContext("readThemeFragment("+JSON.stringify(value)+")",context),null);
 }
});

test("custom text can be low contrast without blocking export",()=>{
 const {e}=setup();
 e["ink-panel"].value=e["hex-panel"].value;e["ink-panel"].events.change();
 assert.equal(e.status.dataset.tone,"warning");
 assert.match(e.status.textContent,/Panel text may be hard to read/);
 assert.equal(e["contrast-ratio-panel"].textContent,"1.00:1");
 assert.equal(e["contrast-low-panel"].hidden,false);
 assert.equal(e["contrast-ok-panel"].hidden,true);
 assert.equal(e.download.disabled,false);
});

test("readable named palette shows no warning or diagnostic sentence",()=>{
 const {e}=setup();
 e.prompt.value="navy background, slate panels, amber buttons";e.form.events.submit({preventDefault(){}});
 assert.equal(e.status.textContent,"");
 assert.match(e["contrast-ratio-window"].textContent,/^[0-9.]+:1$/);
 assert.equal(e["contrast-ok-window"].hidden,false);
 assert.equal(e["contrast-low-window"].hidden,true);
});

test("text colors accept theme color names and short hex, with blank restoring Auto",()=>{
 const {e}=setup();
 const windowText=e["ink-window"];
 const panel=e["ink-panel"], accent=e["ink-accent"];
 windowText.value=" Blue ";windowText.events.change();
 panel.value="#abc";panel.events.change();
 accent.value="RED";accent.events.change();
 assert.equal(windowText.value,"#3b82f6");
 assert.equal(panel.value,"#aabbcc");
 assert.equal(accent.value,"#ef4444");
 assert.equal(e["pick-ink-window"].value,"#3b82f6");
 assert.equal(e.preview.style["--accentInk"],"#ef4444");
 windowText.value="not a color";windowText.events.change();
 assert.equal(e.preview.style["--ink"],"#3b82f6");
 windowText.value="";windowText.events.change();
 assert.equal(windowText.value,"");
 assert.equal(e["pick-ink-window"].value,e.preview.style["--ink"]);
});

test("text picker updates the same value used in preview, export, and share links",()=>{
 const {e,context}=setup();
 e["pick-ink-panel"].value="#112233";e["pick-ink-panel"].events.input();
 assert.equal(e["ink-panel"].value,"#112233");
 assert.equal(e.preview.style["--panelInk"],"#112233");
 assert.match(e.code.textContent,/0x112233/i);
 assert.equal(vm.runInContext("currentTheme.panelInk",context),"#112233");
 e.share.events.click();
 assert.match(e["theme-link"].value,/\.112233\./);
 e["reset-advanced"].events.click();
 assert.equal(e["ink-panel"].value,"");
 assert.equal(e["pick-ink-panel"].value,e.preview.style["--panelInk"]);
});
