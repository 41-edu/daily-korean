// ==UserScript==
// @name         Didi 单句播放助手 · 电脑与手机
// @namespace    https://41-edu.github.io/daily-korean/
// @version      1.4.0
// @description  对接每日韩语 GitHub Pages 的 B 站原片：时间戳跳播、进度同步和单句循环。
// @match        https://41-edu.github.io/daily-korean/*
// @match        https://player.bilibili.com/player.html*
// @match        https://www.bilibili.com/blackboard/webplayer/mbplayer.html*
// @updateURL    https://41-edu.github.io/daily-korean/downloads/Didi-Playback-Helper.user.js
// @downloadURL  https://41-edu.github.io/daily-korean/downloads/Didi-Playback-Helper.user.js
// @run-at       document-start
// @sandbox      DOM
// @grant        none
// ==/UserScript==

const rates=[0.5,0.75,0.9,1,1.25,1.5,1.75,2];
function installLesson(){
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
const forward=(op,data={},to=linked)=>{const f=frame();if(f&&to&&origins.has(to))f.contentWindow?.postMessage({source:"daily-korean-bili-player-command",op,episodeKey:identity(new URL(f.src)),...data},to);};
function probe(){const f=frame();if(f)forward("probe",{},linked||new URL(f.src).origin);}
window.addEventListener("message",e=>{
 if(e.origin===SITE&&e.source===window&&e.data?.source==="daily-korean-bili-request"){
  const {op,start,end}=e.data;const f=frame(),bound=f?(durationFor(identity(new URL(f.src)))??14400):0;
  if(op==="probe"){probe();return;}
  if(op==="clear"||op==="togglePlayback")forward(op);
  if(op==="rate"&&rates.includes(e.data.rate))forward(op,{rate:e.data.rate});
  if((op==="seek"||op==="position")&&Number.isFinite(start)&&start>=0&&start<bound)forward(op,{start});
  if(op==="loop"&&Number.isFinite(start)&&Number.isFinite(end)&&start>=0&&end>start&&end<=bound+.02)forward(op,{start,end});
  return;
 }
 const f=frame(),episodeKey=f&&identity(new URL(f.src));
 if(!f||!origins.has(e.origin)||e.source!==f.contentWindow||e.data?.source!=="daily-korean-bili-player-result"||e.data.episodeKey!==episodeKey)return;
 const op=e.data.op;
 if(op==="present"){if(linked!==e.origin)forward("probe",{},e.origin);return;}
 if(op==="ready"){linked=e.origin;window.postMessage({source:"daily-korean-bili-extension",op,version:3,rateControl:true,transportControl:true,positionControl:true,paused:e.data.paused===true},SITE);return;}
 if(e.origin!==linked)return;
 if(op==="playbackState"&&typeof e.data.paused==="boolean")window.postMessage({source:"daily-korean-bili-extension",op,paused:e.data.paused},SITE);
 if(op==="transportBlocked")window.postMessage({source:"daily-korean-bili-extension",op},SITE);
 if(op==="rate"&&(e.data.rate===null||rates.includes(e.data.rate)))window.postMessage({source:"daily-korean-bili-extension",op,rate:e.data.rate},SITE);
 if(op==="blocked"||op==="error")window.postMessage({source:"daily-korean-bili-extension",op,version:3},SITE);
 else if(op==="time"&&Number.isFinite(e.data.time)&&e.data.time>=0&&e.data.time<=(durationFor(episodeKey)??14400)+.6)window.postMessage({source:"daily-korean-bili-extension",op,time:e.data.time},SITE);
});
const f=document.getElementById("biliFrame");
if(f){
 f.addEventListener("load",()=>{linked=null;probe();});
 window.postMessage({source:"daily-korean-bili-extension",op:"userscriptPresent"},SITE);
}
probe();for(const n of [250,1000,2600])setTimeout(probe,n);
}
(() => {
"use strict";
if(location.origin==="https://41-edu.github.io"){
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",installLesson,{once:true});
 else installLesson();
 return;
}
(() => {
"use strict";
const SITE="https://41-edu.github.io",u=new URL(location.href);
const official=(u.origin==="https://player.bilibili.com"&&u.pathname==="/player.html")||(u.origin==="https://www.bilibili.com"&&u.pathname==="/blackboard/webplayer/mbplayer.html");
function identity(url){
 const fields=["bvid","cid","p"];
 if(fields.some(k=>url.searchParams.getAll(k).length>1))return null;
 const bvid=url.searchParams.get("bvid"),cid=url.searchParams.get("cid"),part=url.searchParams.get("p");
 if(!/^BV[0-9A-Za-z]{10}$/.test(bvid)||!/[0-9]/.test(cid??"")||!/^\d{5,20}$/.test(cid)||part!==null&&!/^[1-9]\d{0,3}$/.test(part))return null;
 return bvid+"|"+cid;
}
const durationFor=id=>({"BV1AnLq6EETe|41886027021":1542,"BV1AnLq6EETe|38597364591":2799})[id];
const key=identity(u);if(window===window.parent||!official||!key)return;
const expected=durationFor(key);
const valid=(a,b,d)=>Number.isFinite(a)&&Number.isFinite(b)&&Number.isFinite(d)&&a>=0&&b>a&&b<=d+.02;
function target(range,video){
  if(!range||!video||video.paused||video.seeking||!Number.isFinite(video.currentTime))return null;
  return video.currentTime>=range.end?range.start:null;
}
let desiredRate=null;
function applyRate(video){
  try {video.playbackRate=desiredRate;return video.playbackRate===desiredRate;} catch {return false;}
}
let pending=null, active=null, bound=null, raf=0, subscribed=false, timeout=0, lastSent=-Infinity;
const result=(op,data={})=>window.parent.postMessage({source:"daily-korean-bili-player-result",op,episodeKey:key,...data},SITE);
function publish(force=false){
  if(!subscribed||!bound||!Number.isFinite(bound.currentTime))return;
  const now=performance.now();if(!force&&now-lastSent<90)return;
  lastSent=now;result("time",{time:bound.currentTime});
}
// Prefer the actual visible player (v6), without replacing the mobile iframe (v3).
const pickVideo=()=>{
 const candidates=Array.from(document.querySelectorAll("video")).filter(v=>
  !v.closest('[class*="advert" i],[class*="-ad-" i]')&&Number.isFinite(v.duration)&&
  v.duration>0&&(expected!==undefined?Math.abs(v.duration-expected)<2:v.duration<=14400));
 if(bound&&candidates.includes(bound))return bound;
 const visible=candidates.filter(v=>{const b=v.getBoundingClientRect();return b.width>0&&b.height>0;});
 return visible.length===1?visible[0]:(candidates.length===1?candidates[0]:null);
};
function check(){
  if(!bound||active?.video!==bound)return;
  const jump=target(active,bound);if(jump!==null)bound.currentTime=jump;
}
function schedule(){
  if(raf||!active||!bound||bound.paused||document.hidden)return;
  raf=requestAnimationFrame(()=>{raf=0;check();schedule();});
}
function onEnd(){
  reportPlayback();
  const a=active,v=bound;if(!a||a.video!==v||a.end<v.duration-.10)return;
  v.currentTime=a.start;if(v.paused)v.play().then(schedule).catch(()=>result("blocked"));
  else {publish(true);schedule();}
}
function onVisibility(){check();schedule();publish(true);}
function tick(){check();publish();}
function reportPlayback(){if(subscribed&&bound)result("playbackState",{paused:bound.paused||bound.ended});}
function force(){publish(true);reportPlayback();}
function bind(v){
  if(bound===v)return;
  if(bound){
    bound.removeEventListener("timeupdate",tick);bound.removeEventListener("pause",force);bound.removeEventListener("play",reportPlayback);bound.removeEventListener("playing",schedule);bound.removeEventListener("seeked",onVisibility);bound.removeEventListener("ended",onEnd);
  }
  bound=v;
  if(v&&desiredRate!==null)result("rate",{rate:applyRate(v)?desiredRate:null});
  if(v){v.addEventListener("timeupdate",tick);v.addEventListener("pause",force);v.addEventListener("play",reportPlayback);v.addEventListener("playing",schedule);v.addEventListener("seeked",onVisibility);v.addEventListener("ended",onEnd);}
}
function apply(){
  if(!subscribed)return;
  const v=pickVideo();if(!v)return;
  bind(v);
  if(!pending){result("ready",{paused:v.paused||v.ended});publish(true);return;}
  const {op,start,end}=pending;pending=null;clearTimeout(timeout);
  if(!Number.isFinite(start)||start<0||start>=v.duration||op==="loop"&&!valid(start,end,v.duration)){active=null;result("error");return;}
  if(op==="position"){
    // Restore the playhead without interrupting playback the user already started.
    if(v.paused){active=null;v.currentTime=start;publish(true);}
    return;
  }
  active=op==="loop"?{start,end,video:v}:null;
  v.currentTime=start;
  if(v.paused)v.play().then(schedule).catch(()=>result("blocked"));
  else {publish(true);schedule();}
}
window.addEventListener("message",e=>{
  if(e.origin!==SITE||e.source!==window.parent||e.data?.source!=="daily-korean-bili-player-command"||e.data.episodeKey!==key)return;
  subscribed=true;
  const {op,start,end}=e.data;
  if(op==="probe"){apply();return;}
  if(op==="togglePlayback"){
    const v=pickVideo();if(!v){result("transportBlocked");return;}
    bind(v);
    if(v.paused||v.ended){
      v.play().then(()=>{reportPlayback();schedule();}).catch(error=>{
        reportPlayback();
        if(error?.name!=="AbortError")result("transportBlocked");
      });
    }else{v.pause();reportPlayback();}
    return;
  }
  if(op==="rate"&&rates.includes(e.data.rate)){
    desiredRate=e.data.rate;
    const v=pickVideo();if(!v)return;
    if(v!==bound){bind(v);return;}
    result("rate",{rate:applyRate(v)?desiredRate:null});return;
  }
  if(op==="clear"){active=null;pending=null;clearTimeout(timeout);return;}
  if(op!=="seek"&&op!=="loop"&&op!=="position")return;
  pending={op,start,end};clearTimeout(timeout);
  timeout=setTimeout(()=>{if(pending){pending=null;result("error");}},7000);apply();
});
const present=()=>{if(!subscribed)result("present");else apply();};
document.addEventListener("loadedmetadata",()=>{present();},true);
window.addEventListener("load",()=>{present();setTimeout(present,650);});
for(const n of [0,300,1200,3200])setTimeout(present,n);
document.addEventListener("visibilitychange",onVisibility);
document.addEventListener("DOMContentLoaded",()=>{if(subscribed){apply();for(const n of [500,1500,3500])setTimeout(apply,n);}},{once:true});
})();
})();
