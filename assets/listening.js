/* Local-only listening state. No accounts or requests. */
(() => {
  const base="dailyKorean.v1.";
  const safeId=x=>typeof x==="string"&&/^[a-z0-9-]{1,48}$/.test(x);
  function read(key) {
    try{return JSON.parse(localStorage.getItem(base+key));}catch{return null;}
  }
  function write(key,value) {
    try{localStorage.setItem(base+key,JSON.stringify(value));}catch{}
  }
  const valid=r=>r&&safeId(r.episode)&&Number.isFinite(r.time)&&r.time>=0&&
    Number.isSafeInteger(r.line)&&r.line>=1;
  globalThis.dailyKoreanListening={
    selected:()=>read("podcast"),
    select:id=>{if(safeId(id))write("podcast",id);},
    last:podcast=>{const r=safeId(podcast)?read("last."+podcast):null;return valid(r)?r:null;},
    position:episode=>{const r=safeId(episode)?read("position."+episode):null;return valid(r)&&r.episode===episode?r:null;},
    save:(podcast,episode,time,line)=>{
      const r={episode,time:Math.round(time*1000)/1000,line};
      if(!Number.isFinite(time)||time<0||!valid(r)||!safeId(podcast))return;
      write("position."+episode,r);write("last."+podcast,r);write("podcast",podcast);
    },
    clock:t=>{
      const s=Math.floor(t),mm=String(Math.floor(s/60)%60).padStart(2,"0"),ss=String(s%60).padStart(2,"0");
      return (s>=3600?Math.floor(s/3600)+":":"")+mm+":"+ss;
    }
  };
})();
