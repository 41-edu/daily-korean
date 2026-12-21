(() => {
"use strict";
const valid=(a,b,d)=>Number.isFinite(a)&&Number.isFinite(b)&&Number.isFinite(d)&&a>=0&&b>a&&b<=d+.02;
function target(range,video){
  if(!range||!video||video.paused||video.seeking||!Number.isFinite(video.currentTime))return null;
  return video.currentTime>=range.end?range.start:null;
}
const library={valid,target};
if(typeof module==="object"&&module.exports)module.exports=library;else globalThis.dailyKoreanLoopClock=library;
})();
