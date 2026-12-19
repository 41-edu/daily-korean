import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {resolve,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
const base=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const read=p=>readFileSync(resolve(base,p),'utf8');
const write=(p,s)=>writeFileSync(resolve(base,p),s);
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const prefix='/daily-korean/';
const label=n=>String(n).padStart(3,'0');
const data=JSON.parse(read('episodes/manifest.json'));
if(data.schema!==1||!Array.isArray(data.episodes)||!data.episodes.length)throw Error('Missing episode manifest');
const episodes=data.episodes.toSorted((a,b)=>b.number-a.number);
const ids=new Set(), paths=new Set();
for(const e of episodes){
 if(!Number.isInteger(e.number)||e.number<1||e.number>999||ids.has(e.number)||paths.has(e.path)||
   e.path!==(e.number===1?'practice/':'episodes/'+label(e.number)+'/')||
   !String(e.titleZh||'').trim()||!String(e.titleKo||'').trim()||!/^(?:\d+:)?\d{1,3}:\d\d$/.test(e.duration)||
   !/^BV[\w]{10}$/.test(e.bvid)||!/^\d{5,}$/.test(e.cid)||!Number.isInteger(e.part)||e.part<1)
   throw Error('Invalid episode metadata for '+e.number);
 ids.add(e.number);paths.add(e.path);
 const source=read(e.path+'index.html');
 if(!source.includes('const payload=')||!source.includes(e.bvid)||!source.includes(e.cid)||
    !source.includes('https://player.bilibili.com/')) throw Error('Lesson source mismatch for '+e.number);
}
const newest=episodes[0];
const nav='<nav class="didi-nav" aria-label="课程导航"><span>最新一期 · '+label(newest.number)+'</span><a href="'+prefix+'archive/">全部课程（'+episodes.length+'）</a></nav>';
const mobileCss='.didi-nav{display:flex;justify-content:center;align-items:center;gap:.65rem;color:var(--soft);font-size:.75rem;margin:.18rem 0 0}.didi-nav a{color:var(--green);text-decoration:underline;text-underline-offset:.18em}.didi-nav a:focus-visible{outline:2px solid var(--green)}';
const original=read(newest.path+'index.html');
if(!original.includes('</header>')||!original.includes('</style>'))throw Error('Unexpected lesson layout');
const root=original.replace('</header>',nav+'</header>').replace('</style>',mobileCss+'</style>')
 .replace('</head>','<meta name="didi-public-home" content="episode-'+label(newest.number)+'-archive-v1"></head>');
write('index.html',root);
const items=episodes.map(e=>'<li><a href="'+prefix+e.path+'"><span class="number">'+label(e.number)+'</span><span class="names"><strong lang="ko">'+escape(e.titleKo)+'</strong><span>'+escape(e.titleZh)+'</span></span><time>'+escape(e.duration)+'</time></a></li>').join('\n');
mkdirSync(resolve(base,'archive'),{recursive:true});
write('archive/index.html','<!doctype html>\n<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><meta name="referrer" content="no-referrer"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; object-src \'none\'; base-uri \'none\'; form-action \'none\'"><title>DIDI 的播客 · 课程档案</title><style>*{box-sizing:border-box}body{margin:0;background:#f3f3e9;color:#173536;font:16px/1.6 system-ui,sans-serif}main{max-width:48rem;margin:auto;padding:clamp(1rem,5vw,3rem)}h1{margin:.4rem 0 0;font-size:clamp(1.5rem,6vw,2.5rem)}p{margin:.4rem 0 1.2rem;color:#536762}a{color:#23644b;text-underline-offset:.2em}a:focus-visible{outline:2px solid #23644b;outline-offset:3px}ol{list-style:none;margin:0 0 2rem;padding:0;display:grid;gap:.65rem}li a{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:.65rem;align-items:start;padding:.85rem;color:inherit;text-decoration:none;background:#fffef8;border:1px solid #ced9ce;border-radius:.7rem}li a:hover{border-color:#498468}.number{font-variant-numeric:tabular-nums;font-weight:700;color:#23644b}.names{display:grid;gap:.2rem;overflow-wrap:anywhere}.names span,time{color:#536762;font-size:.82rem}time{white-space:nowrap}</style></head><body><main><nav><a href="'+prefix+'">← 回到最新一期</a></nav><h1>DIDI 的播客｜课程档案</h1><p>已发布 '+episodes.length+' 期，最新的在前。每一期都有固定链接。</p><ol>'+items+'</ol><a href="'+prefix+'daily-lessons.html">以前的每日韩语课程</a></main></body></html>\n');
console.log('Archive: '+episodes.length+' episode(s), latest '+label(newest.number));
