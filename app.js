const S=id=>document.getElementById(id);
const h=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const url=v=>{try{const u=new URL(v);return u.protocol==='https:'?h(u.href):'#'}catch{return '#'}};
const mediaUrl=v=>{
 try{
  if(typeof v!=='string'||!v.trim())return '';
  const raw=v.trim(), u=new URL(raw,location.href);
  const officialMuseum=u.origin==='https://www.museum.go.kr'&&/^\/attach\/jfile\/\d{6}\/\d{2}\/\d{8}[A-Za-z0-9]+$/.test(u.pathname)&&!u.search&&!u.hash;
  if(u.username||u.password||(!officialMuseum&&!/\.(?:mp4|webm|ogv|mp3|ogg|m4a|wav)$/i.test(u.pathname)))return '';
  if(/^media\/[A-Za-z0-9_./-]+$/i.test(raw)&&!raw.includes('..')&&u.origin===location.origin)return u.href;
  if(u.protocol==='https:'&&!/(^|\.)(?:youtube(?:-nocookie)?\.com|youtu\.be|googlevideo\.com)$/i.test(u.hostname))return u.href;
 }catch{}
 return '';
};
const state={items:[],current:null};
function get(k,f){try{return JSON.parse(localStorage.getItem('korean/pages/v1/'+k))??f}catch{return f}}
function save(k,v){try{localStorage.setItem('korean/pages/v1/'+k,JSON.stringify(v));return true}catch{return false}}
function nav(){
 const out=state.items.map(v=>'<button type="button" data-lesson="'+h(v.id)+'" aria-current="'+String(v.id===state.current?.id)+'"><span class="minor">'+h(v.date+' · '+v.kind)+'</span><br>'+h(v.title)+'</button>').join('');
 S('archive').innerHTML=out;S('archiveMobile').innerHTML=out;
 S('archiveAside').hidden=state.items.length<2;S('archiveAside').parentElement.classList.toggle('single',state.items.length<2);
}
const roles=new Set(['topic','subject','object','modifier','adverbial','predicate','connector','complement','other']);
const nonblank=v=>typeof v==='string'&&v.trim()!=='';
function annotatedSentence(a){
 if(!a||typeof a!=='object')return '';
 const groups=(Array.isArray(a.groups)?a.groups:[]).flatMap(g=>{
  if(!g||!Array.isArray(g.words))return [];
  const words=g.words.filter(w=>w&&nonblank(w.form)).map(w=>{
   const meaning=nonblank(w.meaning)?'<span class="syntax-gloss">（'+h(w.meaning.trim())+'）</span>':'';
   const lemma=nonblank(w.lemma)&&w.lemma.trim()!==w.form.trim()?'<span class="syntax-lemma">原形 <span lang="ko">'+h(w.lemma.trim())+'</span></span>':'';
   return '<span class="syntax-token"><span lang="ko" class="syntax-form">'+h(w.form)+'</span>'+meaning+lemma+'</span>';
  }).join(' ');
  if(!words)return [];
  const tone=roles.has(g.tone)?g.tone:'other',role=nonblank(g.role)?g.role.trim():'其他成分';
  return ['<li class="syntax-group syntax-'+tone+'"><span class="syntax-role">'+h(role)+'</span><span class="syntax-words">'+words+'</span></li>'];
 }).join('');
 const grammar=(Array.isArray(a.grammar)?a.grammar:[]).flatMap(g=>g&&nonblank(g.form)&&nonblank(g.explanation)?['<dt lang="ko">'+h(g.form.trim())+'</dt><dd>'+h(g.explanation.trim())+'</dd>']:[]).join('');
 const omitted=nonblank(a.omission)?'<p class="syntax-omission"><strong>原句省略：</strong>'+h(a.omission.trim())+'</p>':'';
 if(!groups&&!grammar&&!omitted)return '';
 return '<section class="syntax-analysis" aria-label="逐词与句法">'+
 '<h4>逐词与句法</h4>'+
 (groups?'<ul class="syntax-groups" aria-label="按原句顺序标出句子成分">'+groups+'</ul>':'')+
 (grammar?'<h5>语法结构</h5><dl class="syntax-grammar">'+grammar+'</dl>':'')+omitted+'</section>';
}

