(() => {
  const listening=globalThis.dailyKoreanListening;
  if(!listening)return;
  const showLinks=[...document.querySelectorAll("[data-show-link]")];
  const panels=[...document.querySelectorAll("[data-show]")];
  function render(){
    const request=new URL(location.href).searchParams.get("podcast");
    const id=[request,listening.selected(),panels[0]?.dataset.show].find(v=>panels.some(p=>p.dataset.show===v));
    if(!id)return;
    const last=listening.last(id);
    for(const a of showLinks){if(a.dataset.showLink===id)a.setAttribute("aria-current","page");else a.removeAttribute("aria-current");}
    for(const p of panels){
      p.hidden=p.dataset.show!==id;
      if(p.hidden)continue;
      let match=null;
      for(const a of p.querySelectorAll("[data-episode]")){
        const current=last?.episode===a.dataset.episode;
        a.classList.toggle("last-heard",current);
        const state=a.querySelector(".episode-status");state.hidden=!current;
        if(current){match=a;state.textContent="上次听到 · 第 "+last.line+" 句";}
      }
      const link=p.querySelector(".resume");
      link.hidden=!match;
      if(match){
        link.href=match.href;
        link.querySelector(".resume-title").textContent=match.querySelector(".title-zh").textContent;
        link.querySelector(".resume-position").textContent="第 "+last.line+" 句 · "+listening.clock(last.time);
      }
    }
  }
  for(const a of showLinks)a.addEventListener("click",e=>{
    if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button!==0)return;
    e.preventDefault();
    const url=new URL(location.href);
    const visible=panels.find(p=>!p.hidden)?.dataset.show;
    if(visible&&visible!==a.dataset.showLink&&!url.searchParams.has("podcast")){
      const from=new URL(url);from.searchParams.set("podcast",visible);
      history.replaceState(null,"",from);
    }
    listening.select(a.dataset.showLink);
    url.searchParams.set("podcast",a.dataset.showLink);
    url.hash="";
    // Keep the selected show on refresh, even after using the clean home URL.
    if(url.href!==location.href)history.pushState(null,"",url);
    render();
  });
  window.addEventListener("popstate",render);
  window.addEventListener("pageshow",render);
  window.addEventListener("storage",render);
  render();
})();
