(function(root,factory){
  "use strict";const oracle=factory();
  if(typeof module==="object"&&module.exports){module.exports=oracle;return;}
  if(root.self!==root.top)root.document.documentElement.classList.add("embedded");
  oracle.mount(root.document);
})(typeof globalThis!=="undefined"?globalThis:this,function(){
  "use strict";
  const modes=["mixed","add","subtract","multiply","divide"];
  function makeQuestion(mode="mixed",random=Math.random){
    if(!modes.includes(mode))throw new RangeError("Invalid practice mode.");
    function roll(n){const v=random();if(typeof v!=="number"||!Number.isFinite(v)||v<0||v>=1)throw new RangeError("Invalid random sample.");return Math.floor(v*n);}
    const type=mode==="mixed"?modes[1+roll(4)]:mode;
    let a,b,answer,symbol;
    if(type==="subtract"){
      a=roll(41)+9;b=roll(a+1);answer=a-b;symbol="−";
    }else if(type==="multiply"){
      a=roll(12)+1;b=roll(12)+1;answer=a*b;symbol="×";
    }else if(type==="divide"){
      b=roll(12)+1;answer=roll(12)+1;a=b*answer;symbol="÷";
    }else{
      a=roll(40)+1;b=roll(40)+1;answer=a+b;symbol="+";
    }
    return Object.freeze({a,b,answer,symbol,type});
  }
  function evaluate(q,input){
    if(typeof input!=="string"||!/^[0-9]{1,3}$/.test(input))return null;
    return Number(input)===q.answer;
  }
  function mount(doc){
    const $=id=>doc.getElementById(id);
    const show=(el,str)=>{el.textContent=str;};
    let question,input="",total=0,correct=0,answered=false,powered=true;
    const labels={mixed:"MIXED PRACTICE",add:"ADDITION",subtract:"SUBTRACTION",multiply:"MULTIPLICATION",divide:"DIVISION"};
    function format(n){return String(n).padStart(2,"0");}
    function display(){
      show($("problem"),question.a+" "+question.symbol+" "+question.b+" = ?");
      show($("answer"),input||"_");show($("counter"),format(correct)+" ✓ / "+format(total));
      show($("modeLabel"),labels[$("mode").value]);
    }
    function next(){if(!powered)return;question=makeQuestion($("mode").value);input="";answered=false;
      show($("check"),"CHECK");show($("feedback"),"Enter your answer, then CHECK.");display();}
    function digit(d){if(!powered)return;if(answered)next();if(input.length<3){input+=d;display();}}
    function erase(){if(!powered||answered)return;input=input.slice(0,-1);display();}
    function clear(){if(!powered){power(true);return;}if(answered){next();return;}input="";display();}
    function check(){
      if(!powered)return;if(answered){next();return;}
      const result=evaluate(question,input);if(result===null){show($("feedback"),"Enter a number first.");return;}
      total++;answered=true;
      if(result){correct++;show($("feedback"),"CORRECT! Nice work.");}
      else{
        show($("feedback"),"The answer is "+question.answer+". Keep going!");
      }
      show($("check"),"NEXT");display();
    }
    function power(on){powered=on;const screen=$("screen");screen.classList.toggle("power-off",!on);
      for(const b of doc.querySelectorAll(".keys button"))if(b.id!=="clear")b.disabled=!on;
      $("mode").disabled=!on;if(on)next();}
    function setMode(mode){if(!powered)return;$("mode").value=mode;next();}
    doc.querySelectorAll("[data-mode]").forEach(b=>b.addEventListener("click",()=>setMode(b.dataset.mode)));
    $("powerOff").addEventListener("click",()=>power(false));
    $("memoryScore").addEventListener("click",()=>{if(powered)show($("feedback"),"Session score: "+correct+" correct of "+total+".")});
    $("skipProblem").addEventListener("click",next);$("go").addEventListener("click",next);$("equal").addEventListener("click",check);
    doc.querySelectorAll("[data-digit]").forEach(b=>b.addEventListener("click",()=>digit(b.dataset.digit)));
    $("backspace").addEventListener("click",erase);$("clear").addEventListener("click",clear);
    $("check").addEventListener("click",check);$("newProblem").addEventListener("click",next);
    $("mode").addEventListener("change",next);
    doc.addEventListener("keydown",e=>{
      if(e.ctrlKey||e.altKey||e.metaKey||e.isComposing||e.repeat||
         /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName))return;
      if(/^[0-9]$/.test(e.key)){e.preventDefault();digit(e.key);}
      else if(e.key==="Backspace"){e.preventDefault();erase();}
      else if(e.key==="Escape"&&powered){clear();}
      else if(e.key==="Enter"&&!/^(BUTTON|A)$/.test(e.target.tagName)){e.preventDefault();check();}
    });
    next();
  }
  return Object.freeze({makeQuestion,evaluate,mount});
});
