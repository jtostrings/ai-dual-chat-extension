document.addEventListener("DOMContentLoaded",()=>{
  var pi=document.getElementById("prompt-input");
  var sb=document.getElementById("send-btn");
  var fp=document.getElementById("frame-perplexity");
  var fa=document.getElementById("frame-arena");
  var st=document.getElementById("status-text");
  var sending=false;

  document.getElementById("reload-left").addEventListener("click",()=>{
    fp.src="https://www.perplexity.ai?_t="+Date.now()});
  document.getElementById("reload-right").addEventListener("click",()=>{
    fa.src="https://arena.ai/search/side-by-side?_t="+Date.now()});
  document.getElementById("reset-both").addEventListener("click",()=>{
    fp.src="https://www.perplexity.ai?_t="+Date.now();
    fa.src="https://arena.ai/search/side-by-side?_t="+Date.now()});

  var dv=document.getElementById("divider");
  var ct=document.getElementById("container");
  var pl=document.getElementById("pane-left");
  var drag=false;
  dv.addEventListener("mousedown",()=>{
    drag=true;document.body.style.userSelect="none";
    fp.style.pointerEvents="none";fa.style.pointerEvents="none"});
  window.addEventListener("mousemove",(e)=>{
    if(!drag)return;var r=ct.getBoundingClientRect();
    var p=((e.clientX-r.left)/r.width)*100;
    if(p>15&&p<85){pl.style.flex="none";pl.style.width=p+"%"}});
  window.addEventListener("mouseup",()=>{
    if(drag){drag=false;document.body.style.userSelect="";
    fp.style.pointerEvents="auto";fa.style.pointerEvents="auto"}});

  function doSend(text,retryCount){
    chrome.runtime.sendMessage({action:"EXECUTE_PROMPT_ACROSS_FRAMES",prompt:text},(r)=>{
      console.log("Send result:",r);
      if(r&&r.status==="success"){
        var hits=(r.results||[]).filter(x=>x.result&&x.result.found);
        if(hits.length>=2||retryCount>=2){
          st.textContent="OK ("+hits.length+")";st.style.color="#34d399";sending=false;
        }else{
          st.textContent="Retry...";
          setTimeout(()=>{doSend(text,retryCount+1)},600);
        }
      }else if(retryCount<2){
        st.textContent="Retry...";
        setTimeout(()=>{doSend(text,retryCount+1)},600);
      }else{
        st.textContent="Sent";st.style.color="#38bdf8";sending=false;
      }
    });
  }

  function send(){
    var text=pi.value.trim();
    if(!text||sending)return;
    sending=true;
    st.textContent="...";st.style.color="#fbbf24";
    pi.value="";
    doSend(text,0);
  }

  sb.addEventListener("click",send);
  pi.addEventListener("keydown",(e)=>{
    if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();send()}});
});