import {readFileSync, writeFileSync, mkdirSync} from "node:fs";
import {dirname, resolve} from "node:path";
import {fileURLToPath} from "node:url";
const root=resolve(dirname(fileURLToPath(import.meta.url)),"..");
const folder="/daily-korean/";
const read=p=>readFileSync(resolve(root,p),"utf8");
const write=(p,html)=>{const target=resolve(root,p);mkdirSync(dirname(target),{recursive:true});writeFileSync(target,html);};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"})[c]);
const label=id=>String(id).padStart(3,"0");
const audioDuration=e=>{
 if(!e.audio)return e.duration;
 const seconds=Math.floor(e.audio.durationSec),m=Math.floor(seconds/60),ss=String(seconds%60).padStart(2,"0");
 return m>=60?String(Math.floor(m/60)).padStart(2,"0")+":"+String(m%60).padStart(2,"0")+":"+ss:m+":"+ss;
};
const manifest=JSON.parse(read("episodes/manifest.json")), template=read("tools/didi-lesson.template.html");
if(manifest.schema!==2||!Array.isArray(manifest.episodes)||!manifest.episodes.length)throw Error("Missing episode manifest");
const episodes=manifest.episodes.toSorted((a,b)=>a.number-b.number);
const seen=new Set(), total=[];
for(const e of episodes){
 const n=e.number, tag=label(n);
 if(!Number.isInteger(n)||n<1||n>999||seen.has(n)||e.path!==(n===1?"practice/":"episodes/"+tag+"/")||
    e.dataPath!=="episodes/"+tag+"/cues.js"||!e.titleKo||!e.titleZh||!e.publisherLabel||
    !/^BV[A-Za-z0-9]{10}$/.test(e.bvid)||!/^[1-9]\d{4,19}$/.test(e.cid)||
    !Number.isInteger(e.part)||e.part<1||e.part>9999||!Number.isFinite(e.durationSeconds)||e.durationSeconds<=0||
    !/^(?:\d+:)?\d{1,3}:\d{2}$/.test(e.duration)||!/^[A-Za-z0-9_-]{11}$/.test(e.publisherId))
    throw Error("Invalid metadata for "+n);
 const sum=e.duration.split(":").reduce((a,b)=>60*a+Number(b),0);
 if(Math.abs(sum-e.durationSeconds)>=1)throw Error("Duration mismatch for "+n);
 seen.add(n);
 const content=read(e.dataPath).trim();
 const prefix="globalThis.dailyKoreanLesson=";
 if(!content.startsWith(prefix)||!content.endsWith(";"))throw Error("Expected plain cue data for "+n);
 const payload=JSON.parse(content.slice(prefix.length,-1));
 const words=payload.sentences;
 if(!Array.isArray(words)||!words.length||words.some((x,i)=>!x.ko||!x.zh||!Array.isArray(x.groups)||!x.groups.length||!Array.isArray(x.grammar)||!x.grammar.length||
       !Number.isFinite(x.start)||!Number.isFinite(x.end)||x.start<0||x.end<=x.start||x.end>e.durationSeconds+.6||
       (i>0&&words[i-1].start>=x.start)))
    throw Error("Invalid 001-style cue details or timing in "+n);
 total.push([tag,words.length]);
 let audio=e.audio??null;
 if(audio){
   const u=new URL(audio.url,"https://41-edu.github.io");
   if(typeof audio.url!=="string"||!audio.url||u.protocol!=="https:"||u.username||u.password||!(audio.url.startsWith("/")||audio.url.startsWith("https://"))||
      !Number.isFinite(audio.durationSec)||audio.durationSec<=0)throw Error("Invalid audio metadata for "+n);
   if(audio.map!=null){
     let previous=-1,previousEnd=-1;
     if(!Array.isArray(audio.map)||audio.map.length!==words.length||audio.map.some(span=>{
        if(span===null)return false;
        if(!Array.isArray(span)||span.length!==2)return true;
        const [a,b]=span;
        if(!Number.isFinite(a)||!Number.isFinite(b)||a<0||a>=b||b>audio.durationSec+.05||a<=previous||a<previousEnd-0.001)return true;
        previous=a;previousEnd=b;return false;
     }))throw Error("Invalid audio map for "+n);
   }else if(words.at(-1).start>=audio.durationSec)throw Error("Short audio needs an explicit map for "+n);
   audio={url:audio.url,durationSec:audio.durationSec,map:audio.map??null};
 }
 const orig="https://www.bilibili.com/video/"+e.bvid+"/?p="+e.part;
 const fields={NUMBER:esc(tag),DURATION:esc(audioDuration(e)),TITLE_KO:esc(e.titleKo),TITLE_ZH:esc(e.titleZh),
   AUDIO_JSON:JSON.stringify(audio).replaceAll("<","\\u003c"),ORIGINAL_BILI_URL:esc(orig),ORIGINAL_BILI_JS:orig,
   DATA_URL:esc(folder+e.dataPath),AUTHOR_URL:esc("https://www.youtube.com/watch?v="+e.publisherId),
   AUTHOR_LABEL:esc(e.publisherLabel)};
 const compiled=template.replace(/\{\{([A-Z_]+)\}\}/g,(_,k)=>{if(!(k in fields))throw Error("Unknown template field "+k);return fields[k];});
 if(!compiled.includes("id=\"lessonAudio\"")||compiled.includes("{{")||!compiled.includes("native-audio-v1"))throw Error("Bad lesson template");
 write(e.path+"index.html",compiled);
}
const items=episodes.map((e,i)=>'<li><a href="'+folder+e.path+'"><span class="number">'+label(e.number)+'</span><span class="names"><strong lang="ko">'+esc(e.titleKo)+'</strong><span>'+esc(e.titleZh)+'</span></span><time>'+esc(audioDuration(e))+'</time></a></li>').join("\n");
const home='<!doctype html>\n<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><meta name="referrer" content="no-referrer"><meta name="didi-index" content="all-episodes-v3"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; object-src \'none\'; base-uri \'none\'; form-action \'none\'"><title>每日韩语 · 全部期数</title><style>*{box-sizing:border-box}body{margin:0;background:#f3f3e9;color:#173536;font:16px/1.6 system-ui,sans-serif}main{max-width:49rem;margin:auto;padding:clamp(1rem,5vw,3rem)}h1{margin:.2rem 0 0;font-size:clamp(1.5rem,6vw,2.55rem);line-height:1.2}.sub{margin:0;color:#23644b;font-size:.77rem;font-weight:750;letter-spacing:.1em}.total{margin:.5rem 0 1.25rem;color:#536762}a{color:#23644b;text-underline-offset:.2em}a:focus-visible{outline:2px solid #23644b;outline-offset:3px}ol{list-style:none;margin:0 0 1.75rem;padding:0;display:grid;gap:.65rem}li a{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:.65rem;align-items:start;padding:.85rem;color:inherit;text-decoration:none;background:#fffef8;border:1px solid #ced9ce;border-radius:.7rem}li a:hover{border-color:#498468}.number{font-variant-numeric:tabular-nums;font-weight:700;color:#23644b}.names{display:grid;gap:.2rem;overflow-wrap:anywhere}.names span,time{color:#536762;font-size:.82rem}time{white-space:nowrap}</style></head><body><main><p class="sub">每日韩语 · 오늘의 한국어</p><h1>DIDI 的播客</h1><p class="total">全部期数 · 已发布 '+episodes.length+' 期</p><ol aria-label="全部期数">'+items+'</ol></main></body></html>\n';
write("index.html",home);write("archive/index.html",home);
console.log("Built episode index and shared-layout lessons:",JSON.stringify(total));
