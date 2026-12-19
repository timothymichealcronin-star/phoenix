# -*- coding: utf-8 -*-
mod = r'''
function openMusic(){_opmOpen("music")}function closeMusic(){_opmClose("music")}
function _musicShow(){document.getElementById("musicScreen")?.classList.add("open"),_muInit()}
function _musicHide(){document.getElementById("musicScreen")?.classList.remove("open")}
const _MU_API="https://discoveryprovider.audius.co/v1";
let _muList=[],_muIdx=-1,_muAudio=null,_muView="trending",_muSeq=0,_muInitDone=!1,_muCur=null,_muQuery="";
const _muEl=id=>document.getElementById(id);
const _muFmt=s=>{s=Math.max(0,Math.round(s||0));return Math.floor(s/60)+":"+String(s%60).padStart(2,"0")};
const _muPlays=n=>n>=1e6?(n/1e6).toFixed(1)+"M":n>=1e3?(n/1e3).toFixed(1)+"K":""+n;
const _muMap=t=>{const u=t.user||{};return{id:String(t.id||t.track_id||""),title:t.title||"untitled",artist:u.name||u.handle||"unknown",dur:+t.duration||0,plays:+t.play_count||0,cover:t.cover_art_sizes?"https://audius.co/1/ipfs/"+t.cover_art_sizes:"",stream:t.stream&&t.stream.url||""}};
const _muLikes=()=>{try{return JSON.parse(localStorage.getItem("phx_music_likes")||"[]")}catch(e){return[]}};
const _muSaveLikes=l=>{try{localStorage.setItem("phx_music_likes",JSON.stringify(l.slice(0,300)))}catch(e){}};
const _muLiked=id=>_muLikes().some(t=>t.id===id);
function _muToggleLike(t,btn){const l=_muLikes(),i=l.findIndex(x=>x.id===t.id);i>=0?l.splice(i,1):l.unshift(t);_muSaveLikes(l);btn&&btn.classList.toggle("on",i<0);_muView==="liked"&&_muLoad()}
async function _muGet(path){try{const r=await fetch(sjEncode(_MU_API+path));if(r.ok)return await r.json()}catch(e){}try{const r=await fetch(_MU_API+path);if(r.ok)return await r.json()}catch(e){}return null}
async function _muLoad(){const seq=++_muSeq,el=_muEl("musicList");if(!el)return;el.innerHTML='<div class="music-empty">loading…</div>';
if(_muView==="liked"){_muList=_muLikes().filter(t=>t.stream);_muRender();return}
const d=await _muGet("/tracks/"+("search"===_muView?"search?query="+encodeURIComponent(_muQuery)+"&limit=40":"trending?time=week&limit=40"));
if(seq!==_muSeq)return;_muList=((d&&d.data)||[]).map(_muMap).filter(t=>t.stream&&t.id);_muRender()}
function _muRender(){const el=_muEl("musicList");if(!el)return;_muIdx=-1;
if(!_muList.length){el.innerHTML='<div class="music-empty">no songs found</div>';return}
const HEART='<svg viewBox="0 0 24 24"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>';
el.innerHTML=_muList.map((t,i)=>'<div class="music-row" data-i="'+i+'"><img class="music-row-cover" src="'+(t.cover||"")+'" loading="lazy" onerror="this.style.visibility=\'hidden\'"/><div class="music-row-main"><div class="music-row-title"></div><div class="music-row-artist"></div></div><div class="music-row-dur">'+_muFmt(t.dur)+'</div><button class="music-row-like'+(_muLiked(t.id)?" on":"")+'" data-like="'+i+'" type="button">'+HEART+'</button></div>').join("");
el.querySelectorAll(".music-row").forEach((r,i)=>{const t=_muList[i];r.querySelector(".music-row-title").textContent=t.title;r.querySelector(".music-row-artist").textContent=t.artist+(t.plays?" · "+_muPlays(t.plays):"")})}
function _muUI(){const t=_muCur,pc=_muEl("musicPCover"),pt=_muEl("musicPTitle"),pa=_muEl("musicPArtist"),pi=_muEl("musicPlayPath"),a=_muAudio;
if(t){pc.src=t.cover||"";pc.style.visibility=t.cover?"":"hidden";pt.textContent=t.title;pa.textContent=t.artist}else{pc.removeAttribute("src"),pc.style.visibility="hidden";pt.textContent="Nothing playing";pa.textContent="pick a song"}
if(pi)pi.setAttribute("d",a&&!a.paused?"M6 5h4v14H6zM14 5h4v14h-4z":"M8 5v14l11-7z");
_muEl("musicList")?.querySelectorAll(".music-row").forEach(r=>r.classList.toggle("playing",!!(t&&+r.dataset.i===_muIdx)))}
function _muPlay(i){const t=_muList[i];if(!t||!t.stream)return;_muIdx=i;_muCur=t;_muUI();
const a=_muAudio||(_muAudio=new Audio());a.src=t.stream;a.play().catch(()=>{});_muUI()}
function _muNext(d){if(!_muList.length)return;const n=_muList.length;_muPlay(((_muIdx<0?0:_muIdx)+d+n)%n)}
function _muToggle(){const a=_muAudio;if(!a||!a.src)return;a.paused?a.play().catch(()=>{}):a.pause();_muUI()}
function _muInit(){if(_muInitDone)return;_muInitDone=!0;
const si=_muEl("musicSearch");let deb=null;
si&&si.addEventListener("input",()=>{clearTimeout(deb);const q=si.value.trim();deb=setTimeout(()=>{_muView=q?"search":"trending";_muQuery=q;document.querySelectorAll("#musicChips .music-chip").forEach(c=>c.classList.toggle("on","trending"===_muView));_muLoad()},350)});
_muEl("musicChips")?.addEventListener("click",e=>{const c=e.target.closest(".music-chip");if(!c)return;document.querySelectorAll("#musicChips .music-chip").forEach(x=>x.classList.toggle("on",x===c));_muView=c.dataset.mv;_muQuery="";_muEl("musicSearch")&&(_muEl("musicSearch").value="");_muLoad()});
_muEl("musicList")?.addEventListener("click",e=>{const lb=e.target.closest("[data-like]");if(lb){e.stopPropagation();_muToggleLike(_muList[+lb.dataset.like],lb);return}const r=e.target.closest(".music-row");r&&_muPlay(+r.dataset.i)});
_muEl("musicPlay")?.addEventListener("click",_muToggle);
_muEl("musicNext")?.addEventListener("click",()=>_muNext(1));
_muEl("musicPrev")?.addEventListener("click",()=>{const a=_muAudio;if(a&&a.currentTime>3){a.currentTime=0;return}_muNext(-1)});
const bar=_muEl("musicPBar");bar&&bar.addEventListener("click",e=>{const a=_muAudio;if(!a||!a.duration)return;const r=bar.getBoundingClientRect();a.currentTime=Math.min(1,Math.max(0,(e.clientX-r.left)/r.width))*a.duration});
const a=_muAudio||(_muAudio=new Audio());a.preload="metadata";
a.addEventListener("timeupdate",()=>{const pc=_muEl("musicPCover");_muEl("musicPFill")&&(_muEl("musicPFill").style.width=(a.duration?a.currentTime/a.duration*100:0)+"%");_muEl("musicPTime")&&(_muEl("musicPTime").textContent=_muFmt(a.currentTime))});
a.addEventListener("loadedmetadata",()=>{_muEl("musicPTime")&&(_muEl("musicPTime").textContent=_muFmt(a.duration))});
a.addEventListener("ended",()=>_muNext(1));a.addEventListener("play",_muUI);a.addEventListener("pause",_muUI);
_muLoad()}
'''
s = open('main.js', encoding='utf-8').read()
s = s + mod
open('main.js', 'w', encoding='utf-8').write(s)
print('appended', len(mod))