let timedDisposer=null;
const stamp=(n,precise=false)=>{const ticks=Math.floor(n*(precise?10:1));const sec=precise?Math.floor(ticks/10):ticks;return Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0')+(precise?'.'+ticks%10:'')};
function timedPanel(d){
 const t=d.timedVideo;
 const playable=mediaUrl(t.mediaUrl);
 if(!playable)return '<section class="panel"><p role="alert">此课原视频地址不可用。</p></section>';
 const clipStart=Number.isFinite(t.clipStart)?t.clipStart:0, clipEnd=Number.isFinite(t.clipEnd)?t.clipEnd:t.duration;
 const media=clipStart||clipEnd<t.duration?playable.replace(/#.*/, '')+'#t='+clipStart+','+clipEnd:playable;
 const audio=t.mediaType==='audio';
 const tag=audio?'audio':'video';
 const video='<div class="video"><'+tag+' id="timedNative" src="'+h(media)+'" controls'+(audio?' style="display:block;width:100%;"':' playsinline')+' preload="metadata" aria-label="'+h(d.videoTitle)+'"></'+tag+'></div>';
 const list=t.segments.map((r,i)=>'<button type="button" class="cue" aria-current="'+String(i===0)+'" data-cue="'+i+'"><time>'+stamp(r.start,true)+'</time><span'+(r.mode==='guide'?'':' lang="ko"')+'>'+h(r.ko)+'</span></button>').join('');
 return '<section class="panel timed" id="timedPanel"><span class="pill">'+((t.coverage==='excerpt'?'完整场景 · ':'全片 · ')+'逐句精听 · '+stamp(clipEnd-clipStart))+'</span><h2>'+h(d.videoTitle)+'</h2><p>'+h(d.listening)+'</p>'+
 '<div class="timed-grid"><div class="timed-player">'+video+'<div class="timed-controls"><button type="button" class="soft" id="cuePrev" disabled>上一句</button><button type="button" class="soft" id="cuePlay" disabled>播放本句</button><button type="button" class="soft" id="cueNext" disabled>下一句</button><button type="button" class="soft" id="cuePause" disabled>暂停</button></div>'+
 '<div class="timed-controls"><button type="button" class="soft" id="cueLoop" aria-pressed="false">单句循环</button><button type="button" class="soft" id="cueAll" disabled>连续播放</button><button type="button" class="soft" id="hideTranscript" aria-pressed="false">盲听：隐藏台词</button><label class="minor">速度 <select id="cueSpeed"><option value="1">1×</option><option value="0.75">0.75×</option></select></label></div><p class="minor timed-status" id="cueStatus" role="status">正在读取原视频…</p></div>'+
 '<div class="timed-listbox" id="cueListBox"><p class="minor">'+('原声句子 · '+t.segments.length+' 句')+'</p><div class="timed-list" id="cueList" aria-label="原声句子">'+list+'</div></div></div>'+
 '<article id="cueDetail" class="line timed-detail" aria-label="这一句的详解"></article><p class="minor timed-credit">'+h(d.source)+' · <a href="'+url(d.videoUrl)+'" target="_blank" rel="noopener noreferrer">授权媒体出处</a>'+ (nonblank(d.originalUrl)?' · <a href="'+url(d.originalUrl)+'" target="_blank" rel="noopener noreferrer">原作者发布</a>':'') +' · <a href="'+url(t.licenseUrl)+'" target="_blank" rel="noopener noreferrer">'+h(t.license)+'</a></p></section>';
}
function mountTimed(t){
 const rows=t.segments;
 const vid=S('timedNative'), panel=S('timedPanel'), list=S('cueList');
 const prev=S('cuePrev'),next=S('cueNext'),play=S('cuePlay'),pause=S('cuePause'),all=S('cueAll'),loopBtn=S('cueLoop'),speed=S('cueSpeed'),detail=S('cueDetail'),status=S('cueStatus');
 let ready=false,dead=false,i=0,mode='native',loop=false,guard=0,starting=false;
 const clipStart=Number.isFinite(t.clipStart)?t.clipStart:0, clipEnd=Number.isFinite(t.clipEnd)?t.clipEnd:t.duration;
 const setStatus=s=>{if(status.textContent!==s)status.textContent=s};
 const update=(j,scroll)=>{
  i=j;const r=rows[i],b=list.children[i];
  Array.from(list.children).forEach((x,k)=>x.setAttribute('aria-current',String(i===k)));
  if(scroll&&b){
   const v=b.getBoundingClientRect(),w=list.getBoundingClientRect();
   if(v.top<w.top)list.scrollTop-=w.top-v.top+4;
   if(v.bottom>w.bottom)list.scrollTop+=v.bottom-w.bottom+4;
  }
  detail.innerHTML='<p class="minor">第 '+(i+1)+' / '+rows.length+' 句 · '+stamp(r.start,true)+'–'+stamp(r.end,true)+'</p><h3'+(r.mode==='guide'?'':' lang="ko"')+'>'+h(r.ko)+'</h3><p class="translation">'+h(r.zh)+'</p>'+annotatedSentence(r.analysis);
  prev.disabled=!ready||i===0;next.disabled=!ready||i===rows.length-1;
 };
 const setReady=()=>{
  if(dead)return;ready=true;play.disabled=pause.disabled=all.disabled=false;update(i,false);setStatus('点一句，听原视频里的真人发音。');
 };
 const applySpeed=()=>{vid.playbackRate=Number(speed.value);};
 const halt=(message='已暂停。')=>{
  mode='native';starting=false;
  vid.pause();
  setStatus(message);
 };
 const start=(j,m)=>{
  if(!ready||!rows[j])return;
  
  mode=m;starting=true;guard=performance.now()+1800;
  update(j,true);
  const a=m==='all'?clipStart:rows[j].start;
  setStatus(m==='all'?'正连续播放原声。':loop?'正在循环本句。':'正在播放本句原声。');
  vid.currentTime=a;applySpeed();vid.play().catch(()=>{starting=false;setStatus('未能开始播放，请再点一次，或打开原视频。')});
 };
 const tick=()=>{
  if(!ready||dead)return;
  const now=vid.currentTime,r=rows[i],active=!vid.paused&&!vid.ended;
  if(mode==='one'){
   if(starting){
    if(!vid.seeking&&active&&now>=r.start-.35&&now<r.end)starting=false;
    else if(performance.now()<guard)return;
    else starting=false;
   }
   if(active&&now<r.end-.023)return;
   if(now>=r.end-.023){if(loop)start(i,'one');else halt('本句已播完。轮到你跟读。');}
  }else if(active){
   if(t.coverage==='excerpt'&&now>=clipEnd-.03){halt('本段播放结束。');return;}
   const j=rows.findIndex(r=>now>=r.start-.06&&now<r.end);
   if(j>=0&&j!==i)update(j,true);
  }
 };
 const finished=()=>{
  if(mode==='one'&&loop){start(i,'one');return}
  halt(mode==='one'?'本句已播完。轮到你跟读。':'全片播放结束。');
 };
 const fail=()=>{if(dead)return;ready=false;play.disabled=pause.disabled=all.disabled=true;update(i,false);setStatus('原视频未能加载，请打开原视频；仍可点击句子查看详解。')};
 panel.onclick=e=>{
  const c=e.target.closest('[data-cue]');
  if(c){if(ready)start(Number(c.dataset.cue),'one');else update(Number(c.dataset.cue),false)}
 };
 prev.onclick=()=>start(i-1,'one');next.onclick=()=>start(i+1,'one');play.onclick=()=>start(i,'one');pause.onclick=()=>halt();
 all.onclick=()=>start(0,'all');
 loopBtn.onclick=()=>{loop=!loop;loopBtn.setAttribute('aria-pressed',String(loop));setStatus(loop?'已开启单句循环。点一句开始。':'已关闭单句循环。');};
 speed.onchange=applySpeed;
 const hide=S('hideTranscript'),box=S('cueListBox');
 if(hide&&box)hide.onclick=()=>{
  const active=hide.getAttribute('aria-pressed')!=='true';
  hide.setAttribute('aria-pressed',String(active));
  box.hidden=detail.hidden=active;
  hide.textContent=active?'显示台词与详解':'盲听：隐藏台词';
 };
 if(vid){
  vid.addEventListener('loadedmetadata',setReady);
  vid.addEventListener('error',fail);
  vid.addEventListener('ended',finished);
  if(vid.readyState>=1)setReady();
 }else return;
 update(0,false);
 const interval=setInterval(tick,45),timeout=setTimeout(()=>{if(!ready)fail()},15000);
 timedDisposer=()=>{dead=true;clearInterval(interval);clearTimeout(timeout);vid.pause()};
}
function referencePanel(d){return '<section class="panel"><span class="pill">原课参考 · 非完整视频课</span><h2>'+h(d.videoTitle)+'</h2><p>'+h(d.listening)+'</p><p class="minor">'+h(d.source)+'</p><p><a href="'+url(d.videoUrl)+'" target="_blank" rel="noopener noreferrer">查看原片出处</a></p></section>';}
function oralPanel(d){
 const o=d.oralPractice;if(!o||!nonblank(o.promptKo)||!nonblank(o.mission))return '';
 const media=!d.timedVideo&&url(d.videoUrl)!=='#'?'<p><a href="'+url(d.videoUrl)+'" target="_blank" rel="noopener noreferrer">听官方原声</a>'+ (nonblank(o.mediaLabel)?' · '+h(o.mediaLabel):'')+'</p>':'';
 let player='';
 try{
  const a=new URL(o.audioUrl);
  const sbsAudio=a.origin==='https://podcastdown.sbs.co.kr'&&/^\/powerfm\/\d{4}\/\d{2}\/[A-Z0-9()-]+\.MP3$/i.test(a.pathname)&&[...a.searchParams.keys()].every(k=>k==='vod_id'||k==='podcast_id')&&(!a.hash||/^#t=\d+,\d+$/.test(a.hash));
  if(sbsAudio&&!a.username&&!a.password){
   player='<audio controls preload="none" style="display:block;width:100%;max-width:36rem" src="'+h(a.href)+'" aria-label="电台原声"></audio>';
  }
  if(a.origin==='https://sphinx.acast.com'&&!a.username&&!a.password&&!a.search&&!a.hash&&/^\/p\/open\/s\/[a-f0-9]{24}\/e\/[a-f0-9]{24}\/media\.mp3$/.test(a.pathname)){
   player='<audio controls preload="none" style="display:block;width:100%;max-width:36rem" src="'+h(a.href)+'" aria-label="播客原声"></audio>';
  }
 }catch{}
 const intro=!d.timedVideo&&nonblank(d.listening)?'<p>'+h(d.listening)+'</p>':'';
 const steps=(Array.isArray(o.steps)?o.steps:[]).filter(nonblank).map(x=>'<li>'+h(x)+'</li>').join('');
 const dialogue=(Array.isArray(o.dialogue)?o.dialogue:[]).flatMap(line=>line&&nonblank(line.ko)?['<article class="line"><h3><span class="minor">'+h(line.speaker)+'</span> <span lang="ko">'+h(line.ko)+'</span></h3><p class="translation">'+h(line.zh)+'</p>'+annotatedSentence(line.analysis)+'</article>']:[]).join('');
 const dialoguePanel=dialogue?'<details><summary>原创对话 · 逐句打开中文与语法</summary>'+dialogue+'</details>':'';
 const sample=nonblank(o.exampleKo)?'<details><summary>说完再看参考说法</summary><p lang="ko">'+h(o.exampleKo)+'</p>'+(nonblank(o.exampleZh)?'<p class="minor">'+h(o.exampleZh)+'</p>':'')+'</details>':'';
 return '<section class="panel" aria-label="今天开口练"><span class="pill">'+(o.practiceOnly?'原创对话练习 · 无原声素材':'口语实战')+'</span><h2>今天开口练</h2>'+
 (nonblank(o.scene)?'<p>'+h(o.scene)+'</p>':'')+intro+media+player+
 (!d.timedVideo&&nonblank(d.source)?'<p class="minor">'+h(d.source)+'</p>':'')+
 '<blockquote class="line"><p lang="ko"><strong>'+h(o.promptKo)+'</strong></p>'+(nonblank(o.promptZh)?'<p class="minor">'+h(o.promptZh)+'</p>':'')+'</blockquote>'+
 '<p>'+h(o.mission)+'</p>'+(steps?'<ol>'+steps+'</ol>':'')+sample+dialoguePanel+'</section>';
}
function migrationPanel(m){
 if(!m||!nonblank(m.question)||!nonblank(m.answerKo))return '';
 return '<section class="panel" aria-label="每日迁移练习"><h2>每日一题 · 口语或写作</h2><p>'+h(m.question)+'</p>'+
 (nonblank(m.promptKo)?'<blockquote lang="ko">'+h(m.promptKo)+'</blockquote>':'')+
 '<details><summary>答完再看参考答案</summary><p lang="ko">'+h(m.answerKo)+'</p>'+(nonblank(m.answerZh)?'<p class="translation">'+h(m.answerZh)+'</p>':'')+'</details></section>';
}
function show(d){
 
 timedDisposer?.();timedDisposer=null;
 S('day').textContent=d.date+' · '+d.kind+' · '+d.minutes+' 分钟';S('title').textContent=d.title;S('subtitle').textContent=d.korean||d.title;
 if(d.migration&&d.timedVideo){
  S('lesson').innerHTML=timedPanel(d)+migrationPanel(d.migration);
  if(S('timedNative')) mountTimed(d.timedVideo);
  return;
 }
 const oral=oralPanel(d);
 const highlights=d.highlights?.length?'<section class="panel highlights"><h2>今天能用上的表达</h2><dl>'+d.highlights.map(r=>'<dt lang="ko">'+h(r[0])+'</dt><dd>'+h(r[1])+'</dd>').join('')+'</dl></section>':'';
 S('lesson').innerHTML=oral+(d.timedVideo?timedPanel(d):oral?'':referencePanel(d))+highlights+
 (!oral&&nonblank(d.speaking)?'<section class="panel"><h2>开口练习</h2><p>'+h(d.speaking)+'</p></section>':'')+
 (nonblank(d.writing)?'<section class="panel"><h2>今日写作</h2><p>'+h(d.writing)+'</p><label class="minor" for="draft">我的韩语草稿</label><textarea id="draft" lang="ko" placeholder="在这里写韩语…"></textarea><div class="buttons"><button class="soft" id="copy" type="button">复制作业</button><span class="minor" id="saveState" role="status">仅保存于本浏览器，可复制到聊天里批改。</span></div></section>':'')+
 (d.answers?'<section class="panel"><details><summary>客观题参考答案</summary><p>'+h(d.answers)+'</p></details></section>':'');
 if(S('draft')){
 S('draft').value=get('draft/'+d.id,'');
 S('draft').oninput=e=>{S('saveState').textContent=save('draft/'+d.id,e.target.value)?'已保存于本浏览器。':'无法保存，请先复制。'};
 S('copy').onclick=async()=>{const v=S('draft').value;if(!v.trim()){S('saveState').textContent='先写点什么再复制。';return}try{await navigator.clipboard.writeText('这是「'+d.title+'」的韩语作业，请逐句批改并保留原意：'+String.fromCharCode(10)+v);S('saveState').textContent='已复制。贴到聊天里即可批改。'}catch{S('draft').select();S('saveState').textContent='已选中文字，请手动复制。'}};
 }
 if(d.timedVideo&&S('timedNative')) mountTimed(d.timedVideo);
}
function openLesson(id,update=true){
 const d=state.items.find(x=>x.date===id);
 if(!d)return;
 state.current=d;show(d);nav();
 if(update){location.hash=id;S('compact').open=false;S('subtitle').scrollIntoView({block:'nearest'});}
}
window.addEventListener('hashchange',()=>{const id=location.hash.slice(1);if(id!==state.current?.date)openLesson(id,false);});
document.addEventListener('click',e=>{const b=e.target.closest('[data-lesson]');if(b)openLesson(b.dataset.lesson)});
(async()=>{try{
 const r=await fetch('./lessons.json',{cache:'no-cache'});if(!r.ok)throw Error();
 const data=await r.json();if(!Array.isArray(data.lessons))throw Error();
 state.items=data.lessons.filter(d=>d&&/^\d{4}-\d{2}-\d{2}$/.test(d.date)).map(d=>({...d,id:d.date})).sort((a,b)=>b.date.localeCompare(a.date));
 const id=location.hash.slice(1);nav();if(!state.items.length){S('subtitle').textContent='暂无课程';S('lesson').innerHTML='<p class="panel">首节完整课程准备中。</p>';return;}
 openLesson(state.items.some(x=>x.date===id)?id:state.items[0].date,false)
}catch{S('subtitle').textContent='暂时无法加载课程';S('lesson').innerHTML='<p class="panel" role="alert">请刷新页面重试。</p>'}})();
