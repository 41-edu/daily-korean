(() => {
"use strict";
const SITE="https://41-edu.github.io";
const origins=new Map([["https://player.bilibili.com","/player.html"],["https://www.bilibili.com","/blackboard/webplayer/mbplayer.html"]]);
if(window!==window.top||location.origin!==SITE||!/^\/daily-korean\/(?:index\.html|practice\/(?:index\.html)?|episodes\/\d{3}\/(?:index\.html)?)?$/.test(location.pathname))return;
function identity(url){
 const fields=["bvid","cid","p"];
 if(fields.some(k=>url.searchParams.getAll(k).length>1))return null;
 const bvid=url.searchParams.get("bvid"),cid=url.searchParams.get("cid"),part=url.searchParams.get("p");
 if(!/^BV[0-9A-Za-z]{10}$/.test(bvid)||!/[0-9]/.test(cid??"")||!/^\d{5,20}$/.test(cid)||part!==null&&!/^[1-9]\d{0,3}$/.test(part))return null;
 return bvid+"|"+cid;
}
const durationFor=id=>({"BV1AnLq6EETe|41886027021":1542,"BV1AnLq6EETe|38597364591":2799})[id];

const frame=()=>{const f=document.getElementById("biliFrame");try{const u=new URL(f.src);return origins.get(u.origin)===u.pathname&&identity(u)?f:null;}catch{return null;}};
let linked=null;
const bridgeVersion=4;
const forward=(op,data={},to=linked)=>{const f=frame();if(f&&to&&origins.has(to))f.contentWindow?.postMessage({source:"daily-korean-bili-player-command",op,episodeKey:identity(new URL(f.src)),...data},to);};
function probe(){const f=frame();if(f)forward("probe",{},linked||new URL(f.src).origin);}
window.addEventListener("message",e=>{
 if(e.origin===SITE&&e.source===window&&e.data?.source==="daily-korean-bili-request"){
  const {op,start,end,id}=e.data;const req=Number.isSafeInteger(id)&&id>0?{id}:{};const f=frame(),bound=f?(durationFor(identity(new URL(f.src)))??14400):0;
  if(op==="probe"){probe();return;}
  if(op==="clear")forward(op);
  if(op==="seek"&&Number.isFinite(start)&&start>=0&&start<bound)forward(op,{start,...req});
  if(op==="loop"&&Number.isFinite(start)&&Number.isFinite(end)&&start>=0&&end>start&&end<=bound+.02)forward(op,{start,end,...req});
  return;
 }
 const f=frame(),episodeKey=f&&identity(new URL(f.src));
 if(!f||!origins.has(e.origin)||e.source!==f.contentWindow||e.data?.source!=="daily-korean-bili-player-result"||e.data.episodeKey!==episodeKey)return;
 const op=e.data.op;
 if(op==="present"){
  const first=linked!==e.origin;
  linked=e.origin;
  window.postMessage({source:"daily-korean-bili-extension",op:"attached",version:bridgeVersion},SITE);
  if(first)forward("probe",{},linked);
  return;
 }
 if(op==="ready"){linked=e.origin;window.postMessage({source:"daily-korean-bili-extension",op,version:bridgeVersion},SITE);return;}
 if(e.origin!==linked)return;
 if(["blocked","error","started"].includes(op))window.postMessage({source:"daily-korean-bili-extension",op,version:bridgeVersion,id:Number.isSafeInteger(e.data.id)?e.data.id:null},SITE);
 else if(op==="time"&&Number.isFinite(e.data.time)&&e.data.time>=0&&e.data.time<=(durationFor(episodeKey)??14400)+.6)window.postMessage({source:"daily-korean-bili-extension",op,time:e.data.time,paused:e.data.paused===true},SITE);
});
const f=document.getElementById("biliFrame");if(f)f.addEventListener("load",()=>probe());
probe();for(const n of [250,1000,2600])setTimeout(probe,n);
})();
