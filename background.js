chrome.action.onClicked.addListener(()=>{chrome.tabs.create({url:chrome.runtime.getURL("workspace.html")})});

chrome.runtime.onMessage.addListener((msg,sender,sendResp)=>{
  if(msg.action!=="EXECUTE_PROMPT_ACROSS_FRAMES") return;
  var prompt=msg.prompt;
  chrome.tabs.query({active:true,currentWindow:true},(tabs)=>{
    var tab=sender.tab||(tabs&&tabs[0]);
    if(!tab||!tab.id){sendResp({status:"error",error:"no tab"});return}
    chrome.webNavigation.getAllFrames({tabId:tab.id},(frames)=>{
      if(!frames){sendResp({status:"error",error:"no frames"});return}
      var httpFrames=frames.filter(f=>f.url.startsWith("http"));
      var byDomain={};
      httpFrames.forEach(f=>{
        try{var u=new URL(f.url);var d=u.hostname;
        if(!byDomain[d]||(f.parentFrameId!==-1&&(!byDomain[d]||byDomain[d].parentFrameId!==-1&&f.frameId<byDomain[d].frameId))){
          byDomain[d]=f
        }}catch(e){}
      });
      var targets=[];
      Object.keys(byDomain).forEach(d=>{
        if(d.indexOf("perplexity.ai")!==-1||d.indexOf("arena.ai")!==-1||d.indexOf("lmarena.ai")!==-1){
          targets.push(byDomain[d])
        }
      });
      if(targets.length===0){sendResp({status:"error",error:"no target frames"});return}
      var results=[];var pending=targets.length;
      targets.forEach(t=>{
        chrome.scripting.executeScript({
          target:{tabId:tab.id,frameIds:[t.frameId]},
          func:injectAndSend,
          args:[prompt]
        }).then(r=>{
          results=results.concat(r);pending--;
          if(pending===0)sendResp({status:"success",results:results})
        }).catch(e=>{
          results.push({result:{success:false,error:e.message}});pending--;
          if(pending===0)sendResp({status:"success",results:results})
        })
      })
    })
  });
  return true;
});

function injectAndSend(text){
  try{
    var host=window.location.hostname;
    function findInput(){
      var sels=["textarea","div[contenteditable='true']","input[type='text']"];
      for(var i=0;i<sels.length;i++){
        var els=document.querySelectorAll(sels[i]);
        for(var j=0;j<els.length;j++){
          if(els[j].offsetParent!==null&&!els[j].disabled)return els[j]
        }
      }
      return null
    }
    function setVal(el,val){
      el.focus();
      if(el.isContentEditable){
        document.execCommand("selectAll",false,null);
        document.execCommand("insertText",false,val);
        el.dispatchEvent(new Event("input",{bubbles:true}));
      }else{
        var proto=el instanceof HTMLTextAreaElement?HTMLTextAreaElement.prototype:HTMLInputElement.prototype;
        var desc=Object.getOwnPropertyDescriptor(proto,"value");
        if(desc&&desc.set){desc.set.call(el,val)}else{el.value=val}
        el.dispatchEvent(new Event("input",{bubbles:true}));
        el.dispatchEvent(new Event("change",{bubbles:true}));
      }
    }
    function clickSend(el){
      var c=el.closest("form")||el.parentElement;
      if(c){
        var btns=c.querySelectorAll("button");
        for(var k=0;k<btns.length;k++){
          var a=(btns[k].getAttribute("aria-label")||"").toLowerCase();
          var t2=(btns[k].innerText||"").toLowerCase();
          if(!btns[k].disabled&&(a.indexOf("send")!==-1||a.indexOf("submit")!==-1||t2.indexOf("send")!==-1||t2.indexOf("submit")!==-1)){
            btns[k].click();return true
          }
        }
      }
      var o={key:"Enter",code:"Enter",keyCode:13,which:13,bubbles:true,cancelable:true};
      el.dispatchEvent(new KeyboardEvent("keydown",o));
      el.dispatchEvent(new KeyboardEvent("keypress",o));
      el.dispatchEvent(new KeyboardEvent("keyup",o));
      return true
    }
    var inp=findInput();
    if(inp){
      setVal(inp,text);
      setTimeout(function(){clickSend(inp)},200);
      return{success:true,host:host,found:true}
    }
    return{success:false,host:host,found:false}
  }catch(e){return{success:false,error:e.message}}
}