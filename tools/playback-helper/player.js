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
const {valid,target}=globalThis.dailyKoreanLoopClock;
let pending=null, active=null, bound=null, raf=0, subscribed=false, timeout=0, lastSent=-Infinity, run=null, frame=0;
const result=(op,data={})=>window.parent.postMessage({source:"daily-korean-bili-player-result",op,episodeKey:key,...data},SITE);
function publish(force=false){
  if(!subscribed||!bound||!Number.isFinite(bound.currentTime))return;
  const now=performance.now();if(!force&&now-lastSent<90)return;
  lastSent=now;result("time",{time:bound.currentTime,paused:bound.paused});
}
const pickVideo=()=>{
  const list=Array.from(document.querySelectorAll("video")).filter(v=>Number.isFinite(v.duration)&&v.duration>0&&v.duration<=14400);
  if(expected!==undefined)return list.find(v=>Math.abs(v.duration-expected)<2)||null;
  const visible=list.filter(v=>v.clientWidth>0&&v.clientHeight>0);
  return visible.length===1?visible[0]:(list.length===1?list[0]:bound&&list.includes(bound)?bound:null);
};
function stopClock(){
  if(raf)cancelAnimationFrame(raf);
  if(frame&&bound?.cancelVideoFrameCallback)bound.cancelVideoFrameCallback(frame);
  raf=0;frame=0;
}
function check(){
  if(!bound||active?.video!==bound)return;
  const jump=target(active,bound);if(jump!==null)bound.currentTime=jump;
}
function schedule(){
  if(!active||!bound||bound.paused||document.hidden){stopClock();return;}
  if(!frame&&bound.requestVideoFrameCallback){
    const v=bound;
    frame=v.requestVideoFrameCallback(()=>{frame=0;if(v===bound){check();schedule();}});
  }
  if(!raf)raf=requestAnimationFrame(()=>{raf=0;check();schedule();});
}
function begin(v,r){
  if(!r||r.video!==v||run!==r)return;
  let play;
  try{play=v.play();}catch(err){failed(err);return;}
  Promise.resolve(play).catch(failed);
  function failed(err){
    if(run!==r||bound!==v||!v.paused||err?.name==="AbortError")return;
    result(err?.name==="NotAllowedError"?"blocked":"error",{id:r.id});
  }
}
function reportStarted(playingEvent=false){
  const r=run,v=bound;
  if(!r||r.video!==v||r.started||v.paused||v.seeking||v.readyState<3||(!playingEvent&&v.currentTime<=r.start+.04)||
     (!r.settled&&Math.abs(v.currentTime-r.start)>.4))return;
  r.started=true;result("started",{id:r.id});
}
function onEnd(){
  const a=active,v=bound;if(!a||a.video!==v||a.end<v.duration-.10)return;
  v.currentTime=a.start;if(v.paused)begin(v,run);else schedule();
}
function onVisibility(){check();schedule();publish(true);}
function tick(){check();reportStarted();publish();}
function onPaused(){stopClock();publish(true);}
function onPlaying(){reportStarted(true);schedule();publish(true);}
function onSeeked(){
  if(run?.video===bound&&Math.abs(bound.currentTime-run.start)<.4)run.settled=true;
  schedule();publish(true);
}
const listeners={timeupdate:tick,pause:onPaused,playing:onPlaying,seeked:onSeeked,ended:onEnd};
function bind(v){
  if(bound===v)return;
  stopClock();
  if(bound)for(const [event,fn] of Object.entries(listeners))bound.removeEventListener(event,fn);
  run=null;active=null;bound=v;
  if(v)for(const [event,fn] of Object.entries(listeners))v.addEventListener(event,fn);
}
function apply(){
  if(!subscribed)return;
  const v=pickVideo();if(!v)return;
  bind(v);
  if(!pending){result("ready");publish(true);return;}
  const {op,start,end,id}=pending;pending=null;clearTimeout(timeout);
  if(!Number.isFinite(start)||start<0||start>=v.duration||op==="loop"&&!valid(start,end,v.duration)){active=null;run=null;stopClock();result("error",{id});return;}
  stopClock();
  run={video:v,start,id,settled:false,started:false};
  active=op==="loop"?{start,end,video:v}:null;
  try{v.currentTime=start;}catch{run=null;active=null;result("error",{id});return;}
  if(v.paused)begin(v,run);else {reportStarted();publish(true);schedule();}
}
window.addEventListener("message",e=>{
  if(e.origin!==SITE||e.source!==window.parent||e.data?.source!=="daily-korean-bili-player-command"||e.data.episodeKey!==key)return;
  subscribed=true;
  const {op,start,end,id}=e.data;
  if(op==="probe"){result("present");apply();return;}
  if(op==="clear"){active=null;pending=null;run=null;stopClock();clearTimeout(timeout);return;}
  if(op!=="seek"&&op!=="loop")return;
  active=null;run=null;stopClock();
  pending={op,start,end,id:Number.isSafeInteger(id)?id:null};clearTimeout(timeout);
  timeout=setTimeout(()=>{if(pending){result("error",{id:pending.id});}},7000);apply();
});
const present=()=>{if(!subscribed)result("present");else apply();};
document.addEventListener("loadedmetadata",present,true);
window.addEventListener("load",()=>{present();setTimeout(present,650);});
for(const n of [0,300,1200,3200])setTimeout(present,n);
document.addEventListener("visibilitychange",onVisibility);
document.addEventListener("DOMContentLoaded",()=>{if(subscribed){apply();for(const n of [500,1500,3500])setTimeout(apply,n);}},{once:true});
})();
