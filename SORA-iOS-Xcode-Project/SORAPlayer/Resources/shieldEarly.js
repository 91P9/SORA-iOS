(()=>{'use strict';
if(!/^https?:$/.test(location.protocol)||window.__soraEarlyShield86)return;
window.__soraEarlyShield86=true;
const adHosts=new Set(["popads.io","onclickalgo.com","pushads.io","adsterra.net","popunderjs.net","2mdn.net","a-ads.com","a.mgid.com","ad-delivery.net","ad-maven.com","ad.doubleclick.net","adcash.com","adcolony.com","adexchangeclear.com","adform.net","adinplay.com","adition.com","adkernel.com","admaven.com","adnetworkperformance.com","adnium.com","adnxs.com","adorika.net","adpushup.com","adroll.com","ads.exoclick.com","ads.pubmatic.com","ads.tremorhub.com","ads.yahoo.com","adsafeprotected.com","adsco.re","adskeeper.co.uk","adsmoloco.com","adspop.me","adsrvr.org","adsterra.com","adsterra.network","adtng.com","advertising.com","adxadserv.com","applovin.com","applvn.com","bidvertiser.com","cdn.taboola.com","chartboost.com","clickadu.com","clickaine.com","clicktripz.com","cpmstar.com","criteo.com","directadvert.ru","doubleclick.net","exoclick.com","exosrv.com","googleads.g.doubleclick.net","googleadservices.com","googlesyndication.com","googletagservices.com","highcpmrevenuegate.com","hilltopads.com","inmobi.com","ironsrc.com","juicyads.com","media.net","mgid.com","magsrv.com","monetag.com","monetagcdn.com","onclck.net","onclckads.net","onclicka.com","onclickads.net","onclickmega.com","onetag-sys.com","openx.net","outbrain.com","pagead2.googlesyndication.com","popads.net","popcash.net","popunder.net","popunderjs.com","propellerads.com","pubmatic.com","pushground.com","quantserve.com","richads.com","rubiconproject.com","s.adroll.com","serving-sys.com","smartadserver.com","static.ads-twitter.com","taboola.com","trafficjunky.net","trafficstars.com","unityads.unity3d.com","vungle.com","yllix.com","zdtag.com","zeropark.com"]);
const adHost=(s)=>{try{const h=new URL(s,location.href).hostname.toLowerCase();if(adHosts.has(h))return true;for(const d of adHosts)if(h.endsWith('.'+d))return true}catch{}return false};
const suspicious=(s)=>{try{const u=new URL(s,location.href);return /^https?:$/.test(u.protocol)&&u.hostname!==location.hostname&&/(?:^|\/)(?:vpn-offer|vpn-subscribe|adredirect|popunder|popunder-redirect|clickunder|push-subscribe-offer)(?:[\/.-]|$)/i.test(u.pathname)}catch{return false}};
const originalOpen=window.open;
function reportPopup(url){try{const u=new URL(url,location.href);if(/^https?:$/.test(u.protocol))window.webkit.messageHandlers.soraPopup.postMessage(u.href)}catch{}}
window.open=function(url,...args){if(url&&(adHost(url)||suspicious(url))){reportPopup(url);return null}return originalOpen.call(this,url,...args)};
document.addEventListener('click',e=>{const link=e.target?.closest?.('a[href]');if(link&&(adHost(link.href)||suspicious(link.href))){reportPopup(link.href);e.preventDefault();e.stopImmediatePropagation()}},true);
// Hide only recognizable ad slots, without touching generic modal dialogs or players.
const selectors='ins.adsbygoogle,[data-ad-client^="ca-pub-"][data-ad-slot],iframe[src*="googlesyndication.com/pagead/"],iframe[src*="ads.pubmatic.com/"],[id^="google_ads_iframe"],[id^="div-gpt-ad"],iframe[src*="doubleclick.net"],iframe[src*="adsterra.com"],[data-ad-format][data-ad-slot],iframe[src*="/adserver/adframe"],ins[data-ad-client^="ca-pub-"],iframe[src*="/popunder-redirect/"]';
function style(){const target=document.head||document.documentElement;if(!target||document.getElementById('sora-early-shield'))return;const node=document.createElement('style');node.id='sora-early-shield';node.textContent=selectors+'{display:none!important;visibility:hidden!important}';target.append(node)}
style();if(!document.getElementById('sora-early-shield'))document.addEventListener('DOMContentLoaded',style,{once:true});
})();

// Guard SORA's own seek gesture before the player receives a stale pointerup.
// No site controls, network requests, storage or video sources are modified.
(()=>{
 'use strict';
 if(!/^https?:$/.test(location.protocol)||typeof window.addEventListener!=='function'||typeof PointerEvent!=='function')return;
 let active=null,settle=0;
 const player=()=>document.getElementById('sora55-player');
 function clear(){
  if(!active)return;
  active.video.removeEventListener('emptied',cancel);
  active=null;
 }
 function cancel(){
  if(!active)return;
  const {bar,id}=active;
  clear();
  if(bar.classList.contains('active')){
   bar.dispatchEvent(new PointerEvent('pointercancel',{pointerId:id}));
  }
  try{if(bar.hasPointerCapture(id))bar.releasePointerCapture(id)}catch{}
 }
 function reflow(){
  const video=player()?.__soraVideo;
  if(video?.isConnected&&!document.hidden)video.dispatchEvent(new Event('resize'));
 }
 function rotate(){
  cancel();clearTimeout(settle);
  if(!player()?.__soraVideo||document.hidden)return;
  reflow();settle=setTimeout(reflow,280);
 }
 window.addEventListener('pointerdown',e=>{
  const host=player(),video=host?.__soraVideo;
  if(!video||!e.composedPath().includes(host))return;
  const bar=host.shadowRoot?.querySelector('.seek');
  if(!bar||!e.composedPath().includes(bar)||bar.getAttribute('aria-disabled')==='true')return;
  if(active?.bar===bar&&bar.classList.contains('active'))return;
  cancel();
  active={bar,video,id:e.pointerId,source:video.currentSrc};
  video.addEventListener('emptied',cancel);
 },true);
 window.addEventListener('pointerup',e=>{
  if(!active||active.id!==e.pointerId)return;
  const {video,source,bar}=active;
  if(document.hidden||video.currentSrc!==source||!video.isConnected||
     !e.composedPath().includes(bar)||!Number.isFinite(e.clientX)||!bar.getBoundingClientRect().width)cancel();
  else clear();
 },true);
 for(const type of ['pointercancel','lostpointercapture']){
  window.addEventListener(type,e=>{if(active?.id===e.pointerId)clear()},true);
 }
 window.addEventListener('orientationchange',rotate);
 document.addEventListener('fullscreenchange',rotate);
 document.addEventListener('visibilitychange',rotate);
 window.addEventListener('pagehide',()=>{clearTimeout(settle);cancel()});
})();
