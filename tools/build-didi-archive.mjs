import {readFileSync, writeFileSync, mkdirSync} from "node:fs";
import {dirname, resolve} from "node:path";
import {fileURLToPath} from "node:url";
import {createHash} from "node:crypto";
const root=resolve(dirname(fileURLToPath(import.meta.url)),"..");
const folder="/daily-korean/";
const read=p=>readFileSync(resolve(root,p),"utf8");
const write=(p,html)=>{const target=resolve(root,p);mkdirSync(dirname(target),{recursive:true});writeFileSync(target,html);};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"})[c]);
const label=id=>String(id).padStart(3,"0");
const manifest=JSON.parse(read("episodes/manifest.json")), template=read("tools/didi-lesson.template.html");
if(manifest.schema!==2||!Array.isArray(manifest.episodes)||!manifest.episodes.length)throw Error("Missing episode manifest");
// A new podcast only needs an id and title here, plus seriesId on its episodes.
const shows=JSON.parse(read("episodes/podcasts.json"));
if(!Array.isArray(shows)||!shows.length||shows.some(x=>!x||!/^[a-z0-9-]{1,48}$/.test(x.id)||typeof x.id!=="string"||typeof x.title!=="string"||!x.title.trim())||
    new Set(shows.map(x=>x.id)).size!==shows.length||!shows.some(x=>x.id==="didi"))throw Error("Invalid podcast catalog");
const byShow=new Map(shows.map(x=>[x.id,x]));
const episodes=manifest.episodes.map(e=>({...e,seriesId:e.seriesId??"didi"})).toSorted((a,b)=>a.number-b.number);
const syntaxSource=read("episodes/school-syntax.js").trim();
const syntaxRows=JSON.parse(syntaxSource.slice("globalThis.dailyKoreanSchoolSyntax=".length,-1));
const seen=new Set(), total=[];
for(const e of episodes){
 const n=e.number, tag=label(n);
 if(!byShow.has(e.seriesId)||!Number.isInteger(n)||n<1||n>999||seen.has(n)||e.path!==(n===1?"practice/":"episodes/"+tag+"/")||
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
 const player="https://player.bilibili.com/player.html?bvid="+e.bvid+"&cid="+e.cid+"&p="+e.part+"&autoplay=0&danmaku=0";
 const orig="https://www.bilibili.com/video/"+e.bvid+"/?p="+e.part;
 const fields={PODCAST:esc(byShow.get(e.seriesId).title),PODCAST_ID:esc(e.seriesId),NUMBER:esc(tag),DURATION:esc(e.duration),TITLE_KO:esc(e.titleKo),TITLE_ZH:esc(e.titleZh),
   PLAYER_URL:esc(player),ORIGINAL_BILI_URL:esc(orig),ORIGINAL_BILI_JS:orig,
   DATA_URL:esc(folder+e.dataPath),AUTHOR_URL:esc("https://www.youtube.com/watch?v="+e.publisherId),
   AUTHOR_LABEL:esc(e.publisherLabel),TIME_CAP:String(e.durationSeconds+.6)};
 const syntaxRev=createHash("sha256").update(JSON.stringify(syntaxRows[tag]??{})).digest("hex").slice(0,12);
 const compiled=template.replace(/\{\{([A-Z_]+)\}\}/g,(_,k)=>{if(!(k in fields))throw Error("Unknown template field "+k);return fields[k];}).replace("school-syntax.js?v=5","school-syntax.js?v=5-"+tag+"-"+syntaxRev);
 if(!compiled.includes("id=\"biliFrame\"")||compiled.includes("{{")||!compiled.includes("original-v3-bridge-v1"))throw Error("Bad lesson template");
 write(e.path+"index.html",compiled);
}
const populated=shows.map(show=>({...show,episodes:episodes.filter(e=>e.seriesId===show.id)})).filter(show=>show.episodes.length);
const links=populated.map((p,i)=>`<li><a class="show-link" id="podcast-${p.id}" href="?podcast=${p.id}#catalog-${p.id}" data-show-link="${p.id}"${i===0?' aria-current="page"':''}><span>${esc(p.title)}</span><span class="show-count">${p.episodes.length} 期</span></a></li>`).join("\n");
const catalogs=populated.map(p=>{
 const items=p.episodes.map(e=>`<li><a class="episode" data-episode="${label(e.number)}" href="${folder+e.path}"><span class="episode-n">${label(e.number)}</span><span class="names"><strong lang="ko">${esc(e.titleKo)}</strong><span class="title-zh">${esc(e.titleZh)}</span><span class="episode-status" hidden></span></span><time>${esc(e.duration)}</time></a></li>`).join("\n");
 return `<section class="catalog" data-show="${p.id}" id="catalog-${p.id}" aria-labelledby="title-${p.id}"><div class="heading"><h1 id="title-${p.id}">${esc(p.title)}</h1><span class="show-count">${p.episodes.length} 期</span></div><a class="resume" hidden><span><span class="resume-caption">继续上次</span><strong class="resume-title"></strong><span class="resume-position"></span></span><span class="resume-action">继续听 →</span></a><ol class="episodes" aria-label="${esc(p.title)}各期节目">${items}</ol></section>`;
}).join("\n");
const home=read("tools/podcast-index.template.html").replace(/\{\{(SHOW_LINKS|SHOWS)\}\}/g,(_,key)=>key==="SHOWS"?catalogs:links);
write("index.html",home);write("archive/index.html",home);
console.log("Built podcast catalog and shared-layout lessons:",JSON.stringify(total));
