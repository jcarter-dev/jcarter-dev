/* JXSH Studio — deliberately scoped, local Afterglow shelf import. */
(function(root,factory){
  "use strict";
  const palette=factory();
  if(typeof module==="object"&&module.exports)module.exports=palette;
  else root.StudioPalette=palette;
})(typeof globalThis!=="undefined"?globalThis:this,function(){
  "use strict";
  const MAX_BYTES=16*1024,MAX_PALETTES=32;
  const HEX=/^[0-9a-f]{6}$/, NAME=/^[^\u0000-\u001f\u007f]{1,48}$/u;
  const properties={
    bg:"--studio-palette-bg",panel:"--studio-palette-panel",
    accent:"--studio-palette-accent",ink:"--studio-palette-ink",
    panelInk:"--studio-palette-panel-ink",accentInk:"--studio-palette-accent-ink",
    border:"--studio-palette-border",gradientEnd:"--studio-palette-gradient-end",
    glow:"--studio-palette-glow",scanAlpha:"--studio-palette-scan-alpha"
  };
  const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
  const exact=(o,ks)=>o!==null&&typeof o==="object"&&!Array.isArray(o)&&
    Object.keys(o).length===ks.length&&ks.every(k=>own(o,k));
  function fail(){throw new Error("Not a valid Afterglow palette backup.");}
  function parseTheme(value){
    if(typeof value!=="string"||value.length>100)fail();
    const parts=value.split(".");
    const ver=parts[0]==="#theme=1"?1:parts[0]==="#theme=2"?2:0;
    if(!ver||parts.length!==(ver===1?5:12)||
       !parts.slice(1,4).every(x=>HEX.test(x))||!/^[01]{3}$/.test(parts[4]))fail();
    let inks=["","",""],amounts=[60,60,60],density=1;
    if(ver===2){
      const rawInks=parts.slice(5,8),rawAmounts=parts.slice(8,11);
      if(!rawInks.every(x=>x==="-"||HEX.test(x))||
         !rawAmounts.every(x=>/^(0|[1-9][0-9]?|100)$/.test(x))||
         !/^[012]$/.test(parts[11]))fail();
      inks=rawInks.map(x=>x==="-"?"":"#"+x);
      amounts=rawAmounts.map(Number);
      density=Number(parts[11]);
      // Afterglow writes a v1 fragment when all advanced settings are default.
      if(!inks.some(Boolean)&&amounts.every(x=>x===60)&&density===1)fail();
    }
    return {colors:{bg:"#"+parts[1],panel:"#"+parts[2],accent:"#"+parts[3]},
      effects:{gradient:parts[4][0]==="1",neon:parts[4][1]==="1",crt:parts[4][2]==="1"},
      advanced:{inks,amounts,density}};
  }
  function parse(raw){
    if(typeof raw!=="string")fail();
    if(raw.length>MAX_BYTES||new TextEncoder().encode(raw).byteLength>MAX_BYTES)
      throw new Error("Afterglow backup exceeds 16 KB.");
    let data;
    try{data=JSON.parse(raw);}catch{fail();}
    if(!exact(data,["version","palettes"])||data.version!==1||
       !Array.isArray(data.palettes)||data.palettes.length>MAX_PALETTES)fail();
    const seen=new Set(),result=[];
    for(const x of data.palettes){
      if(!exact(x,["name","theme"])||typeof x.name!=="string"||x.name.trim()!==x.name||
         !NAME.test(x.name))fail();
      const normalized=parseTheme(x.theme),key=JSON.stringify([x.name,x.theme]);
      if(!seen.has(key)){seen.add(key);result.push({name:x.name,theme:x.theme,...normalized});}
    }
    return result;
  }
  const channels=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));
  function luminance(hex){return channels(hex).map(x=>x/255).map(x=>
    x<=.04045?x/12.92:Math.pow((x+.055)/1.055,2.4)).reduce((a,x,i)=>
    a+x*[.2126,.7152,.0722][i],0);}
  function contrast(a,b){const x=luminance(a),y=luminance(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);}
  function mix(a,b,amt){const aa=channels(a),bb=channels(b);
    return "#"+aa.map((v,i)=>Math.round(v+(bb[i]-v)*amt).toString(16).padStart(2,"0")).join("");}
  const chooseInk=color=>contrast("#000000",color)>=contrast("#ffffff",color)?"#000000":"#ffffff";
  function styleFor(palette){
    // Only the validated original theme fragment controls CSS values.
    const {colors,effects,advanced}=parseTheme(palette.theme);
    const adjustments=[];
    const textFor=(bg,custom,label)=>{
      if(custom&&contrast(custom,bg)>=4.5)return custom;
      if(custom)adjustments.push(label);
      return chooseInk(bg);
    };
    const bg=colors.bg,panel=colors.panel,accent=colors.accent;
    const ink=textFor(bg,advanced.inks[0],"window text");
    const panelInk=textFor(panel,advanced.inks[1],"panel text");
    const accentInk=textFor(accent,advanced.inks[2],"button text");
    let gradientEnd=bg;
    const limit=effects.gradient?Math.round(advanced.amounts[0]/2):0;
    for(let t=limit;t>=1;t--){
      const candidate=mix(bg,accent,t/100);
      if(Array.from({length:21},(_,j)=>contrast(ink,mix(bg,candidate,j/20))).every(r=>r>=4.5)){
        gradientEnd=candidate;break;
      }
    }
    // Mix on the panel, so the border is distinct even if accent and panel coincide.
    const border=contrast(accent,panel)>=3?accent:mix(panel,panelInk,.65);
    const glow=String(effects.neon?advanced.amounts[1]/100:0);
    const scanAlpha=String(effects.crt?Math.min(.10,advanced.amounts[2]/1000):0);
    return {values:{bg,panel,accent,ink,panelInk,accentInk,border,gradientEnd,glow,scanAlpha},adjustments};
  }
  function apply(element,palette){
    if(!element||!element.style||typeof element.style.setProperty!=="function"||
       typeof element.style.removeProperty!=="function")throw new TypeError("Expected a styled element.");
    if(palette==null){
      Object.values(properties).forEach(key=>element.style.removeProperty(key));
      return {applied:false,adjustments:[]};
    }
    if(typeof palette!=="object")fail();
    const {values,adjustments}=styleFor(palette);
    // Do not mutate the DOM until the complete import has passed validation.
    for(const [key,value] of Object.entries(values))element.style.setProperty(properties[key],value);
    return {applied:true,adjustments};
  }
  return Object.freeze({parse,apply});
});
