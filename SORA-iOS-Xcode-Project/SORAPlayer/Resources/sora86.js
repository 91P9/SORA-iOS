/* SORA 8.6 supplemental shell. Preserves all existing source catalogs, site icons,
   bookmarks, ad shield, browser player, network recovery and saved preferences. */
(()=>{'use strict';
const el=id=>document.getElementById(id);
window.soraStudy19=kind=>{
 if(!['open','settings','interface','storage','search','unsupported'].includes(kind))return;
 try{
  const handler=window.webkit?.messageHandlers?.soraStudy19;
  if(handler)handler.postMessage(kind);
  else if(kind==='open')alert('دراسة الأخطاء متاحة داخل تطبيق سورا على الآيفون.');
 }catch{}
};
// Only categorical signals leave the bundled interface. No exception text.
window.addEventListener('error',ev=>{if(ev instanceof ErrorEvent)window.soraStudy19('interface')});
window.addEventListener('unhandledrejection',()=>window.soraStudy19('interface'));
const root=document.documentElement;
const themeKey='sora.theme.v86',photoKey='sora.wallpaper.v86',episodesKey='sora.episodes.v86',favoriteEpisodesKey='sora.favoriteEpisodes.v86',studioKey='sora.studio.layout.v86';
const themes=[
 ['Champagne','#e6c98f','#7d6044','#120e0a'],['Obsidian','#67707b','#292c32','#050608'],
 ['Aurora','#77d6ae','#544487','#0b1020'],['Ocean','#78c6df','#286c99','#081623'],
 ['Royal','#b994e5','#5a3e85','#170e25'],['Emerald','#8bd4a3','#2b6c4f','#091c13'],
 ['Bordeaux','#d88c9a','#812f47','#1f0b14'],['Glacier','#b4e4f5','#5e8199','#0c1c29'],
 ['Sunset','#f2bc85','#b25c64','#22101b'],['ضباب هادئ','#aebbd0','#465269','#141a24'],
 ['نعناع هادئ','#b0cdbb','#465d50','#131b17'],['لافندر ناعم','#c2b6d7','#544967','#19151e'],['شفق','#a2eaff','#5168ac','#090e20']
];
let themeIndex=Math.max(0,Math.min(themes.length-1,Number(localStorage.getItem(themeKey)??12)||0));
let photo=localStorage.getItem(photoKey)||'';
let photoDark=Math.max(0,Math.min(85,Number(localStorage.getItem('sora.wallpaper.dim.v86')||35)));
let photoBlur=Math.max(0,Math.min(30,Number(localStorage.getItem('sora.wallpaper.blur.v86')||0)));
let episodes=[];try{let x=JSON.parse(localStorage.getItem(episodesKey)||'[]');if(Array.isArray(x))episodes=x.filter(a=>a&&/^https?:\/\//.test(a.url||''))}catch{}
let favoriteEpisodes=[];try{let x=JSON.parse(localStorage.getItem(favoriteEpisodesKey)||'[]');if(Array.isArray(x))favoriteEpisodes=x.filter(a=>a&&safeURL(a.url))}catch{}
function persistFavoriteEpisodes(){try{localStorage.setItem(favoriteEpisodesKey,JSON.stringify(favoriteEpisodes))}catch{for(const a of favoriteEpisodes)if((delete a.frame13)&&a.image?.startsWith('data:')){a.image=a.remoteImage||'';if(a.coverType==='frame')a.coverType=''}try{localStorage.setItem(favoriteEpisodesKey,JSON.stringify(favoriteEpisodes))}catch{}}}
let subpage='',navIndex=0,navDrag=false,navPrevious=0;
let glass=73;
const chromeGlassKey99='sora.chromeGlass.v99';
let chromeGlass99=Math.max(0,Math.min(100,Number(read(chromeGlassKey99,62))||0));
const clone=x=>JSON.parse(JSON.stringify(x));
const defaultStudio=window.soraPlayerUI112.defaultLayout;
let studio=defaultStudio();
try{studio=window.soraPlayerUI112.normalizeLayout(JSON.parse(localStorage.getItem(studioKey)||'null'))}catch{}
studio.popup94=localStorage.getItem('sora.popup94')==='1';let studioDraft=clone(studio),studioMode='inlinePortrait',studioSelected=null,studioHistory=[],studioFuture=[];
function haptic(){try{window.webkit?.messageHandlers?.soraHaptic?.postMessage('select')}catch{}}
function themeApply(){const t=themes[themeIndex];['--sora-tint','--sora-mid','--sora-end','--accent','--card'].forEach((k,i)=>root.style.setProperty(k,[t[1],t[2],t[3],t[1],t[3]][i]));
 const playerGlass=Number.isFinite(Number(studio.glass))?Number(studio.glass):70;
 const still=localStorage.getItem(photoKey+'.still');
 root.style.setProperty('--sora-photo-still',photo&&still?`url("${still}")`:(photo?`url("${photo}")`:'none'));
 root.style.setProperty('--sora-photo',photo?`url("${photo}")`:'none');root.style.setProperty('--sora-photo-opacity',photo||wallpaperMedia123?'1':'0');root.style.setProperty('--sora-photo-darkness',String(photoDark/100));root.style.setProperty('--sora-photo-blur',photoBlur+'px');root.style.setProperty('--sora-glass-blur',Math.max(0,playerGlass)*.25+'px');applyGlobalGlass99(false);
}
function applyGlobalGlass99(notify=true){
 const level=Math.max(0,Math.min(100,Number(chromeGlass99)||0));
 root.style.setProperty('--sora-glass-strong',String((.60-level*.0048).toFixed(3)));
 root.style.setProperty('--sora-glass-soft',String((.30-level*.0024).toFixed(3)));
 root.style.setProperty('--sora-chrome-alpha',String((.94-level*.0065).toFixed(3)));
 root.style.setProperty('--sora-chrome-blur',(24-level*.14)+'px');
 root.style.setProperty('--sora-glass-edge',String((.35+level*.003).toFixed(3)));
 if(notify){try{window.webkit?.messageHandlers?.soraChrome?.postMessage({opacity:level,tint:themes[themeIndex]?.[1]||'#b994e5'})}catch{}}
}
function safeURL(u){try{let x=new URL(u);return /^(https?:)$/.test(x.protocol)&&!x.username&&!x.password}catch{return false}}
function safeImage(u){try{if(u.startsWith('data:image/jpeg;base64,')&&u.length<280000)return true;let x=new URL(u);return x.protocol==='https:'&&!x.username&&!x.password&&u.length<2500}catch{return false}}
window.soraMediaURL121 = Object.freeze({safeURL,safeImage});
function episodeTitle121(raw,url) {
 const target=new URL(url);
 const host=target.hostname.replace(/^www\./,'');
 const source=String(raw||'').replace(/\s+/g,' ').trim();
 const cleaned=source
  .replace(/\s*[-–—|]\s*(?:watch\s+(?:online|free|anime|movies)|read\s+manga|شاهد\s+أونلاين).*/i,'')
  .replace(/\s+[|–—]\s+(?:AniDream|Gotaku|JJBA(?:\.lol)?|watch\s+online).*$/i,'').trim();
 const identity=text=>text.toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
 const siteTitle=!cleaned||[host,host.split('.')[0],'watch anime online','home'].some(name=>identity(name)===identity(cleaned));
 if(!siteTitle)return cleaned.slice(0,110);
 let path=target.pathname;
 try{path=decodeURIComponent(path)}catch{}
 const episode=path.match(/(?:episode|(?:^|[-_/])ep)[-_/\s]*(\d+(?:\.\d+)?)/i);
 const query=target.searchParams.get('episode')||target.searchParams.get('ep');
 const number=episode?.[1]||(/^\d+(?:\.\d+)?$/.test(query||'')?query:'');
 const slug=(episode?path.slice(0,episode.index):path).split('/').filter(Boolean).at(-1);
 const name=slug?.replace(/[-_]+/g,' ').replace(/^(?:watch|view)\s+/i,'').trim();
 const series=name&&!/^(?:anime|watch|view|video|episode|play|series|tv|show|player|embed|\d+)$/i.test(name)?name.slice(0,64):'';
 if(series&&number)return series+' · الحلقة '+number;
 return series||(number?'الحلقة '+number:'حلقة محفوظة');
}
const txt=(tag,value,cls)=>{let n=document.createElement(tag);n.textContent=value;if(cls)n.className=cls;return n};
function saveEpisodes(){
 // Keep the newest images in memory. Shed large cached stills from the
 // serialized copy first. A full device must never silently erase history.
 const compact=a=>({...a,frame13:undefined,image:a.image?.startsWith('data:')?a.remoteImage||'':a.image});
 try{localStorage.setItem(episodesKey,JSON.stringify(episodes.map((a,i)=>i<10?a:compact(a))));return}catch{}
 try{localStorage.setItem(episodesKey,JSON.stringify(episodes.map(compact)))}catch{window.soraStudy19('storage');message('المساحة ممتلئة. تعذّر حفظ آخر مشاهدة.')}
}
const identity19=new Map();
function episodeKey15(url){
 if(identity19.has(url))return identity19.get(url);
 try{
  const u=new URL(url);
  for(const k of [...u.searchParams.keys()])if(/^(utm_.*|fbclid|gclid)$/i.test(k))u.searchParams.delete(k);
  u.searchParams.sort();
  if(u.pathname!=='/')u.pathname=u.pathname.replace(/\/+$/,'');
  if(/^#t=[0-9.,hms]+$/i.test(u.hash))u.hash='';
  if(identity19.size>=1024)identity19.delete(identity19.keys().next().value);
  identity19.set(url,u.href);return u.href;
 }catch{return url}
}
function mergeEpisodes18(entries){
 const rows=new Map();
 for(const item of entries){
  if(!item||!safeURL(item.url))continue;
  const key=episodeKey15(item.url),saved=rows.get(key);
  if(!saved){rows.set(key,{...item});continue}
  // Keep the newest position, including a deliberate rewind. Preserve earlier stills.
  if(saved.position==null&&item.position){saved.position=item.position;saved.duration=item.duration}
  if(!saved.frame13)saved.frame13=item.frame13||(item.coverType==='frame'?item.image:'');
  if((!saved.image||saved.coverType!=='episode'&&item.coverType==='episode')&&safeImage(item.image)){
   if(!saved.frame13&&saved.coverType==='frame')saved.frame13=saved.image;
   saved.image=item.image;saved.remoteImage=item.remoteImage;saved.coverType=item.coverType;
  }
 }
 return [...rows.values()];
}
episodes=mergeEpisodes18(episodes);
favoriteEpisodes=mergeEpisodes18(favoriteEpisodes);
window.soraRecordEpisode=entry=>{
 if(!entry||!safeURL(entry.url)||String(entry.url).length>2500)return;
 const url=String(entry.url),host=new URL(url).hostname;
 const old=episodes.find(e=>episodeKey15(e.url)===episodeKey15(url));
 const newTitle=episodeTitle121(entry.title,url);
 const title=old?.title&&(!entry.title||newTitle==='حلقة محفوظة')?episodeTitle121(old.title,url):newTitle;
 let image=safeImage(String(entry.image||''))?String(entry.image):'';
 const episodeCover=entry.coverType==='episode'&&image;
 const retain=old&&(!image||(!episodeCover&&['frame','episode'].includes(old.coverType)));
 const remoteImage=retain?old.remoteImage||'':image;
 if(retain||old?.remoteImage===remoteImage&&old?.coverType==='episode'&&old.image?.startsWith('data:'))image=old.image;
 const item={...old,url,title,image,remoteImage,host,date:Date.now(),coverType:retain?old.coverType:entry.coverType||''};
 if(episodeCover&&old?.coverType==='frame')item.frame13=old.image;
 // Browsing previews must not evict the user's ongoing episodes.
 if(old){
  const id=episodeKey15(url);
  episodes=episodes.filter(e=>e===old||episodeKey15(e.url)!==id).map(e=>e===old?item:e);
 }
 else{
  episodes.unshift(item);
  // A history item is removed only on user request. Limit unused preview metadata.
  if(episodes.length>100){
   const disposable=episodes.findLastIndex((e,i)=>i>0&&!e.position&&!e.hidden14);
   if(disposable>0)episodes.splice(disposable,1);
  }
 }
 saveEpisodes();
 const fi=favoriteEpisodes.findIndex(e=>episodeKey15(e.url)===episodeKey15(url));if(fi>=0){favoriteEpisodes[fi]={...favoriteEpisodes[fi],url,title,host,image:image||favoriteEpisodes[fi].image,remoteImage:item.remoteImage,coverType:item.coverType};persistFavoriteEpisodes()}
 renderEpisodes();renderFavoriteEpisodes();
};
window.soraEpisodeImage=(url,image,type,source)=>{
 if(!safeURL(url)||!safeImage(image))return;
 const i=episodes.findIndex(e=>episodeKey15(e.url)===episodeKey15(url));if(i<0)return;
 if(episodes[i].coverType==='episode'&&type==='frame'){
  if(!episodes[i].frame13){episodes[i].frame13=image;saveEpisodes();renderResume()}
  return;
 }
 if(episodes[i].coverType==='frame'&&type!=='frame')return;
 if(source&&episodes[i].remoteImage!==source)return;
 episodes[i].image=image;if(type==='frame')episodes[i].coverType='frame';saveEpisodes();renderEpisodes();
 const fi=favoriteEpisodes.findIndex(e=>episodeKey15(e.url)===episodeKey15(url));if(fi>=0){favoriteEpisodes[fi].image=image;if(type==='frame')favoriteEpisodes[fi].coverType='frame';persistFavoriteEpisodes();renderFavoriteEpisodes()}
};
window.soraRecordProgress = (url, position, duration) => {
 if(!safeURL(url)||!Number.isFinite(position)||position<1||!Number.isFinite(duration)||duration<0||duration===0&&position<12)return;
 let item = episodes.find(episode => episodeKey15(episode.url)===episodeKey15(url));
 if(!item){
  window.soraRecordEpisode({url});
  item=episodes.find(episode=>episode.url===url);
 }
 if (!item) return;
 const firstPlay=episodes[0]!==item||!item.position;
 item.url=url;
 item.date=Date.now();
 item.duration=duration>0?duration:item.duration>=position?item.duration:0;
 item.position=item.duration?Math.min(position,item.duration):position;
 if(!resumeSelected||item.url!==lastPlaying12)resumeSelected=url;
 lastPlaying12=url;
 episodes = [item, ...episodes.filter(episode => episodeKey15(episode.url)!==episodeKey15(url))];
 saveEpisodes();
 if(firstPlay||window.document?.body?.dataset.page==='recent')renderEpisodes();else renderResume();
};

const unavailableArt=new Set();
function episodeArt(item){
 const frame=item.frame13||item.image;
 const image=[item.image,item.remoteImage,frame].find(x=>x&&safeImage(x)&&!unavailableArt.has(x))||'',remote=item.remoteImage||image;
 if(image&&image===item.frame13)return image;
 if(item.frame13&&safeImage(item.frame13)&&!unavailableArt.has(item.frame13)&&/(logo|favicon|branding|placeholder)/i.test(remote))return item.frame13;
 if(!safeImage(image)||unavailableArt.has(image))return '';
 if(item.coverType==='frame'){
  if(item.remoteImage&&safeImage(item.remoteImage)&&!unavailableArt.has(item.remoteImage)&&!/(logo|favicon|placeholder|branding)/i.test(item.remoteImage))return item.remoteImage;
  return image;
 }
 if(/(?:^|[/_.-])(?:logo|favicon|site.?icon|branding|placeholder|social)(?:[/_.-]|$)/i.test(remote))return '';
 if(item.coverType==='episode')return image;
 const metadata=meta94[new URL(item.url).origin+'/'];
 if(remote===metadata?.cover||remote===metadata?.icon||new URL(item.url).pathname==='/')return item.frame13&&safeImage(item.frame13)&&!unavailableArt.has(item.frame13)?item.frame13:'';
 return image;
}
function rejectEpisodeArt(source){
 if(unavailableArt.size>=80)unavailableArt.delete(unavailableArt.values().next().value);
 unavailableArt.add(source);
}
function makeEpisodeThumb(button,episode){
 const fallback=()=>{
  const icon=txt('span','▷','sora-episode-art-fallback');
  icon.setAttribute('aria-hidden','true');
  button.append(icon);
 };
 const source=episodeArt(episode);
 if(!source){fallback();return}
 const image=new Image();
 image.alt='';image.loading='lazy';image.decoding='async';image.referrerPolicy='no-referrer';
 image.onerror=()=>{rejectEpisodeArt(image.getAttribute('src'));const alternative=episodeArt(episode);if(alternative&&alternative!==source&&image.getAttribute('src')!==alternative){image.src=alternative;return}image.remove();fallback()};
 image.src=source;button.append(image);
}

function resumeEpisode(episode) {
 const bridge = window.webkit?.messageHandlers?.soraOpen;
 if (bridge && episode.position>=1) {
  rememberPosition();
  try{sessionStorage.setItem('sora.returnY.v102',String(scrollY))}catch{}
  recordRecent(episode.url);
  bridge.postMessage({url:episode.url,position:String(!episode.duration||episode.duration-episode.position>8?Math.max(0,episode.position-(localStorage.getItem('sora.leadIn19')==='1'?5:0)):0)});
 } else openInside(episode.url);
}

let lastPlaying12="";
let resumeSelected = '';
let resumeDirection = 0;
let resumeFrame=0;
function resumeFade114(top,height,anchor=0){
 const t=Math.max(0,Math.min(1,(anchor-top)/Math.max(1,height*.74)));
 return 1-t*t*(3-2*t);
}
function scheduleResumeFade114(){
 if(resumeFrame)return;
 resumeFrame=requestAnimationFrame(()=>{
  resumeFrame=0;
  const section=el('soraResume');
  const hero=section?.querySelector('.sora-resume-button');
  if(!hero||section.hidden||!hero.getClientRects().length)return;
  const bounds=hero.getBoundingClientRect();
  const opacity=reducedMotion()?1:resumeFade114(bounds.top,bounds.height,Math.min(54,bounds.height*.12));
  section.style.setProperty('--sora-episode-fade',opacity.toFixed(3));
 });
}
function showRecentReel114(list,current,select){
 if(list.length<2)return null;
 const shelf=txt('div','','sora-watch-reel');
 shelf.setAttribute('role','group');
 shelf.setAttribute('aria-label','آخر الحلقات المشاهدة');
 for(const [index,episode] of list.entries()){
  const tile=txt('button','','sora-watch-tile');
  tile.type='button';tile.dataset.episodeUrl=episode.url;
  tile.setAttribute('aria-label',episodeTitle121(episode.title,episode.url));
  tile.setAttribute('aria-current',index===current?'true':'false');
  makeEpisodeThumb(tile,episode);
  const bar=document.createElement('progress');
  bindProgress19(bar,episode);bar.setAttribute('aria-hidden','true');
  tile.append(bar);
  tile.onclick=()=>select(index,index>current?1:-1,true);
  shelf.append(tile);
 }
 return shelf;
}
function attachResumePan114(card,move,previewArt){
 let drag=null,previewDirection=0,ignoreClickUntil=0;
 card.addEventListener('click',event=>{
  if(event.detail&&performance.now()<ignoreClickUntil){event.preventDefault();event.stopImmediatePropagation()}
 },true);
 const preview=new Image();
 preview.className='sora-resume-next-image';
 preview.alt='';preview.decoding='async';
 card.prepend(preview);
 preview.onload=()=>{if(drag?.active)card.style.setProperty('--sora-hero-reveal',String(drag.reveal||0))};
 const clear=()=>{
  drag=null;card.classList.remove('sora-hero-dragging');
  card.style.removeProperty('--sora-hero-drag');
  card.style.removeProperty('--sora-hero-reveal');
 };
 card.addEventListener('pointerdown',event=>{
  if(!event.isPrimary||event.button!==0)return;
  drag={id:event.pointerId,x:event.clientX,y:event.clientY,time:event.timeStamp,active:false};
 });
 card.addEventListener('pointermove',event=>{
  if(!drag||event.pointerId!==drag.id)return;
  const x=event.clientX-drag.x,y=event.clientY-drag.y;
  if(!drag.active){
   if(Math.abs(y)>11&&Math.abs(y)>Math.abs(x)){clear();return}
   if(Math.abs(x)<4||Math.abs(x)<Math.abs(y)*1.3)return;
   drag.active=true;card.classList.add('sora-hero-dragging');
   try{card.setPointerCapture(event.pointerId)}catch{}
  }
  if(reducedMotion())return;
  const direction=x>0?1:-1;
  if(direction!==previewDirection){
   previewDirection=direction;
   const source=previewArt(direction);
   if(source)preview.src=source;else preview.removeAttribute('src');
  }
  const reveal=Math.min(.88, Math.abs(x)/Math.max(100,card.clientWidth*.60));
  drag.reveal=reveal;
  card.style.setProperty('--sora-hero-drag',Math.max(-card.clientWidth,Math.min(card.clientWidth,x*.96))+'px');
  card.style.setProperty('--sora-hero-reveal',preview.complete&&preview.naturalWidth?String(reveal):'0');
 });
 card.addEventListener('pointercancel',clear);
 // A touched child loses its implicit capture when the card takes over.
 card.addEventListener('lostpointercapture',event=>{
  if(event.target===card&&event.pointerId===drag?.id)clear();
 });
 card.addEventListener('pointerup',event=>{
  if(!drag||event.pointerId!==drag.id)return;
  const x=event.clientX-drag.x;
  const active=drag.active||Math.abs(x)>Math.abs(event.clientY-drag.y)*1.35&&Math.abs(x)>12;
  if(active)ignoreClickUntil=performance.now()+350;
  const quick=event.timeStamp-drag.time<250&&Math.abs(x)>16;
  clear();
  if(active&&(Math.abs(x)>Math.max(44,card.clientWidth*.13)||quick))move(x>0?1:-1);
 });
}
function bindProgress19(bar,item){
 if(!bar)return;
 bar.hidden=!(item.duration>0);
 if(!bar.hidden){bar.max=item.duration;bar.value=item.position}
}
function remainingTime(item) {
 if(!item.duration)return 'توقفت عند '+Math.floor(item.position/60)+':'+String(Math.floor(item.position)%60).padStart(2,'0');
 return item.duration-item.position<=8?'شاهدتها':'باقي '+Math.ceil((item.duration-item.position)/60).toLocaleString('ar-SA')+' د';
}
function renderDeskResume17(list){
 const section=el('soraResume');
 let grid=el('deskResume17');
 if(!grid){grid=txt('div','','desk-resume17');grid.id='deskResume17';section.before(grid)}
 grid.hidden=!list.length;
 if(!list.length){grid._signature='';grid.replaceChildren();return}
 const signature=list.map(e=>[e.url,e.title,episodeArt(e)?.slice(-80)].join('|')).join('\n');
 if(grid._signature!==signature){
  grid._signature=signature;
  grid.replaceChildren(txt('h2','أكمل المشاهدة'));
  for(const e of list){
   const tile=txt('article','','episode17'),play=txt('button','','play17'),art=txt('span','','art17');
   makeEpisodeThumb(art,e);
   const title=txt('strong',episodeTitle121(e.title,e.url)),meta=txt('small',new URL(e.url,location.href).hostname);
   const bar=document.createElement('progress');bar.setAttribute('aria-label','تقدّم المشاهدة');
   const latest=()=>episodes.find(x=>x.url===e.url)||e;
   play.onclick=()=>resumeEpisode(latest());
   play.append(art,title,meta,bar);
   const more=txt('button','•••','opts17');more.setAttribute('aria-label','خيارات الحلقة');
   const options=()=>collections19.menu(more,latest(),[{title:'متابعة الحلقة',icon:'play.fill',action:()=>resumeEpisode(latest())}]);
   more.onclick=options;play.oncontextmenu=event=>{event.preventDefault();options()};
   tile.append(play,more);grid.append(tile);
  }
 }
 grid.querySelectorAll('.play17').forEach((tile,i)=>{
  const bar=tile.querySelector('progress'),e=list[i];bindProgress19(bar,e);
  tile.querySelector('small').textContent=new URL(e.url,location.href).hostname+' · '+remainingTime(e);
 });
}
function renderResume() {
 const section = el('soraResume');
 if (!section) return;
 const eligible = episodes.filter(item=>!item.hidden14 && item.position>=1 &&
  !(typeof collections19!=='undefined' && collections19?.has('done',item)));
 // Unfinished episodes take priority. A replay may fill spare slots, but cannot
 // push an unfinished episode into the archive. Never infer manual completion.
 const list = eligible.length<=6?eligible:[...eligible.filter(e=>!e.duration||e.duration-e.position>8),...eligible.filter(e=>e.duration&&e.duration-e.position<=8)].slice(0,6);
 section.hidden = !list.length;
 if (!list.length) { renderDeskResume17([]);section.replaceChildren(); resumeSelected=''; return }
 renderDeskResume17(list);
 const current = Math.max(0,list.findIndex(item=>item.url===resumeSelected));
 const episode = list[current];
 resumeSelected = episode.url;
 const series=list.map(item=>item.url).join('\u001f');
 if (section.firstElementChild?.dataset.url===episode.url && section.dataset.series===series) {
  const mini=section.querySelector('.sora-watch-tile[aria-current=true] progress');
  bindProgress19(mini,episode);
  bindProgress19(section.querySelector('progress'),episode);
  section.querySelector('.sora-resume-meta').textContent=remainingTime(episode);
  section.querySelector('.sora-resume-play').textContent=episode.duration&&episode.duration-episode.position<=8?'↻  إعادة':'▶  أكمل';
  const photo=section.querySelector('.sora-resume-image');
  const source=episodeArt(episode);
  section.querySelector('.sora-resume-labels strong').textContent=episodeTitle121(episode.title,episode.url);
  if ((photo?.getAttribute('src')||'')===source) return;
 }
 const select = (index,direction,focus=false) => {
  const target=list[index];
  if(!target||target.url===resumeSelected)return;
  resumeDirection=direction;
  resumeSelected=target.url;
  renderResume();
  if(focus)[...section.querySelectorAll('.sora-watch-tile')].find(tile=>tile.dataset.episodeUrl===target.url)?.focus({preventScroll:true});
 };
 const move=offset=>select((current+offset+list.length)%list.length,offset);
 const card=txt('article','','sora-resume-button');
 card.dataset.url=episode.url;
 card.setAttribute('aria-label',episodeTitle121(episode.title,episode.url));
 if(resumeDirection&&!reducedMotion())card.dataset.direction=String(resumeDirection);
 resumeDirection=0;
 const info=txt('div','','sora-resume-labels');
 info.append(txt('small','أكمل المشاهدة  ·  '+episode.host),txt('strong',episodeTitle121(episode.title,episode.url)),
  txt('span',remainingTime(episode),'sora-resume-meta'));
 const progress=document.createElement('progress');
 bindProgress19(progress,episode);
 progress.setAttribute('aria-label','تقدّم المشاهدة');
 info.append(progress);
 const actions=txt('div','','sora-resume-actions');
 const play=txt('button',episode.duration&&episode.duration-episode.position<=8?'↻  إعادة':'▶  أكمل','sora-resume-play');
 play.type='button';play.onclick=()=>resumeEpisode(episodes.find(item=>sameEpisode19(item,episode))||episode);
 const save=txt('button','','sora-resume-save');
 save.type='button';
 const updateSaved=()=>{
  const exists=favoriteEpisodes.some(item=>sameEpisode19(item,episode));
  save.textContent=exists?'♥':'♡';
  save.setAttribute('aria-pressed',String(exists));
  save.setAttribute('aria-label',exists?'إزالة من المفضلة':'إضافة للمفضلة');
 };
 save.onclick=()=>{
  const exists=favoriteEpisodes.some(item=>sameEpisode19(item,episode));
  favoriteEpisodes=exists?favoriteEpisodes.filter(item=>!sameEpisode19(item,episode)):[episodes.find(item=>sameEpisode19(item,episode))||episode,...favoriteEpisodes];
  persistFavoriteEpisodes();renderFavoriteEpisodes();updateSaved();
 };
 const more=txt('button','⋯','sora-resume-save');
 more.type='button';more.setAttribute('aria-label','خيارات الحلقة');
 more.onclick=()=>collections19.menu(more,episode);
 updateSaved();actions.append(play,save,more);info.append(actions);
 const image=episodeArt(episode);
 if(image){
  const cover=new Image();cover.alt='';cover.referrerPolicy='no-referrer';cover.decoding='async';cover.className='sora-resume-image';
  cover.onerror=()=>{
   rejectEpisodeArt(cover.getAttribute('src'));
   const fallback=episodeArt(episode);
   if(fallback&&fallback!==cover.getAttribute('src')){cover.src=fallback;return}
   cover.remove();card.classList.remove('has-art');
  };
  cover.src=image;card.classList.add('has-art');card.append(cover);
 }
 card.append(info);
 if(list.length>1)attachResumePan114(card,move,offset=>episodeArt(list[(current+offset+list.length)%list.length]));
 section.dataset.series=series;
 const existing=section.querySelector('.sora-watch-reel');
 const same=existing&&existing.children.length===list.length&&[...existing.children].every((tile,i)=>tile.dataset.episodeUrl===list[i].url);
 if(same&&section.firstElementChild?.replaceWith){
  section.firstElementChild.replaceWith(card);
  [...existing.children].forEach((tile,i)=>{
   tile.setAttribute('aria-current',String(i===current));
   tile.onclick=()=>select(i,i>current?1:-1,true);
   if(i===current&&tile.offsetWidth)tile.scrollIntoView({inline:'nearest',block:'nearest',behavior:reducedMotion()?'instant':'smooth'});
  });
 }else{
  const shelf=showRecentReel114(list,current,select);
  section.replaceChildren(card,...(shelf?[shelf]:[]));
 }
 scheduleResumeFade114();
}
let collections19;
const sameEpisode19=(a,b)=>episodeKey15(a.url)===episodeKey15(b.url);
function removeEpisode19(a){
 const index=episodes.findIndex(x=>sameEpisode19(x,a));
 if(index<0)return;
 const old=episodes.splice(index,1)[0];
 saveEpisodes();renderEpisodes();
 window.notifyUndo19('حُذفت من السجل',()=>{
  if(!episodes.some(x=>sameEpisode19(x,old)))episodes.splice(index,0,old);
  saveEpisodes();renderEpisodes();
 });
}
let visibleHistory19=60;
function progress20(cover,a,done){
 const duration=Number(a.duration),position=Number(a.position);
 if(!done&&!(duration>0&&position>0&&Number.isFinite(duration)&&Number.isFinite(position)))return;
 const percent=done?100:Math.min(100,Math.max(0,Math.round(100*position/duration)));
 const track=txt('span','','track20');
 track.style.setProperty('--watched20',percent+'%');
 track.setAttribute('aria-hidden','true');
 cover.append(track);
 cover.setAttribute('aria-label','افتح '+episodeTitle121(a.title,a.url)+'، '+(done?'مكتملة':'شاهدت '+percent+'٪'));
}
function renderEpisodes(){renderResume();const grid=el('historyGrid');if(!grid)return;const oldX20=grid.scrollLeft;grid.replaceChildren();
 if(!episodes.length){grid.append(txt('p','افتح صفحة حلقة لتظهر هنا مع صورتها ورابطها.','empty'));return}
 const favorites=new Set(favoriteEpisodes.map(e=>episodeKey15(e.url)));
 const watching=grid.dataset.view==='watching';
 const rows=watching?episodes.filter(a=>a.position>=1&&!collections19.has('done',a)):episodes;
 for(const a of rows.slice(0,visibleHistory19)){const card=document.createElement('div');card.className='sora-recent-card';
 const cover=document.createElement('button');cover.className='sora-recent-cover';cover.type='button';cover.setAttribute('aria-label','افتح '+a.title);cover.onclick=()=>resumeEpisode(a);
 makeEpisodeThumb(cover,a);
 const phase=collections19.has('done',a)?'done':a.position>=1?'watching':'visited';
 card.dataset.phase=phase;
 progress20(cover,a,phase==='done');
 const badge=txt('span',phase==='done'?'مكتملة':phase==='watching'?remainingTime(a):'فتح ›','sora-recent-ep');cover.append(badge);
 const info=document.createElement('div');info.className='sora-recent-details';info.append(txt('b',episodeTitle121(a.title,a.url)),txt('small',a.host));
 const row=document.createElement('div');row.style.cssText='display:flex;justify-content:space-between;align-items:center';
 const saved20=favorites.has(episodeKey15(a.url));
 const star=txt('button',saved20?'♥':'♡','sora-recent-action');star.setAttribute('aria-pressed',String(saved20));star.setAttribute('aria-label',saved20?'إزالة من المفضلة':'حفظ الحلقة في المفضلة');
 star.onclick=()=>{favoriteEpisodes=favoriteEpisodes.some(e=>sameEpisode19(e,a))?favoriteEpisodes.filter(e=>!sameEpisode19(e,a)):[a,...favoriteEpisodes];persistFavoriteEpisodes();renderEpisodes();renderFavoriteEpisodes()};
 const remove=txt('button','⋯','sora-recent-action');remove.type='button';remove.setAttribute('aria-label','خيارات الحلقة');remove.onclick=()=>collections19.menu(remove,a,[
  {title:favoriteEpisodes.some(x=>sameEpisode19(x,a))?'إزالة من المفضلة':'إضافة للمفضلة',icon:'heart',action:()=>star.click()}
 ]);
 cover.oncontextmenu=e=>{e.preventDefault();remove.click()};
 row.append(star,remove);info.append(row);card.append(cover,info);grid.append(card)}
 if(rows.length>visibleHistory19){
  const more=txt('button','عرض المزيد · '+(rows.length-visibleHistory19),'page19');
  more.onclick=()=>{visibleHistory19+=60;renderEpisodes()};grid.append(more);
 }
 if(!rows.length)grid.append(txt("p","ما عندك حلقات قيد المشاهدة","empty"));
 if(oldX20)grid.scrollLeft=oldX20;
}
function renderFavoriteEpisodes(){const grid=el('sora86FavWorksGrid');if(!grid)return;grid.replaceChildren();
 if(!favoriteEpisodes.length){grid.append(txt('p','احفظ حلقة من آخر مشاهدة بالضغط على القلب.','empty'));return}
 for(const a of favoriteEpisodes){const item=document.createElement('div');item.className='sora-recent-card';const cover=document.createElement('button');cover.className='sora-recent-cover';cover.onclick=()=>resumeEpisode(a);
 makeEpisodeThumb(cover,a);
 const info=document.createElement('div');info.className='sora-recent-details';const row=document.createElement('div');row.style.cssText='display:flex;justify-content:space-between;align-items:center';const del=txt('button','⋯','sora-recent-action');del.setAttribute('aria-label','خيارات الحلقة');del.onclick=()=>{
 collections19.menu(del,a,[{title:'إزالة من المفضلة',icon:'heart.slash',action:()=>{
  favoriteEpisodes=favoriteEpisodes.filter(e=>!sameEpisode19(e,a));persistFavoriteEpisodes();renderFavoriteEpisodes();renderEpisodes()
 }}]);
};row.append(txt('small',a.host),del);info.append(txt('b',episodeTitle121(a.title,a.url)),row);item.append(cover,info);grid.append(item)}
}
const power19=()=>localStorage.getItem('sora.lowPower.19')==='1';
window.soraPowerChanged19=()=>{
 const active=power19()||!!window.__soraSystemPower19;
 root.classList.toggle('power19',active);
 const button=el('powerToggle19');
 if(button){
  button.setAttribute('aria-checked',String(power19()));
  button.textContent=power19()?'مفعّل':active?'تلقائي · التوفير الآن':'تلقائي';
 }
 syncWallpaperMotion123();
 if(!active)window.pumpSitePreviews113?.();
};
function reducedMotion(){return root.classList.contains('power19')||localStorage.getItem('sora.reducedMotion.v86')==='1'||matchMedia('(prefers-reduced-motion: reduce)').matches}
function setNavPosition(index,animate=true){const l=el('soraLens86');if(!l)return;l.style.transition=animate&&!reducedMotion()?'':'none';l.style.right='auto';l.style.insetInlineStart='5px';l.style.transform='translate3d('+(-index*100)+'%,0,0)'}
const mainTabs115=['home','recent','search','settings'];
const tabScroll115=new Map();
let libraryPane115='recent';
function setLibraryPane115(value){
 libraryPane115=value==='fav'?'fav':'recent';
 el('favView').hidden=libraryPane115!=='fav';
 el('historyView').hidden=libraryPane115!=='recent';
 for(const button of document.querySelectorAll('[data-library]')){
  button.setAttribute('aria-pressed',String(libraryPane115===button.dataset.library));
 }
 if(libraryPane115==='recent')renderEpisodes();else renderFavoriteEpisodes();
}
function setTab86(tab,scroll=true){
 dismissHelp12();
 const value=tab==='fav'?'recent':mainTabs115.includes(tab)?tab:'home';
 const before=document.body.dataset.page;
 if(before&&before!==value)tabScroll115.set(before,window.scrollY);
 document.body.dataset.page=value;
 document.body.classList.toggle('sora-subpage',value==='settings'&&!!subpage);
 if(value!=='home'){el('formPanel').hidden=true;el('toggle').setAttribute('aria-expanded','false')}
 activeTab=value;
 const views={home:el('allView'),recent:el('soraLibrary115'),search:el('soraSearchView115'),settings:el('sora86Settings')};
 el('homeView').hidden=true;
 for(const [key,page] of Object.entries(views))page.hidden=key!==value;
 if(value==='recent')setLibraryPane115(tab==='fav'?'fav':'recent');
 for(const button of document.querySelectorAll('.sora-tabs [data-tab]')){
  button.setAttribute('aria-selected',String(button.dataset.tab===value));
 }
 const header=document.querySelector('main>h1'),headline=document.querySelector('main>.kicker'),sub=document.querySelector('main>p:not(.note):not(.status)');
 for(const n of [header,headline,sub])if(n)n.hidden=value!=='home';
 navIndex=mainTabs115.indexOf(value);setNavPosition(navIndex);
 if(value==='home')scheduleResumeFade114();
 if(value==='search')window.dispatchEvent(new Event('sora-search14'));
 if(before===value){
  if(scroll&&value==='home')window.soraHome19?.();
  if(scroll)window.scrollTo({top:0,behavior:reducedMotion()?'instant':'smooth'});
  return;
 }
 if(scroll)window.scrollTo({top:tabScroll115.get(value)||0,behavior:'instant'});
 if(!reducedMotion())views[value].animate([{opacity:.78,transform:'translateY(5px)'},{opacity:1,transform:'translateY(0)'}],{duration:230,easing:'cubic-bezier(.2,.75,.25,1)'});
}
// Updating the original function preserves all legacy call-sites (including the native Sources action).
window.selectTab=setTab86;
window.soraOpenNetwork112=()=>{setTab86('settings');settingsPage('network')};
window.soraOpenShield112=()=>{setTab86('settings');settingsPage('shield')};
const oldStatus=window.soraConnectionStatus;
window.soraConnectionStatus=(state,message)=>{try{oldStatus?.(state,message)}catch{}const n=el('sora86NetworkStatus');if(n)n.textContent=message};
const oldCollections=window.renderCollections;
if(typeof oldCollections==='function')window.renderCollections=function(){oldCollections();renderEpisodes();renderFavoriteEpisodes()};
function keyboardNavigation(){const viewport=window.visualViewport;if(!viewport)return;const update=()=>{const open=!!document.activeElement?.matches('textarea,input:not([type=range]):not([type=checkbox]),[contenteditable=true]')&&window.innerHeight-viewport.height>110;document.body.classList.toggle('sora-keyboard-open',open)};window.addEventListener('resize',update,{passive:true});viewport.addEventListener('resize',update,{passive:true});viewport.addEventListener('scroll',update,{passive:true});document.addEventListener('focusin',e=>{if(e.target.matches('input,textarea,[contenteditable=true]'))setTimeout(update,80)});document.addEventListener('focusout',()=>setTimeout(update,180));update()}
function navGesture() {
 const bar = document.querySelector('.sora-tabs');
 if (!bar) return;
 const lens = document.createElement('span');
 lens.id = 'soraLens86';
 lens.className = 'sora-lens';
 bar.prepend(lens);
 const buttons = [...bar.querySelectorAll('button[data-tab]')];
 let press=null, suppressUntil=0;
 function start(target,id,x,y) {
  const button=target.closest('button[data-tab]')||buttons.find(item=>{
   const rect=item.getBoundingClientRect();
   return x>=rect.left&&x<=rect.right;
  });
  if(!button)return;
  press={id,x,y,index:buttons.indexOf(button),drag:false,centers:buttons.map(item=>{
   const box=item.getBoundingClientRect();return (box.left+box.right)/2;
  })};
  suppressUntil=0;
 }
 function move(id,x,y,event) {
  if(!press||press.id!==id)return;
  if(!press.drag){
   const dx=Math.abs(x-press.x),dy=Math.abs(y-press.y);
   if(dy>10&&dy>dx){press=null;return}
   if(dx<3||dx<=dy)return;
   press.drag=true;
   bar.classList.add('sora-tab-hold');
   lens.style.transition='none';
  }
  if(event.type!=='touchend'&&event.cancelable)event.preventDefault();
  const first=press.centers[0],last=press.centers.at(-1);
  x=Math.max(Math.min(first,last),Math.min(Math.max(first,last),x));
  lens.style.transform='translate3d('+(x-first)+'px,0,0)';
  const index=press.centers.reduce((best,center,i)=>Math.abs(center-x)<Math.abs(press.centers[best]-x)?i:best,0);
  if(index!==press.index){press.index=index;haptic()}
 }
 function end(id,y,commit) {
  if(!press||press.id!==id)return;
  const {drag,index}=press;press=null;
  if(!drag)return;
  bar.classList.remove('sora-tab-hold');
  suppressUntil=Date.now()+400;
  const box=bar.getBoundingClientRect();
  if(commit&&y>=box.top-28&&y<=box.bottom+28)setTab86(buttons[index].dataset.tab);
  else setNavPosition(navIndex);
 }
 if(navigator.maxTouchPoints>0){
  bar.addEventListener('touchstart',event=>{
   if(event.touches.length!==1){if(press)end(press.id,0,false);return}
   const t=event.changedTouches[0];start(event.target,t.identifier,t.clientX,t.clientY);
  },{passive:true});
  bar.addEventListener('touchmove',event=>{
   const t=[...event.changedTouches].find(touch=>touch.identifier===press?.id);
   if(t)move(t.identifier,t.clientX,t.clientY,event);
  },{passive:false});
  for(const type of ['touchend','touchcancel'])bar.addEventListener(type,event=>{
   const t=[...event.changedTouches].find(touch=>touch.identifier===press?.id);
   if(!t)return;
   if(type==='touchend')move(t.identifier,t.clientX,t.clientY,event);
   end(t.identifier,t.clientY,type==='touchend');
  },{passive:true});
 }else{
  bar.addEventListener('pointerdown',event=>{if(event.isPrimary&&event.button===0)start(event.target,event.pointerId,event.clientX,event.clientY)});
  addEventListener('pointermove',event=>move(event.pointerId,event.clientX,event.clientY,event));
  addEventListener('pointerup',event=>end(event.pointerId,event.clientY,true));
  addEventListener('pointercancel',event=>end(event.pointerId,event.clientY,false));
 }
 for(const button of buttons)button.onclick=()=>{if(Date.now()>=suppressUntil)setTab86(button.dataset.tab)};
}
const settingPaths={diagnostics:'M2 12h5l3-8 4 16 3-8h5',layout:'M4 5h7v6H4z M13 5h7v6h-7z M4 13h16v6H4z',themes:'M12 3a9 9 0 1 0 0 18h1a2 2 0 0 0 0-4h-1 M7.5 10h.01 M11 7h.01 M15 8h.01 M17 11h.01',studio:'M4 5h16v14H4z M10 9l5 3-5 3z',network:'M3 9a14 14 0 0 1 18 0 M6 12a9 9 0 0 1 12 0 M9 15a5 5 0 0 1 6 0 M12 18h.01',shield:'M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z M9 12l2 2 4-4',manage:'M4 6h16 M4 12h16 M4 18h16 M8 4v4 M15 10v4 M10 16v4',performance:'M12 3v9l5 3 M21 12a9 9 0 1 1-9-9',backup:'M4 12a8 8 0 1 0 2-5 M4 4v5h5 M12 8v5l3 2'};
function addRow(container,icon,title,subtitle,page){const button=document.createElement('button');button.type='button';const symbol=txt('span','','sora-setting-icon'),svg=document.createElementNS('http://www.w3.org/2000/svg','svg'),path=document.createElementNS('http://www.w3.org/2000/svg','path');svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');path.setAttribute('d',settingPaths[page]||settingPaths.layout);svg.append(path);symbol.append(svg);symbol.dataset.kind=page;const labels=document.createElement('span');labels.className='sora-setting-text';labels.append(txt('strong',title));button.dataset.find=[title,subtitle,({
 themes:'تمويه تعتيم زجاج شفافية خلفية متحركة GIF ثيمات ألوان',
 network:'بروكسي فحص اتصال خوادم تحديث SOCKS5 HTTP',
 manage:'إخفاء ترتيب قوائم تصنيف تعديل نقل',
 performance:'بطارية حركة طاقة نسخ تكبير معاينات صور',
 shield:'حماية نوافذ حظر قواعد إعلانات',
 studio:'سرعة تقديم فيديو ترجمة صوت طولي عرضي',
 diagnostics:'تشخيص تحليل سجل الاخطاء أعطال تعطل المشاكل تقرير تصدير مشاركة',backup:'استعادة تصدير بيانات',layout:'شبكة عرض بطاقات'
 })[page]].join(' ');button.append(symbol,labels,txt('span','‹','sora-settings-chevron'));button.dataset.settingsKey=page;button.onclick=()=>page==='diagnostics'?window.soraStudy19('open'):settingsPage(page);container.append(button)}
let activeHelp12;
function dismissHelp12(){
 if(!activeHelp12)return;
 const {button,bubble}=activeHelp12;
 button.setAttribute('aria-expanded','false');
 button.removeAttribute('aria-describedby');
 bubble.removeAttribute('id');
 if(reducedMotion()||!bubble.animate)bubble.remove();
 else {bubble.style.pointerEvents='none';bubble.animate([{opacity:1},{opacity:0,transform:'scale(.96)'}],{duration:115,fill:'forwards'}).finished.then(()=>bubble.remove(),()=>bubble.remove())}
 activeHelp12=null;
}
document.addEventListener('pointerdown',event=>{
 if(activeHelp12&&!activeHelp12.bubble.contains(event.target)&&!activeHelp12.button.contains(event.target))dismissHelp12();
},true);
document.addEventListener('keydown',event=>{if(event.key==='Escape')dismissHelp12()});
addEventListener('resize',dismissHelp12);
addEventListener('scroll',dismissHelp12,{passive:true});
function addHelp12(card,description){
 const heading=card.querySelector('h3');
 if(!heading)return;
 const button=txt('button','؟','help12');
 button.type='button';
 button.setAttribute('aria-label','شرح '+heading.textContent);
 button.setAttribute('aria-expanded','false');
 heading.append(button);
 button.onclick=()=>{
  const open=activeHelp12?.button===button;
  dismissHelp12();
  if(open)return;
  const bubble=txt('div',description,'help-bubble12');
  bubble.id='settingHint12';bubble.setAttribute('role','tooltip');
  document.body.append(bubble);
  const anchor=button.getBoundingClientRect();
  const center=anchor.left+anchor.width/2;
  const left=Math.max(12,Math.min(innerWidth-bubble.offsetWidth-12,center-bubble.offsetWidth/2));
  const below=anchor.bottom+12+bubble.offsetHeight<=innerHeight-90;
  bubble.classList.toggle('above',!below);
  bubble.style.left=left+'px';
  bubble.style.top=Math.max(8,below?anchor.bottom+10:anchor.top-10-bubble.offsetHeight)+'px';
  bubble.style.setProperty('--tip',Math.min(bubble.offsetWidth-16,Math.max(16,center-left))+'px');
  button.setAttribute('aria-expanded','true');
  button.setAttribute('aria-describedby',bubble.id);
  activeHelp12={button,bubble};
  if(!reducedMotion())bubble.animate([{opacity:0,transform:'scale(.93)'},{opacity:1,transform:'scale(1)'}],{duration:160,easing:'ease-out'});
 };
}
function compactSettings12(container){
 for(const card of container.querySelectorAll('.sora-settings-card')){
  const notes=[...card.querySelectorAll(':scope > .setting-note12')];
  if(!notes.length||!card.querySelector('h3'))continue;
  addHelp12(card,notes.map(p=>p.textContent).join(' '));
  for(const note of notes)note.remove();
 }
}
function renderSettingsRoot() {
 const box = el('sora86SettingsBody');
 if (!box) return;
 box.replaceChildren();
 const zoom = localStorage.getItem('sora.zoom.v111') !== '0';
 const finder=document.createElement('input');
 finder.type='search';finder.placeholder='بحث في الإعدادات';
 finder.setAttribute('aria-label',finder.placeholder);
 finder.className='filter12';box.append(finder);
 const quick=txt('div','','quick20');
 const notice=txt('div','','notice20');notice.hidden=true;notice.setAttribute('role','status');
 function feedback20(text){notice.textContent=text;notice.hidden=false}
 function save20(key,value){
  try{localStorage.setItem(key,value);notice.hidden=true;return true}
  catch{feedback20('تعذّر حفظ التغيير. تأكد من مساحة التخزين.');return false}
 }
 for(const [name,label] of [['desktopPages20','نسخة الكمبيوتر للمواقع'],['autoNext20','تشغيل الحلقة التالية تلقائيًا'],['thin20','شريط جانبي نحيف']]){
  const row=txt('label',label),toggle=document.createElement('input');toggle.type='checkbox';
  toggle.checked=localStorage.getItem('sora.'+name)==='1';
  toggle.onchange=()=>{if(!save20('sora.'+name,toggle.checked?'1':'0')){toggle.checked=!toggle.checked;return}
   if(name==='thin20')document.documentElement.classList.toggle('thin20',toggle.checked);
   if(name!=='thin20')applyPageZoom();if(name==='desktopPages20')feedback20('يُطبّق عند فتح الموقع من جديد')};
  row.append(toggle);quick.append(row)
 }
 const sizeRow=txt('label','تكبير المواقع'),size=document.createElement('select');
 for(const n of [45,55,65,75,85,90,100,110,125,140,160,180])size.add(new Option(n+'٪',n));
 size.value=localStorage.getItem('sora.pageScale20')||'100';
 let savedSize20=size.value;
 size.onchange=()=>{if(!save20('sora.pageScale20',size.value)){size.value=savedSize20;return}savedSize20=size.value;applyPageZoom()};
 sizeRow.append(size);quick.append(sizeRow,notice);box.append(quick);
 
 const groups = [
  ['المظهر', [['المظهر والخلفية', 'الثيمات والخلفية وشفافية الزجاج', 'themes'], ['أوضاع العرض', 'حجم الواجهة الخط القوائم الأيقونات المسافات البطاقات', 'layout']]],
  ['المشاهدة', [['ستوديو المشغّل', 'الطولي والعرضي وملء الشاشة', 'studio']]],
  ['التصفح', [['الاتصال والبروكسي', '', 'network'], ['حجب الإعلانات', '', 'shield'], ['إدارة المواقع', '', 'manage']]],
  ['التطبيق', [['الأداء وإمكانية الوصول', zoom ? 'تكبير الصفحات مفعّل' : '', 'performance'], ['دراسة الأخطاء', '', 'diagnostics'], ['النسخ الاحتياطي', '', 'backup']]]
 ];
 const savedPins20=read('sora.pins121',[]);const pins=Array.isArray(savedPins20)?savedPins20:[];
 const pinned=groups.flatMap(g=>g[1]).filter(r=>pins.includes(r[2]));
 if(pinned.length){
  for(const group of groups)group[1]=group[1].filter(r=>!pins.includes(r[2]));
  groups.unshift(['المثبّتة',pinned]);
 }
 for (const [title, rows] of groups) {
  if(!rows.length)continue;
  box.append(txt('h3', title, 'sora-settings-group-title'));
  const menu = txt('div', '', 'sora-settings-list');
  for (const [label, detail, page] of rows) addRow(menu, '', label, detail, page);
  box.append(menu);
 }
 const empty=txt('p','ما فيه إعداد مطابق','empty');
 empty.hidden=true;box.append(empty);
 finder.oninput=()=>{
  let count=0;
  const normalize20=x=>String(x||'').toLowerCase().replace(/[أإآ]/g,'ا').replace(/[ً-ٟـ]/g,'');
  const terms20=normalize20(finder.value.trim()).split(/\s+/);
  const extras20=['الكمبيوتر سطح المكتب ديسكتوب desktop','التالي تلقائي تشغيل الحلقات','القائمة الشريط الجانبي تصغير','حجم الصفحات تصغير مقياس زوم'];
  [...quick.querySelectorAll('label')].forEach((label,i)=>{
   const value=normalize20(label.textContent+' '+extras20[i]);
   label.hidden=!terms20.every(word=>value.includes(word));
   if(!label.hidden)count++;
  });
  quick.hidden=count===0;
  for(const group of box.querySelectorAll('.sora-settings-list')){
   for(const row of group.children){
    row.hidden=!terms20.every(word=>normalize20(row.dataset.find).includes(word));
    if(!row.hidden)count++;
   }
   group.hidden=group.previousElementSibling.hidden=![...group.children].some(row=>!row.hidden);
  }
  empty.hidden=count>0;
 };
 if (window.__soraAppVersion) box.append(txt('p', 'SORA ' + window.__soraAppVersion, 'sora-version'));
}
let settingsRootScroll=0, settingsBackPreview=null;
function settingsBackGesture121() {
 let section,site=false;
 let swipe=null, preview=null,settling=false;
 function clear(commit){
  if(!swipe)return;
  const wasActive=swipe.active;
  swipe=null;settling=false;
  preview?.getAnimations().forEach(animation=>animation.cancel());
  preview?.remove();preview=null;
  section.classList.remove('sora-settings-drag');
  section.style.removeProperty('--sora-back-shift');
  if(!commit||!wasActive)return;
  if(site&&document.body.dataset.page==='home')window.soraCloseSite112?.();
  else if(!site&&subpage&&document.body.dataset.page==='settings')returnSettingsRoot();
 }
 document.addEventListener('touchstart',event=>{
  if(settling||event.touches.length!==1||event.target.closest('.sora-tabs,.help-bubble12'))return;
  site=document.body.dataset.page==='home'&&!el('soraSiteView').hidden;
  if(!site&&(document.body.dataset.page!=='settings'||!subpage||!settingsBackPreview))return;
  section=el(site?'allView':'sora86Settings');
  const t=event.touches[0],width=innerWidth;
  const sign=getComputedStyle(section).direction==='rtl'?-1:1;
  if(sign<0?t.clientX<width-32:t.clientX>32)return;
  if(event.target.closest('input,select,textarea,.sora-studio-stage,[contenteditable]'))return;
  for(let n=event.target;n&&n!==section&&n!==document.body;n=n.parentElement){
   if(n.scrollWidth>n.clientWidth+2&&['auto','scroll'].includes(getComputedStyle(n).overflowX))return;
  }
  dismissHelp12();
  swipe={id:t.identifier,x:t.clientX,y:t.clientY,sign,active:false,progress:0,time:event.timeStamp};
 },{passive:true});
 document.addEventListener('touchmove',event=>{
  if(!swipe||settling)return;
  if(event.touches.length!==1){clear(false);return}
  const t=[...event.changedTouches].find(touch=>touch.identifier===swipe.id);
  if(!t)return;
  const x=(t.clientX-swipe.x)*swipe.sign,y=Math.abs(t.clientY-swipe.y);
  if(!swipe.active){
   if(y>12&&y>x){clear(false);return}
   if(x<7||x<y)return;
   swipe.active=true;
   preview=site?window.soraSitePreview12:settingsBackPreview;
   if(!preview){clear(false);return}
   preview.removeAttribute('id');
   for(const node of preview.querySelectorAll('[id]'))node.removeAttribute('id');
   preview.classList.add('sora-settings-back-preview');
   preview.setAttribute('aria-hidden','true');
   preview.inert=true;
   preview.style.clipPath='inset(0 100% 0 0)';
   section.prepend(preview);
   preview.scrollTop=site?window.soraSiteScroll12:settingsRootScroll;
   section.classList.add('sora-settings-drag');
  }
  if(event.cancelable)event.preventDefault();
  swipe.progress=Math.max(0,Math.min(innerWidth,x));
  section.style.setProperty('--sora-back-shift',swipe.sign*swipe.progress+'px');
  preview.style.clipPath=swipe.sign>0?'inset(0 '+(innerWidth-swipe.progress)+'px 0 0)':
   'inset(0 0 0 '+(innerWidth-swipe.progress)+'px)';
 },{passive:false});
 function finishSwipe(event,cancelled=false){
  if(!swipe||settling)return;
  const commit=!!swipe.active&&!cancelled&&(swipe.progress>innerWidth*.27||
   swipe.progress>54&&event.timeStamp-swipe.time<260);
  const body=el(site?'soraSiteView':'sora86SettingsBody');
  if(!swipe.active||reducedMotion()||!body?.animate){clear(commit);return}
  settling=true;
  const from=swipe.sign*swipe.progress,to=commit?swipe.sign*innerWidth:0;
  const animation=body.animate([{transform:'translateX('+from+'px)'},{transform:'translateX('+to+'px)'}],
   {duration:commit?190:210,easing:'cubic-bezier(.22,.85,.25,1)',fill:'forwards'});
  if(preview?.animate){
   const side=swipe.sign>0?'inset(0 100% 0 0)':'inset(0 0 0 100%)';
   preview.animate([{clipPath:preview.style.clipPath},{clipPath:commit?'inset(0)':side}],
    {duration:commit?190:210,easing:'cubic-bezier(.22,.85,.25,1)',fill:'forwards'});
  }
  animation.finished.then(()=>{animation.cancel();clear(commit)},()=>clear(false));
 }
 document.addEventListener('touchend',event=>finishSwipe(event),{passive:true});
 document.addEventListener('touchcancel',event=>finishSwipe(event,true),{passive:true});
}
function returnSettingsRoot(){dismissHelp12();subpage='';document.body.classList.remove('sora-subpage');renderSettingsRoot();requestAnimationFrame(()=>window.scrollTo({top:settingsRootScroll,behavior:'auto'}))}
function settingsPage(page){if(!subpage){settingsRootScroll=window.scrollY;settingsBackPreview=el('sora86SettingsBody')?.cloneNode(true)}subpage=page;document.body.classList.add('sora-subpage');const box=el('sora86SettingsBody');if(!box)return;
 const labels={layout:'واجهة التطبيق',themes:'المظهر والثيمات',studio:'استوديو المشغل',network:'الاتصال التلقائي',shield:'الحماية',manage:'إدارة المواقع',performance:'الأداء والبطارية',backup:'النسخ الاحتياطي'};
 box.replaceChildren();const head=document.createElement('div');head.className='sora-section-header';const back=txt('button','رجوع ›');back.onclick=returnSettingsRoot;head.append(back,txt('h2',labels[page]||'الإعدادات'));const pin=txt('button','','pin121');
 const pins=read('sora.pins121',[]);
 function paintPin(){
  const yes=pins.includes(page);
  pin.textContent=yes?'★':'☆';
  pin.setAttribute('aria-label',yes?'إلغاء التثبيت':'تثبيت في الإعدادات');
  pin.setAttribute('aria-pressed',String(yes));
 }
 pin.onclick=()=>{
  if(pins.includes(page))pins.splice(pins.indexOf(page),1);else pins.push(page);
  if(save('sora.pins121',pins)){paintPin();haptic()}
 };
 paintPin();head.append(pin);box.append(head);
 const container=txt('div','','sora-settings-content');box.append(container);
 if(!reducedMotion())container.animate?.([{opacity:.82,transform:'translateY(7px)'},{opacity:1,transform:'translateY(0)'}],{duration:190,easing:'cubic-bezier(.2,.8,.3,1)'});
 try{
 if(page==='layout')layoutSettings(container);
 if(page==='themes')themeSettings(container);
 if(page==='network')networkSettings(container);
 if(page==='shield')shieldSettings(container);
 if(page==='manage')manageSettings(container);
 if(page==='performance')performanceSettings(container);
 if(page==='backup')backupSettings(container);
 if(page==='studio')studioSettings(container);
 }catch(error){
 window.soraStudy19('settings');console.error('SORA settings page failed:',page,error);container.replaceChildren();
 const card=boxCard(container);card.append(txt('h3','تعذر فتح هذا القسم'),txt('p','لم تُحذف إعداداتك. أعد المحاولة، وإذا استمرت المشكلة ارجع إلى صفحة الإعدادات.'));
 const retry=txt('button','إعادة المحاولة');retry.onclick=()=>settingsPage(page);card.append(retry);
 }
 compactSettings12(container);
 window.scrollTo({top:0,behavior:'instant'});
}
window.soraNavigateBack99=()=>{
  if(document.body.dataset.page==='home'&&window.soraCloseSite112?.())return true;
  if(document.body.dataset.page==='search'&&!el('results94').hidden){window.stop94?.();return true}
 if(document.body.dataset.page==='settings'){
  if(subpage){returnSettingsRoot();const box=el('sora86SettingsBody');if(!matchMedia('(prefers-reduced-motion: reduce)').matches)box?.animate([{opacity:.7,transform:'translateX(-10px)'},{opacity:1,transform:'translateX(0)'}],{duration:220,easing:'cubic-bezier(.2,.75,.25,1)'});return true}
  setTab86('home');return true;
 }
 if(['recent','search'].includes(document.body.dataset.page)){setTab86('home');return true}
 return false;
};
function boxCard(parent){const c=document.createElement('div');c.className='sora-settings-card';parent.append(c);return c}
const layoutKey98='sora.layout.v98';
function applyLayout98(){
 const value=String(read(layoutKey98,3));
 document.documentElement.dataset.soraLayout=['1','2','3'].includes(value)?value:'1';
}
const densityKey13='sora.display.13';
const defaults13=[92,100,100,90,100,100];
const specs13=[['حجم القوائم',80,120],['الخط',85,130],['الأيقونات',85,120],['المسافات',65,130],['بطاقات المواقع',85,120],['استدارة الحواف',50,150]];
function setDensity13(values){
 const root=document.documentElement;
 specs13.forEach(([,min,max],i)=>{
  const value=Number(values?.[i]);
  root.style.setProperty('--size13-'+i,String((Number.isFinite(value)?Math.min(max,Math.max(min,value)):defaults13[i])/100));
 });
}
setDensity13(read(densityKey13,defaults13));
function densitySettings13(parent){
 const card=boxCard(parent);
 card.append(txt('h3','حجم الواجهة'),txt('p','غيّر المقاسات مباشرة. تبقى أبعاد أزرار الفيديو مستقلة في الاستوديو.','setting-note12'));
 const presets=txt('div','','segments12 presets13');
 const modes=[['مدمج',defaults13],['متوازن',[100,100,100,100,100,100]],['مريح',[112,115,110,120,110,110]]];
 const data=read(densityKey13,defaults13);
 let values=specs13.map(([,min,max],i)=>Math.min(max,Math.max(min,Number(data?.[i])||defaults13[i])));
 const sample=txt('div','','sample13');
 sample.append(txt('span','✦'),txt('strong','معاينة القائمة'),txt('small','‹'));
 card.append(presets,sample);
 const fields=txt('div','','fields13');card.append(fields);
 function paint(){
  setDensity13(values);
  [...presets.children].forEach((btn,i)=>btn.setAttribute('aria-pressed',String(modes[i][1].every((v,j)=>v===values[j]))));
  [...fields.children].forEach((label,i)=>{label.lastChild.value=values[i];label.firstChild.textContent=specs13[i][0]+' · '+values[i]+'٪'});
 }
 modes.forEach(([name,arr])=>{const btn=txt('button',name);btn.onclick=()=>{values=arr.slice();paint();save(densityKey13,values);haptic()};presets.append(btn)});
 specs13.forEach(([name,min,max],i)=>{
  const label=txt('label',''),input=document.createElement('input');
  input.type='range';input.setAttribute('aria-label',name);input.min=min;input.max=max;
  input.oninput=()=>{values[i]=Number(input.value);paint()};
  input.onchange=()=>save(densityKey13,values);
  label.append(txt('span',name),input);fields.append(label);
 });
 paint();
}
function layoutSettings(parent){
 const sizes=boxCard(parent);sizes.append(txt('h3','كثافة العرض'),window.densityChoices19());
 densitySettings13(parent);
 const choices=['سطح المكتب','زجاج','سينما'];
 const list=txt('div','','sora-layout-options');
 choices.forEach((title,index)=>{
  const value=index+1,button=txt('button','','sora-layout-choice');
  button.type='button';
  button.dataset.preview=String(value);
  const swatch=txt('span','','sora-layout-swatch');swatch.setAttribute('aria-hidden','true');for(let i=0;i<3;i++)swatch.append(document.createElement('i'));button.append(swatch,txt('strong',title));
  button.setAttribute('aria-pressed',String(Number(document.documentElement.dataset.soraLayout)===value));
  button.onclick=()=>{if(save(layoutKey98,value)){window.layout19(value);settingsPage('layout');haptic()}};
  list.append(button);
 });
 parent.append(list);
}
applyLayout98();

let wallpaperParts123=null, wallpaperMedia123=null, wallpaperPreview123=null;
let wallpaperPreviewHandler123=null, wallpaperStatusHandler123=null;
const wallpaperBridge123=()=>window.webkit?.messageHandlers?.soraWallpaper123;
function setWallpaper123(entry){
 if(wallpaperMedia123)URL.revokeObjectURL(wallpaperMedia123.url);
 wallpaperMedia123=entry;
 const old=el('soraWallpaperMedia123');
 old?.remove();
 if(entry){
  const node=wallpaperElement123(entry);
  if(entry.video)node.addEventListener('loadeddata',syncWallpaperMotion123,{once:true});
  node.id='soraWallpaperMedia123';node.setAttribute('aria-hidden','true');node.alt='';
  document.body.prepend(node);
  if(entry.video)syncWallpaperMotion123();
 }
 root.classList.toggle('sora-native-wallpaper',!!entry);
 root.style.setProperty('--sora-photo-opacity',entry||photo?'1':'0');
}
function wallpaperElement123(entry){
 const node=document.createElement(entry.video?'video':'img');
 if(entry.video){node.setAttribute('playsinline','');node.setAttribute('muted','');node.defaultMuted=true;node.muted=true;node.loop=true;node.playsInline=true;node.preload='auto';node.disablePictureInPicture=true}
 node.src=entry.url;
 return node;
}
function syncWallpaperMotion123(){
 const node=el('soraWallpaperMedia123');
 if(!(node instanceof HTMLVideoElement))return;
 if(!document.hidden&&!reducedMotion()&&localStorage.getItem('sora.pauseWallpaper121')==='1'){node.pause();return}
 if(document.hidden||reducedMotion()){node.pause();if(!document.hidden&&node.readyState>=1)node.currentTime=0}
 else if(node.paused)node.play().catch(()=>{if(node.isConnected&&!document.hidden&&node.paused)wallpaperStatusHandler123?.('المس الشاشة لتشغيل الخلفية')});
}
document.addEventListener('visibilitychange',syncWallpaperMotion123);
addEventListener('pageshow',syncWallpaperMotion123);
addEventListener('focus',syncWallpaperMotion123);
document.addEventListener('pointerup',()=>{
 const media=el('soraWallpaperMedia123');
 if(media instanceof HTMLVideoElement&&media.paused&&!reducedMotion())syncWallpaperMotion123();
},{passive:true});
matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',syncWallpaperMotion123);
window.soraWallpaperStatus123=text=>wallpaperStatusHandler123?.(text);
window.soraWallpaperPart123=(id,mime,preview,first,last,chunk)=>{
 if(first)wallpaperParts123={id,bytes:[]};
 if(wallpaperParts123?.id!==id)return false;
 const binary=atob(chunk),bytes=new Uint8Array(binary.length);
 for(let i=0;i<bytes.length;i++)bytes[i]=binary.charCodeAt(i);
 wallpaperParts123.bytes.push(bytes);
 if(!last)return true;
 const entry={url:URL.createObjectURL(new Blob(wallpaperParts123.bytes,{type:mime})),video:mime.startsWith('video/')};
 wallpaperParts123=null;
 if(!preview){setWallpaper123(entry);return true}
 if(wallpaperPreview123)URL.revokeObjectURL(wallpaperPreview123.url);
 wallpaperPreview123=entry;
 if(wallpaperPreviewHandler123?.(entry)!==true){
  URL.revokeObjectURL(entry.url);wallpaperPreview123=null;
  wallpaperBridge123()?.postMessage('discard');
 }
 return true;
};
window.soraWallpaperSaved123=()=>{
 if(!wallpaperPreview123)return;
 if(wallpaperPreview123.video)localStorage.removeItem('sora.pauseWallpaper121');
 const entry=wallpaperPreview123;wallpaperPreview123=null;
 localStorage.removeItem(photoKey);localStorage.removeItem(photoKey+'.still');photo='';
 setWallpaper123(entry);themeApply();
 wallpaperPreviewHandler123?.(null);
 wallpaperStatusHandler123?.('تم حفظ الخلفية');
};
function wallpaperSettings123(parent){
 const c=boxCard(parent);
 c.append(txt('h3','الخلفية الشخصية'),txt('p','اختر صورة أو GIF أو مقطعًا قصيرًا. راجع الحركة قبل الحفظ. تقليل الحركة يوقف خلفية الفيديو.','setting-note12'));
 const choose=txt('button','اختيار خلفية'),preview=txt('div','','sora-wallpaper-preview');
 const notice=txt('p',''),actions=txt('div','','sora-wallpaper-actions');
 notice.setAttribute('role','status');
 const saveButton=txt('button','حفظ الخلفية'),cancel=txt('button','إلغاء');
 actions.append(saveButton,cancel);actions.hidden=true;preview.hidden=true;
 c.append(choose,preview,actions,notice);
 wallpaperStatusHandler123=message=>{if(c.isConnected){notice.textContent=message;choose.disabled=false}};
 wallpaperPreviewHandler123=entry=>{
  if(!c.isConnected)return false;
  preview.replaceChildren();preview.hidden=!entry;actions.hidden=!entry;
  choose.disabled=false;saveButton.disabled=true;
  if(!entry)return true;
  const node=wallpaperElement123(entry);
  preview.append(node);
  notice.textContent='جارٍ تحميل المعاينة…';
  const ready=()=>{
   if(wallpaperPreview123!==entry)return;
   notice.textContent=entry.video?'تحقّق من حركة الخلفية قبل حفظها':'عاين الخلفية قبل حفظها';
   saveButton.disabled=false;
  };
  node.addEventListener(entry.video?'loadeddata':'load',ready,{once:true});
  node.addEventListener('error',()=>{notice.textContent='تعذّر عرض هذا الملف. اختر ملفًا آخر.'},{once:true});
  if(entry.video){
   if(node.readyState>=2)ready();
   node.play().catch(()=>{node.controls=true});
  }else if(node.complete&&node.naturalWidth)ready();
  return true;
 };
 choose.onclick=()=>{
  if(wallpaperBridge123())wallpaperBridge123().postMessage('choose');
  else notice.textContent='اختيار الخلفية متاح داخل تطبيق سورا على الآيفون.';
 };
 saveButton.onclick=()=>{
  saveButton.disabled=true;
  wallpaperBridge123()?.postMessage('commit');
 };
 cancel.onclick=()=>{
  wallpaperBridge123()?.postMessage('discard');
  if(wallpaperPreview123)URL.revokeObjectURL(wallpaperPreview123.url);
  wallpaperPreview123=null;wallpaperPreviewHandler123(null);notice.textContent='';
 };
 slider(c,'التعتيم',photoDark,0,85,n=>{photoDark=n;localStorage.setItem('sora.wallpaper.dim.v86',n);themeApply()});
 slider(c,'التمويه',photoBlur,0,30,n=>{photoBlur=n;localStorage.setItem('sora.wallpaper.blur.v86',n);themeApply()});
 const reset=txt('button','إزالة الخلفية');
 reset.onclick=()=>{
  cancel.click();wallpaperBridge123()?.postMessage('reset');
  localStorage.removeItem(photoKey);localStorage.removeItem(photoKey+'.still');photo='';
  setWallpaper123(null);themeApply();
 };
 c.append(reset);
}
function themeSettings(parent){
 const grid=txt('div','','sora-themes');parent.append(grid);
 grid.setAttribute('aria-label','ألوان سورا');
 const visible=new Set([themeIndex,...themes.map((_,i)=>i)]);
 for(const i of visible){
  const t=themes[i],button=txt('button',t[0],'sora-theme');button.type='button';
  button.setAttribute('aria-pressed',String(themeIndex===i));
  button.style.background=`linear-gradient(145deg,${t[2]},${t[3]})`;
  button.style.setProperty('--swatch14',t[1]);
  button.onclick=()=>{
   themeIndex=i;localStorage.setItem(themeKey,i);themeApply();applyGlobalGlass99(true);
   for(const item of grid.children)item.setAttribute('aria-pressed',String(item===button));
   haptic();
  };
  grid.append(button);
 }
 const glassCard=boxCard(parent);
 glassCard.append(txt('h3','الزجاج'),txt('p','حرّك الشريط لتغيير شفافية شريط التنقل وأدوات الموقع.','setting-note12'));
 const glassPreview=txt('div','','sora-glass-preview');
 glassPreview.append(txt('span','معاينة الزجاج'));glassCard.append(glassPreview);
 slider(glassCard,'شفافية الزجاج',chromeGlass99,0,100,n=>{chromeGlass99=n;save(chromeGlassKey99,n);applyGlobalGlass99(true)});
 wallpaperSettings123(parent);
 const wallpaper=parent.lastElementChild;
 const pause=txt('button','','pause121');
 const paint=()=>{
  const paused=localStorage.getItem('sora.pauseWallpaper121')==='1';
  pause.textContent=paused?'استئناف خلفية الفيديو':'إيقاف خلفية الفيديو مؤقتًا';
  pause.setAttribute('aria-pressed',String(paused));
 };
 pause.onclick=()=>{localStorage.setItem('sora.pauseWallpaper121',pause.getAttribute('aria-pressed')==='true'?'0':'1');syncWallpaperMotion123();paint()};
 if(el('soraWallpaperMedia123') instanceof HTMLVideoElement){paint();wallpaper.append(pause)}
}
function slider(parent,name,value,min,max,onChange){let label=txt('label',name+' · '+value);parent.append(label);let input=document.createElement('input');input.type='range';input.setAttribute('aria-label',name);input.min=min;input.max=max;input.value=value;input.oninput=()=>{label.textContent=name+' · '+input.value;onChange(Number(input.value))};parent.append(input);return input}
function networkSettings(parent){for(const [label,render] of [['فحص البروكسيات',proxyAuditControls],['تحديث قوائم البروكسي',feeds94]]){try{render(parent)}catch(error){console.error('SORA network panel failed:',label,error);const fallback=boxCard(parent);fallback.append(txt('h3',label),txt('p','تعذر تحميل أدوات هذا القسم. بقية خيارات الشبكة متاحة.'));const retry=txt('button','إعادة المحاولة');retry.onclick=()=>settingsPage('network');fallback.append(retry)}}const c=boxCard(parent);c.append(txt('h3','استعادة الاتصال تلقائيًا'),txt('p','يتصل SORA مباشرة أولًا؛ عند تعذر فتح الموقع يختبر خوادم SOCKS5 وHTTP CONNECT متعددة، ثم يحفظ آخر خادم نجح مع الموقع ويبدله عند تعطل الاتصال. لا يلزم VPN مستقل.','setting-note12'));
 const status=txt('p',el('proxyStatus')?.textContent||'اتصال مباشر','status');status.id='sora86NetworkStatus';c.append(status);
 const refresh=txt('button','تجديد حالة المواقع');refresh.onclick=()=>{el('healthRefresh')?.click();status.textContent=el('proxyStatus')?.textContent||status.textContent};c.append(refresh);
 c.append(txt('p','الخوادم العامة مجانية ومتقلبة، ولا يمكن ضمان اتصال دائم. لا تدخل معلومات حساسة عبر بروكسي عام.','sora-disclaimer'))}
let blockedDomains87=[],blockedPaths88=[],lastPopup88='',blocklistReady87=false,blocklistMessage87='',blocklistView87=null;
function blocklistRequest87(action,value='',extra={}){try{window.webkit.messageHandlers.soraBlocklist.postMessage({action,value,...extra})}catch{blocklistMessage87='الحظر المخصص متاح داخل تطبيق الآيفون';blocklistView87?.()}}
window.soraBlocklistUpdate=(domains,ready,message,paths,popup)=>{blockedDomains87=Array.isArray(domains)?domains:[];blockedPaths88=Array.isArray(paths)?paths:[];lastPopup88=popup||'';blocklistReady87=!!ready;blocklistMessage87=message||'';blocklistView87?.()};
function shieldSettings(parent){
 const updateCard=boxCard(parent);

 const update=txt('button','تحديث قواعد الحجب'),updateStatus=txt('p','');
 updateStatus.setAttribute('role','status');
 updateCard.append(update,updateStatus);
 function message(action){window.webkit?.messageHandlers?.soraBlocklist?.postMessage({action})}
 update.onclick=()=>{if(window.webkit?.messageHandlers?.soraBlocklist){update.disabled=true;message('refresh')}else updateStatus.textContent='التحديث متاح داخل سورا'};
 window.soraAdRefresh112=(state,last)=>{
  if(!updateCard.isConnected)return;
  update.disabled=state==='loading';
  updateStatus.textContent=state==='loading'?'جارٍ التحديث…':state==='failed'?'تعذّر التحديث. تعمل القائمة الحالية.':
   last?'آخر تحديث · '+new Date(last*1000).toLocaleString('ar-SA',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'}):'لم تُحدّث القواعد بعد';
 };
 message('refreshStatus');
 const sources=boxCard(parent),additional=txt('button','تفعيل قواعد AdGuard'),sourceStatus=txt('p','');
 sources.append(txt('h3','مصادر الحجب'),txt('p','تستهدف قواعد HaGeZi النوافذ المنبثقة. يمكنك تفعيل قواعد AdGuard الإضافية هنا.','setting-note12'),additional,sourceStatus);
 let enabled=false;
 additional.onclick=()=>message(enabled?'disableExtra':'enableExtra');
 window.soraAdExtra123=(active,busy,last,note)=>{
  if(!sources.isConnected)return;
  enabled=active;additional.disabled=busy;additional.setAttribute('role','switch');additional.setAttribute('aria-checked',String(active));
  additional.textContent=active?'إيقاف قواعد AdGuard':'تفعيل قواعد AdGuard';
  sourceStatus.textContent=note||(busy?'جارٍ تحديث AdGuard…':active&&last?'آخر تحديث لـ AdGuard '+new Date(last*1000).toLocaleDateString('ar-SA'):'');
 };
 message('extraStatus');
 const extra=boxCard(parent),toggle=txt('button','');const show=()=>{toggle.setAttribute('role','switch');toggle.setAttribute('aria-checked',String(studio.popup94));toggle.textContent=studio.popup94?'مفعّل':'متوقف'};show();
 extra.append(txt('h3','حماية النوافذ المنبثقة'),txt('p','اختياري. تحاول الصفحة تنزيل قائمة النوافذ المنبثقة من GitHub بعد الفتح، مع إعادة استخدام النسخة المؤقتة خلال اليوم إن توفرت. تُطبق على النوافذ الخارجية فقط. قد تمنع بعض المواقع تحميلها.','setting-note12'),toggle);
 toggle.onclick=()=>{studio.popup94=!studio.popup94;studioDraft.popup94=studio.popup94;try{localStorage.setItem('sora.popup94',studio.popup94?'1':'0');localStorage.setItem(studioKey,JSON.stringify(studio));window.webkit?.messageHandlers?.soraPreferences?.postMessage(JSON.stringify(studio));show()}catch{alert('تعذّر حفظ إعداد الحماية')}};
const c=boxCard(parent);c.append(txt('h3','حماية SORA'),txt('p','حجب الإعلانات والنوافذ المنبثقة والتحويلات المعروفة يعمل دائمًا.','setting-note12'));
 const custom=boxCard(parent);custom.append(txt('h3','حظر الروابط والنوافذ'),txt('p','انسخ رابط الإعلان أو النافذة والصقه هنا. اختر النطاق الكامل أو مسار الرابط فقط.','setting-note12'));
 const field=document.createElement('input');field.type='text';field.placeholder='ألصق الرابط هنا';field.dir='auto';field.autocapitalize='none';field.autocomplete='off';field.spellcheck=false;field.style.cssText='width:100%;padding:12px;background:#101015;color:white;border:1px solid #ffffff40;border-radius:12px;margin:8px 0;font-size:16px';
 const mode=document.createElement('select');mode.style.cssText='width:100%;padding:12px;border-radius:12px;background:#101015;color:white;border:1px solid #ffffff40';for(const [value,label] of [['domain','حظر النطاق بالكامل'],['path','حظر مسار الرابط فقط']]){const option=txt('option',label);option.value=value;mode.append(option)}
 let editingRule=null;
 const add=txt('button','إضافة للحظر'),cancel=txt('button','إلغاء التعديل');cancel.hidden=true;
 const resetEdit=()=>{editingRule=null;field.value='';mode.value='domain';add.textContent='إضافة للحظر';cancel.hidden=true};
 cancel.type=add.type='button';cancel.onclick=resetEdit;
 add.onclick=()=>{const value=field.value.trim();if(!value)return;if(mode.value==='domain'&&!confirm('حظر النطاق بالكامل؟ قد يتوقف الفيديو إذا كان على هذا النطاق.'))return;if(editingRule){blocklistRequest87('edit',value,{old:editingRule.entry,oldType:editingRule.type,type:mode.value})}else{blocklistRequest87(mode.value==='path'?'addPath':'add',value)}};field.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();add.click()}};
 const popup=txt('button','استخدام رابط آخر نافذة منبثقة');popup.onclick=()=>{if(lastPopup88){resetEdit();field.value='https://'+lastPopup88;mode.value=lastPopup88.includes('/')?'path':'domain';field.focus()}};
 const status=txt('p',''),heading=txt('h3','قائمة المحظورات المخصصة'),list=document.createElement('div');status.setAttribute('role','status');custom.append(field,mode,add,cancel,popup,status,heading,list);
 blocklistView87=()=>{
   if(!custom.isConnected)return;
   if(blocklistMessage87.startsWith('تم تعديل قاعدة الحظر')||(!editingRule&&blocklistMessage87.startsWith('تم الحفظ')))resetEdit();
   popup.hidden=!lastPopup88;
   status.textContent=(blocklistReady87?'✓ تصفية الموارد مفعلة':'تصفية الموارد قيد التحديث')+(blocklistMessage87?' · '+blocklistMessage87:'');
   heading.textContent='قائمة المحظورات المخصصة ('+(blockedDomains87.length+blockedPaths88.length)+')';list.replaceChildren();
   if(!blockedDomains87.length&&!blockedPaths88.length)list.append(txt('p','لا توجد روابط مخصصة. الحماية الأساسية تعمل دائمًا.'));
   for(const [entries,isPath] of [[blockedDomains87,false],[blockedPaths88,true]])for(const entry of entries){
     const row=document.createElement('div');row.style.cssText='display:flex;flex-direction:column;gap:7px;padding:12px 0;border-bottom:1px solid #ffffff24';
     const name=txt('strong',entry);name.dir='ltr';name.style.cssText='overflow-wrap:anywhere;text-align:right';
     const label=txt('small',isPath?'مسار رابط':'نطاق كامل');
     const actions=document.createElement('div');actions.style.cssText='display:flex;gap:8px;flex-wrap:wrap';
     const edit=txt('button','تعديل');edit.onclick=()=>{editingRule={entry,type:isPath?'path':'domain'};field.value=isPath?'https://'+entry:entry;mode.value=editingRule.type;add.textContent='حفظ التعديل';cancel.hidden=false;field.scrollIntoView({block:'center',behavior:'smooth'});field.focus()};
     const remove=txt('button','حذف وإلغاء الحظر');remove.type='button';
     const host=entry.split('/')[0];const related=blockedDomains87.some(d=>d===host||d.endsWith('.'+host))&&blockedPaths88.some(p=>p.startsWith(host+'/'));
     const clearRelated=txt('button','إلغاء كل الحظر المخصص للنطاق');clearRelated.type='button';
     const confirmRemove=(action)=>{actions.replaceChildren();const yes=txt('button','تأكيد إلغاء الحظر'),no=txt('button','تراجع');yes.type=no.type='button';yes.onclick=()=>{if(editingRule?.entry===entry||action==='removeRelated')resetEdit();yes.disabled=true;blocklistRequest87(action,entry,{type:isPath?'path':'domain'})};no.onclick=()=>blocklistView87?.();actions.append(yes,no)};
     remove.onclick=()=>confirmRemove('removeStored');clearRelated.onclick=()=>confirmRemove('removeRelated');
     actions.append(edit,remove);if(related)actions.append(clearRelated);row.append(name,label,actions);list.append(row)
   }
 };blocklistView87();blocklistRequest87('list');
 const manual=txt('details','','manual17');manual.append(txt('summary','قواعد الحظر المخصصة'));custom.before(manual);manual.append(custom);
 updateCard.prepend(...c.childNodes);c.remove();
 shield94(custom,()=>lastPopup88,field,mode);custom.append(txt('p','حذف قاعدة لا يحذف القواعد الأخرى المتداخلة. يمكنك إلغاء كل الحظر المخصص للنطاق عند وجود نطاق ومسار محظورين. حدّث الصفحة بعد التغيير عند الحاجة. لا يحجب الإعلان المدمج داخل الفيديو نفسه.','sora-disclaimer'))}
function performanceSettings(parent){
 const powerCard=boxCard(parent),powerButton=txt('button','');
 powerButton.id='powerToggle19';powerButton.setAttribute('role','switch');
 powerButton.setAttribute('aria-label','توفير الطاقة يدويًا');
 powerCard.append(txt('h3','توفير الطاقة'),powerButton,txt('p','يقلّل الحركة وتحميل الصور ولقطات التقديم. يتفعّل تلقائيًا مع توفير طاقة الآيفون أو ارتفاع حرارته.','setting-note12'));
 powerButton.onclick=()=>{localStorage.setItem('sora.lowPower.19',power19()?'0':'1');window.soraPowerChanged19();applyPageZoom()};
 window.soraPowerChanged19();
 const leadIn=boxCard(parent),leadToggle=txt('button','');
 leadIn.append(txt('h3','الرجوع ٥ ثوانٍ عند استئناف الحلقة'),leadToggle);
 const syncLead=()=>{const enabled=localStorage.getItem('sora.leadIn19')==='1';leadToggle.setAttribute('role','switch');leadToggle.setAttribute('aria-checked',String(enabled));leadToggle.textContent=enabled?'مفعّل':'متوقف'};
 leadToggle.onclick=()=>{localStorage.setItem('sora.leadIn19',leadToggle.getAttribute('aria-checked')==='true'?'0':'1');syncLead()};syncLead();
 const zoomCard=boxCard(parent),label=txt('label',''),zoomToggle=document.createElement('input');zoomToggle.type='checkbox';zoomToggle.checked=localStorage.getItem('sora.zoom.v111')!=='0';label.append(zoomToggle,document.createTextNode(' تكبير الصفحات بالإصبع'));zoomCard.append(label);zoomToggle.setAttribute("role","switch");label.className="zoom16";zoomToggle.onchange=()=>{localStorage.setItem('sora.zoom.v111',zoomToggle.checked?'1':'0');applyPageZoom()};const preview=boxCard(parent),previewToggle=txt('button',''),previewClear=txt('button','حذف صور المعاينات المحفوظة');preview.append(txt('h3','معاينات المواقع'),txt('p','تُجهّز صور للمواقع الظاهرة تدريجياً دون مشاركة جلسات الدخول، وتُحفظ على هذا الجهاز. قد لا تتوفر لبعض المواقع.','setting-note12'));const showPreview=()=>{const enabled=soraPreviewsEnabled();previewToggle.textContent=enabled?'✓ معاينات المواقع مفعّلة':'تفعيل معاينات المواقع';previewToggle.setAttribute('aria-pressed',String(enabled))};previewToggle.onclick=()=>{localStorage.setItem('sora.previews.enabled.v10',soraPreviewsEnabled()?'0':'1');showPreview();render()};previewClear.onclick=()=>{soraPreviewMemory.clear();soraPreviewRetry.clear();try{window.soraClearSiteArt113?.();window.webkit?.messageHandlers?.soraPreview?.postMessage('__clear__')}catch{};render();previewClear.textContent='تم حذف الصور المحفوظة'};preview.append(previewToggle,previewClear);showPreview();const c=boxCard(parent);c.append(txt('h3','تقليل حركة الواجهة'));const toggle=document.createElement('button');let reduced=localStorage.getItem('sora.reducedMotion.v86')==='1';const show=()=>{toggle.setAttribute('role','switch');toggle.setAttribute('aria-checked',String(reduced));toggle.textContent=reduced?'مفعّل':'متوقف';document.documentElement.style.setProperty('--sora-motion',reduced?'0':'1');document.documentElement.classList.toggle('sora-reduce-motion',reduced)};toggle.onclick=()=>{reduced=!reduced;localStorage.setItem('sora.reducedMotion.v86',reduced?'1':'0');show();syncWallpaperMotion123();scheduleResumeFade114()};show();c.append(toggle,txt('p','تخفف الحركة عند التنقل؛ لا تؤثر على تشغيل الفيديو.','setting-note12'));const textCard=boxCard(parent),selection=document.createElement('button');let selectable=localStorage.getItem('sora.textSelection.v97')!=='0';const apply=()=>{document.documentElement.classList.toggle('sora-text-selection',selectable);selection.textContent=selectable?'مفعّل':'متوقف';selection.setAttribute('role','switch');selection.setAttribute('aria-checked',String(selectable));selection.setAttribute('aria-pressed',String(selectable))};textCard.append(txt('h3','تحديد النص'),txt('p','اختر هل تريد تحديد النصوص ونسخها داخل واجهة SORA.','setting-note12'));selection.onclick=()=>{selectable=!selectable;localStorage.setItem('sora.textSelection.v97',selectable?'1':'0');apply()};textCard.append(selection);apply()}
function sectionSettings98(parent){
 const card=boxCard(parent);
 card.append(txt('h3','ترتيب قوائم الرئيسية'),txt('p','غيّر الاسم مباشرة، واستخدم الأسهم لترتيب الأقسام. الإخفاء يحافظ على المواقع.','setting-note12'));
 const prefs=read('sora.sections.v98',{});
 const sections=getBuckets(true);
 const persist=()=>{
  if(!save('sora.sections.v98',prefs))return;
  const y=window.scrollY;
  render();settingsPage('manage');
  document.querySelector('.section-fold12').open=true;
  window.scrollTo({top:y,behavior:'instant'});
 };
 const add=txt('button','＋ قائمة جديدة');
 add.onclick=()=>{
  const name=prompt('اسم القائمة الجديدة')?.trim().slice(0,55);
  if(!name)return;
  (prefs.custom??=[]).push({id:'list98-'+Date.now(),name,urls:[]});
  persist();
 };
 card.append(add);
 sections.forEach((section,index)=>{
  const row=txt('div','','sora-section-order');
  const name=document.createElement('input');
  name.value=section.label;
  name.maxLength=55;
  name.setAttribute('aria-label','اسم القائمة');
  name.onchange=()=>{(prefs.labels??={})[section.id]=name.value.trim();if(save('sora.sections.v98',prefs))render()};
  const move=(offset)=>{const ids=sections.map(item=>item.id);const to=index+offset;if(to<0||to>=ids.length)return;ids.splice(to,0,ids.splice(index,1)[0]);prefs.order=ids;persist()};
  const up=txt('button','↑'),down=txt('button','↓');
  up.setAttribute('aria-label','رفع القائمة');down.setAttribute('aria-label','خفض القائمة');
  up.disabled=index===0;down.disabled=index===sections.length-1;
  up.onclick=()=>move(-1);down.onclick=()=>move(1);
  const hidden=(prefs.hidden||[]).includes(section.id);
  const hide=txt('button',hidden?'إظهار':'إخفاء');
  hide.onclick=()=>{prefs.hidden=hidden?prefs.hidden.filter(id=>id!==section.id):[...(prefs.hidden||[]),section.id];persist()};
  row.append(name,up,down,hide);card.append(row);
  const custom=(prefs.custom||[]).find(list=>list.id===section.id);
  if(!custom)return;
  const actions=txt('div','','sora-section-order');
  const picker=document.createElement('select');
  picker.setAttribute('aria-label','اختر موقعاً لإضافته للقائمة');
  for(const site of new Map(sections.filter(b=>!b.id.startsWith('list98-')).flatMap(b=>b.items).map(e=>[e.url,e])).values()){
   const option=txt('option',site.name);option.value=site.url;picker.append(option);
  }
  const assign=txt('button','إضافة الموقع');assign.onclick=()=>{if(picker.value&&!custom.urls.includes(picker.value)){custom.urls.push(picker.value);persist()}};
  const remove=txt('button','حذف القائمة');remove.onclick=()=>{if(confirm('حذف هذه القائمة؟')){prefs.custom=prefs.custom.filter(list=>list.id!==section.id);persist()}};
  actions.append(picker,assign,remove);card.append(actions);
  for(const url of custom.urls){const item=txt('div','','sora-section-order'),unlink=txt('button','إزالة من القائمة');unlink.onclick=()=>{custom.urls=custom.urls.filter(value=>value!==url);persist()};item.append(txt('small',new URL(url).hostname),unlink);card.append(item)}
 });
}
function manageSettings(parent){const sections=txt('details','','section-fold12');
 sections.append(txt('summary','إدارة القوائم'));parent.append(sections);
 sectionSettings98(sections);
 const c=boxCard(parent);c.append(txt('h3','المواقع'));c.append(txt('p','افتح ••• لتعديل موقع أو ترتيبه. اضغط تحديد لاختيار مواقع من عدة أقسام وجمعها في قائمة جديدة دون نقلها من أقسامها.','setting-note12'));
 let buckets=[];try{buckets=getBuckets(true)}catch{}const sel=document.createElement('select');sel.style.cssText='width:100%;padding:12px;background:#28232a;color:white;border:1px solid #ffffff48;border-radius:12px';
 const info=txt('button','تحديث أسماء وصور القسم'),result=txt('p','');c.append(info,result);info.onclick=async()=>{const idx=Number(sel.value)||0;info.disabled=true;result.textContent='جارٍ قراءة بيانات المواقع…';const urls=buckets[idx].items.map(e=>e.url);await refresh94(urls);buckets=getBuckets(true);show();info.disabled=false;result.textContent='بيانات متاحة لـ '+urls.filter(u=>meta94[u]?.time).length+' من '+urls.length+' · احتفظنا بالأسماء اليدوية.'};
 buckets.forEach((b,i)=>{let o=document.createElement('option');o.value=i;o.textContent=b.label;sel.append(o)});c.append(sel);const list=document.createElement('div');c.append(list);
 const batch=txt('div','','batch121'),choose=txt('button','تحديد'),allBtn=txt('button','تحديد الكل'),create=txt('button','إنشاء قائمة'),count=txt('span','');
 const picked=new Set();
 let selecting=false;
 batch.append(choose,allBtn,create,count);list.before(batch);
 function syncBatch(){
  choose.textContent=selecting?'إلغاء':'تحديد';
  allBtn.hidden=create.hidden=!selecting;
  create.disabled=!picked.size;
  count.textContent=selecting?String(picked.size):'';
 }
 choose.onclick=()=>{selecting=!selecting;picked.clear();show()};
 create.onclick=()=>{
  if(!picked.size)return;
  const name=prompt('اسم القائمة الجديدة')?.trim().slice(0,55);
  if(!name)return;
  const prefs=read('sora.sections.v98',{});
  (prefs.custom??=[]).push({id:'list98-'+Date.now(),name,urls:[...picked]});
  if(!save('sora.sections.v98',prefs))return;
  render();settingsPage('manage');
  const section=el('sora86SettingsBody').querySelector('.section-fold12');
  section.open=true;section.scrollIntoView({block:'start'});
 };
 const hiddenKey='sora.hiddenSites.v86',orderKey='sora.siteOrder.v86';
 const hidden=()=>{try{return JSON.parse(localStorage.getItem(hiddenKey)||'[]')}catch{return []}};
 function show(){list.replaceChildren();const b=buckets[Number(sel.value)||0];if(!b)return;
 const all=b.items.filter(e=>(e.name+' '+e.host).toLowerCase().includes(filterSites.value.trim().toLowerCase()));syncBatch();
 const complete=all.length>0&&all.every(e=>picked.has(e.url));
 allBtn.disabled=!all.length;
 allBtn.textContent=complete?'إلغاء تحديد القسم':'تحديد الكل';
 allBtn.onclick=()=>{for(const e of all)complete?picked.delete(e.url):picked.add(e.url);show()};
 if(!all.length)list.append(txt('p','ما فيه مواقع مطابقة'));for(const e of all){let row=document.createElement('div');row.style.cssText='padding:12px 0;border-bottom:1px solid #ffffff1b';const head=txt('div','','logo94');head.append(iconFor(e.name,e.url),txt('strong',e.name));if(e.ar)head.append(txt('em','عربي','arab94'));row.className='site121';
 const nameBox=txt('div','','siteName121');
 nameBox.append(head,txt('small',e.host));row.append(nameBox);
 if(selecting){
  const check=document.createElement('input');check.type='checkbox';check.checked=picked.has(e.url);
  check.setAttribute('aria-label',e.name);
  check.onchange=()=>{if(check.checked)picked.add(e.url);else picked.delete(e.url);syncBatch();show()};
  row.append(check);row.onclick=ev=>{if(ev.target!==check)check.click()};list.append(row);continue;
 }const actions=document.createElement('div');actions.style.cssText='display:flex;flex-wrap:wrap;gap:5px';
 const edit=txt('button','تعديل');edit.onclick=()=>{try{setTab86("home");el('status').textContent='';editing={...e,personal:e.personal};el('name').value=e.name;el('url').value=e.url;el('formPanel').hidden=false;el('cancelEdit').hidden=false;el('saveBtn').textContent='حفظ التعديل';el('formPanel').scrollIntoView({behavior:'smooth'})}catch{}};
 const hide=txt('button',hidden().includes(e.id)?'إظهار':'إخفاء');hide.onclick=()=>{let x=hidden();x=x.includes(e.id)?x.filter(id=>id!==e.id):[...x,e.id];localStorage.setItem(hiddenKey,JSON.stringify(x));render();show()};
 const up=txt('button','↑');up.onclick=()=>reorder(e,-1);const down=txt('button','↓');down.onclick=()=>reorder(e,1);
 up.setAttribute('aria-label','تحريك لأعلى');down.setAttribute('aria-label','تحريك لأسفل');
 const more=txt('button','•••','more121');more.setAttribute('aria-label','خيارات '+e.name);
 if(hidden().includes(e.id))nameBox.append(txt('small',' · مخفي'));
 more.setAttribute('aria-expanded','false');actions.hidden=true;
 more.onclick=()=>{
  if(window.soraPlayerUI112?.native(more,[
   {title:'تعديل',icon:'pencil',action:()=>{if(window.webkit?.messageHandlers?.soraSiteForm121){editing={...e};openNativeForm121(more,e)}else edit.click()}},
   {title:hide.textContent,icon:hidden().includes(e.id)?'eye':'eye.slash',action:()=>hide.click()},
   {title:'نقل لأعلى',icon:'arrow.up',action:()=>up.click()},
   {title:'نقل لأسفل',icon:'arrow.down',action:()=>down.click()}
  ]))return;
  const open=actions.hidden;
  for(const btn of list.querySelectorAll('.more121[aria-expanded=true]')){btn.setAttribute('aria-expanded','false');btn.nextElementSibling.hidden=true}
  actions.hidden=!open;more.setAttribute('aria-expanded',String(open));
  if(open&&!reducedMotion())actions.animate([{opacity:0,transform:'translateY(-5px)'},{opacity:1,transform:'none'}],{duration:165});
 };
 actions.append(edit,hide,up,down);row.append(more,actions);list.append(row)}}
 function reorder(e,offset){let order;try{order=JSON.parse(localStorage.getItem(orderKey)||'{}')}catch{order={}}const b=buckets[Number(sel.value)||0],ids=b.items.map(x=>x.id),current=(order[b.id]||ids).filter(id=>ids.includes(id));for(const id of ids)if(!current.includes(id))current.push(id);let i=current.indexOf(e.id),j=Math.max(0,Math.min(current.length-1,i+offset));[current[i],current[j]]=[current[j],current[i]];order[b.id]=current;localStorage.setItem(orderKey,JSON.stringify(order));render();buckets=getBuckets(true);show()}
 const filterSites=document.createElement('input');
 filterSites.type='search';filterSites.placeholder='بحث في هذا القسم';filterSites.className='filter12';
 filterSites.setAttribute('aria-label',filterSites.placeholder);
 filterSites.oninput=show;list.before(filterSites);
 sel.onchange=()=>{filterSites.value='';show()};show()}
function backupSettings(parent){const c=boxCard(parent);c.append(txt('h3','نسخة من إعداداتك'),txt('p','يمكن نسخ بيانات إعدادات واجهة SORA لاستعادتها على نفس الجهاز أو جهاز آخر. لا تتضمن بيانات دخول المواقع.','setting-note12'));
 const area=document.createElement('textarea');area.rows=5;area.style.cssText='width:100%;background:#101015;color:white;border:1px solid #ffffff40;border-radius:12px;padding:10px;direction:ltr';c.append(area);
 const exportBtn=txt('button','إظهار النسخة الاحتياطية');exportBtn.onclick=()=>{const keys=[key,'sora.collections.19','sora.displayDensity.19','sora.desktop.v15','sora.studio.saved19','sora.lowPower.19','sora.leadIn19','sora.zoom.v111','sora.removed.19','sora.searches.19',densityKey13,'sora.pins121','sora.sections.v98',layoutKey98,'sora.popup94',historyKey,overrideKey,'sora.meta94','sora.feedPrefs94',favKey,episodesKey,favoriteEpisodesKey,themeKey,photoKey,photoKey+'.still',studioKey,'sora.hiddenSites.v86','sora.siteOrder.v86'];let output={version:86};for(const k of keys){const v=localStorage.getItem(k);if(v!==null)output[k]=v}area.value=JSON.stringify(output)};
 const importBtn=txt('button','استعادة النسخة');importBtn.onclick=()=>{let obj;try{obj=JSON.parse(area.value)}catch{alert('بيانات غير صالحة');return}if(obj?.version!==86||!confirm('استبدال الإعدادات الموجودة بنسخة النسخ الاحتياطي؟'))return;
 for(const [k,v] of Object.entries(obj))if(k!=='version'&&typeof v==='string'&&k.startsWith('sora.'))try{localStorage.setItem(k,v)}catch{};alert('تم الاستيراد. أعد فتح التطبيق لتطبيق جميع الإعدادات.');location.reload()};c.append(exportBtn,importBtn)}
function studioItems(){return studioDraft.modes[studioMode]||[]}
function pushUndo(){studioHistory.push(clone(studioDraft));if(studioHistory.length>35)studioHistory.shift();studioFuture.length=0}
function studioSettings(parent){
 const ui=window.soraPlayerUI112;
 studioSelected=null;
 let editingLayout=false,playing=false,muted=false,locked=false,position=485,captions=true,menuPath=[];
 const tools=boxCard(parent);
 tools.classList.add('sora-studio');
 ui.controlStyle(tools);
 ui.addStyles(tools);
 const toolbar=txt('div','','sora-studio-toolbar');
 function segments(label,options){
  const group=txt('div','','segments12');
  group.setAttribute('role','group');group.setAttribute('aria-label',label);
  for(const [part,title] of options){
   const button=txt('button',title);button.type='button';button.dataset.part=part;
   button.onclick=()=>{
    studioMode=part==='inline'||part==='full'?part+studioMode.replace(/^(inline|full)/,''):studioMode.replace(/(Portrait|Landscape)$/,part);
    menuPath=[];studioSelected=null;draw();
   };
   group.append(button);
  }
  return group;
 }
 const context=segments('مكان العرض',[['inline','داخل الصفحة'],['full','ملء الشاشة']]);
 const orientation=segments('الاتجاه',[['Portrait','طولي'],['Landscape','عرضي']]);
 const edit=txt('button','تعديل التوزيع');
 edit.type='button';
 edit.onclick=()=>{editingLayout=!editingLayout;menuPath=[];studioSelected=null;draw()};
 toolbar.append(orientation,edit);tools.append(context,toolbar);
 const stage=txt('div','','sora-studio-stage');
 const preview=txt('div','','sora-studio-picture');
 preview.id='sora86StudioPreview';
 stage.append(preview);tools.append(stage);
 const editor=txt('div','','sora-studio-editor');
 const selection=document.createElement('select');
 selection.setAttribute('aria-label','أداة المشغّل');
 selection.onchange=()=>{studioSelected=selection.value;draw()};
 const add=document.createElement('select');
 add.setAttribute('aria-label','إضافة أداة');
 add.onchange=()=>{
  if(!add.value)return;
  pushUndo();
  const item=defaultStudio().modes[studioMode].find(entry=>entry.id===add.value);
  if(item)studioItems().push(item);
  studioSelected=add.value;draw();
 };
 const remove=txt('button','حذف الأداة');
 remove.onclick=()=>{
  if(!studioSelected||ui.required.has(studioSelected))return;
  pushUndo();studioDraft.modes[studioMode]=studioItems().filter(item=>item.id!==studioSelected);studioSelected=null;draw();
 };
 const history=txt('div','','sora-studio-controls');
 const undo=txt('button','تراجع'),redo=txt('button','إعادة'),restore=txt('button','إعادة الضبط');
 undo.onclick=()=>{if(!studioHistory.length)return;studioFuture.push(clone(studioDraft));studioDraft=studioHistory.pop();draw()};
 redo.onclick=()=>{if(!studioFuture.length)return;studioHistory.push(clone(studioDraft));studioDraft=studioFuture.pop();draw()};
 restore.onclick=()=>{
  if(!confirm('استعادة توزيع المشغّل لهذا الوضع؟'))return;
  pushUndo();studioDraft.modes[studioMode]=defaultStudio().modes[studioMode];studioSelected=null;draw();
 };
 history.append(undo,redo,restore);
 const dims=txt('div','','sora-studio-dimensions');
 const glass=txt('div','','sora-studio-glass');
 const opacityInput=slider(glass,'شفافية الأدوات',studioDraft.glass,0,100,level=>{
  studioDraft.glass=level;preview.style.setProperty('--sora-control-alpha',ui.glassAlpha(level));
 });opacityInput.onpointerdown=pushUndo;
 editor.append(selection,add,remove,dims,glass,history);tools.append(editor);
 const options=txt('details','','profiles19');
 options.append(txt('summary','القوالب والترجمة والتصاميم المحفوظة'));
 function choice(title,rows){
  const label=txt('label',title),field=document.createElement('select');
  field.setAttribute('aria-label',title);
  for(const [key,name] of rows)field.add(new Option(name,key));
  label.append(field);options.append(label);return field;
 }
 const ink=choice('لون الترجمة',[['#ffffff','أبيض'],['#ffea87','ذهبي'],['#b3efff','سماوي']]);
 const shade=choice('خلفية الترجمة',[['#090910df','داكنة'],['#09091078','خفيفة'],['transparent','بلا خلفية']]);
 for(const [field,key] of [[ink,'ink19'],[shade,'shade19']])field.onchange=()=>{pushUndo();studioDraft[key]=field.value;draw()};
 const presets=choice('قالب الوضع',[['','اختر قالبًا'],['cinema','سينما'],['minimal','هادئ'],['comfort','أزرار كبيرة']]);
 presets.onchange=()=>{
  const style=presets.value;if(!style)return;
  pushUndo();
  const all=defaultStudio().modes[studioMode];
  if(style==='comfort')for(const x of all)if(['back','play','forward'].includes(x.id)){x.w+=10;x.h+=10}
  studioDraft.modes[studioMode]=style==='minimal'?all.filter(x=>!['pip','airplay','remaining','elapsed'].includes(x.id)):all;
  studioDraft.glass=style==='cinema'?62:style==='minimal'?85:32;
  studioSelected=null;presets.value='';draw();
 };
 const modes={inlinePortrait:'الصفحة · طولي',inlineLandscape:'الصفحة · عرضي',fullPortrait:'ملء الشاشة · طولي',fullLandscape:'ملء الشاشة · عرضي'};
 const copy=choice('نسخ التوزيع إلى',[['','اختر وضعًا'],...Object.entries(modes)]);
 copy.onchange=()=>{
  const target=copy.value;copy.value='';if(!target||target===studioMode)return;
  pushUndo();
  const items=clone(studioItems()).filter(x=>x.id!=='expand'||target.startsWith('inline'));
  if(target.startsWith('inline')&&!items.some(x=>x.id==='expand'))items.push(defaultStudio().modes[target].find(x=>x.id==='expand'));
  if(target.endsWith('Portrait'))for(const item of items)delete item.span18;
  studioDraft.modes[target]=items;studioMode=target;studioSelected=null;draw();
 };
 const slot=choice('التصاميم الشخصية',[['0','تصميم ١'],['1','تصميم ٢'],['2','تصميم ٣']]);
 const savedKey='sora.studio.saved19';
 const stored=()=>{try{const entries=JSON.parse(localStorage.getItem(savedKey)||'[]');return Array.isArray(entries)?entries:[]}catch{return []}};
 const archive=txt('button','حفظ نسخة'),loadSlot=txt('button','استرجاع'),note=txt('small','');
 note.setAttribute('role','status');
 const syncSlot=()=>{loadSlot.disabled=!stored()[slot.value]?.modes;note.textContent=''};
 slot.onchange=syncSlot;syncSlot();
 archive.onclick=()=>{
  const data=stored();
  if(data[slot.value]&&!confirm('استبدال التصميم المحفوظ؟'))return;
  data[slot.value]=clone(studioDraft);
  try{localStorage.setItem(savedKey,JSON.stringify(data));syncSlot();note.textContent='حُفظت الأوضاع الأربعة'}catch{note.textContent='تعذّر الحفظ'}
 };
 loadSlot.onclick=()=>{
  const layout=stored()[slot.value];if(!layout?.modes)return;
  pushUndo();studioDraft=ui.normalizeLayout(layout);studioSelected=null;draw();note.textContent='استُرجع التصميم للمعاينة';
 };
 const backup=txt('div','','sora-studio-controls');backup.append(archive,loadSlot);options.append(backup,note);tools.append(options);
 const actions=txt('div','','sora-studio-controls'),save=txt('button','حفظ التصميم'),cancel=txt('button','إلغاء');
 save.className='sora-studio-save';actions.append(save,cancel);tools.append(actions);
 const close=returnSettingsRoot;
 save.onclick=()=>{
  studioDraft.popup94=studio.popup94;
  try{localStorage.setItem(studioKey,JSON.stringify(studioDraft))}catch{alert('تعذر حفظ التصميم');return}
  studio=clone(studioDraft);studioHistory=[];studioFuture=[];
  try{window.webkit?.messageHandlers?.soraPreferences?.postMessage(JSON.stringify(studio))}catch{}
  themeApply();close();
 };
 cancel.onclick=()=>{studioDraft=clone(studio);studioHistory=[];studioFuture=[];close()};
 const demos={
  speed:['0.5×','0.75×','1×','1.25×','1.5×','1.75×','2×'],
  quality:['تلقائي','1080p','720p'],
  captions:['بدون ترجمة','العربية','ملفات الترجمة والمزامنة'],
 };
 const choices={speed:'1×',quality:'تلقائي',captions:'العربية'};
 const optionTitles={speed:'سرعة التشغيل',quality:'جودة الفيديو',captions:'الترجمة'};
 function menuItems(onlyCaptions=false){
  const children=key=>demos[key].map(title=>({
   title,selected:choices[key]===title,action:()=>{
    choices[key]=title;
    if(key==='captions')captions=title!=='بدون ترجمة';
    menuPath=[];draw();
   }
  }));
  return onlyCaptions?children('captions'):[
   {title:optionTitles.speed,icon:'speedometer',children:children('speed')},
   {title:optionTitles.captions,icon:'captions.bubble',children:children('captions')},
   {title:optionTitles.quality,icon:'rectangle.on.rectangle',children:children('quality')}

  ];
 }
 function showMenu(anchor,onlyCaptions=false){
  const items=menuItems(onlyCaptions);
  if(ui.native(anchor,items,'player'))return;
  menuPath=[{title:onlyCaptions?'الترجمة':'خيارات المشغّل',items}];draw();
 }
 function positionItems(){
  // The landscape preview represents the actual contained 16:9 video on this
  // screen. Scale the entire stage, including text, then unscale drag deltas.
  const short=Math.min(innerWidth,innerHeight),long=Math.max(innerWidth,innerHeight);
  const width=studioMode.endsWith('Landscape')?Math.min(long,short*16/9):short;
  const height=studioMode==='fullPortrait'?long:width*9/16;
  const scale=Math.min(stage.clientWidth/width,studioMode==='fullPortrait'?Math.min(long*.65,innerHeight*.8)/height:1);
  if(scale>0){
   stage.style.height=Math.ceil(height*scale)+2+'px';
   Object.assign(preview.style,{width:width+'px',height:height+'px',transform:'translate(-50%,-50%) scale('+scale+')'});
  }
  const w=preview.clientWidth,h=preview.clientHeight;
  const placed=ui.arrange(studioItems(),w,h,studioMode);
  for(const item of studioItems()){
   const node=preview.querySelector('[data-sora-control="'+item.id+'"]');
   if(!node)continue;
   if(item.id==='panel'){
    const width=Math.min(216,w-12);
    node.style.width=width+'px';node.style.maxHeight=Math.max(1,h-12)+'px';
    node.style.left=Math.max(width/2+6,Math.min(w-width/2-6,w*item.x/100))+'px';
    node.style.top=Math.max(node.offsetHeight/2+4,Math.min(h-node.offsetHeight/2-4,h*item.y/100))+'px';
   }else{
    Object.assign(node.style,placed[item.id]||ui.geometry(item,w,h,studioMode,studioItems()));
    if(item.id==="seek")node.style.setProperty("--track15",ui.trackHeight(item));
    if(studioMode==='fullPortrait'){
     const pictureHeight=Math.min(h,w*9/16),top=(h-pictureHeight)/2;
     if(['back','play','forward'].includes(item.id)&&item.y===43)node.style.top=(ui.pictureCenter(top,pictureHeight))+'px';
     if(item.id==='subtitle')node.style.top=(top+pictureHeight*item.y/100)+'px';
    }
    if(item.id==='subtitle'){
     node.firstChild.style.fontSize=ui.captionSize(item,Math.min(h,w*9/16))+'px';
     node.firstChild.style.color=studioDraft.ink19;
     node.firstChild.style.backgroundColor=studioDraft.shade19;
    }
   }
  }
 }
 function beginDrag(event,item,node){
  if(event.button>0)return;
  event.preventDefault();
  const x=event.clientX,y=event.clientY;
  const original={...item};
  const scale=preview.getBoundingClientRect().width/Math.max(1,preview.clientWidth)||1;
  const resizing=event.target.classList.contains('sora-studio-handle');
  let moved=false;
  studioSelected=item.id;
  node.setPointerCapture(event.pointerId);
  preview.querySelectorAll('.sora-studio-item').forEach(child=>child.setAttribute('aria-selected',String(child===node)));
  const move=e=>{
   const dx=(e.clientX-x)/scale,dy=(e.clientY-y)/scale;
   if(!moved){if(Math.hypot(dx,dy)<2)return;pushUndo();moved=true}
   if(resizing){
    if(item.id==='seek'&&studioMode.endsWith('Landscape')){
     const initial=parseFloat(ui.geometry(original,preview.clientWidth,preview.clientHeight,studioMode,[original]).width);
     item.span18=Math.max(20,Math.min(92,Math.round((initial+dx*2)*100/Math.max(1,preview.clientWidth))));
    }else item.w=Math.max(12,Math.round(original.w+dx*2));item.h=Math.max(6,Math.round(original.h+dy*2))}
   else{
    item.x=Math.max(0,Math.min(100,original.x+dx/Math.max(1,preview.clientWidth)*100));
    item.y=Math.max(0,Math.min(100,original.y+dy/Math.max(1,preview.clientHeight)*100));
   }
   if(!resizing)for(const axis of ['x','y']){
    const snap=[50,...studioItems().filter(x=>x!==item&&x.id!=='panel').map(x=>x[axis])].find(x=>Math.abs(x-item[axis])<=1.25);
    preview.classList.toggle('guide-'+axis,snap!==undefined);
    if(snap!==undefined){item[axis]=snap;preview.style.setProperty('--axis-'+axis,snap+'%')}
   }
   positionItems();
  };
  const end=()=>{node.removeEventListener('pointermove',move);preview.classList.remove('guide-x','guide-y');draw()};
  node.addEventListener('pointermove',move);
  node.addEventListener('pointerup',end,{once:true});
  node.addEventListener('pointercancel',end,{once:true});
 }
 const format=seconds=>Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');
 function controlsFor(item){
  const id=item.id;
  const passive=['elapsed','remaining','subtitle','panel'].includes(id);
  const node=passive?txt('div','','sora-studio-item'):txt('button','','sora-studio-item');
  ui.markControl(node,id);
  node.setAttribute('aria-label',ui.controlLabels[id]);
  const isSelected=editingLayout&&studioSelected===id;
  node.setAttribute('aria-selected',String(isSelected));
  if(id==='subtitle'){
   node.append(txt('span','معاينة الترجمة'));
   node.hidden=!editingLayout&&!captions;
  }else if(id==='elapsed'||id==='remaining')node.textContent=id==='elapsed'?format(position):'−'+format(1440-position);
  else if(id==='seek'){
   node.dataset.seek='';
   node.style.setProperty('--sora-preview-progress',position/14.4+'%');
  }else if(id==='panel'){
   const page=menuPath.at(-1);
   node.classList.add('sora-player-menu');
   node.append(ui.heading(page?.title||'موضع القائمة',()=>{menuPath.pop();draw()},menuPath.length>1));
   for(const row of page?.items||menuItems()){
    const button=ui.row(row.title,()=>{
     if(row.children){menuPath.push({title:row.title,items:row.children});draw()}
     else row.action();
    },row.selected?'✓':row.children?'‹':'');
    node.append(button);
   }
  }else{
   const kind=id==='play'&&playing?'pause':id==='mute'&&muted?'muted':id==='expand'&&studioMode.startsWith('full')?'collapse':id;
   node.type='button';node.append(ui.icon(kind));
   if(id==='lock'||id==='mute')node.setAttribute('aria-pressed',String(id==='lock'?locked:muted));
  }
  if(editingLayout&&id!=='panel'){
   if(isSelected)node.append(txt('span','','sora-studio-handle'));
   node.addEventListener('pointerdown',event=>beginDrag(event,item,node));
  }else if(!passive)node.onclick=event=>{
   if(id==='more'||id==='cc'){showMenu(node,id==='cc');return}
   if(id==='play')playing=!playing;
   if(id==='mute')muted=!muted;
   if(id==='lock')locked=!locked;
   if(id==='back'||id==='forward')position=Math.max(0,Math.min(1440,position+(id==='back'?-10:10)));
   if(id==='seek'){const rect=node.getBoundingClientRect();position=Math.max(0,Math.min(1440,Math.round((event.clientX-rect.left)/rect.width*1440)))}
   if(id==='expand'){studioMode=studioMode.startsWith('full')?studioMode.replace('full','inline'):studioMode.replace('inline','full')}
   if(id==='airplay'||id==='pip')return;
   draw();
  };
  return node;
 }
 function draw(){
  for(const button of tools.querySelectorAll('[data-part]'))button.setAttribute('aria-pressed',String(studioMode.includes(button.dataset.part)));
  opacityInput.value=studioDraft.glass;
  opacityInput.previousElementSibling.textContent='شفافية الأدوات · '+studioDraft.glass;
  ink.value=studioDraft.ink19;shade.value=studioDraft.shade19;
  for(const option of copy.options)option.disabled=option.value===studioMode;
  stage.dataset.mode=studioMode;stage.classList.toggle('is-editing',editingLayout);
  edit.setAttribute('aria-pressed',String(editingLayout));
  edit.textContent=editingLayout?'معاينة التشغيل':'تعديل التوزيع';
  editor.hidden=!editingLayout;
  preview.style.setProperty('--sora-control-alpha',ui.glassAlpha(studioDraft.glass));
  preview.replaceChildren(txt('div','','sora-video-shade'));
  for(const item of studioItems()){
   if(item.id==='panel'&&!menuPath.length&&!(editingLayout&&studioSelected==='panel'))continue;
   if(item.id==='pip'&&!studioMode.startsWith('full'))continue;
   preview.append(controlsFor(item));
  }
  if(studioMode.startsWith('full')){
   const cross=txt('button','','sora-studio-close');cross.type='button';ui.markControl(cross,'close');
   cross.append(ui.icon('close'));cross.setAttribute('aria-label','إغلاق ملء الشاشة');
   cross.onclick=()=>{studioMode=studioMode.replace('full','inline');draw()};preview.append(cross);
  }
  positionItems();
  selection.replaceChildren();
  for(const item of studioItems()){
   const option=txt('option',ui.controlLabels[item.id]);option.value=item.id;selection.append(option);
  }
  selection.selectedIndex=-1;
  if(studioSelected)selection.value=studioSelected;
  const empty=txt('option','إضافة أداة');empty.value='';add.replaceChildren(empty);
  for(const id of defaultStudio().modes[studioMode].map(item=>item.id).filter(id=>!studioItems().some(item=>item.id===id))){
   const option=txt('option',ui.controlLabels[id]);option.value=id;add.append(option);
  }
  add.hidden=add.options.length===1;
  const item=studioItems().find(entry=>entry.id===studioSelected);
  remove.hidden=!item||ui.required.has(item.id)||item.id==='panel';
  undo.disabled=!studioHistory.length;redo.disabled=!studioFuture.length;
  dims.replaceChildren();
  if(item){
   const axes=[['أفقي','x',0,100],['عمودي','y',0,100]];
   if(item.id==='seek'&&studioMode.endsWith('Landscape')){
    const width=preview.clientWidth||640;
    const span=Math.round(parseFloat(ui.geometry(item,width,preview.clientHeight,studioMode,studioItems()).width)*100/width);
    slider(dims,'طول الشريط ٪',span,20,92,value=>{item.span18=value;positionItems()}).onpointerdown=pushUndo;
    axes.push(['الارتفاع','h',6,90]);
   }else if(item.id!=='panel')axes.push(['العرض','w',12,360],['الارتفاع','h',6,90]);
   for(const [label,key,min,max] of axes){
    slider(dims,label,Math.round(item[key]),min,max,value=>{item[key]=value;positionItems()}).onpointerdown=pushUndo;
   }
  }
 }
 const signal=studioResizeSignal(tools);
 const resize=new ResizeObserver(()=>{if(preview.clientWidth)positionItems()});
 resize.observe(stage);
 signal.addEventListener('abort',()=>resize.disconnect(),{once:true});
 draw();
}
function studioResizeSignal(element){
 const abort=new AbortController();
 const watcher=new MutationObserver(()=>{
  if(!element.isConnected){abort.abort();watcher.disconnect()}
 });
 watcher.observe(el('sora86SettingsBody'),{childList:true});
 return abort.signal;
}
function applyPageZoom() {
 const allowed=localStorage.getItem('sora.zoom.v111')!=='0';
 const viewport=document.querySelector('meta[name="viewport"]');
 const content20=allowed?
  'width=device-width, initial-scale=1, viewport-fit=cover':
  'width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover';
 if(viewport&&viewport.content!==content20)viewport.content=content20;
 window.webkit?.messageHandlers?.soraZoom?.postMessage({allowed,lowPower:power19(),size:Number(localStorage.getItem('sora.pageScale20')||100)/100,desktop:localStorage.getItem('sora.desktopPages20')==='1',autoNext:localStorage.getItem('sora.autoNext20')==='1'});
}
function mountPull15(){
 const hint=txt('div','↻');hint.id='pull15';hint.hidden=true;hint.setAttribute('role','status');document.body.append(hint);
 let start=null,busy=false,ready=false;
 const reset=()=>{start=null;ready=false;if(!busy)hint.hidden=true};
 const home=()=>document.body.dataset.page==='home'&&!document.body.classList.contains('sora-site-active');
 addEventListener('touchstart',e=>{
  reset();
  if(busy||!home()||scrollY>0||e.touches.length!==1||e.target.closest('input,textarea,dialog,.lane19,.sora-tabs,.rail14,#formPanel'))return;
  start=e.touches[0];
 },{passive:true});
 addEventListener('touchmove',e=>{
  if(!start)return;
  const t=e.touches[0],dy=t.clientY-start.clientY,dx=Math.abs(t.clientX-start.clientX);
  if(e.touches.length!==1||dy< -5||dx>Math.max(10,dy)||!home())return reset();
  ready=dy>=82;hint.hidden=dy<20;hint.textContent=ready?'أفلت للتحديث':'↻';
 },{passive:true});
 addEventListener('touchcancel',reset);
 addEventListener('touchend',async()=>{
  if(!ready||!home()||busy)return reset();
  busy=true;reset();hint.textContent='جارٍ التحديث…';
  try{
   const rows=[...document.querySelectorAll('.sora-source-catalog .managed-row')];
   const urls=[...new Set(rows.filter(n=>n.offsetWidth&&n.getBoundingClientRect().top<innerHeight*1.5).map(n=>n.dataset.siteUrl))].slice(0,8);
   if(urls.length)await refresh94(urls);else render();
  }finally{busy=false;reset()}
 },{passive:true});
}
function init(){
 collections19=window.library19({key:episodeKey15,entries:()=>episodes,valid:safeURL,
  open:resumeEpisode,thumb:makeEpisodeThumb,title:episodeTitle121,remove:removeEpisode19,
  refresh:()=>{saveEpisodes();renderEpisodes();renderFavoriteEpisodes();window.dispatchEvent(new Event('sora-collections19'))}});
 mountPull15();
 window.mountDiscovery14({
  el,txt,safeURL,episodeTitle121,makeEpisodeThumb,resumeEpisode,
  collections:collections19,renderEpisodes,applyPageZoom,libraryItems:()=>[...episodes.filter(x=>x.position>=1),...favoriteEpisodes,...collections19.all()]
 });
 window.soraPowerChanged19();applyPageZoom();settingsBackGesture121();
 addEventListener('scroll',scheduleResumeFade114,{passive:true});
 addEventListener('resize',scheduleResumeFade114,{passive:true});
 matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',scheduleResumeFade114);
 const brand=document.querySelector('main>.kicker');if(brand)brand.textContent='SORA / '+(window.__soraAppVersion||'—');themeApply();document.documentElement.classList.toggle('sora-text-selection',localStorage.getItem('sora.textSelection.v97')!=='0');keyboardNavigation();navGesture();const navs=document.querySelectorAll('.sora-tabs [data-tab]');
 for(const b of navs){b.addEventListener('contextmenu',e=>e.preventDefault())}
 // The old homepage hero, legacy source history, and the proxy panel in the home screen stay in the DOM for compatibility.
 const hero=el('homeView');if(hero)hero.hidden=true;
 const proxy=el('proxyPanel');if(proxy){proxy.hidden=true;proxy.open=false}
 const h=el('historyView');if(h){const title=h.querySelector('.sora-view-title h2'),desc=h.querySelector('.sora-view-title p');if(title)title.textContent='آخر مشاهدة';if(desc)desc.textContent='';let clear=el('clearHistory');if(clear){clear.textContent='مسح آخر مشاهدة';clear.onclick=()=>{if(confirm('مسح جميع الحلقات من آخر مشاهدة؟')){episodes=[];saveEpisodes();renderEpisodes()}}}}
 const fav=el('favView');if(fav){const head=txt('h3','أعمالك المفضلة');const grid=document.createElement('div');grid.className='grid';grid.id='sora86FavWorksGrid';const sitesTitle=txt('h3','المواقع المفضلة');fav.insertBefore(head,el('favoritesGrid'));fav.insertBefore(grid,el('favoritesGrid'));fav.insertBefore(sitesTitle,el('favoritesGrid'));renderFavoriteEpisodes()}
 const goSettings=el('sora86SettingsBody');if(goSettings)renderSettingsRoot();
 for(const button of document.querySelectorAll('[data-library]')){
  button.onclick=()=>{if(libraryPane115!==button.dataset.library){setLibraryPane115(button.dataset.library);haptic()}};
 }
 setTab86('home',false);renderEpisodes();applyGlobalGlass99(true);
 if(localStorage.getItem('sora.reducedMotion.v86')==='1')document.documentElement.classList.add('sora-reduce-motion');
 wallpaperBridge123()?.postMessage('load');
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();

// SORA 9.4 – local catalog and source search
function recent94(){
 const box=$('sites94');if(!box)return;
 const seen=new Set(),cards=[],all=getBuckets(true).flatMap(b=>b.items);
 for(const e of recent){try{
 const u=new URL(normalize(e.url));if(seen.has(u.hostname))continue;
 seen.add(u.hostname);const src=all.find(i=>i.host===u.hostname);
 cards.push(card(src?.name||e.name,u.href));if(cards.length===4)break
 }catch{}}
 box.replaceChildren(...(cards.length?cards:[node('p','empty','افتح موقعًا ليظهر هنا.')]));
 $('erase94').hidden=!cards.length
}
function add94(openNow){
 const rows=$('url').value.trim().split(/\s+/).filter(Boolean),known=new Set(getBuckets(true).flatMap(b=>b.items.map(e=>identity(e.url)))),fresh=[],bad=[];
 let dup=0,firstURL=null;for(const row of rows){try{const url=normalize(row),id=identity(url);firstURL??=url;if(known.has(id)){dup++;continue}known.add(id);fresh.push({name:(rows.length===1&&$('name').value.trim())||new URL(url).hostname,url})}catch{bad.push(row)}}
 if(fresh.length){
  const next=sites.concat(fresh);if(!save(key,next))return;
  try{const stored=JSON.parse(localStorage.getItem(key)||'[]');if(!fresh.every(f=>stored.some(x=>identity(x.url)===identity(f.url))))throw Error()}catch{message('تعذر التأكد من الحفظ. حاول مرة أخرى.');return}
  sites=next;clearEdit();$('find').value='';
  const prefs=read('sora.sections.v98',{});if(Array.isArray(prefs.hidden)&&prefs.hidden.includes('personal')){prefs.hidden=prefs.hidden.filter(x=>x!=='personal');save('sora.sections.v98',prefs)}
  folds.personal=false;save(foldKey,folds);window.selectTab?.('home',false);render();refresh94(fresh.map(e=>e.url));
  $('toggle').setAttribute('aria-expanded',String(!!bad.length));$('formPanel').hidden=!bad.length;
  requestAnimationFrame(()=>{const row=[...document.querySelectorAll('#personal .managed-row')].find(x=>x.dataset.siteUrl===fresh[0].url);if(row){row.classList.add('sora-new-site');row.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'center'});setTimeout(()=>row.classList.remove('sora-new-site'),3200)}rememberPosition()});
 }
 $('url').value=bad.join('\n');
 if(bad.length||!fresh.length)message('تمت إضافة '+fresh.length+' · مكرر '+dup+' · غير صالح '+bad.length+(bad.length?' — صحّح الروابط المتبقية.':''));
 else {const notice=$('openStatus');notice.textContent='تمت إضافة '+fresh.length+' من المواقع إلى مواقعي';notice.hidden=false;setTimeout(()=>notice.hidden=true,3500)}
 if(openNow&&firstURL){window.selectTab?.('home',false);openInside(firstURL)}
}
async function get94(url,outer,max=1600000,timeout=6300){
 const ctrl=new AbortController(),abort=()=>ctrl.abort(),timer=setTimeout(abort,timeout);
 if(outer?.aborted)abort();outer?.addEventListener('abort',abort,{once:true});
 try{const r=await fetch(url,{signal:ctrl.signal,credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store',redirect:'follow'});
 if(!r.ok||Number(r.headers.get('content-length'))>max)throw Error();
 const reader=r.body?.getReader();if(!reader){const t=await r.text();if(t.length>max)throw Error();return t}
 let len=0,out='';const decoder=new TextDecoder();
 while(true){const {value,done}=await reader.read();if(done)break;if((len+=value.length)>max){reader.cancel();throw Error()}out+=decoder.decode(value,{stream:true})}return out+decoder.decode()
 }finally{clearTimeout(timer);outer?.removeEventListener('abort',abort)}
}
function doc94(html){const t=document.createElement('template');t.innerHTML=html;return t.content}
function site94(url){const u=new URL(url);return u.protocol==='https:'&&!u.username&&!u.password&&!/^(?:[0-9.]+|\[)|(?:^|\.)(?:local|internal|localhost|lan|home|test)$/i.test(u.hostname)}
function info94(doc,url,html){
 const pick=s=>doc.querySelector(s)?.getAttribute('content')?.trim(),title=doc.querySelector('title')?.textContent.trim()||'';
 if(/just a moment|captcha|access denied|checking your browser|cloudflare|403 forbidden/i.test(title))throw Error();
 const name=(pick('meta[property="og:site_name"]')||pick('meta[name="application-name"]')||title.split(/\s+[|–—-]\s+/)[0]||'').replace(/\s+/g,' ').slice(0,65);
 const languageControls=[...doc.querySelectorAll('a,button,option,[hreflang],meta[property="og:locale:alternate"]')].slice(0,1800).some(el=>{const text=(el.textContent||'').trim();const lang=(el.getAttribute('hreflang')||el.getAttribute('lang')||el.getAttribute('value')||el.getAttribute('content')||'').trim();return /^(ar|ar[-_][a-z]{2})$/i.test(lang)||/^(العربية|اللغة العربية|عربي|arabic)$/i.test(text)});
 const ar=!!meta94[url]?.ar||/<html\b[^>]*\blang\s*=\s*["']?ar\b/i.test(html)||/^ar\b/i.test(pick('meta[property="og:locale"]')||'')||/[ء-ي]{3}/.test(title+' '+name)||languageControls;
 let icon='',cover='';try{const raw=doc.querySelector('link[rel~="apple-touch-icon"],link[rel~="icon"]')?.getAttribute('href');if(raw){const i=new URL(raw,url);if(i.protocol==='https:'&&i.href.length<900)icon=i.href}}catch{}try{const raw=pick('meta[property="og:image"]')||pick('meta[name="twitter:image"]');if(raw){const i=new URL(raw,url);if(i.protocol==='https:'&&!i.username&&!i.password&&i.href.length<2500)cover=i.href}}catch{}
 let search=null;
 for(const f of doc.querySelectorAll('form')){const q=f.querySelector('input[type="search"][name],input[name="q"],input[name="s"],input[name="query"],input[name="keyword"],input[name="search"]');
 if(!q||!q.name||f.method!=='get'||f.querySelector('input[type=password]'))continue;
 try{const u=new URL(f.getAttribute('action')||url,url);if(u.origin!==new URL(url).origin||u.username||u.password)continue;
 search={action:u.href,key:q.name,fields:Array.from(f.querySelectorAll('input[type=hidden][name]')).filter(i=>!i.disabled&&!/token|nonce|secret|session|csrf|key/i.test(i.name)).slice(0,12).map(i=>[i.name,i.value])};break}catch{}}
 const previous=meta94[url]||{};
 cover=siteArtworkCandidate113(cover,url,icon);
 meta94[url]={...previous,name:name||previous.name||'',ar,icon:icon||previous.icon||'',
  cover:cover||previous.cover||'',search:search||previous.search||null,arabicScanVersion:1,time:Date.now()};
 return meta94[url]
}
async function pool94(list,n,job){let i=0;await Promise.all(Array.from({length:Math.min(n,list.length)},async()=>{while(i<list.length){const k=i++;await job(list[k],k)}}))}
async function refresh94(urls){
 await pool94(urls.filter(site94),3,async url=>{try{const h=await get94(url);info94(doc94(h),url,h)}catch{}});
 save('sora.meta94',meta94);if(urls.length)render()
}
let run94 = null;
let requestSequence = 0;
const nativeSearchRequests = new Map();
window.soraSearchResponse = (id, html) => nativeSearchRequests.get(id)?.(html);

function fetchSearchPage(url, signal) {
 const bridge = window.webkit?.messageHandlers?.soraSearch;
 if (!bridge) return get94(url, signal);
 return new Promise((resolve, reject) => {
  if (signal.aborted) { reject(new Error('Cancelled')); return; }
  const id = String(++requestSequence);
  function finish(html) {
   clearTimeout(timer);
   signal.removeEventListener('abort', abort);
   nativeSearchRequests.delete(id);
   if (html) resolve(html);
   else reject(new Error('No page'));
  }
  function abort() {
   try { bridge.postMessage({ id, action: 'cancel' }) } catch {}
   finish(null);
  }
  const timer = setTimeout(abort, 16000);
  signal.addEventListener('abort', abort, { once: true });
  nativeSearchRequests.set(id, finish);
  try { bridge.postMessage({ id, url }) } catch { finish(null) }
 });
}

let siteRun112=null;
let siteReturn112=0;
const siteArt112=(raw,base)=>{
 try {
  if(!raw)return '';
  const candidate=new URL(raw,base);
  return window.soraMediaURL121.safeImage(candidate.href)?candidate.href:'';
 } catch { return '' }
};
function siteContents112(doc,base) {
 const entries=new Map();
 const main=doc.querySelector('main, [role="main"], #content, #primary')||doc;
 for(const link of main.querySelectorAll('a[href]')){
  if(link.closest('nav,header,footer,aside,form,[role="navigation"]'))continue;
  const image=link.querySelector('img');
  const label=(link.querySelector('h2,h3,h4')?.textContent||link.getAttribute('data-episode-title')||link.getAttribute('aria-label')||image?.alt||link.textContent).trim().replace(/\s+/g,' ');
  if(!label||label.length>125)continue;
  try {
   const url=new URL(link.getAttribute('href'),base);
   url.hash='';
   if(url.origin!==base.origin||url.username||url.password||url.href===base.href||
      !(/(?:^|\/)(?:anime|series|show|tv|film|movie|episode|watch|title|detail|play)[\/-]/i.test(url.pathname) ||
       ['episode','ep'].some(key=>url.searchParams.has(key)) ||
       /(?:الحلقة|episode)\s*\d+/i.test(label) && !!link.closest('main,article,[class*="episode" i]'))||
      /\/(?:tag|search|account|login|register|category|forum)(?:\/|$)/i.test(url.pathname))continue;
   if(entries.has(url.href))continue;
   const art=siteArt112(image?.getAttribute('data-src')||image?.getAttribute('data-lazy-src')||image?.getAttribute('data-original')||image?.getAttribute('src'),base);
   entries.set(url.href,{name:label,url:url.href,art});
   if(entries.size===120)break;
  }catch{}
 }
 return [...entries.values()];
}
window.soraCloseSite112=()=>{
 if(!$('soraSiteView')||$('soraSiteView').hidden)return false;
 siteRun112?.abort();siteRun112=null;
 window.soraSitePreview12=null;
 $('soraSiteView').hidden=true;
 $('soraSiteView').replaceChildren();
 document.body.classList.remove('sora-site-active');
 requestAnimationFrame(()=>scrollTo(0,siteReturn112));
 return true;
};
window.soraOpenSite112=async entry=>{
 if(!entry||!window.soraMediaURL121?.safeURL(entry.url))return;
 let isSupported=false;
 try{isSupported=site94(entry.url)}catch{}
 if(!isSupported){openInside(entry.url);return}
 if(!$('soraSiteView').hidden)window.soraCloseSite112();
 siteReturn112=scrollY;
 window.soraSiteScroll12=siteReturn112;
 const preview=node('div','site-preview12');
 for(const element of [document.querySelector('main>header'),$('soraResume'),document.querySelector('.sora-source-catalog')]){
  if(!element||element.hidden)continue;
  const copy=element.cloneNode(true);
  for(const image of copy.querySelectorAll('img'))image.loading='lazy';
  preview.append(copy);
 }
 window.soraSitePreview12=preview;
 const controller=siteRun112=new AbortController();
 const section=$('soraSiteView'), header=node('div','sora-site-view-head');
 const title=node('h2','',entry.name);
 const original=node('button','','فتح الموقع'),back=node('button','','رجوع');
 original.type=back.type='button';original.onclick=()=>openInside(entry.url);back.onclick=window.soraCloseSite112;
 header.append(title,original,back);
 const message=node('p','sora-site-message','جارٍ قراءة الموقع…');
 message.setAttribute('role','status');
 section.replaceChildren(header,message);
 section.hidden=false;
 document.body.classList.add('sora-site-active');
 requestAnimationFrame(()=>section.scrollIntoView({block:'start'}));
 let list=[];
 try{
  const html=await fetchSearchPage(entry.url,controller.signal);
  list=siteContents112(doc94(html),new URL(entry.url));
 }catch{}
 if(controller.signal.aborted)return;
 siteRun112=null;
 if(!list.length){message.textContent='الموقع متاح للتصفّح';return}
 message.remove();
 const grid=node('div','sora-site-works');
 for(const item of list){
  const button=node('button','sora-site-work');button.type='button';
  if(item.art){
   const image=new Image();image.alt='';image.loading='lazy';image.referrerPolicy='no-referrer';image.src=item.art;
   image.onerror=()=>image.remove();button.append(image);
  }
  button.append(node('span','',item.name));
  button.onclick=()=>openInside(item.url);
  grid.append(button);
 }
 section.append(grid);
};

function stop94() {
 run94?.abort();
 if(run94)task112('search','finish');
 run94 = null;
 activeQuery112='';
 try{sessionStorage.removeItem('sora.search.pending112')}catch{}
 const box = $('results94');
 box.hidden = true;
 box.replaceChildren();
}
window.stop94 = stop94;

function searchWords(text) {
 return text.toLowerCase().normalize('NFKD')
  .replace(/\p{M}|ـ/gu,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي')
  .replace(/[^\p{L}\p{N}]+/gu,' ').trim().split(/\s+/).filter(Boolean);
}

function resultLinks(doc, target, query) {
 const tokens = searchWords(query);
 const seen = new Set();
 const results = [];
 const root = doc.querySelector('main, [role="main"], #content, #primary') || doc;
 for (const link of root.querySelectorAll('a[href]')) {
  if (link.closest('nav,header,footer,aside,form,[role="navigation"]')) continue;
  const label = (link.querySelector('h2,h3,h4')?.textContent || link.getAttribute('aria-label') ||
   link.textContent.trim() || link.title || link.querySelector('img')?.alt || '').replace(/\s+/g,' ').trim();
  if (!label || label.length > 150) continue;
  const words = searchWords(label);
  if (!tokens.every(word => words.includes(word))) continue;
  try {
   const url = new URL(link.getAttribute('href'), target);
   url.hash = '';
   if (url.origin !== target.origin || url.username || url.password || url.pathname === '/' && !url.search
    || url.href === target.href || /\/(?:search|tag|tags|category|login|register|account)(?:\/|$)/i.test(url.pathname)
    || ['s','q','search','query','keyword'].some(key => url.searchParams.has(key)) || seen.has(url.href)) continue;
   seen.add(url.href);
   const artwork = link.querySelector('img');
   let image = '';
   try {
    const raw = artwork?.getAttribute('data-src') || artwork?.getAttribute('data-lazy-src') ||
     artwork?.getAttribute('data-original') || artwork?.getAttribute('srcset')?.split(',')[0].trim().split(/\s+/)[0] || artwork?.getAttribute('src');
    if (raw) {
     const href = new URL(raw,target).href;
     if (window.soraMediaURL121.safeImage(href)) image=href;
    }
   } catch {}
   const score = words.join(' ') === tokens.join(' ') ? 0 :
    words.slice(0,tokens.length).join(' ') === tokens.join(' ') ? 1 : 2;
   results.push({ title: label, url: url.href, image, score });
  } catch {}
  if (results.length >= 90) break;
 }
 return results.sort((a,b)=>a.score-b.score).slice(0,6);
}

async function searchSite(entry, query, signal) {
 if (!site94(entry.url)) return [];
 const source = new URL(entry.url);
 const safeAction = (method) => {
  try {
   const endpoint = new URL(method.action, source);
   return endpoint.origin === source.origin && !endpoint.username && !endpoint.password &&
    !/\b(?:logout|delete|account|payment|login|admin)\b/i.test(endpoint.pathname) ? endpoint : null;
  } catch { return null }
 };
 let method = meta94[entry.url]?.search;
 let target = method && safeAction(method);
 if (!target || Date.now() - meta94[entry.url].time > 604800000) {
  const html = await fetchSearchPage(source.href, signal);
  const doc = doc94(html);
  method = info94(doc, entry.url, html).search;
  if (!method && /(?:wp-content|wp-json)/i.test(html)) method = { action: source.origin, key: 's' };
  target = method && safeAction(method);
 }
 if (!target) throw new Error('unsupported');
 for (const [key,value] of method.fields || []) target.searchParams.set(key, value);
 target.searchParams.set(method.key, query);
 return resultLinks(doc94(await fetchSearchPage(target.href, signal)), target, query);
}

function task112(kind,state){
 try{window.webkit?.messageHandlers?.soraActivity?.postMessage({kind,state})}catch{}
}
let activeQuery112='';
window.soraPauseSearch112=()=>{
 if(!run94 || !activeQuery112)return;
 try{sessionStorage.setItem('sora.search.pending112',activeQuery112)}catch{}
 run94.abort();
 run94=null;
 window.publishActivity112('البحث متوقف مؤقتًا');
};
window.soraResumeSearch112=()=>{
 let query='';
 try{query=sessionStorage.getItem('sora.search.pending112')||''}catch{}
 if(query&&!run94)search94(query);
};
window.publishActivity112=publishActivity112;
async function search94(query) {
 stop94();
 if (!searchWords(query).length) return;
 const controller = run94 = new AbortController();
 activeQuery112=query;task112('search','start');
 const box = $('results94');
 const close = node('button','sora-search-close','إغلاق');
 close.type = 'button';
 close.onclick = stop94;
 const heading = node('h2','','نتائج البحث');
 const header = node('div','sora-search-header');
 header.append(heading,close);
 const status = node('p','sora-search-status','جارٍ البحث…');
 status.setAttribute('role','status');
 const hits = node('div','sora-search-hits');
 box.replaceChildren(header,status,hits);
 box.hidden = false;

 const entries = getBuckets().flatMap(bucket => bucket.items);
 const sources = new Map();
 for (const entry of entries) {
  try {
   if (!site94(entry.url) || /(^|\.)(google\.[a-z.]+|bing\.com|duckduckgo\.com)$/i.test(entry.host)) continue;
   const origin = new URL(entry.url).origin;
   if (!sources.has(origin)) sources.set(origin, []);
   const variants = sources.get(origin);
   if (!variants.some(site => site.url === entry.url)) variants.push(entry);
  } catch {}
 }
 let found = 0;
 let finished = 0;
 const failed=[];
 const seen = new Set();
 const prior=read('sora.searches.19',[]);
 save('sora.searches.19',[query,...(Array.isArray(prior)?prior:[]).filter(t=>t!==query)].slice(0,10));
 await pool94([...sources.values()], 5, async variants => {
  if (controller.signal.aborted) return;
  let responded=false,unsupported=false;
  for (const entry of variants) {
   if (controller.signal.aborted) return;
   let matches;
   try { matches = await searchSite(entry, query, controller.signal);responded=true } catch (e) { unsupported ||= e.message==='unsupported';continue }
   if (controller.signal.aborted) return;
   const unique = matches.filter(match => !seen.has(match.url));
   if (!unique.length) continue;
   const group = node('section','sora-search-source');
   group.dataset.score=String(unique[0].score);
   const siteHeading = node('h3','sora-result-site');
   siteHeading.append(iconFor(entry.name,entry.url),node('span','',entry.name));
   group.append(siteHeading);
   for (const { title, url, image } of unique) {
    seen.add(url);
    const result = node('button','sora-search-result');
    if (image) {
     const poster = new Image();
     poster.src = image;
     poster.alt = '';
     poster.loading = 'lazy';
     poster.referrerPolicy = 'no-referrer';
     poster.decoding='async';
     poster.onerror = () => {poster.remove();result.classList.add('missing14')};
     result.append(poster);
    }
    result.append(node('span','',title));
    result.type = 'button';
    result.onclick = () => openInside(url);
    group.append(result);
    found++;
   }
   const lower = [...hits.children].find(other => Number(other.dataset.score) > Number(group.dataset.score));
   hits.insertBefore(group,lower || null);
   break;
  }
  if(!responded)failed.push([variants[0],unsupported]);
  finished++;
  status.textContent = 'جارٍ البحث… ' + finished + ' / ' + sources.size;
 });
 if (controller.signal.aborted) return;
 run94 = null;
 activeQuery112='';task112('search','finish');if(document.body.dataset.page!=='search')publishActivity112('اكتمل البحث · '+found+' نتيجة');
 save('sora.meta94',meta94);
 status.textContent = found ? found + ' نتيجة' : failed.length===sources.size?'تعذّر البحث في المواقع':'ما لقينا تطابقًا في المواقع التي استجابت';
 if(failed.length){
  if(failed.some(([,unsupported])=>!unsupported))window.soraStudy19('search');
  if(failed.some(([,unsupported])=>unsupported))window.soraStudy19('unsupported');
  const details=node('details','missed19');details.append(node('summary','','تعذّر البحث في '+failed.length+' مواقع'));
  for(const [entry,unsupported] of failed){
   const link=node('button','',entry.name+' · '+(unsupported?'بحث غير مدعوم':'تعذّر الاتصال'));
   link.onclick=()=>openInside(entry.url);details.append(link);
  }
  const retry=node('button','','إعادة البحث');retry.onclick=()=>search94(query);details.append(retry);box.append(details);
 }
}
function boot94(){
 const activity=$('soraActivity');
 if(activity)activity.onclick=()=>{
  const text=activity.textContent;
  activity.hidden=true;
  if(text.includes('البحث')){window.selectTab('search',false);$('results94').scrollIntoView({block:'start'})}
  else if(text.includes('البروكسيات')||text.includes('الفحص'))window.soraOpenNetwork112?.();
  else if(text.includes('الحجب'))window.soraOpenShield112?.();
 };
 const b=node('button','remove','مسح المواقع');b.id='erase94';b.onclick=()=>{if(confirm('مسح آخر المواقع فقط؟')){recent=[];save(historyKey,[]);localStorage.removeItem('sora.lastSource.v86');render()}};
 const grid=node('div','grid');grid.id='sites94';$('historyView').append(node('h3','','آخر المواقع'),b,grid);recent94();
 $('search94').onsubmit=e=>{e.preventDefault();const field=e.currentTarget.querySelector('input');field.blur();search94(field.value.trim())};
 $('find').value='';filter();$('saveBtn').textContent='حفظ';$('saveOpen').textContent='حفظ وفتح';
 const old=sites.map(s=>s.url).filter(u=>{try{return site94(u)&&(!meta94[u]||Date.now()-meta94[u].time>2592000000)}catch{return false}});if(old.length)setTimeout(()=>refresh94(old),500);
 const pending=new Set();let saveLater;
 if(typeof IntersectionObserver==='function'){
 const seen=new Set(),watch=new IntersectionObserver(entries=>{for(const entry of entries){
 if(!entry.isIntersecting)continue;const url=entry.target.dataset.siteUrl;watch.unobserve(entry.target);
 if(!url||seen.has(url)||!site94(url)||(meta94[url]?.cover&&meta94[url]?.arabicScanVersion===1&&Date.now()-meta94[url].time<2592000000)||old.includes(url)||new URL(url).search)continue;
 seen.add(url);pending.add(url)
 }drain()},{rootMargin:'40px'});
 let running=0;
 function drain(){while(pending.size&&running<2&&!document.hidden&&!run94&&document.body.dataset.page==='home'){
 const url=pending.values().next().value;pending.delete(url);running++;
 get94(url,null,950000,4800).then(h=>{const md=info94(doc94(h),url,h);
 for(const row of document.querySelectorAll('.managed-row'))if(row.dataset.siteUrl===url){
 const item=getBuckets().flatMap(b=>b.items).find(e=>e.url===url);if(!item)continue;
 const info=row.querySelector('.info');info.querySelector('b').textContent=item.name;
 if(item.ar&&!info.querySelector('em'))info.append(node('em','arab94','عربي'));else if(!item.ar)info.querySelector('em')?.remove();
 const oldCard=row.querySelector('.site');if(oldCard){const replacement=card(item.name,url,undefined,item.host);oldCard.replaceWith(replacement)}
 }
 clearTimeout(saveLater);saveLater=setTimeout(()=>save('sora.meta94',meta94),400)
 }).catch(()=>{}).finally(()=>{running--;setTimeout(drain,220)})
 }}
 const observe=()=>{watch.disconnect();for(const row of document.querySelectorAll('.managed-row'))if(!seen.has(row.dataset.siteUrl))watch.observe(row);drain()};
 new MutationObserver(observe).observe(document.body,{attributes:true,attributeFilter:['data-page']});observe();window.observe94=observe
 }
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot94);else boot94();
let auditStatus={state:'idle',total:0,checked:0,live:0,quarantined:0};
let activityTimer12;
function publishActivity112(text) {
 const badge=$('soraActivity');
 if(!badge)return;
 clearTimeout(activityTimer12);
 badge.hidden=!text;
 badge.textContent=text;
 if(text)activityTimer12=setTimeout(()=>{badge.hidden=true},3200);
}
function auditBreakdown18(details){
 const fields=[['fast','خلال ثانية'],['otherLive','أكثر من ثانية'],['timeout','انتهت المهلة'],['auth','يتطلب تسجيل دخول'],['unexpected','رد غير متوقع'],['network','فشل الاتصال'],['offline','انقطع الإنترنت'],['other','غير محدد']];
 return fields.filter(([k])=>Number.isInteger(details?.[k])&&details[k]>0).map(([k,name])=>name+' · '+details[k]);
}
window.soraProxyAuditUpdate=(state,total,checked,live,quarantined,mode="",details={})=>{
 const previous=auditStatus.state;
 auditStatus={state,total,checked,live,quarantined,mode,details};
 if(state==='finished'&&previous!=='finished')publishActivity112('اكتمل فحص البروكسيات · استجاب '+live+' من '+checked);
 if(state==='paused'&&previous!=='paused')publishActivity112('توقّف الفحص في الخلفية');
 document.dispatchEvent(new Event('sora-audit-state'));
};
function proxyAuditControls(parent){
 const make=(tag,value)=>node(tag,'',value);
 const card=node('div','sora-settings-card');
 const start=make('button','فحص سريع'),full=make('button','فحص ذكي'),cancel=make('button','إيقاف');
 const status=make('p',''), counts=make('p','');
 const detail=make('details',''),summary18=make('summary','تفاصيل الفحص'),breakdown=make('div','');
 detail.append(summary18,breakdown);
 const meter=make('progress','');meter.className='audit14';meter.setAttribute('aria-label','تقدم الفحص');
 status.setAttribute('role','status');
 function post(action){
  try{window.webkit.messageHandlers.soraProxyAudit.postMessage({action})}
  catch{status.textContent='فحص البروكسيات متاح في تطبيق الآيفون'}
 }
 start.onclick=()=>post('quick');
 full.onclick=()=>post('start');
 cancel.onclick=()=>post('cancel');
 function render(){
  if(!card.isConnected){document.removeEventListener('sora-audit-state',render);return}
  const {state,total,checked,live,quarantined}=auditStatus;
  const busy=state==='loading'||state==='running';
  start.disabled=full.disabled=busy;
  cancel.hidden=!busy;
  meter.hidden=!busy;
  if(total){meter.max=total;meter.value=checked}else meter.removeAttribute('value');
  status.textContent=({
   idle:'',loading:'جارٍ تحديث القوائم…',running:'جارٍ الفحص… '+checked+' / '+total,
   finished:'اكتمل الفحص',cancelled:'تم إيقاف الفحص',
   paused:'توقّف مؤقتًا في الخلفية.',
   unsupported:'الفحص يحتاج iOS 17 أو أحدث'
  })[state]||'';
  if(busy&&auditStatus.mode)status.textContent+=' · '+auditStatus.mode;
  if(state==='finished'&&live)status.textContent='اكتمل اختبار الاتصال · يبدأ اختبار الموقع عند فتحه';
  if(state==='finished'&&!live)status.textContent=checked?'لم يجتز أي خادم الاختبار':'لا توجد عناوين متاحة';
  const reasons=auditBreakdown18(auditStatus.details);
  const verified=auditStatus.details?.playback19;
  if(Number.isFinite(verified))status.textContent+=(status.textContent?' · ':'')+'نجح التشغيل عبر '+verified+' من الاتصالات خلال ٢٤ ساعة';
  detail.hidden=!reasons.length||!checked;
  breakdown.replaceChildren(...reasons.map(value=>make('p',value)));
  counts.textContent=busy||state==='finished'||state==='paused'?'استجاب '+live+' من '+checked+' · لم يجتز الفحص '+Math.max(0,checked-live)+(quarantined?' · مستبعد '+quarantined:''):'';
 }
 card.append(make('h3','فحص البروكسيات'),node('p','setting-note12','الفحص السريع يختبر حتى ٩٦ خادمًا. الفحص الذكي يختبر حتى ٦٠٠ عنوان ويتوقف عن بدء طلبات جديدة بعد ١٢ استجابة.'),start,full,cancel,meter,status,counts,detail);parent.append(card);
 document.addEventListener('sora-audit-state',render);render();post('status');
 const manual=make('details',''),summary=make('summary','بروكسياتي'),list=make('div','');
 const address=make('input','');address.placeholder='socks5://203.0.113.1:1080';address.dir='ltr';
 address.setAttribute('aria-label','عنوان البروكسي');
 const add=make('button','إضافة');const feedback=make('p','');feedback.setAttribute('role','status');
 const send=(action,value='')=>{
  try{window.webkit.messageHandlers.soraProxyAudit.postMessage({action,value})}
  catch{feedback.textContent='تتوفر البروكسيات داخل تطبيق سورا'}
 };
 add.onclick=()=>send('manualAdd',address.value.trim());
 manual.append(summary,address,add,feedback,list);card.append(manual);
 window.soraManualProxies=(values,message)=>{
  if(!card.isConnected)return;
  if(message==='تمت الإضافة')address.value='';
  feedback.textContent=message;
  list.replaceChildren(...values.map(value=>{
   const row=node('div','sora-manual-proxy');
   const label=make('code',value);label.dir='ltr';
   const remove=make('button','إزالة');remove.onclick=()=>send('manualRemove',value);
   row.append(label,remove);return row;
  }));
 };
 send('manualList');
}
const feedList94=[["SOCKS5", "monosans", "https://raw.githubusercontent.com/monosans/proxy-list/main/proxies/socks5.txt"], ["SOCKS5", "proxmint", "https://raw.githubusercontent.com/proxmint/free-proxy-list/main/proxies/socks5.txt"], ["SOCKS5", "Dahono-com", "https://raw.githubusercontent.com/Dahono-com/free-proxy-list/main/proxies/socks5.txt"], ["HTTP", "monosans", "https://raw.githubusercontent.com/monosans/proxy-list/main/proxies/http.txt"], ["HTTP", "proxmint", "https://raw.githubusercontent.com/proxmint/free-proxy-list/main/proxies/http.txt"], ["HTTP", "Dahono-com", "https://raw.githubusercontent.com/Dahono-com/free-proxy-list/main/proxies/http.txt"], ["SOCKS5", "TheSpeedX", "https://raw.githubusercontent.com/TheSpeedX/PROXY-List/master/socks5.txt"], ["HTTP", "TheSpeedX", "https://raw.githubusercontent.com/TheSpeedX/PROXY-List/master/http.txt"], ["SOCKS5", "hookzof", "https://raw.githubusercontent.com/hookzof/socks5_list/master/proxy.txt"], ["SOCKS5", "roosterkid", "https://raw.githubusercontent.com/roosterkid/openproxylist/main/SOCKS5_RAW.txt"], ["HTTP", "roosterkid", "https://raw.githubusercontent.com/roosterkid/openproxylist/main/HTTPS_RAW.txt"], ["SOCKS5", "officialputuid", "https://raw.githubusercontent.com/officialputuid/KangProxy/KangProxy/socks5/socks5.txt"], ["HTTP", "officialputuid", "https://raw.githubusercontent.com/officialputuid/KangProxy/KangProxy/https/https.txt"], ["SOCKS5", "ALIILAPRO", "https://raw.githubusercontent.com/ALIILAPRO/Proxy/main/socks5.txt"], ["HTTP", "ALIILAPRO", "https://raw.githubusercontent.com/ALIILAPRO/Proxy/main/http.txt"], ["SOCKS5", "proxyscrape", "https://cdn.jsdelivr.net/gh/proxyscrape/free-proxy-list@main/proxies/protocols/socks5/data.txt"], ["HTTP", "proxyscrape", "https://cdn.jsdelivr.net/gh/proxyscrape/free-proxy-list@main/proxies/protocols/http/data.txt"], ["SOCKS5", "proxifly", "https://cdn.jsdelivr.net/gh/proxifly/free-proxy-list@main/proxies/protocols/socks5/data.txt"], ["HTTP", "proxifly", "https://cdn.jsdelivr.net/gh/proxifly/free-proxy-list@main/proxies/protocols/http/data.txt"], ["SOCKS5", "FusionProxies", "https://raw.githubusercontent.com/FusionProxies/free-proxy-list/main/proxies/socks5.txt"], ["HTTP", "FusionProxies", "https://raw.githubusercontent.com/FusionProxies/free-proxy-list/main/proxies/http.txt"], ["SOCKS5", "maximilianfeix", "https://raw.githubusercontent.com/maximilianfeix/free-proxy-list/main/socks5.txt"], ["HTTP", "maximilianfeix", "https://raw.githubusercontent.com/maximilianfeix/free-proxy-list/main/http.txt"], ["SOCKS5", "databay-labs", "https://raw.githubusercontent.com/databay-labs/free-proxy-list/master/socks5.txt"], ["HTTP", "databay-labs", "https://raw.githubusercontent.com/databay-labs/free-proxy-list/master/http.txt"], ["SOCKS5", "proxio-io", "https://raw.githubusercontent.com/proxio-io/proxy-list/main/socks5.txt"], ["HTTP", "proxio-io", "https://raw.githubusercontent.com/proxio-io/proxy-list/main/http.txt"], ["SOCKS5", "proxy-free", "https://raw.githubusercontent.com/proxy-free/free-proxy-list/main/socks5.txt"], ["HTTP", "proxy-free", "https://raw.githubusercontent.com/proxy-free/free-proxy-list/main/http.txt"], ["SOCKS5", "hproxy-com", "https://raw.githubusercontent.com/hproxy-com/free-proxy-list/main/socks5.txt"], ["HTTP", "hproxy-com", "https://raw.githubusercontent.com/hproxy-com/free-proxy-list/main/http.txt"], ["SOCKS5", "jetkai", "https://raw.githubusercontent.com/jetkai/proxy-list/main/online-proxies/txt/proxies-socks5.txt"], ["HTTP", "jetkai", "https://raw.githubusercontent.com/jetkai/proxy-list/main/online-proxies/txt/proxies-http.txt"], ["SOCKS5", "ProxyScrape API", "https://api.proxyscrape.com/v4/free-proxy-list/get?request=display_proxies&proxy_format=protocolipport&format=text&protocol=socks5"], ["HTTP", "ProxyScrape API", "https://api.proxyscrape.com/v4/free-proxy-list/get?request=display_proxies&proxy_format=protocolipport&format=text&protocol=http"]];
function feeds94(parent){
 const box=node('div','sora-settings-card'),title=node('h3','','تحديث قوائم البروكسي'),hint=node('p','setting-note12','تُقارن أول ١٠٠٠ عنوان من كل قائمة بآخر تحديث ناجح.'),start=node('button','','فحص وتحديث القوائم'),auto=node('button'),out=node('p'),list=node('div');
 const savedPrefs=read('sora.feedPrefs94',{skip:[],auto:true}),prefs={skip:Array.isArray(savedPrefs?.skip)?savedPrefs.skip.filter(Number.isInteger):[],auto:savedPrefs?.auto!==false,last:Number(savedPrefs?.last)||0},rawStats=read('sora.feedStats94',{}),stats=rawStats&&typeof rawStats==='object'&&!Array.isArray(rawStats)?rawStats:{};let ctrl;
 box.append(title,hint,start,auto,out,list);parent.append(box);
 function draw(){
 auto.textContent='فحص يومي عند فتح الصفحة · '+(prefs.auto?'مفعّل':'متوقف');list.replaceChildren();
 for(const kind of ['SOCKS5','HTTP']){
 const section=node('details'),keys=feedList94.map((v,i)=>i).filter(i=>feedList94[i][0]===kind);
 section.append(node('summary','',kind+' · '+keys.length+' قائمة'));list.append(section);
 for(const i of keys){const [,name,url]=feedList94[i],row=node('details'),s=stats[i],off=prefs.skip.includes(i);
 const label=off?'مستبعد':!s?'لم يُفحص':s.error?'تعذر التحديث':s.count+' عنوانًا';
 row.append(node('summary','',name+' · '+label),node('p','',url));
 if(s){row.append(node('p','',new Date(s.time).toLocaleString('ar-SA')+(s.error?' · لم تُحذف آخر نتيجة سليمة':s.added==null?' · أول فحص':' · جديد '+s.added+' · اختفى '+s.lost)));if(s.sample?.length){const ex=node('p','',s.sample.join('  ·  '));ex.dir='ltr';row.append(ex)}}
 const toggle=node('button','',off?'إعادة للفحص':'استبعاد من الفحص');toggle.disabled=!!ctrl;toggle.onclick=()=>{prefs.skip=off?prefs.skip.filter(k=>k!==i):prefs.skip.concat(i);save('sora.feedPrefs94',prefs);draw()};row.append(toggle);section.append(row)
 }}
 }
 auto.onclick=()=>{prefs.auto=!prefs.auto;save('sora.feedPrefs94',prefs);draw()};
 start.onclick=async()=>{
 if(ctrl){ctrl.abort();return}
 ctrl=new AbortController();const active=feedList94.map((v,i)=>i).filter(i=>!prefs.skip.includes(i));let done=0,ok=0;
 start.textContent='إيقاف الفحص';draw();out.textContent='جارٍ الفحص…';
 await pool94(active,3,async i=>{
 if(ctrl.signal.aborted)return;
 const prev=stats[i]||{};
 try{
 const body=await get94(feedList94[i][2],ctrl.signal,3000000,14500),set=new Set();
 for(const l of body.split(/\r?\n/)){const m=l.trim().match(/^(?:(?:socks5|https?):\/\/)?(\d{1,3}(?:\.\d{1,3}){3}):(\d{1,5})$/i);if(!m||+m[2]<1||+m[2]>65535)continue;
 const [a,b,c,d]=m[1].split('.').map(Number);if(a>=224||[0,10,127].includes(a)||Math.max(b,c,d)>255||a===169&&b===254||a===172&&b>=16&&b<=31||a===192&&b===168||a===100&&b>=64&&b<=127)continue;
 set.add(m[1]+':'+m[2])}
 if(!set.size)throw Error();const ids=Array.from(set).slice(0,1000),before=new Set(prev.ids||[]);
 stats[i]={count:set.size,time:Date.now(),ids,added:prev.ids?ids.filter(x=>!before.has(x)).length:null,lost:prev.ids?prev.ids.filter(x=>!set.has(x)).length:null,sample:ids.slice(0,6)};ok++
 }catch{if(!ctrl.signal.aborted)stats[i]={...prev,error:true,time:Date.now()}}
 if(!ctrl.signal.aborted)out.textContent='فُحصت '+(++done)+' من '+active.length+' · سليمة الصيغة '+ok
 });
 out.textContent=(ctrl.signal.aborted?'توقف الفحص':'اكتمل الفحص')+' · '+ok+' من '+done+' قوائم قابلة للقراءة';
 if(ok&&!ctrl.signal.aborted)prefs.last=Date.now();save('sora.feedPrefs94',prefs);try{localStorage.setItem('sora.feedStats94',JSON.stringify(stats))}catch{out.textContent+=' لم تتوفر مساحة لحفظ المقارنة.'}
 if(!ctrl.signal.aborted&&!box.getClientRects().length)publishActivity112('اكتمل الفحص · '+ok+' من '+done+' قوائم');
 ctrl=null;start.textContent='فحص وتحديث القوائم';draw()
 };
 draw();if(prefs.auto&&Date.now()-(prefs.last||0)>86400000)setTimeout(()=>{if(box.isConnected&&!ctrl)start.click()},350)
}
function shield94(parent,last,field,mode){
 const button=node('button','','مطابقة آخر نافذة مع HaGeZi Pop-Up Ads'),note=node('p','','تنزيل قائمة الحظر ومقارنتها محليًا دون إرسال رابط النافذة. راجع النتيجة قبل إضافة الحظر.');
 parent.append(button,note);
 button.onclick=async()=>{let host;try{host=new URL('https://'+last()).hostname}catch{note.textContent='لا توجد نافذة محفوظة للفحص.';return}
 button.disabled=true;note.textContent='جارٍ تنزيل القائمة…';
 try{const data=await get94('https://raw.githubusercontent.com/hagezi/dns-blocklists/main/wildcard/popupads-onlydomains.txt',null,6500000,15000),set=new Set(data.toLowerCase().split(/\s+/));if(set.size<1000)throw Error();
 const names=host.split('.');let hit=false;while(names.length>1){if(set.has(names.join('.'))){hit=true;break}names.shift()}
 if(hit){field.value='https://'+host;mode.value='domain';note.textContent='تمت المطابقة مع '+host+' · راجع النطاق ثم اضغط إضافة للحظر.'}else note.textContent='لم يظهر النطاق في القائمة. لم تتغير قواعد الحظر.'
 }catch{note.textContent='تعذر تحميل القائمة. بقيت الحماية الحالية مفعّلة.'}finally{button.disabled=false}}
}
