/* Shared player appearance for the live overlay and Studio. */
window.soraPlayerUI112 = (() => {
 const labels = { settings:'السرعة والصوت', quality:'جودة الفيديو', cc:'الترجمة', mode:'اختيار المشغّل' };
 const style = `
 .sora-player-menu{box-sizing:border-box;direction:rtl;color:#fff;text-align:start;font:500 14px system-ui;
  border:1px solid #ffffff38;border-radius:17px;background:linear-gradient(140deg,#24242de8,#14141af5);
  -webkit-backdrop-filter:blur(22px) saturate(1.25);backdrop-filter:blur(22px) saturate(1.25);
  padding:4px;box-shadow:0 10px 28px #0007;overflow:auto;overscroll-behavior:contain}
 .sora-player-menu[hidden]{display:none!important}
 .sora-player-menu .sora-player-row{box-sizing:border-box;width:100%;min-height:40px;color:#fff;font:inherit;
  border:0;border-radius:12px;background:transparent;display:flex;align-items:center;justify-content:space-between;
  padding:6px 10px;gap:10px;text-align:start;cursor:pointer;touch-action:manipulation}
 .sora-player-row + .sora-player-row{border-top:1px solid #ffffff12}
 .sora-player-menu .sora-player-row:is(:active,[aria-pressed="true"]){background:#ffffff20}
 .sora-player-row small{color:#e2cfb7;font:500 12px system-ui;flex:none}
 .sora-player-menu-head{display:flex;align-items:center;justify-content:space-between;gap:5px;padding:1px 7px;color:#f1dbc2;font-size:12px}
 .sora-player-menu-head button{width:40px;min-height:37px;border:0;border-radius:10px;color:#fff;background:transparent;font:600 18px system-ui}
 .sora-player-menu label{min-height:39px;padding:5px 8px;display:flex;justify-content:space-between;align-items:center;gap:6px}
 .sora-player-menu select{font:inherit;color:#fff;background:#303039;border:1px solid #ffffff28;border-radius:8px;padding:5px}
 .sora-player-menu>small{display:block;color:#ded9d2;padding:7px 9px;font-size:12px}
 .sora-player-menu.sora-player-enter{animation:sora-player-enter .21s cubic-bezier(.16,.88,.32,1) both}
 @keyframes sora-player-enter{from{opacity:0;transform:translateY(5px) scale(.965)}to{opacity:1;transform:translateY(0) scale(1)}}
 @media(prefers-reduced-motion:reduce){.sora-player-menu.sora-player-enter{animation:none}}
 `;
 function addStyles(root) {
  const css=document.createElement('style');
  css.textContent=style;
  root.append(css);
 }
 function row(label, callback, value='') {
  const button=document.createElement('button');
  button.type='button';
  button.className='sora-player-row';
  const text=document.createElement('span');
  text.textContent=label;
  button.append(text);
  if(value) {
   const detail=document.createElement('small');
   detail.textContent=value;
   button.append(detail);
  }
  button.addEventListener('click',event=>{event.stopPropagation();callback?.()});
  return button;
 }
 function heading(title, action, back=false) {
  const header=document.createElement('div');
  header.className='sora-player-menu-head';
  const name=document.createElement('strong');
  name.textContent=title;
  const button=document.createElement('button');
  button.type='button';button.textContent=back?'›':'×';
  button.setAttribute('aria-label',back?'رجوع':'إغلاق');
  button.addEventListener('click',event=>{event.stopPropagation();action()});
  header.append(name,button);
  return header;
 }
 const layoutModes=['inlinePortrait','inlineLandscape','fullPortrait','fullLandscape'];
 const legacyItems=[
  ['panel',50,50,216,88],['back',27,44,42,42],['play',50,44,54,54],['forward',73,44,42,42],
  ['subtitle',50,68,186,22],['seek',50,86,270,10],['elapsed',12,94,48,19],['remaining',88,94,48,19],
  ['more',76,74,34,34],['expand',92,74,34,34],['mute',91,10,34,34],['pip',73,10,34,34],['airplay',58,10,34,34]
 ];
 const builtInItems=[
  ['panel',50,50,216,88],['back',26,43,46,46],['play',50,43,58,58],['forward',74,43,46,46],
  ['subtitle',50,70,220,18],['seek',50,88,221,12],['elapsed',11,88,54,20],['remaining',89,88,54,20],
  ['more',89,69,40,34],['expand',75,69,40,34],
  ['mute',91,13,40,34],['pip',63,13,40,34],['airplay',77,13,40,34]
 ];
 const controlLabels={
  back:'تأخير ١٠ ثوانٍ',play:'تشغيل وإيقاف',forward:'تقديم ١٠ ثوانٍ',subtitle:'موضع الترجمة',
  seek:'شريط التقدّم',elapsed:'الوقت المنقضي',remaining:'الوقت المتبقي',cc:'الترجمة',
  more:'خيارات المشغّل',expand:'ملء الشاشة',mute:'الصوت',pip:'صورة داخل صورة',airplay:'AirPlay',lock:'تثبيت سرعة 2×',panel:'موضع القائمة'
 };
 const required=new Set(['back','play','forward','subtitle','seek','more','mute']);
 const fullPortraitY={mute:11,airplay:11,pip:11,more:80,seek:91,elapsed:91,remaining:91};
 const fromRow=([id,x,y,w,h],mode)=>({id,x:mode.startsWith('full')?({pip:25,airplay:39}[id]??x):x,y:mode==='fullPortrait'?(fullPortraitY[id]??y):y,w,h});
 function defaultLayout(){
  return {layoutVersion:130,glass:58,ink19:'#ffffff',shade19:'#090910df',modes:Object.fromEntries(layoutModes.map(mode=>[mode,builtInItems.filter(([id])=>id!=='expand'||!mode.startsWith('full')).map(item=>fromRow(item,mode))]))};
 }
 function normalizeLayout(saved){
  const layout=defaultLayout();
  if(!saved?.modes)return layout;
  layout.glass=Number.isFinite(saved.glass)?Math.max(0,Math.min(100,saved.glass)):layout.glass;
  layout.popup94=!!saved.popup94;
  if(['#ffffff','#ffea87','#b3efff'].includes(saved.ink19))layout.ink19=saved.ink19;
  if(['#090910df','#09091078','transparent'].includes(saved.shade19))layout.shade19=saved.shade19;
  for(const mode of layoutModes){
   if(!Array.isArray(saved.modes[mode]))continue;
   const defaults=layout.modes[mode];
   const savedItems=new Map(saved.modes[mode].filter(item=>item?.id).map(item=>[item.id,item]));
   layout.modes[mode]=defaults.filter(item=>required.has(item.id)||item.id==='panel'||savedItems.has(item.id)).map(fallback=>{
    const item=savedItems.get(fallback.id);
    if(item&&(saved.layoutVersion||0)<130){
     const portrait=mode==='fullPortrait';
     const prev={seek:[50,portrait?85:84,360,14],elapsed:[11,portrait?89:94,54,17],remaining:[89,portrait?89:94,54,17],more:[89,portrait?77:69,40,34],pip:[63,portrait?11:13,40,34],airplay:[77,portrait?11:13,40,34]}[item.id];
     if(prev&&prev.every((v,i)=>item[['x','y','w','h'][i]]===v))return fallback;
    }
    if(!item)return fallback;
    const legacy=legacyItems.find(([id])=>id===item.id);
    const updated={id:item.id};
    if(item.id==='seek'&&Number.isFinite(item.span18))updated.span18=Math.min(92,Math.max(20,item.span18));
    for(const [index,key] of ['x','y','w','h'].entries()){
     const value=item[key];
     const prevDefault=legacy?.[index+1]===value||key==='y'&&({
      seek:84,elapsed:94,remaining:94,cc:69,more:69,mute:13,pip:13,airplay:13
     })[item.id]===value||key==='x'&&item.id==='more'&&value===77;
     updated[key]=!Number.isFinite(value)||((saved.layoutVersion||0)<123&&prevDefault)?fallback[key]:value;
    }
    return updated;
   });
  }
  return layout;
 }
 function glassAlpha(glass){
  return (.86-Math.max(0,Math.min(100,Number(glass)||0))*.0033).toFixed(2);
 }
 function markControl(node,id){
  node.dataset.soraControl=id;
  if(!['elapsed','remaining','seek','subtitle','panel'].includes(id))node.dataset.soraButton='';
  return node;
 }
 function controlStyle(root){
  const css=document.createElement('style');
  css.textContent=`
   .sora-video-shade{position:absolute;inset:0;pointer-events:none;
    background:linear-gradient(180deg,#050712ce,transparent 33%,transparent 50%,#050712ed);z-index:0}
   [data-sora-control]{color:#fff;font:600 12px system-ui;box-sizing:border-box;}
   [data-sora-control][data-sora-button]:not([hidden]){
    display:grid;place-items:center;border-radius:100px;border:1px solid #ffffff59;
    background:rgb(12 14 20 / var(--sora-control-alpha,.67));box-shadow:inset 0 1px #ffffff29,0 2px 7px #0006;
    -webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);
    color:#fff;touch-action:manipulation;padding:0;transition:background-color .15s,border-color .15s,scale .18s cubic-bezier(.22,1.5,.5,1);
   }
   [data-sora-control][data-sora-button]:is([data-sora-control="back"],[data-sora-control="forward"]){
    background:linear-gradient(145deg,#ffffff25,#10182727),rgb(9 14 26 / var(--sora-control-alpha,.6));border-color:#ffffff40;
    box-shadow:inset 0 1px #ffffff28,0 2px 8px #0003;backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);
    filter:drop-shadow(0 1px 3px #000);
   }
   [data-sora-control][data-sora-button]:is(:active,[aria-pressed="true"]){background:#334763e0;border-color:#f0f6ffb0}
   [data-sora-control][data-sora-button] svg{display:block;height:70%;width:70%;max-height:36px;max-width:36px;pointer-events:none}
   [data-sora-control="play"] svg{max-width:30px!important;max-height:30px!important}
   [data-sora-control]:is([data-sora-control="elapsed"],[data-sora-control="remaining"]){
    background:#090b11a6;text-shadow:0 1px 3px #000;border-radius:10px;display:grid;place-items:center;
    font-size:11px;font-variant-numeric:tabular-nums;white-space:nowrap;direction:ltr
   }
   [data-sora-control="subtitle"]{display:grid;place-items:end center;line-height:1.22;text-align:center}
   [data-sora-control="subtitle"]>span{background:#070911d9;padding:2px 7px;border-radius:5px;max-width:100%;white-space:normal}
   [data-sora-control][data-sora-button]:active{scale:1.12}
   @media(prefers-reduced-transparency:reduce){[data-sora-control][data-sora-button]{background:#192131!important;backdrop-filter:none!important}}
   :host([data-island]) .sora-video-shade{opacity:.55}
   @media(prefers-reduced-motion:reduce){[data-sora-control]{transition:none!important}}
  `;
  root.append(css);
 }
 function icon(kind){
  const paths={
   cc:'M4 5H20V19H4Z M10 9H8V15H10 M16 9H14V15H16',
   expand:'M3 9V3H9 M15 3H21V9 M21 15V21H15 M9 21H3V15',
   collapse:'M9 3V9H3 M15 3V9H21 M15 21V15H21 M9 21V15H3',
   mute:'M4 10H8L14 5V19L8 14H4Z M17 9Q21 12 17 15 M19 6Q25 12 19 18',
   muted:'M4 10H8L14 5V19L8 14H4Z M17 9L22 15 M22 9L17 15',
   pip:'M3 5H21V19H3Z M12 12H21V19H12Z',
   airplay:'M7 17H3V4H21V17H17 M12 13L18 20H6Z',
   lock:'M6 10H18V20H6Z M9 10V7A3 3 0 0 1 15 7V10',
   close:'M6 6L18 18 M18 6L6 18'
  };
  if(['back','forward','play','pause'].includes(kind))return transportGlyph(kind);
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');
  if(kind==='more'){
   for(const x of [5,12,19]){
    const point=document.createElementNS(svg.namespaceURI,'circle');
    point.setAttribute('cx',x);point.setAttribute('cy','12');point.setAttribute('r','1.8');
    point.setAttribute('fill','currentColor');svg.append(point);
   }
  }else{
   const path=document.createElementNS(svg.namespaceURI,'path');
   path.setAttribute('d',paths[kind]||'');path.setAttribute('fill','none');path.setAttribute('stroke','currentColor');
   path.setAttribute('stroke-width','1.65');path.setAttribute('stroke-linejoin','round');path.setAttribute('stroke-linecap','round');svg.append(path);
  }
  return svg;
 }
 function transportGlyph(kind){const NS="http://www.w3.org/2000/svg";const svg=document.createElementNS(NS,'svg');svg.setAttribute('viewBox','0 0 40 40');svg.setAttribute('width',kind==='play'||kind==='pause'?'20':'22');svg.setAttribute('height',kind==='play'||kind==='pause'?'20':'22');svg.setAttribute('aria-hidden','true');const path=(d,fill='none',stroke='white',w=2.5)=>{const el=document.createElementNS(NS,'path');for(const [k,v] of Object.entries({d,fill,stroke,'stroke-width':w,'stroke-linecap':'round','stroke-linejoin':'round'}))el.setAttribute(k,v);svg.append(el)};if(kind==='play'){path('M13 7 L32 20 L13 33 Z','white','none');}else if(kind==='pause'){path('M15 8V32 M25 8V32','none','white',5)}else{const back=kind==='back';path(back?'M10 10 A14 14 0 1 1 7 25 M10 3 L10 10 L17 10':'M30 10 A14 14 0 1 0 33 25 M30 3 L30 10 L23 10');const t=document.createElementNS(NS,'text');t.setAttribute('x','20');t.setAttribute('y','26');t.setAttribute('fill','white');t.setAttribute('font-size','15');t.setAttribute('font-weight','600');t.setAttribute('text-anchor','middle');t.textContent='10';svg.append(t)}return svg}
 function captionSize(item,height){return Math.round(Math.max(11,Math.min(38,Number(item.h)||18,height*.13)))}
 function geometry(item,width,height,mode="",items=[]) {
  const bar=items.find(n=>n.id==="seek");
  const wide=mode.endsWith("Landscape") && !!bar;
  if(wide && item.id==="seek")item={...item,y:item.y===88?84:item.y};
  if(wide && ["elapsed","remaining"].includes(item.id)&&item.y>=bar.y-2)
   item={...item,x:item.id==="elapsed"?9:91,y:94};
  const cap=(value,low,high)=>Math.max(low,Math.min(high,value));
  const seek=item.id==='seek';
  const transport=['back','play','forward'].includes(item.id);
  const maxHeight=height*(item.id==='play' ? .25 : transport ? .22 : .18);
  const h=seek?Math.max(23,Math.min(30,Number(item.h)||9)):cap(Number(item.h)||36,6,Math.max(6,Math.min(100,maxHeight)));
  const w=cap(seek&&item.span18!=null?width*item.span18/100:seek&&wide?width*.90:seek?Math.max(40,Math.min(width-106,(width*.78-64)*(Number(item.w)||221)/221)):Number(item.w)||36,10,Math.max(10,seek?width*.92:Math.min(360,width*.95,transport?h*1.3:360)));
  return {width:w+'px',height:h+'px',
   left:cap(width*(Number(item.x)||0)/100,w/2,width-w/2)+'px',
   top:cap(height*(Number(item.y)||0)/100,h/2,height-h/2)+'px'};
 }
 // Keep the priority controls in place. For collisions, search outward for
 // the closest free touch area using the same rectangles in Studio and WebKit.
 function arrange(items,w,h,mode){
  const out={},used=[],priority=['play','back','forward','seek','more','expand','mute','airplay','pip','elapsed','remaining'];
  if(mode.startsWith('full'))used.push({x:30,y:28,w:46,h:42});
  for(const id of priority){
   const item=items.find(it=>it.id===id);
   if(!item||(id==='pip'&&!mode.startsWith('full')))continue;
   const box=geometry(item,w,h,mode,items),bw=parseFloat(box.width),bh=parseFloat(box.height);
   const x=parseFloat(box.left),y=parseFloat(box.top);
   const legal=(cx,cy)=>cx>=bw/2&&cx<=w-bw/2&&cy>=bh/2&&cy<=h-bh/2&&
     !used.some(b=>Math.abs(b.x-cx)<(bw+b.w)/2+2&&Math.abs(b.y-cy)<(bh+b.h)/2+2);
   if(!legal(x,y)){
    let found=false;
    for(let radius=4;radius<=Math.max(w,h)&&!found;radius+=4){
     for(const [dx,dy] of [[-1,0],[1,0],[0,-1],[0,1],[-1,-1],[1,-1],[-1,1],[1,1]]){
      const cx=x+dx*radius,cy=y+dy*radius;
      if(!legal(cx,cy))continue;
      box.left=cx+'px';box.top=cy+'px';found=true;break;
     }
    }
   }
   out[id]=box;used.push({x:parseFloat(box.left),y:parseFloat(box.top),w:bw,h:bh});
  }
  return out;
 }
 let menuSerial=0;
 let menuCallbacks=new Map();
 window.soraNativeMenuAction121=(serial,key)=>{
  if(serial!==String(menuSerial))return;
  const callback=menuCallbacks.get(key);
  menuCallbacks.clear();
  callback?.();
 };
 function native(anchor,items,presentation=''){
  const bridge=window.webkit?.messageHandlers?.soraMenu121;
  if(!anchor||!bridge)return false;
  const serial=String(++menuSerial);
  menuCallbacks=new Map();
  const encode=items=>items.map(({title,icon,action,selected,destructive,children})=>{
   if(children)return {title,icon,children:encode(children)};
   const id=String(menuCallbacks.size);
   menuCallbacks.set(id,action);
   return {id,title,icon,selected:!!selected,destructive:!!destructive};
  });
  const box=anchor.getBoundingClientRect();
  try{bridge.postMessage({serial,presentation,rows:encode(items),rect:{x:box.x,y:box.y,width:box.width,height:box.height}});return true}
  catch{menuCallbacks.clear();return false}
 }
 return {trackHeight:item=>Math.max(3,Math.min(16,Number(item.h||9)*.48))+'px',pictureCenter:(top,height)=>top+height/2,labels,controlLabels,required,defaultLayout,normalizeLayout,markControl,controlStyle,glassAlpha,icon,captionSize,addStyles,row,heading,geometry,arrange,native};

})();
(()=>{
'use strict';if(!/^https?:$/.test(location.protocol)||window.__sora45)return;window.__sora45=true;
const host=location.hostname.toLowerCase(),topFrame=window===window.top;
const baseDomains='doubleclick.net googlesyndication.com googleadservices.com googletagservices.com adsterra.com popads.net popcash.net propellerads.com exoclick.com exosrv.com monetag.com adnxs.com taboola.com outbrain.com hilltopads.com clickadu.com adform.net adsrvr.org smartadserver.com rubiconproject.com openx.net pubmatic.com criteo.com adroll.com ad-maven.com onclicka.com pushground.com richads.com adcash.com media.net mgid.com magsrv.com adorika.net quantserve.com zdtag.com applovin.com applvn.com unityads.unity3d.com vungle.com chartboost.com inmobi.com ironsrc.com adcolony.com adsco.re ad-delivery.net juicyads.com trafficjunky.net adsterra.network onclckads.net onclickads.net adexchangeclear.com yllix.com adtng.com adnium.com admaven.com clickaine.com highcpmrevenuegate.com monetagcdn.com popunder.net zeropark.com adnetworkperformance.com bidvertiser.com directadvert.ru clicktripz.com adsmoloco.com ad.doubleclick.net adpushup.com cpmstar.com a-ads.com trafficstars.com onetag-sys.com adinplay.com onclck.net onclickmega.com popunderjs.com adspop.me adxadserv.com advertising.com serving-sys.com adsafeprotected.com 2mdn.net adition.com adkernel.com adnium.com'.split(' ');
const profiles=[{hosts:/\bhitvweb\.org$|\bhitv\.(?:app|com|tv)$/,selectors:'[data-ad-slot],.ad-container,.ad-wrapper,.ad-modal,.ad-popup,.banner-ad,.interstitial-ad,.rewarded-ad',domains:'ads.facebook.com adservice.google.com adserver.adtech.de'} ,{hosts:/\bmovieboxph\.org$|\bmoviebox\.(?:ng|media|pro|today|app)$|\bmoviesbox\.com\.co$/,selectors:'.ad-overlay,.popup-ad,.player-ad,.ad-container,.ad-modal,.ad-popup,.adsbox,.ad-slot,.advert-banner,.advertisement-container,[id^=\"ad-wrapper\"],[data-ad-container],[data-ad-banner],.adsbygoogle,.ad-float,.floating-ads,.ads-pop,.popunder-ad,[data-testid=\"advertisement\"],[data-testid="sponsored-content"],[id^="ad-slot-"],[data-ad-id],[id^="ad-unit-"],.moviebox-ad,.moviebox-banner-ad,.video-ad-overlay' ,domains:'juicyads.com trafficjunky.net'} ,{hosts:/\bjjba\.lol$|\bgotaku\.to$|\baniclover\.cc$|\banimex\.one$/,selectors:'.ad-overlay,.player-ad,.popup-ad,.ad-container,.ad-popup',domains:'juicyads.com trafficjunky.net'}];
const profile=profiles.find(p=>p.hosts.test(host));
const movieboxSite=/(^|\.)(movieboxph\.org|moviebox\.(ng|media|pro|today|app)|moviesbox\.com\.co)$/i.test(host);

let popupDomains94=null,popupRun94=0;
async function popupUpdate94(){
 const run=++popupRun94;popupDomains94=null;
 if(!topFrame||!studioConfig()?.popup94)return;
 const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),14000);
 try{
 const res=await fetch('https://raw.githubusercontent.com/hagezi/dns-blocklists/main/wildcard/popupads-onlydomains.txt?day='+Math.floor(Date.now()/86400000),{credentials:'omit',cache:'force-cache',referrerPolicy:'no-referrer',signal:ctl.signal});
 if(!res.ok||Number(res.headers.get('content-length'))>5000000)return;
 const text=await res.text();if(run!==popupRun94||text.length>5000000||!text.includes('HaGeZi'))return;
 const domains=text.split(/\r?\n/).filter(d=>/^[a-z0-9.-]+\.[a-z]{2,}$/i.test(d));if(domains.length>1000)popupDomains94=new Set(domains)
 }catch{}finally{clearTimeout(timer)}
}
if(topFrame)setTimeout(popupUpdate94,1200);
if(topFrame&&location.hash.startsWith('#sora-find94=')){
 let q='';try{q=decodeURIComponent(location.hash.slice(13)).trim().slice(0,100);history.replaceState(history.state,'',location.pathname+location.search)}catch{}
 const search=()=>{if(!q)return;for(const f of document.forms){
 const input=f.querySelector('input[type="search"][name],input[name="q"],input[name="s"],input[name="query"],input[name="keyword"],input[name="search"]');
 if(!input||!input.name||f.method!=='get'||f.querySelector('input[type=password]'))continue;
 try{const url=new URL(f.getAttribute('action')||location.href,location.href);if(url.origin!==location.origin||url.username||url.password||/\b(logout|delete|account|payment|login|admin)\b/i.test(url.pathname))continue;
 url.searchParams.set(input.name,q);location.replace(url.href);return}catch{}
 }
 const input=document.querySelector('input[type=search],input[role=searchbox]');if(input){input.value=q;input.dispatchEvent(new Event('input',{bubbles:true}));input.focus()}
 };
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',search,{once:true});else search()
}
function popupLikelyAd(raw){
 
 try{
  const u=new URL(raw,location.href);
  if(!/^https?:$/.test(u.protocol))return true;
  if(u.hostname===location.hostname)return false;
  if(/(^|\.)(accounts\.google\.com|appleid\.apple\.com|login\.microsoftonline\.com)$/.test(u.hostname))return false;
  if(/\b(play|player|embed|watch|video|stream|auth|login|signin)\b/i.test(u.pathname))return false;
  if(/^(accounts\.|auth\.|login\.)/.test(u.hostname))return false;
  if(popupDomains94&&u.hostname.split('.').some((_,i,a)=>popupDomains94.has(a.slice(i).join('.'))))return true;
  return /(?:^|[\/_.-])(?:popunder|advertisement|adclick|adredirect|vpn-offer|vpn-subscribe)(?:[\/_.-]|$)/i.test(u.pathname)||/(?:^|[.-])(?:vpn-offer|vpnsubscribe|adredirect|popunder)(?:[.-]|$)/i.test(u.hostname);
 }catch{return false}
}
const domains=[...new Set([...baseDomains,...(profile?.domains||'').split(' ').filter(Boolean)])];
const domainSet=new Set(domains);
function bad(raw){try{const u=new URL(typeof raw==='string'?raw:raw?.url||raw,location.href),h=u.hostname.toLowerCase();return domainSet.has(h)||h.split('.').some((_,i,a)=>i>0&&domainSet.has(a.slice(i).join('.')))}catch{return false}}
const isAdElement=e=>e&&/^(SCRIPT|IFRAME|IMG|OBJECT|EMBED|LINK)$/.test(e.tagName)&&bad(e.getAttribute('src')||e.getAttribute('href')||e.getAttribute('data')||'about:blank');
// Avoid hiding ambiguous player wrappers or controls. Native WebKit blocks ad requests.
const css='ins.adsbygoogle,[id^="google_ads_iframe"],[id^="div-gpt-ad"],ins[data-ad-slot],iframe[id^="google_ads_iframe"]{display:none!important;visibility:hidden!important;}';
function installStyle(){const root=document.head||document.documentElement;if(!root)return false;if(!document.getElementById('sora45ad')){const s=document.createElement('style');s.id='sora45ad';s.textContent=css;root.appendChild(s)}if(topFrame){let m=document.querySelector('meta[name="viewport"]');if(!m){m=document.createElement('meta');m.name='viewport';root.append(m)}if(!m.content)m.content='width=device-width,initial-scale=1,viewport-fit=cover';}return true}
if(!installStyle()){const o=new MutationObserver(()=>{if(installStyle())o.disconnect()});o.observe(document,{childList:true,subtree:true})}document.addEventListener('DOMContentLoaded',installStyle,{once:true});
// Pinch eligibility belongs to the native scroll view. Do not eat a multi-touch gesture.
window.soraCompatibility19=enabled=>{
 for(const id of ['sora-early-shield','sora45ad']){
  const style=document.getElementById(id);
  if(style)style.disabled=!!enabled;
 }
};
// Native WKContentRuleList filters requests without changing site API semantics.
// Do not override fetch, XHR, DOM insertion or resource setters: players can depend on their native behavior.
let clickTime=0;document.addEventListener('pointerdown',e=>{if(e.isTrusted)clickTime=Date.now()},{capture:true,passive:true});
try{const op=window.open;window.open=function(u,...args){if(bad(u)||(Date.now()-clickTime>650&&!navigator.userActivation?.isActive)||popupLikelyAd(u))return null;if(u&&Date.now()-clickTime<650&&window===top){
 let dest;try{dest=new URL(u,location.href)}catch{return null}
 if(dest.origin===location.origin&&/\b(?:episode|watch|play|episodes|ep)\b|حلقة/i.test((()=>{try{return decodeURI(dest.pathname)}catch{return dest.pathname}})())){
  location.assign(dest.href);return window
 }
}return op.call(window,u,...args)}}catch{}
document.addEventListener('click',e=>{const a=e.target?.closest?.('a[href]');if(!a)return;if(bad(a.href)||(a.target==='_blank'&&popupLikelyAd(a.href))){e.preventDefault();e.stopImmediatePropagation()}else if(a.target==='_blank'&&!a.download&&a.origin===location.origin)a.target='_self'},true);
// Light cleanup, inspect only newly inserted nodes. No full DOM scan on every mutation.
 function cleanup(n){if(n.nodeType!==1)return;
  if(isAdElement(n)){n.remove();return}
  // Never remove a video, iframe player, account/login UI, or its ancestor.
  for(const e of n.querySelectorAll?.('iframe[src],script[src],img[src]')||[])if(isAdElement(e))e.remove();
 }
function watch(){if(!document.documentElement)return;let pending=new Set(),timer=0;function drain(){timer=0;const batch=[...pending];const roots=new Set(batch);pending.clear();for(const n of batch){if(!n.isConnected)continue;let covered=false;for(let a=n.parentElement;a;a=a.parentElement){if(roots.has(a)){covered=true;break}}if(covered)continue;cleanup(n)}}const obs=new MutationObserver(records=>{for(const r of records){if(r.type==='attributes'){if(isAdElement(r.target))r.target.remove();continue}for(const n of r.addedNodes)if(n.nodeType===1)pending.add(n)}if(pending.size&&!timer)timer=setTimeout(drain,180)});function start(){obs.observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['src']});for(const n of document.querySelectorAll('iframe[src],script[src],img[src]'))if(isAdElement(n))n.remove()}start();addEventListener('pagehide',()=>{obs.disconnect();clearTimeout(timer);timer=0;pending.clear()});addEventListener('pageshow',e=>{if(e.persisted)start()})}if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',watch,{once:true});else watch();
// SORA 5.3: preserve the site's playback attributes and fullscreen APIs.
function soraFixPage(){const root=document.documentElement;if(!root)return;installStyle();
 if(!document.getElementById('sora-caption-font-v72')){const s=document.createElement('style');s.id='sora-caption-font-v72';s.textContent='video.sora-captions-v72::cue {font-size:var(--sora-cap-size,18px)!important;line-height:1.22!important;color:var(--sora-cap-ink,#fff)!important;background-color:var(--sora-cap-shade,#090910df)!important;text-shadow:0 1px 3px #000c!important}';(document.head||root).append(s)}if(!document.getElementById('sora50fixed')){const st=document.createElement('style');st.id='sora50fixed';st.textContent='html{-webkit-text-size-adjust:100%;touch-action:pan-x pan-y pinch-zoom;overflow-x:clip;max-width:100%}body{overflow-x:clip;max-width:100%}img,video,iframe,canvas{max-width:100%}body>main,body>section{min-width:0;max-width:100%} input:not([type=range]):focus,textarea:focus,select:focus{font-size: max(16px, 1em)!important}';(document.head||root).appendChild(st)}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',soraFixPage,{once:true});else soraFixPage();
// Gesture controls on compatible inline HTML5 video. Never intercept existing buttons or scrubbers.
let g=null,pending=null,tapTimer,holdTimer,controls=null,lock=null,lockBadge=null,holdBadge=null,suppress=0;let keepControls=null;const interactedVideos=new WeakSet(),autoLandscapeTried=new WeakSet();let lastViewportResize=-Infinity;addEventListener('resize',()=>{lastViewportResize=performance.now()},{passive:true});
// 5.4: three choices. Native iPhone is a deliberate action, not automatic.
let playerChoice='sora',modeVideo=null,modeRoot=null,modeMenu=null,modeButton=null,inlineState=null;
try{const saved=localStorage.getItem('sora.playerMode.v3');const old=localStorage.getItem('sora.playerMode.v2');if(['sora','original'].includes(saved))playerChoice=saved;else if(old==='plain')playerChoice='original'}catch{}
const failedVideos=new WeakSet(),startedVideos=new WeakSet(),manualVideos=new WeakSet();
function restoreSitePlayer(v){failedVideos.add(v);if(inlineState?.v===v){clearTap();endGesture();hide();unlock();restoreInline();}if(!siteOwnsControls(v))v.controls=true;}
addEventListener('playing',e=>{const v=e.target;if(v instanceof HTMLVideoElement){startedVideos.add(v);failedVideos.delete(v);}},true);
addEventListener('emptied',e=>{const v=e.target;if(v instanceof HTMLVideoElement){startedVideos.delete(v);manualVideos.delete(v);failedVideos.delete(v);if(inlineState?.v===v){clearTap();endGesture();hide();unlock();restoreInline();}}},true);
addEventListener('error',e=>{const v=e.target;if(v instanceof HTMLVideoElement&&v.error&&v.error.code>=2)restoreSitePlayer(v)},true);
// Keep the publisher's controls and initial play gesture until actual playback succeeds.
function soraMode(v){return !failedVideos.has(v)&&playerChoice==='sora'&&!v.webkitDisplayingFullscreen&&(manualVideos.has(v)||startedVideos.has(v)||v.currentTime>.15||(!v.paused&&v.readyState>=3));}
function customMode(v){return soraMode(v)}
function restoreInline(){restoreExpanded();discardCaptionManager();if(!inlineState)return;const {v,inline,legacy,controls,bars,tapStyles}=inlineState;inlineState=null;for(const [key,value] of [['playsinline',inline],['webkit-playsinline',legacy],['controls',controls]]){if(value===null)v.removeAttribute(key);else v.setAttribute(key,value)}for(const [el,props] of tapStyles||[]){for(const [key,old] of props){if(old.value)el.style.setProperty(key,old.value,old.priority);else el.style.removeProperty(key)}}for(const [el,old] of bars){if(old.value)el.style.setProperty('visibility',old.value,old.priority);else el.style.removeProperty('visibility')}}
function prepareInline(v){if(!v||!soraMode(v))return;if(inlineState?.v!==v){restoreInline();inlineState={v,inline:v.getAttribute('playsinline'),legacy:v.getAttribute('webkit-playsinline'),controls:v.getAttribute('controls'),bars:new Map(),tapStyles:new Map()}}if(!v.hasAttribute('playsinline'))v.setAttribute('playsinline','');if(!v.hasAttribute('webkit-playsinline'))v.setAttribute('webkit-playsinline','');if(v.hasAttribute('controls'))v.removeAttribute('controls');const wrapper=v.closest(sitePlayerSelector)||v.parentElement;for(const el of [v,wrapper]){if(!el)continue;if(!inlineState.tapStyles.has(el)){const props=new Map();for(const key of ['-webkit-tap-highlight-color','-webkit-touch-callout','user-select','-webkit-user-select']){props.set(key,{value:el.style.getPropertyValue(key),priority:el.style.getPropertyPriority(key)})}inlineState.tapStyles.set(el,props)}for(const [key,val] of [['-webkit-tap-highlight-color','transparent'],['-webkit-touch-callout','none'],['user-select','none'],['-webkit-user-select','none']]){if(el.style.getPropertyValue(key)!==val||el.style.getPropertyPriority(key)!=='important')el.style.setProperty(key,val,'important')}}const selector='.plyr__controls,.vjs-control-bar,.jw-controlbar,.art-controls,.dplayer-controller,.shaka-controls-container,.mejs__controls,.vds-controls,media-control-bar,.player-controls,.control-bar,.controls-bar';if(wrapper)for(const el of wrapper.querySelectorAll(selector)){if(el.contains(v)||el.querySelector('video,track,.plyr__captions,.vjs-text-track-display,.jw-captions,.art-subtitle,.dplayer-subtitle,[data-subtitle]'))continue;if(!inlineState.bars.has(el))inlineState.bars.set(el,{value:el.style.getPropertyValue('visibility'),priority:el.style.getPropertyPriority('visibility')});if(el.style.getPropertyValue('visibility')!=='hidden'||el.style.getPropertyPriority('visibility')!=='important')el.style.setProperty('visibility','hidden','important')}}
let requestedSora=false;
function setPlayerChoice(value){
 clearTap();endGesture();hide();unlock();suppress=0;restoreInline();
 playerChoice=value;requestedSora=value==='sora';
 if(requestedSora&&modeVideo&&!modeVideo.error)failedVideos.delete(modeVideo);
 try{localStorage.setItem('sora.playerMode.v3',value)}catch{}
 if(modeMenu)modeMenu.hidden=true;
 placeMode();
}
function applyPlayer90(choice){
 setPlayerChoice(choice);
 if(choice==='original')for(const v of videos())if(!siteOwnsControls(v))v.controls=true;
 for(const frame of document.querySelectorAll('iframe'))try{frame.contentWindow.postMessage({sora90Player:choice},'*')}catch{}
 return !!modeVideo;
}
window.soraUseOriginal90=()=>applyPlayer90('original');
window.soraUseCustom90=()=>applyPlayer90('sora');
addEventListener('message',event=>{
 if(!topFrame&&event.source===window.parent&&['original','sora'].includes(event.data?.sora90Player))applyPlayer90(event.data.sora90Player);
 if(event.data?.soraPlayerReady123===true&&[...document.querySelectorAll('iframe')].some(frame=>frame.contentWindow===event.source)){
  if(playerChoice==='original'||requestedSora)event.source.postMessage({sora90Player:playerChoice},'*');
 }
});
if(!topFrame)window.parent.postMessage({soraPlayerReady123:true},'*');
const stop=e=>{if(e.cancelable)e.preventDefault();e.stopImmediatePropagation()};
// Avoid putting an extra controller on a player that already owns its controls.
const sitePlayerSelector='.plyr,.video-js,.jwplayer,.art-video-player,.dplayer,.shaka-video-container,.mediaelementplayer,.mejs__container,.vds-player,[data-media-player],media-player,media-controller';
const siteControlsSelector='.plyr__controls,.vjs-control-bar,.jw-controlbar,.art-controls,.dplayer-controller,.shaka-controls-container,.mejs__controls,.vds-controls,[data-media-controls],media-control-bar,.controls-bar,.player-controls,.control-bar,[data-testid*="control" i],input[type="range"],[role="slider"][aria-label*="seek" i],[role="slider"][aria-label*="progress" i]';
function siteOwnsControls(v){if(!v)return false;if(v.controls||v.hasAttribute('controls')||v.webkitDisplayingFullscreen)return true;try{if(v.closest(sitePlayerSelector))return true;let p=v.parentElement;for(let i=0;i<3&&p&&p!==document.body&&p!==document.documentElement;i++,p=p.parentElement){if([...p.querySelectorAll(siteControlsSelector)].some(el=>!el.closest('.sora-player-ui')))return true;}}catch{}return false}
// Walk open shadow roots as well as ordinary documents, including when injected into a player iframe.
let videoCache=[],lastVideoScan=0;
function videos(){let ordinary=[...document.querySelectorAll('video')];if(Date.now()-lastVideoScan>15000){lastVideoScan=Date.now();videoCache=[];const walk=root=>{for(const e of root.querySelectorAll('*'))if(e.shadowRoot){videoCache.push(...e.shadowRoot.querySelectorAll('video'));walk(e.shadowRoot)}};walk(document)}return [...new Set([...ordinary,...videoCache.filter(v=>v.isConnected)])]}
function eventElements(e){return (e.composedPath?.()||[e.target]).filter(n=>n?.nodeType===1)}
const interactive='button,a,input,select,textarea,[role="button"],[role="slider"],[role="dialog"],[role="menu"],[role="menuitem"],[contenteditable],.sora-player-ui';
// SORA 5.7: align controls to visible video pixels, not the letterboxed element.
function mediaRect(v){const r=v.getBoundingClientRect(),c=getComputedStyle(v);let l=r.left,t=r.top,w=r.width,h=r.height;const bw=(parseFloat(c.borderLeftWidth)||0)+(parseFloat(c.paddingLeft)||0),bh=(parseFloat(c.borderTopWidth)||0)+(parseFloat(c.paddingTop)||0),rw=(parseFloat(c.borderRightWidth)||0)+(parseFloat(c.paddingRight)||0),rh=(parseFloat(c.borderBottomWidth)||0)+(parseFloat(c.paddingBottom)||0);const sx=v.offsetWidth?r.width/v.offsetWidth:1,sy=v.offsetHeight?r.height/v.offsetHeight:1;l+=bw*sx;t+=bh*sy;w-= (bw+rw)*sx;h-=(bh+rh)*sy;const iw=v.videoWidth,ih=v.videoHeight,fit=c.objectFit;if(iw>0&&ih>0&&w>0&&h>0&&['contain','scale-down','none'].includes(fit)){let f=fit==='none'?1:Math.min(w/iw,h/ih);if(fit==='scale-down')f=Math.min(1,f);const dw=Math.min(w,iw*f),dh=Math.min(h,ih*f);const parts=c.objectPosition.split(/\s+/);const pos=(x,free)=>x==='left'||x==='top'?0:x==='right'||x==='bottom'?free:x?.endsWith('%')?free*parseFloat(x)/100:x?.endsWith('px')?parseFloat(x):free/2;l+=pos(parts[0],w-dw);t+=pos(parts[1],h-dh);w=dw;h=dh}return {left:l,top:t,width:w,height:h,right:l+w,bottom:t+h}}
function clipPicture122(rect, viewport) {
 const left=Math.max(viewport.left,rect.left),top=Math.max(viewport.top,rect.top);
 const right=Math.min(viewport.right,rect.right),bottom=Math.min(viewport.bottom,rect.bottom);
 return {left,top,right,bottom,width:Math.max(0,right-left),height:Math.max(0,bottom-top)};
}
function visibleMedia(v) {
 const viewport=window.visualViewport;
 const left=Math.max(0,viewport?.offsetLeft||0),top=Math.max(0,viewport?.offsetTop||0);
 return clipPicture122(mediaRect(v),{left,top,right:left+(viewport?.width||innerWidth),bottom:top+(viewport?.height||innerHeight)});
}
function positionBox(el,r){for(const [k,val] of Object.entries({left:r.left,top:r.top,width:r.width,height:r.height}))el.style.setProperty(k,val+'px','important')}
function placeLock(){if(!lockBadge||!lock)return;const r=visibleMedia(lock.v);lockBadge.style.setProperty('left',Math.max(0,r.left+r.width/2-22)+'px','important');lockBadge.style.setProperty('top',Math.max(0,r.top+7)+'px','important');lockBadge.style.visibility=r.width<120||r.height<75?'hidden':'visible'}

function videoAt(e,x,y){const path=eventElements(e);if(path.some(node=>node.classList?.contains('sora-video-surface'))&&controls?.__soraVideo)return controls.__soraVideo;if(path.some(n=>n.matches?.(interactive)||n.matches?.(siteControlsSelector)))return null;const actual=path[0]||e.target;return videos().find(v=>{const r=visibleMedia(v);if(v.webkitDisplayingFullscreen||r.width<120||r.height<75||x<r.left||x>r.right||y<r.top||y>r.bottom)return false;const related=path.includes(v)||v.parentElement?.contains(actual)||v.closest(sitePlayerSelector)?.contains(actual);return related&&(y<=r.bottom-(hasVisibleSiteControls(v)?Math.min(40,r.height*.2):0))})}
let echo13=null;
function flash13(v,n){
 const r=visibleMedia(v),now=performance.now(),side=Math.sign(n);
 if(!side)return;
 const sum=echo13?.v===v&&echo13.side===side&&now-echo13.now<800?echo13.sum+n:n;
 echo13?.node.remove();
 const node=document.createElement('div');
 node.className='sora-player-ui';node.dataset.seekFeedback=String(sum);
 node.textContent=(sum>0?'+':'−')+Math.abs(sum)+' ث';
 node.style.cssText='position:fixed!important;z-index:2147483647!important;pointer-events:none!important;display:grid;place-items:center;direction:ltr;font:650 16px system-ui;color:white;border:1px solid #ffffff35;border-radius:50%;background:#080b14ad;width:72px;height:72px;left:'+(r.left+r.width*(side>0?.76:.24)-36)+'px;top:'+(r.top+r.height/2-36)+'px';
 (document.fullscreenElement||document.documentElement).append(node);
 echo13={node,v,side,sum,now};
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
 node.animate?.([{opacity:0,transform:reduce?'none':'scale(.8)'},{opacity:1,offset:.16},{opacity:1,offset:.59},{opacity:0,transform:'scale(1)'}],{duration:740,fill:'forwards'});
 setTimeout(()=>{node.remove();if(echo13?.node===node)echo13=null},760);
}
function seek(v,n){if(!Number.isFinite(v.currentTime))return;let end=Number.isFinite(v.duration)?v.duration:Infinity;try{const old=v.currentTime,target=Math.min(end,Math.max(0,old+n));v.currentTime=target;flash13(v,Math.round(target-old))}catch{}}
const NS='http://www.w3.org/2000/svg';let uiCleanup=null;
const glyph=window.soraPlayerUI112.icon;
function makeButton(kind,label,action){const b=document.createElement('button');b.type='button';b.append(glyph(kind));b.setAttribute('aria-label',label);b.style.cssText='all:unset;box-sizing:border-box;display:grid;place-items:center;color:white;width:36px;height:36px;cursor:pointer;pointer-events:auto;touch-action:manipulation;filter:drop-shadow(0 1px 3px #000b)';b.addEventListener('click',e=>{stop(e);action(b)});return b}
function hide(){keepControls=null;if(uiCleanup){uiCleanup();uiCleanup=null}
  const outgoing=controls;controls=null;
  if(outgoing){outgoing.setAttribute('data-retiring','');outgoing.style.setProperty('opacity','0','important');outgoing.setAttribute('data-dim','');setTimeout(()=>outgoing.remove(),260)}
 }
 // In Apple-style players a control tap never destroys/rebuilds the entire
 // overlay. Use compositor-friendly opacity to preserve its layout and state.
 function fadeControls(u,showing){if(!u?.isConnected)return;u.toggleAttribute('data-dim',!showing);u.style.setProperty('opacity',showing?'1':'0','important');u.style.setProperty('transform',showing?'translate3d(0,0,0)':'translate3d(0,3px,0)','important')}

function hideLockBadge(){lockBadge?.remove();lockBadge=null}
function hideHoldBadge(){holdBadge?.remove();holdBadge=null}
function showHoldBadge(v){hideHoldBadge();const r=visibleMedia(v);const b=document.createElement('div');b.className='sora-player-ui';b.textContent='2×';b.setAttribute('aria-label','اسحب للأسفل لتثبيت السرعة');b.style.cssText='position:fixed!important;z-index:2147483646!important;left:'+Math.max(8,r.left+r.width/2-23)+'px!important;top:'+Math.max(8,r.top+Math.min(24,r.height*.14))+'px!important;width:46px;height:46px;border:2px solid white;border-right-color:transparent;border-radius:50%;background:#111c;color:white;display:grid;place-items:center;pointer-events:none;font:600 14px -apple-system,system-ui,sans-serif;backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);';(document.documentElement).append(b);holdBadge=b}

function unlock(){hideHoldBadge();if(lock){try{lock.v.playbackRate=lock.rate}catch{}lock=null}hideLockBadge()}
function locked(v,rate){
 if(lock&&lock.v!==v)unlock();
 lock={v,rate};try{v.playbackRate=2}catch{}
 showHoldBadge(v);const b=holdBadge;b.textContent='2× ✓';b.style.borderColor='#8af6cf';
 setTimeout(()=>{if(holdBadge===b)hideHoldBadge()},680);
}
for(const kind of ['ended','emptied','error'])addEventListener(kind,e=>{if(lock?.v===e.target)unlock()},true);
function hasVisibleSiteControls(v){if(v.controls||v.hasAttribute('controls'))return true;let p=v.parentElement;for(let i=0;i<3&&p&&p!==document.body&&p!==document.documentElement;i++,p=p.parentElement){for(const el of p.querySelectorAll(siteControlsSelector)){if(el.closest('.sora-player-ui'))continue;let visible=true;for(let a=el;a&&a!==p.parentElement;a=a.parentElement){const c=getComputedStyle(a);if(c.display==='none'||c.visibility==='hidden'||Number(c.opacity)===0){visible=false;break}}const r=el.getBoundingClientRect();if(visible&&r.width>0&&r.height>0)return true}}return false}
// SORA 5.6: real captions, only from public media/player interfaces or user-selected files.
const importedTracks=new WeakMap();let expanded=null;
// 6.1: expand the actual native WKWebView, not only the HTML video.
let nativeCinema=false;
function cinemaBridge(on){if(!topFrame)return;const b=window.webkit?.messageHandlers?.soraOpen;if(!b||typeof b.postMessage!=='function')return;try{b.postMessage(on?'__soraCinemaEnter61':'__soraCinemaExit61');nativeCinema=on}catch{nativeCinema=false}}
if(topFrame){cinemaBridge(false);window.__soraExitCinema=()=>{if(expanded?.v)autoLandscapeTried.add(expanded.v);restoreExpanded();hide();placeMode()};}

function captionsLabel(t,i){let name=String(t.label||t.language||t.lang||('مسار '+(i+1)));let l=String(t.language||t.lang||'');return /^(ar|ara)([-_]|$)/i.test(l)||/^(ar|ara|arabic)$/i.test(name)?'العربية':name}
function nativeTracks(v){return Array.from(v.textTracks||[]).filter(t=>['captions','subtitles'].includes(t.kind))}
function playerCaptions(v){try{const el=v.closest('.jwplayer');if(el?.id&&typeof window.jwplayer==='function'){const p=window.jwplayer(el.id),a=p.getCaptionsList?.();if(Array.isArray(a)&&a.length>1)return {options:a.map((t,i)=>[String(i),i===0?'إيقاف الترجمة':captionsLabel(t,i)]),current:String(p.getCurrentCaptions?.()??0),choose:n=>p.setCurrentCaptions(Number(n))}}}catch{}try{const el=v.closest('.video-js');const p=el?.id&&window.videojs?.getPlayer?.(el.id);const list=p?.textTracks?.();const a=Array.from(list||[]).filter(t=>['captions','subtitles'].includes(t.kind));if(a.length)return {options:[['-1','إيقاف الترجمة'],...a.map((t,i)=>[String(i),captionsLabel(t,i)])],current:String(a.findIndex(t=>t.mode==='showing')),choose:n=>a.forEach((t,i)=>{t.mode=i===Number(n)?'showing':'disabled'})}}catch{}try{const p=v.plyr||v.closest('.plyr')?.plyr;const a=Array.from(p?.captions?.tracks||p?.media?.textTracks||[]).filter(t=>['captions','subtitles'].includes(t.kind));if(a.length&&typeof p.toggleCaptions==='function')return {options:[['-1','إيقاف الترجمة'],...a.map((t,i)=>[String(i),captionsLabel(t,i)])],current:String(p.captions.active?p.currentTrack:-1),choose:n=>{if(Number(n)<0)p.toggleCaptions(false);else{p.currentTrack=Number(n);p.toggleCaptions(true)}}}}catch{}return null}
function playerQuality(v){const label=(q,i)=>q.height?`${q.height}p`:/^auto$/i.test(q.label||q.name||'')?'تلقائي':String(q.label||q.name||'مستوى '+(i+1));try{const el=v.closest('.jwplayer');const p=el?.id&&typeof window.jwplayer==='function'&&window.jwplayer(el.id);const a=p?.getQualityLevels?.();if(Array.isArray(a)&&a.length&&typeof p.setCurrentQuality==='function')return {options:a.map((q,i)=>[String(i),label(q,i)]),current:String(p.getCurrentQuality?.()??0),choose:n=>p.setCurrentQuality(Number(n))}}catch{}try{const p=v.plyr||v.closest('.plyr')?.plyr;const a=p?.options?.quality;if(Array.isArray(a)&&a.length&&'quality'in p)return {options:a.map(n=>[String(n),Number(n)>0?n+'p':'تلقائي']),current:String(p.quality),choose:n=>{p.quality=Number(n)}}}catch{}try{const el=v.closest('.video-js');const p=el?.id&&window.videojs?.getPlayer?.(el.id);const a=Array.from(p?.qualityLevels?.()||[]).filter(q=>typeof q.enabled==='boolean');if(a.length){const enabled=a.map((q,i)=>q.enabled?i:-1).filter(i=>i>=0);return {options:[['auto','تلقائي'],...a.map((q,i)=>[String(i),label(q,i)])],current:enabled.length===1?String(enabled[0]):'auto',choose:n=>a.forEach((q,i)=>{q.enabled=n==='auto'||i===Number(n)})}}}catch{}try{const p=v.hls||v.hlsInstance;const a=p?.levels;if(p?.media===v&&Array.isArray(a)&&a.length&&'nextLevel'in p)return {options:[['-1','تلقائي'],...a.map((q,i)=>[String(i),label(q,i)])],current:String(p.autoLevelEnabled?-1:p.currentLevel),choose:n=>{p.nextLevel=Number(n)}}}catch{}return null}

function parseCaptions(text){const blocks=String(text).replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n').split(/\n[ \t]*\n/);const ts=t=>{const a=t.replace(',','.').split(':').map(Number);if(a.some(n=>!Number.isFinite(n)))return NaN;return a.length===3?a[0]*3600+a[1]*60+a[2]:a.length===2?a[0]*60+a[1]:NaN};const out=[];for(const block of blocks){const lines=block.split('\n'),i=lines.findIndex(l=>l.includes('-->'));if(i<0||/^(NOTE|STYLE|REGION)\b/.test(lines[0]))continue;const m=lines[i].match(/^\s*([\d:.,]+)\s*-->\s*([\d:.,]+)/);if(!m)continue;const start=ts(m[1]),end=ts(m[2]),text=lines.slice(i+1).join('\n').replace(/<[^>]*>/g,'').trim();if(Number.isFinite(start)&&Number.isFinite(end)&&start>=0&&end>start&&text)out.push({start,end,text});if(out.length>=20000)break}return out}
function importCaptions(v,text,name){const cues=parseCaptions(text);if(!cues.length)throw Error('لم يتم العثور على توقيت ترجمة صالح');if(typeof VTTCue!=='function'||!v.addTextTrack)throw Error('هذا المشغل لا يدعم إضافة المسارات');const old=importedTracks.get(v);if(old){old.track.mode='disabled';for(const c of Array.from(old.track.cues||[]))old.track.removeCue(c)}const sample=cues.slice(0,36).map(c=>c.text).join('');
 const hint=String(name||'').match(/(?:^|[. _-])(en|ar|fr|es|it|de|ko|ja|zh|ru|pt|tr|fa)(?=[. _-]|$)/i)?.[1]?.toLowerCase();
 const lang=hint||(/[ぁ-ヿ]/u.test(sample)?'ja':/[ء-ي]/u.test(sample)?'ar':'und');
 const track=v.addTextTrack('subtitles',name||'ترجمة خارجية',lang);for(const c of cues)track.addCue(new VTTCue(c.start,c.end,c.text));for(const t of nativeTracks(v))t.mode=t===track?'showing':'disabled';const data={track,cues,offset:0};importedTracks.set(v,data);return data}
function shiftCaptions(v,delta){const d=importedTracks.get(v);if(!d)return;d.offset=Math.max(-120,Math.min(120,d.offset+delta));for(const cue of Array.from(d.track.cues||[]))d.track.removeCue(cue);for(const c of d.cues){if(c.end+d.offset<=0)continue;const a=Math.max(0,c.start+d.offset),b=c.end+d.offset;if(b>a)d.track.addCue(new VTTCue(a,b,c.text))}}
// 5.9: Never put an opaque backdrop above a video in a nested stacking context.
function restoreExpanded(){if(!expanded)return;const {items}=expanded;expanded=null;if(nativeCinema)cinemaBridge(false);if(!topFrame)try{window.parent.postMessage({sora78Frame:'exit'},'*')}catch{};for(const [el,props] of items)for(const [key,old] of props){if(old.value)el.style.setProperty(key,old.value,old.priority);else el.style.removeProperty(key)}}
const frameStyles=new Map();
addEventListener('message',e=>{const action=e.data?.sora78Frame;if(action!=='enter'&&action!=='exit')return;const f=[...document.querySelectorAll('iframe')].find(x=>x.contentWindow===e.source);if(!f)return;if(action==='exit'){const saved=frameStyles.get(f);if(saved){for(const [el,style] of saved){if(style===null)el.removeAttribute('style');else el.setAttribute('style',style)}frameStyles.delete(f);if(topFrame)cinemaBridge(false);else window.parent.postMessage({sora78Frame:'exit'},'*')}return}if(frameStyles.has(f))return;const r=f.getBoundingClientRect();if(r.width<120||r.height<75)return;const saved=new Map();for(const node of [document.documentElement,document.body]){if(node){saved.set(node,node.getAttribute('style'));node.style.setProperty('background','#000','important')}}for(let a=f;a&&a!==document.documentElement;a=a.parentElement){if(!saved.has(a))saved.set(a,a.getAttribute('style'));const styles=a===f?{position:'fixed',inset:'0',padding:'0','border-radius':'0','clip-path':'none','box-sizing':'border-box',background:'#000',width:'100vw',height:'100dvh','max-width':'none','max-height':'none','z-index':'2147483000',border:'0',margin:'0',transform:'none'}:{transform:'none',filter:'none',perspective:'none','clip-path':'none','backdrop-filter':'none','will-change':'auto',contain:'none',overflow:'visible','z-index':'2147482999'};for(const [k,v] of Object.entries(styles))a.style.setProperty(k,v,'important')}frameStyles.set(f,saved);if(topFrame)cinemaBridge(true);else window.parent.postMessage({sora78Frame:'enter'},'*')});
function surface20(v){
 const base=v.closest(sitePlayerSelector)||v;
 for(let n=base===v?v.parentElement:base,i=0;n&&n!==document.body&&i<4;n=n.parentElement,i++){
  if(n.querySelectorAll('video').length!==1)break;
  if(!n.querySelector('.subtitle-container,.captions-container,.subtitle-text,.caption-text,.jw-captions,.vjs-text-track-display,.plyr__captions,.art-subtitle,.dplayer-subtitle,.shaka-text-container,media-captions'))continue;
  const a=n.getBoundingClientRect(),b=v.getBoundingClientRect();
  if(a.height<=b.height*1.35+30&&a.width<=b.width*1.25&&a.height>=b.height*.7)return n;
 }
 return base
}
function toggleExpanded(v,preferredFit){if(expanded){exitExpandedSmooth(v);return}const el=surface20(v);const origin=visibleMedia(v);const items=new Map();function applyStyles(node,styles){let props=items.get(node);if(!props){props=new Map();items.set(node,props)}for(const [key,val] of Object.entries(styles)){if(!props.has(key))props.set(key,{value:node.style.getPropertyValue(key),priority:node.style.getPropertyPriority(key)});node.style.setProperty(key,val,'important')}}
const fit=preferredFit||'contain';
const full={'clip-path':'none',mask:'none',filter:'none',opacity:'1',isolation:'isolate',inset:'0',width:'100vw',height:'100dvh','max-width':'none','max-height':'none','min-width':'0','min-height':'0',margin:'0',padding:'0',border:'0',transform:'none','object-fit':fit,'object-position':'center','aspect-ratio':'auto','box-sizing':'border-box'};
// Elevate the original player without moving, cloning, or reloading its media element.
// A fixed element cannot escape ancestor stacking contexts merely by using a large z-index.
for(let a=el.parentElement;a&&a!==document.documentElement;a=a.parentElement){const c=getComputedStyle(a);const o={};const stack=c.zIndex!=='auto'||c.isolation==='isolate'||Number(c.opacity)<1||c.transform!=='none'||c.filter!=='none'||c.perspective!=='none'||c.contain!=='none'||c.position==='fixed'||c.position==='sticky'||c.mixBlendMode!=='normal'||c.willChange!=='auto';if(stack){if(c.position==='static')o.position='relative';o['z-index']='2147483000'}for(const key of ['transform','filter','perspective','backdrop-filter','-webkit-backdrop-filter','clip-path']){const val=c.getPropertyValue(key);if(val&&val!=='none')o[key]='none'}if(c.contain!=='none')o.contain='none';if(c.willChange!=='auto')o['will-change']='auto';if(c.overflow!=='visible')o.overflow='visible';if(Object.keys(o).length)applyStyles(a,o)}
applyStyles(document.documentElement,{transform:'none',filter:'none',contain:'none',perspective:'none','clip-path':'none'});
applyStyles(el,{...full,'box-shadow':'0 0 0 150vmax #000',position:'fixed','z-index':'2147483000',background:'#000','border-radius':'0','transition':'none','transform-origin':'center center'});
if(el!==v){applyStyles(v,{...full,position:'absolute',width:'100%',height:'100%','z-index':'auto','border-radius':'0'});for(let a=v.parentElement;a&&a!==el;a=a.parentElement){const c=getComputedStyle(a),o={'clip-path':'none',filter:'none',perspective:'none','backdrop-filter':'none','will-change':'auto',mask:'none'};if(c.position!=='static')o.position='static';if(c.transform!=='none')o.transform='none';if(c.contain!=='none')o.contain='none';if(c.overflow!=='visible')o.overflow='visible';if(Object.keys(o).length)applyStyles(a,o)}}
applyStyles(document.documentElement,{overflow:'hidden','overscroll-behavior':'none',background:'#000'});if(document.body)applyStyles(document.body,{overflow:'hidden','overscroll-behavior':'none',background:'#000'});expanded={items,v,auto:preferredFit==='contain',surface:el,origin,leaving:false};
 // Animate only the compositor transform, not layout coordinates or video source.
 if(origin.width>0&&origin.height>0&&innerWidth>0&&innerHeight>0){
  const tx=origin.left,ty=origin.top,sx=origin.width/innerWidth,sy=origin.height/innerHeight;
  el.style.setProperty('transform-origin','top left','important');
  el.style.setProperty('transition','none','important');
  el.style.setProperty('transform',`translate3d(${tx}px,${ty}px,0) scale(${sx},${sy})`,'important');
  requestAnimationFrame(()=>requestAnimationFrame(()=>{if(expanded?.v!==v||expanded.leaving)return;el.style.setProperty('transition','transform 320ms cubic-bezier(.2,.78,.2,1)','important');el.style.setProperty('transform','translate3d(0,0,0) scale(1,1)','important');
   setTimeout(()=>{if(expanded?.surface===el&&!expanded.leaving)el.style.setProperty('transform','none','important')},340)}));
 }
 startCaptionMonitor();if(topFrame)cinemaBridge(true);else {try{window.parent.postMessage({sora78Frame:'enter'},'*')}catch{}}}
 function exitExpandedSmooth(v,after){
  const ex=expanded;if(!ex||ex.v!==v){after?.();return}if(ex.leaving)return;
  ex.leaving=true;const el=ex.surface,r=ex.origin;
  // The zoom-back ends at the exact inline player rectangle. Safari's WebKit
  // keeps the video instance playing throughout the transition.
  const valid=el?.isConnected&&r&&r.width>90&&r.height>50;
  if(!valid){restoreExpanded();after?.();return}
  dragCrop(ex);const k=Math.min(innerWidth/(v.videoWidth||innerWidth),innerHeight/(v.videoHeight||innerHeight));const sx=r.width/Math.max(1,(v.videoWidth||innerWidth)*k),sy=r.height/Math.max(1,(v.videoHeight||innerHeight)*k);
  el.style.setProperty('transform-origin','center center','important');
  el.style.setProperty('transition','transform 270ms cubic-bezier(.25,.75,.27,1),opacity 270ms ease','important');
  requestAnimationFrame(()=>el.style.setProperty('transform',`translate3d(${r.left+r.width/2-innerWidth/2}px,${r.top+r.height/2-innerHeight/2}px,0) scale(${sx},${sy})`,'important'));
  setTimeout(()=>{if(expanded===ex){restoreExpanded();after?.()}},290);
 }
function autoLandscape(v){if(performance.now()-lastViewportResize<200||!v||expanded||!soraMode(v)||innerWidth<=innerHeight||!interactedVideos.has(v)||autoLandscapeTried.has(v)||v.videoWidth<=0||v.videoHeight<=0)return;const r=visibleMedia(v);if(r.width<Math.min(160,innerWidth*.25)||r.height<75)return;autoLandscapeTried.add(v);toggleExpanded(v,'contain')}

// 6.2: reserve caption space only while the overlay is present; restore site values on hide.
let persistentCaption=null,captionMonitor=null;
function startCaptionMonitor(){if(captionMonitor)return;captionMonitor=setInterval(()=>{if(document.hidden)return;const m=persistentCaption;if(!m||!m.video?.isConnected||!soraMode(m.video)){discardCaptionManager();return}try{m.update()}catch{}},window.__soraLowPower19?900:420)}
function stopCaptionMonitor(){if(captionMonitor){clearInterval(captionMonitor);captionMonitor=null}}
function discardCaptionManager(){stopCaptionMonitor();if(persistentCaption){persistentCaption.restore();persistentCaption=null}}
function captionClearance(v,footer){
 let currentFooter=footer;
 const cueOriginals=new Map(), nodeOriginals=new Map();
 const updateScheduled={value:false};
 let currentCuePct=null, currentTextPx=null;
 const seenTrackSizes=new WeakMap();
 function rememberCue(c){if(!cueOriginals.has(c))cueOriginals.set(c,{line:c.line,snapToLines:c.snapToLines,lineAlign:c.lineAlign})}
 function clearNode(n,old){for(const [key,record] of old.saved){if(record.value)n.style.setProperty(key,record.value,record.priority);else n.style.removeProperty(key)}}
 function restore(){
  for(const [cue,old] of cueOriginals){try{cue.line=old.line;cue.snapToLines=old.snapToLines;cue.lineAlign=old.lineAlign}catch{}}
  cueOriginals.clear();for(const [track,fn] of nativeTrackListeners)try{track.removeEventListener('cuechange',fn)}catch{}nativeTrackListeners.clear();for(const [node,old] of nodeOriginals)clearNode(node,old);nodeOriginals.clear();
  v.classList.remove('sora-captions-v72');
  for(const k of ['ink','size','shade'])v.style.removeProperty('--sora-cap-'+k);
 }
 // Video pixels, not the full-screen's black letterbox, define the subtitle line.
 // It MUST NOT be computed from controls' visibility or footer position.
 function location(){
  const picture=mediaRect(v),box=v.getBoundingClientRect();
  const isLandscape=innerWidth>innerHeight;
  const full=expanded?.v===v;
  const gap=full&&isLandscape?Math.min(86,Math.max(48,picture.height*.13)):
   full?Math.min(30,Math.max(14,picture.height*.05)):
   Math.min(58,Math.max(30,picture.height*.13));
  let y=picture.bottom-gap;
  let textPx=Math.round(Math.min(20,Math.max(14,picture.width*.028)));
  const preset=studioConfig();
  const mode=(full?'full':'inline')+(isLandscape?'Landscape':'Portrait');
  const layout=preset?.modes?.[mode];
  const custom=Array.isArray(layout)?layout.find(e=>e.id==='subtitle'):null;
  if(custom){
    y=picture.top+picture.height*Math.max(7,Math.min(94,Number(custom.y)||70))/100;
    textPx=window.soraPlayerUI112.captionSize(custom,picture.height);
  }
  return {picture,box,y,custom, percent:Math.max(6,Math.min(94,((y-box.top)/Math.max(1,box.height))*100)), textPx};
 }
 const nativeTrackListeners=new Map();
 function update(){
  if(!v.isConnected||!soraMode(v))return;
  const pos=location(),r=pos.picture;
  if(r.height<65||r.width<100)return;
  const cfg=studioConfig();
  for(const [key,value] of [['--sora-cap-ink',cfg.ink19],['--sora-cap-shade',cfg.shade19],['--sora-cap-size',pos.textPx+'px']]){
   if(v.style.getPropertyValue(key)!==value)v.style.setProperty(key,value);
  }
  if(!v.classList.contains('sora-captions-v72'))v.classList.add('sora-captions-v72');
  // A cue's default line is AUTO, which can be momentarily rendered at the
  // bottom of the viewport before an active-cue-only change. Pre-position
  // every known cue and keep it positioned until the player is closed.
  const moved=currentCuePct===null||Math.abs(currentCuePct-pos.percent)>.45;
  if(moved)currentCuePct=pos.percent;
  for(const track of nativeTracks(v)){
   if(track.mode==='disabled')continue;
   if(!nativeTrackListeners.has(track)){
    const listener=()=>{if(!updateScheduled.value){updateScheduled.value=true;requestAnimationFrame(()=>{updateScheduled.value=false;update()})}};
    try{track.addEventListener('cuechange',listener);nativeTrackListeners.set(track,listener)}catch{}
   }
   const total=track.cues?.length;
   const needsFullPass=moved||seenTrackSizes.get(track)!==total;
   seenTrackSizes.set(track,total);
   for(const cue of Array.from((needsFullPass&&total<180?track.cues:(track.activeCues||track.cues))||[])){
    if(!('line'in cue))continue;
    const original=cueOriginals.get(cue)||{line:cue.line,snapToLines:cue.snapToLines,lineAlign:cue.lineAlign};
    const bottom=original.line==='auto'||(typeof original.line==='number'&&(original.snapToLines?original.line<0:original.line>=60));
    if(!bottom)continue;
    rememberCue(cue);
    try{cue.snapToLines=false;cue.lineAlign='end';if(Math.abs(Number(cue.line)-currentCuePct)>.35||cue.line==='auto')cue.line=currentCuePct}catch{}
   }
  }
  // HTML subtitle layers used by JW / Plyr / Video.js etc.; adjust a cue,
  // never the site's player container or video element.
  const selector='.jw-text-track-cue,.vjs-text-track-cue,.plyr__caption,.art-subtitle,.dplayer-subtitle,.mejs__captions-text,.shaka-text-container > div,media-captions [data-part="cue"],.captions-text,.subtitle-text,.vjs-text-track-display > div,.jw-captions > div,.plyr__captions > span,.subtitle-container > span,.captions-container > span,.caption-text';
  let wrapper=v.closest(sitePlayerSelector)||v.parentElement;
  if(wrapper&&!wrapper.querySelector(selector)){
   let a=wrapper;for(let j=0;j<3&&a?.parentElement&&a.parentElement!==document.body;j++,a=a.parentElement){if(a.parentElement.querySelector(selector)){wrapper=a.parentElement;break}}
  }
  const active=new Set();
  if(wrapper)for(const n of wrapper.querySelectorAll(selector)){
   if(n.contains(v)||n.querySelector('video')||!n.textContent?.trim()||n.closest('.sora-player-ui'))continue;
   const css=getComputedStyle(n),box=n.getBoundingClientRect();
   if(css.display==='none'||css.visibility==='hidden'||Number(css.opacity)===0||box.width<5||box.height<2||box.height>r.height*.5)continue;
   active.add(n);let old=nodeOriginals.get(n);
   if(!old){old={dx:0,dy:0,saved:new Map()};for(const key of ['translate','font-size','line-height','transition','color','background-color'])old.saved.set(key,{value:n.style.getPropertyValue(key),priority:n.style.getPropertyPriority(key)});nodeOriginals.set(n,old)}
   // The previous transform must be subtracted from the visible rectangle so
   // calculations stay stable over successive updates, not oscillating.
   const unshiftedBottom=box.bottom-old.dy;
   const desired=pos.y;
   const dy=pos.custom?Math.max(r.top+box.height,Math.min(r.bottom-4,desired))-unshiftedBottom:Math.min(0,desired-unshiftedBottom);
   const dx=pos.custom?Math.max(r.left+box.width/2,Math.min(r.right-box.width/2,r.left+r.width*pos.custom.x/100))-(box.left+box.width/2-old.dx):0;
   if(Math.abs(dy-old.dy)>.7||Math.abs(dx-old.dx)>.7){old.dx=dx;n.style.setProperty('translate',`${dx.toFixed(1)}px ${dy.toFixed(1)}px`,'important');old.dy=dy}
   if(currentTextPx!==pos.textPx||n.style.getPropertyValue('font-size')!==pos.textPx+'px')n.style.setProperty('font-size',pos.textPx+'px','important');
   if(old.ink!==cfg.ink19||old.shade!==cfg.shade19){
    old.ink=cfg.ink19;old.shade=cfg.shade19;n.style.setProperty('color',cfg.ink19,'important');n.style.setProperty('background-color',cfg.shade19,'important');
   }
   n.style.setProperty('line-height','1.22','important');n.style.setProperty('transition','none','important');
  }
  currentTextPx=pos.textPx;
  for(const [n,old] of nodeOriginals)if(!active.has(n)&&(!n.isConnected||!n.textContent?.trim())){if(n.isConnected)clearNode(n,old);nodeOriginals.delete(n)}
 }
 return {update,restore,video:v,setFooter(el){currentFooter=el}};
}function togglePlayback(v){if(v.paused){try{Promise.resolve(v.play()).catch(()=>{restoreSitePlayer(v)})}catch{}}else v.pause()}

// SORA 5.5: self-contained inline controller; no native control UI or media source replacement.

// SORA 8.6: Saved studio layout is applied to the SAME 8.5 controls, without replacing the video.
let studioValue,studioLayout;
function studioConfig(){
  const ui=window.soraPlayerUI112,value=window.__soraStudioNative?.preset;
  if(value===studioValue&&studioLayout)return studioLayout;
  studioValue=value;
  try {studioLayout=ui.normalizeLayout(typeof value==='string'?JSON.parse(value):value)}
  catch {studioLayout=ui.defaultLayout()}
  return studioLayout;
}
function studioApply(host){
  if(!host?.shadowRoot)return;const preset=studioConfig();if(!preset?.modes)return;
  const fullscreen=host.hasAttribute('data-expanded'),landscape=window.innerWidth>window.innerHeight;
  const mode=(fullscreen?'full':'inline')+(landscape?'Landscape':'Portrait');
  const rules=Array.isArray(preset.modes[mode])?preset.modes[mode]:[];
  const placed=window.soraPlayerUI112.arrange(rules,host.clientWidth,host.clientHeight,mode);
  const byId=id=>rules.find(e=>e&&e.id===id);
  const shadow=host.shadowRoot,style=shadow.querySelector('style[data-sora-studio]')||document.createElement('style');
  style.dataset.soraStudio='';
  const ui=window.soraPlayerUI112;
  host.style.setProperty('--sora-control-alpha',ui.glassAlpha(preset.glass));
  style.textContent=':host .footer,:host .topbar{background:none!important}:host [data-studio-moved]{z-index:6!important}';
  if(!style.parentNode)shadow.append(style);
  const ctl=(sel,id)=>{const n=shadow.querySelector(sel),p=byId(id);if(!n)return;
    if(!p){n.style.display='none';return}
    n.style.display='';n.style.setProperty('position','absolute','important');
    const portraitFullscreen=mode==='fullPortrait';
    const rect=placed[id]||ui.geometry(p,host.clientWidth,host.clientHeight,mode,rules);
    if(id==='seek'){n.style.setProperty('--track15',ui.trackHeight(p));n.style.setProperty('max-width','none','important');rect.height=Math.max(23,parseFloat(rect.height))+'px'}
    if(portraitFullscreen&&['back','play','forward'].includes(id)&&p.y===43)rect.top='var(--sora-picture-center)';
    for(const [key,value] of Object.entries(rect))n.style.setProperty(key,value,'important');
    n.style.setProperty('transform','translate(-50%,-50%)','important');
    n.style.setProperty('margin','0','important');n.style.setProperty('pointer-events','auto');
    if(id==='pip'&&!fullscreen)n.style.display='none';};
  const center=shadow.querySelector('.center'),footer=shadow.querySelector('.footer');
  if(!center||!footer)return;
  // Move controls to the same absolute-positioning coordinate system as the editor.
  const controlMoves=[['.center button:nth-child(1)','back'],['.center button:nth-child(2)','play'],['.center button:nth-child(3)','forward'],['.footer .actions [aria-label="خيارات المشغل"]','more'],['.footer .actions [data-expand]','expand'],['.footer .actions [aria-label="الترجمة"]','cc'],['.footer .seek','seek'],['.footer .row>span:first-child','elapsed'],['.footer .row>span:last-child','remaining'],['.topbar button[aria-label="تشغيل أو كتم الصوت"]','mute'],['.topbar button[aria-label="صورة داخل صورة"]','pip'],['.topbar button[aria-label="AirPlay"]','airplay']];
  // Dynamically moving existing player buttons preserves existing click and gesture handlers.
  const resolved=controlMoves.map(([selector,id])=>({id,element:shadow.querySelector('[data-studio-moved="'+id+'"]')||shadow.querySelector(selector)}));
  for(const {id,element} of resolved){
    if(!element)continue;
    if(!element.dataset.studioMoved){element.dataset.studioMoved=id;ui.markControl(element,id);shadow.append(element)}
    ctl('[data-studio-moved="'+id+'"]',id)
  }
  host.__panel94?.();
}
window.soraStudioUpdate=preset=>{window.__soraStudioNative={preset};popupUpdate94();const player=document.getElementById('sora55-player');if(player)studioApply(player)};

const captionOverrides15=new WeakMap();
function show(v){if(!soraMode(v)||v.webkitDisplayingFullscreen){hide();return}if(controls&&controls.__soraVideo===v){controls.__soraReveal?.();return}if(controls)hide();if(!document.body)return;const r=visibleMedia(v);if(r.width<120||r.height<75)return;
const u=document.createElement('div');u.className='sora-player-ui';u.id='sora55-player';u.style.cssText=`position:fixed!important;z-index:2147483645!important;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;pointer-events:none!important;direction:ltr;box-sizing:border-box;overflow:visible;opacity:0;transform:translate3d(0,3px,0);transition:opacity .12s cubic-bezier(.2,.78,.22,1),transform .12s cubic-bezier(.2,.78,.22,1);will-change:opacity,transform;`;
const root=u.attachShadow({mode:'open'}),style=document.createElement('style');style.textContent=`:host{color-scheme:dark}*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}button,select{font:inherit;color:white;pointer-events:auto}button{appearance:none;-webkit-appearance:none;border:0;background:none;cursor:pointer;padding:0;touch-action:manipulation}.center{position:absolute;inset:0;display:flex;justify-content:center;align-items:center;gap:clamp(12px,7vw,68px);pointer-events:none;direction:ltr}.center button{width:clamp(40px,9vw,60px)!important;height:clamp(40px,9vw,60px)!important;min-width:40px;min-height:40px;display:grid;place-items:center;pointer-events:auto;filter:drop-shadow(0 2px 3px #000a)}.center button svg{width:clamp(34px,7vw,52px)!important;height:clamp(34px,7vw,52px)!important}.center button:nth-child(2) svg{width:clamp(40px,8vw,56px)!important;height:clamp(40px,8vw,56px)!important}.topbar{position:absolute;top:0;left:0;right:0;display:flex;align-items:center;gap:clamp(6px,1.5vw,14px);padding:clamp(6px,1.2vw,14px) clamp(9px,2vw,23px);min-height:38px;z-index:2;background:linear-gradient(#0006,transparent);pointer-events:none}.topbar .top-icon{width:clamp(29px,5vw,42px);height:clamp(29px,5vw,42px);display:grid;place-items:center;color:white;pointer-events:auto;font-size:23px;text-shadow:0 2px 4px #000}.topbar .top-icon[hidden]{display:none!important}.topbar .spacer{flex:1}.topbar .top-icon svg{width:26px;height:26px;fill:none;stroke:white;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}.footer{position:absolute;left:0;right:0;bottom:0;padding:0 clamp(9px,2.4vw,22px) clamp(7px,1.3vw,14px);background:linear-gradient(transparent,rgba(0,0,0,.55));font:12px -apple-system,system-ui,sans-serif;color:#fff;text-shadow:0 1px 3px #0009;pointer-events:none;z-index:2}.footer .actions{display:flex;justify-content:flex-end;align-items:center;gap:clamp(5px,1.8vw,13px);min-height:29px;pointer-events:none}.footer .icon{display:grid;place-items:center;width:30px;height:28px;pointer-events:auto;font-size:23px;line-height:1;filter:drop-shadow(0 1px 2px #000b)}.footer .row{display:flex;justify-content:space-between;direction:ltr;align-items:center;gap:10px;min-height:20px;line-height:1.25;font-variant-numeric:tabular-nums;text-shadow:0 1px 3px #000b}.footer .space{flex:1;min-width:0}.seek{position:relative;height:17px;margin:0 0 1px;pointer-events:auto;touch-action:none;cursor:pointer;--pct:0%}.track{position:absolute;left:0;right:0;top:50%;height:4px;transform:translateY(-50%);border-radius:100px;background:#777b}.fill{position:absolute;left:0;top:0;height:100%;width:var(--pct);border-radius:100px;background:#fff}.thumb{position:absolute;left:var(--pct);top:50%;transform:translate(-50%,-50%);width:10px;height:10px;border-radius:50%;background:#fff;box-shadow:0 1px 5px #0009;opacity:0;transition:width .12s,height .12s,opacity .12s}.seek.active .thumb,.seek:focus-visible .thumb{opacity:1;width:17px;height:17px}.panel{position:absolute;right:clamp(8px,2.4vw,22px);bottom:65px;width:min(174px,calc(100% - 18px));max-height:min(65%,220px);overflow:auto;pointer-events:auto;overscroll-behavior:contain;background:#1b1b1df2;border:1px solid #fff3;border-radius:15px;padding:5px;font:12px -apple-system,system-ui,sans-serif;color:white;direction:rtl;box-shadow:0 8px 30px #0009;z-index:5}.panel[hidden]{display:none}.panel label{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:7px 0}.panel select{min-width:86px;max-width:145px;padding:7px;border-radius:7px;border:1px solid #fff3;background:#29292d}.panel .sub-action{display:block;width:100%;padding:6px 7px;text-align:right;background:#ffffff0b;border:1px solid #fff2;border-radius:7px;margin:3px 0;pointer-events:auto}.panel small{display:block;font-size:11px;color:#ddd;padding:6px 0;line-height:1.45}.panel a{color:#e4caff;display:block;padding:8px;pointer-events:auto}.panel input{max-width:100%;pointer-events:auto}.panel button:focus-visible,.seek:focus-visible{outline:2px solid #fff}@media(max-height:250px){.topbar{min-height:26px;padding:1px 8px}.topbar .top-icon{width:27px;height:27px;font-size:19px}.center button{width:40px!important;height:40px!important}.center button svg{width:33px!important;height:33px!important}.footer{padding:0 9px 3px}.footer .actions{min-height:24px}.panel{bottom:48px;max-height:60vh}}`+`
:host([data-expanded]) .topbar{top:max(86px,calc(env(safe-area-inset-top) + 26px));left:max(28px,env(safe-area-inset-left));right:max(28px,env(safe-area-inset-right));padding:0;gap:10px;background:none}
:host([data-expanded]) .topbar .top-icon{width:40px;height:40px}
:host([data-expanded]) .footer{left:max(34px,env(safe-area-inset-left));right:max(34px,env(safe-area-inset-right));bottom:max(72px,calc(env(safe-area-inset-bottom) + 34px));padding:0;background:none}
:host([data-expanded]) .center{gap:clamp(30px,15vw,76px)}
:host([data-expanded]) .center button svg{width:34px!important;height:34px!important}
:host([data-expanded]) .center button:nth-child(2) svg{width:44px!important;height:44px!important}
:host([data-expanded]) .track{height:7px}
:host([data-expanded]) .panel{right:max(18px,env(safe-area-inset-right));bottom:max(74px,calc(env(safe-area-inset-bottom) + 53px));width:min(360px,calc(100% - 40px))}
:host([data-expanded]) .footer .row{color:#ddd;font-size:12px}
@media(orientation:landscape){:host([data-expanded]) .topbar{top:max(18px,env(safe-area-inset-top));left:max(44px,env(safe-area-inset-left));right:max(44px,env(safe-area-inset-right))}:host([data-expanded]) .footer{left:max(48px,env(safe-area-inset-left));right:max(48px,env(safe-area-inset-right));bottom:max(20px,env(safe-area-inset-bottom))}:host([data-expanded]) .panel{bottom:88px}}
:host(:not([data-expanded])) .topbar button[data-full-only]{display:none}
.panel{backdrop-filter:blur(21px);-webkit-backdrop-filter:blur(21px);width:min(300px,calc(100% - 16px));padding:5px;border-radius:22px}.panel[data-which=main]:not([hidden]){display:grid;gap:1px;padding:5px}.panel[data-which=main] .sub-action{display:flex;align-items:center;justify-content:space-between;gap:10px;min-height:42px;padding:6px 11px;margin:0;text-align:start;font-size:13px;border-radius:11px}.panel[data-which=main] .sub-action small{color:#d8dbe0;font-size:12px}.panel{color:#fff;direction:rtl;max-height:min(255px,46dvh);overflow:auto;overscroll-behavior:contain}.panel .sub-action:active,.panel .sub-action.sora-hover{background:#ffffff46}.panel .sub-action{padding:5px 7px;margin:2px 0}
:host([data-dim]) button,:host([data-dim]) .seek,:host([data-dim]) .panel{pointer-events:none!important}
 .panel{transform-origin:bottom right;transition:opacity .18s cubic-bezier(.2,.7,.2,1),transform .18s cubic-bezier(.2,.7,.2,1);will-change:opacity,transform}
 .panel:not([hidden]){animation:soraPanelIn .2s cubic-bezier(.16,.8,.2,1) both}
 @keyframes soraPanelIn{from{opacity:0;transform:translate3d(0,6px,0) scale(.97)}to{opacity:1;transform:translate3d(0,0,0) scale(1)}}
 @media(prefers-reduced-motion:reduce){.panel:not([hidden]){animation:none}}
`;root.append(style);
const footer=document.createElement('div');footer.className='footer';const row=document.createElement('div');row.className='row';const pb=makeButton(v.paused?'play':'pause','تشغيل وإيقاف',()=>{if(v.paused){try{Promise.resolve(v.play()).catch(()=>{restoreSitePlayer(v)})}catch{}}else v.pause()});pb.style.cssText='display:grid;place-items:center;width:36px;height:36px;pointer-events:auto;cursor:pointer;filter:drop-shadow(0 1px 3px #000b)';const time=document.createElement('span'),space=document.createElement('span');space.className='space';
const ui=window.soraPlayerUI112;
ui.addStyles(root);
ui.controlStyle(root);
const surface=document.createElement('div');surface.className='sora-video-surface';
const shade=document.createElement('div');shade.className='sora-video-shade';root.append(surface,shade);
for(const type of ['pointerdown','pointerup','touchstart','touchmove','touchend','touchcancel','click','dblclick','contextmenu','keydown']){
 root.addEventListener(type,event=>event.stopPropagation());
}
const panel=document.createElement('div');
panel.className='panel sora-player-menu';panel.hidden=true;
panel.setAttribute('aria-label','خيارات تشغيل الفيديو');
function iconButton(label,path){const button=document.createElement('button');button.className='icon';button.type='button';button.setAttribute('aria-label',label);const svg=document.createElementNS(NS,'svg');svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('width','19');svg.setAttribute('height','19');svg.setAttribute('aria-hidden','true');const p=document.createElementNS(NS,'path');p.setAttribute('d',path);p.setAttribute('fill','none');p.setAttribute('stroke','white');p.setAttribute('stroke-width','1.6');p.setAttribute('stroke-linecap','round');p.setAttribute('stroke-linejoin','round');svg.append(p);button.append(svg);return button}
const quality=iconButton('الجودة','M3 5H21V19H3Z M7 9V15 M7 12H10 M10 9V15 M13 9H15Q18 9 18 12Q18 15 15 15H13Z');const settings=iconButton('إعدادات SORA','M4 7H20 M4 17H20 M8 4V10 M16 14V20');const cc=iconButton('الترجمة','M3 5H21V19H3Z M10 9H7V15H10 M17 9H14V15H17');
function selectRow(label,options,value,onchange){const l=document.createElement('label'),sp=document.createElement('span'),sel=document.createElement('select');sp.textContent=label;sel.setAttribute('aria-label',label);for(const [val,name] of options){const o=document.createElement('option');o.value=val;o.textContent=name;sel.append(o)}sel.value=String(value);sel.onchange=()=>onchange(sel.value);l.append(sp,sel);panel.append(l)}
function subButton(label,fn,value){
 const button=ui.row(label,fn,value);
 panel.append(button);
 return button;
}
function captionChoices(){
 const site=playerCaptions(v),tracks=nativeTracks(v),imported=importedTracks.get(v)?.track;
 const siteOff=site?.options.find(([id,label])=>Number(id)<0||/إيقاف|بدون|^off$/i.test(label));
 const disable=()=>{if(siteOff)site.choose(siteOff[0]);for(const track of tracks)track.mode='disabled'};
 const items=[],names=new Set();
 function add(title,selected,action,key=title.toLowerCase().trim()){
  if(names.has(key))return;
  names.add(key);items.push({title,selected,action});
 }
 for(const [value,title] of site?.options||[]){
  if(value===siteOff?.[0])continue;
  add(title,String(value)===String(site.current)&&imported?.mode!=='showing',()=>{
   if(imported)imported.mode='disabled';
   site.choose(value);
  });
 }
 for(const [index,track] of tracks.entries()){
  add(captionsLabel(track,index),track.mode==='showing',()=>{
   disable();track.mode='showing';
  },track===imported?'sora:imported':undefined);
 }
 return [{title:'بدون ترجمة',selected:!items.some(item=>item.selected),action:disable},...items];
}
function captionMenuItems(){
 return [...captionChoices().slice(0,18).map(item=>({...item,action:()=>{chooseCaption19(item)}})),{title:'ملفات الترجمة والمزامنة',icon:'doc.badge.plus',action:()=>openPanel('cc')}];
}
function captionPanel(){
 panel.replaceChildren();
 const p=playerCaptions(v),tracks=nativeTracks(v),note=document.createElement('small');
 const choices=captionChoices();
 selectRow('الترجمة',choices.map((item,index)=>[index,item.title]),Math.max(0,choices.findIndex(item=>item.selected)),index=>{
  try{chooseCaption19(choices[index])}catch{note.textContent='تعذر تغيير الترجمة'}
 });
 panel.append(note);
const more=document.createElement('details');const summary=document.createElement('summary');summary.textContent='خيارات إضافية';more.append(summary);panel.append(more);more.style.cssText='font-size:11px;color:#ddd;margin-top:4px;cursor:pointer';
const addButton=(label,fn)=>{const b=document.createElement('button');b.type='button';b.className='sub-action';b.textContent=label;b.onclick=e=>{stop(e);fn()};more.append(b);return b};addButton('تحديث المسارات',captionPanel);
const file=document.createElement('input');file.type='file';file.accept='.srt,.vtt,text/vtt,application/x-subrip';file.setAttribute('aria-label','إضافة ملف ترجمة');file.style.display='none';more.append(file);addButton('إضافة ترجمة SRT / VTT',()=>file.click());file.onchange=async()=>{try{const f=file.files?.[0];if(!f)return;if(f.size>5*1024*1024)throw Error('ملف الترجمة أكبر من 5 ميغابايت');if(p){const off=p.options.find(([n,l])=>Number(n)<0||/إيقاف|بدون|^off$/i.test(l));if(off)p.choose(off[0])}importCaptions(v,await f.text(),f.name);captionPanel()}catch(e){note.textContent=e.message||'تعذر فتح الترجمة'}};
const search=document.createElement('a');search.href='https://www.opensubtitles.com/';search.target='_blank';search.rel='noopener noreferrer';search.textContent='البحث عن ترجمة في OpenSubtitles';more.append(search);
const data=importedTracks.get(v);if(data){const label=document.createElement('small');label.textContent='مزامنة الملف: '+data.offset.toFixed(1)+' ثانية';more.append(label);addButton('تقديم الترجمة 0.5 ثانية',()=>{shiftCaptions(v,-.5);label.textContent='مزامنة الملف: '+data.offset.toFixed(1)+' ثانية'});addButton('تأخير الترجمة 0.5 ثانية',()=>{shiftCaptions(v,.5);label.textContent='مزامنة الملف: '+data.offset.toFixed(1)+' ثانية'})}
if(!p&&!tracks.length)addButton('خيارات الترجمة الأصلية للموقع',()=>{setPlayerChoice('original');const r=v.closest(sitePlayerSelector)||v.parentElement;const btn=r?.querySelector('.jw-icon-cc,.vjs-subs-caps-button button,[data-plyr="captions"],button[aria-label*="subtitle" i],button[aria-label*="caption" i],button[aria-label*="ترجمة"]');try{btn?.click()}catch{}});
}
function openPanel(which) {
 if (!panel.hidden && panel.dataset.which===which) {
  u.__soraDismissPanel();return;
 }
 const opening=panel.hidden;
 panel.dataset.which=which;
 panel.replaceChildren();
 if (which==='main') {
  subButton('المشغّل',()=>openPanel('mode'),'');
  for(const item of additional19())if(item.action)subButton(item.title,()=>{u.__soraDismissPanel();item.action()},'');
  subButton('سرعة التشغيل',()=>openPanel('settings'),String(v.playbackRate)+'×');
  subButton('الترجمة',()=>openPanel('cc'),'');
  subButton(ui.labels.quality,()=>openPanel('quality'),v.videoHeight?v.videoHeight+'p':'تلقائي');

 } else if (which==='settings') {
  selectRow('السرعة',['0.5','0.75','1','1.25','1.5','1.75','2'].map(n=>[n,n+'×']),v.playbackRate,val=>{
   unlock();
   try { chooseRate19(val) } catch {}
  });
 } else if (which==='quality') {
  const quality=playerQuality(v);
  if (quality) selectRow('جودة الفيديو',quality.options,quality.current,value=>{
   try { chooseQuality19(quality,value) } catch { panel.append(ui.row('تعذر تغيير الجودة')) }
  });
  else { const message=document.createElement('small');message.textContent='يحدد المصدر الجودة تلقائيًا';panel.append(message) }
 } else if (which==='mode') {
  fillPlayerModes(panel,v,()=>u.__soraDismissPanel());
 } else captionPanel();
 panel.prepend(ui.heading(ui.labels[which]||'المشغّل',()=>which==='main'?u.__soraDismissPanel():openPanel('main'),which!=='main'));
 panel.hidden=false;
 panel.classList.toggle('sora-player-enter',opening);
 panel.scrollTop=0;
 u.setAttribute('data-island','');
 u.__panel94();
 clearTimeout(timer);
}
function additional19(){
 const items=[];
 if(nextEpisode19())items.push({title:'الحلقة التالية',icon:'forward.end',action:goNext19});
 if(topFrame&&window.webkit?.messageHandlers?.soraMedia)items.push({title:'المشاهدة لاحقًا',icon:'bookmark',action:()=>window.webkit.messageHandlers.soraMedia.postMessage({kind:'later19'})});
 if(v.audioTracks?.length>1){
  const tracks=Array.from(v.audioTracks);
  items.push({title:'الصوت',icon:'speaker.wave.2',children:tracks.map((track,i)=>({
   title:track.label||track.language||'مسار '+(i+1),selected:track.enabled,
   action:()=>tracks.forEach(t=>t.enabled=t===track)
  }))});
 }
 if(expanded?.v===v)items.push({title:getComputedStyle(v).objectFit==='cover'?'ملاءمة الفيديو':'تعبئة الشاشة',icon:'aspectratio',action:()=>{
   v.style.setProperty('object-fit',getComputedStyle(v).objectFit==='cover'?'contain':'cover','important');place()
 }});
 return items;
}
function nativePlayer121(anchor){
 const rates=[.5,.75,1,1.25,1.5,1.75,2].map(rate=>({
  title:rate+'×', selected:v.playbackRate===rate, action:()=>chooseRate19(rate)
 }));
 const quality=playerQuality(v);
 const qualities=quality?.options?.slice(0,12).map(([value,label])=>({
  title:label,selected:String(value)===String(quality.current),action:()=>chooseQuality19(quality,value)
 }));
 return ui.native(anchor,[
  {title:'المشغّل',icon:'play.rectangle',children:modeChoices121(v,()=>openFullscreen(v))},
  ...additional19(),
  {title:'سرعة التشغيل',icon:'speedometer',children:rates},
  {title:'الترجمة',icon:'captions.bubble',children:captionMenuItems()},
  {title:v.videoHeight?'الجودة · '+v.videoHeight+'p':'جودة الفيديو',icon:'rectangle.on.rectangle',children:qualities?.length?qualities:[{title:'الجودة حسب المصدر',action:()=>openPanel('quality')}]}
 ],'player');
}
settings.replaceChildren(ui.icon('more'));cc.replaceChildren(ui.icon('cc'));settings.setAttribute('aria-label','خيارات المشغل');settings.onclick=e=>{stop(e);if(!nativePlayer121(settings))openPanel('main')};cc.onclick=e=>{stop(e);if(!ui.native(cc,captionMenuItems(),'player'))openPanel('cc')};const expand=iconButton('تكبير مساحة الفيديو','M3 9V3H9 M15 3H21V9 M21 15V21H15 M9 21H3V15');expand.dataset.expand='';expand.replaceChildren(ui.icon('expand'));expand.onclick=e=>{stop(e);if(expanded?.v===v){autoLandscapeTried.add(v);fadeControls(u,false);exitExpandedSmooth(v,()=>{place();fadeControls(u,true);arm()})}else {toggleExpanded(v);place();arm()};expand.setAttribute('aria-label',expanded?'استعادة حجم الفيديو':'تكبير مساحة الفيديو')};if(expanded?.v===v)expand.setAttribute('aria-label','استعادة حجم الفيديو');quality.onclick=e=>{stop(e);openPanel('quality')};const rest=document.createElement('span');rest.className='remaining';const actions=document.createElement('div');actions.className='actions';actions.append(settings,expand,cc);row.append(time,space,rest);const center=document.createElement('div');center.className='center';center.append(makeButton('back','ترجيع عشر ثوان',()=>{seek(v,-10);refresh();arm()}),pb,makeButton('forward','تقديم عشر ثوان',()=>{seek(v,10);refresh();arm()}));root.append(center);
const topbar=document.createElement('div');topbar.className='topbar';
function topIcon(label,svgString,fn){const b=document.createElement('button');b.type='button';b.className='top-icon';b.setAttribute('aria-label',label);b.innerHTML=svgString;b.onclick=e=>{stop(e);fn()};return b}
const cross=topIcon('إغلاق المشغل','<svg viewBox="0 0 28 28"><path d="M5 5 L23 23 M23 5 L5 23"/></svg>',()=>{if(expanded?.v===v){fadeControls(u,false);exitExpandedSmooth(v,()=>{place();fadeControls(u,true);arm()})}else hide()});
const pip=topIcon('صورة داخل صورة','<svg viewBox="0 0 28 28"><rect x="3" y="5" width="22" height="18" rx="2"/><rect x="14" y="14" width="10" height="8" fill="white" stroke="none"/></svg>',()=>{try{if(typeof v.webkitSetPresentationMode==='function')v.webkitSetPresentationMode('picture-in-picture');else if(typeof v.requestPictureInPicture==='function')v.requestPictureInPicture().catch(()=>{})}catch{}});
const airplay=topIcon('AirPlay','<svg viewBox="0 0 28 28"><rect x="3" y="3" width="22" height="17" rx="2"/><path d="M14 16 L22 25 H6 Z" fill="white" stroke="none"/></svg>',()=>{try{v.webkitShowPlaybackTargetPicker?.()}catch{}});
const mute=topIcon('تشغيل أو كتم الصوت','<svg viewBox="0 0 28 28"><path d="M4 10 H10 L17 4 V24 L10 18 H4 Z M21 10 Q26 14 21 18"/></svg>',()=>{v.muted=!v.muted});
for(const [button,id,kind] of [[cross,'close','close'],[pip,'pip','pip'],[airplay,'airplay','airplay'],[mute,'mute',v.muted?'muted':'mute']]){
 ui.markControl(button,id);button.replaceChildren(ui.icon(kind));
}
airplay.hidden=typeof v.webkitShowPlaybackTargetPicker!=='function';
const spacer=document.createElement('span');spacer.className='spacer';pip.dataset.fullOnly="";cross.hidden=true;topbar.append(cross,pip,airplay,spacer,mute);root.append(topbar);
const seekBar=document.createElement('div');seekBar.className='seek';seekBar.tabIndex=0;seekBar.setAttribute('role','slider');seekBar.setAttribute('aria-label','موضع الفيديو');seekBar.setAttribute('aria-valuemin','0');const track=document.createElement('div');track.className='track';const fill=document.createElement('div');fill.className='fill';track.append(fill);const thumb=document.createElement('div');thumb.className='thumb';seekBar.append(track,thumb);footer.append(actions,seekBar,row);root.append(footer,panel);let clearance;
style.textContent+=`
 :host([data-island]) :is(.center,.topbar,.footer,[data-studio-moved]){opacity:.18!important;pointer-events:none!important}
 .panel.sora-player-menu:not([hidden]){position:absolute!important;display:block!important;right:auto!important;bottom:auto!important;
  width:min(226px,calc(100% - 12px))!important;max-height:calc(100% - 8px)!important;z-index:30!important;pointer-events:auto!important;touch-action:pan-y;
  transform-origin:bottom right}
 .panel.sora-player-menu .sora-player-row{min-height:37px}
 .sora-video-surface{position:absolute;pointer-events:auto;z-index:0;touch-action:pan-y;user-select:none}
 :host([data-expanded]) .sora-video-surface{touch-action:none}
 :host([data-retiring]) .sora-video-surface{pointer-events:none}
 :host [hidden]{display:none!important}
 :host([data-expanded]) [data-sora-control="expand"]{display:none!important}
 :host [data-studio-moved]{min-width:0!important;min-height:0!important;}
 :host .topbar [data-sora-control="close"]{width:36px;height:36px}
 :host .track{height:var(--track15,5px)!important;background:#9aabbe75!important;box-shadow:0 0 0 1px #fff3,0 1px 6px #0007;transition:scale .16s}
 :host .seek{overflow:visible!important;touch-action:none}
 .seek:before{content:'';position:absolute;inset:-11px 0}
 .seek.active .track{scale:1 1.42}
 :host .seek.active .thumb{width:30px;height:20px;border-radius:20px;background:#ffffff60;backdrop-filter:blur(9px);border:1px solid #fffd;box-shadow:inset 0 2px 4px #fffa,0 3px 10px #0007}
 .stamp15{position:absolute;bottom:calc(50% + 18px);transform:translateX(-50%);background:#10121dde;color:white;font:600 12px system-ui;font-variant-numeric:tabular-nums;border:1px solid #fff4;border-radius:13px;padding:5px 9px;text-align:center;pointer-events:none}
 .stamp15 canvas{display:block;border-radius:8px;margin:0 auto 3px;width:100px}
 .seek:not(.active) .stamp15{display:none}
 :host button[data-sora-control]:active{scale:1.09}
 @media(prefers-reduced-motion:reduce){.track,.thumb{transition:none!important}}

 :host([data-expanded]) .topbar{inset:max(10px,env(safe-area-inset-top)) max(14px,env(safe-area-inset-right)) auto max(14px,env(safe-area-inset-left))!important}
 :host([data-expanded]) .footer{padding-bottom:env(safe-area-inset-bottom);padding-inline:max(4px,env(safe-area-inset-left)) max(4px,env(safe-area-inset-right))}
 :host([data-expanded]) .center button,:host .topbar button{background:rgba(12,14,20,.6);border:1px solid #ffffff24;color:white}
 @media(prefers-reduced-motion:no-preference){.panel.sora-player-menu:not([hidden]){animation:menu14 .18s ease-out} @keyframes menu14{from{opacity:0;transform:scale(.92)}}}
 :host([data-expanded]) .footer{inset:auto 11px 9px!important}
 :host .panel.sora-player-menu:not([hidden]){width:min(196px,calc(100% - 12px))!important;}
 
 .panel.sora-player-menu select{max-width:65%}
`;
u.__panel94=()=>{
 if(panel.hidden)return;
 const expanded=u.hasAttribute('data-expanded');
 const key=(expanded?'full':'inline')+(innerWidth>innerHeight?'Landscape':'Portrait');
 const conf=studioConfig()?.modes?.[key]?.find(item=>item.id==='panel');
 const control=settings.getBoundingClientRect(), bounds=u.getBoundingClientRect();
 const w=u.clientWidth,h=u.clientHeight,pw=panel.offsetWidth,ph=panel.offsetHeight;
 const manual=conf && (conf.x!==50 || conf.y!==50);
 const x=manual?w*conf.x/100-pw/2:control.right-bounds.left-pw;
 const y=manual?h*conf.y/100-ph/2:control.top-bounds.top-ph-6;
 panel.style.setProperty('left',Math.max(5,Math.min(w-pw-5,x))+'px','important');
 panel.style.setProperty('top',Math.max(4,Math.min(h-ph-4,y))+'px','important');
};
panel.addEventListener('toggle',()=>u.__panel94(),true);

 if(persistentCaption?.video===v){clearance=persistentCaption;clearance.setFooter(footer)}
 else{discardCaptionManager();clearance=captionClearance(v,footer);persistentCaption=clearance}
 startCaptionMonitor();
let timer,dragging=false,preview=null,dragPointer=null;
const fmt=n=>Number.isFinite(n)?(n>=3600?Math.floor(n/3600)+':':'')+String(Math.floor(n/60)%60).padStart(2,'0')+':'+String(Math.floor(n)%60).padStart(2,'0'):'--:--';
let lastCaptionTry=0,captionSource=null,chosen=false;
const advance=document.createElement('button');
advance.type='button';advance.className='advance19';advance.textContent='الحلقة التالية  ‹';advance.hidden=true;
advance.onclick=e=>{stop(e);goNext19()};root.append(advance);
style.textContent+=`
 .advance19:not([hidden]){position:absolute;left:max(8px,env(safe-area-inset-left));bottom:24%;height:38px;padding:0 15px;border-radius:21px;background:#eef6ffed;color:#0a101d;font:600 13px system-ui;pointer-events:auto;z-index:8;direction:rtl}
 :host([data-island]) .advance19{display:none!important}
`;
let dismissNext20=false,nextSource20=null;let lastNext19=-3000,nextHref19='';
function nextEpisode19(){
 if(window!==top)return '';
 for(const sel of ['a[data-next-episode][href],a.next-episode[href]','a[rel~=next][href],link[rel~=next][href]','a[aria-label*="next episode" i][href],a[title*="الحلقة التالية"][href]']){
  for(const link of document.querySelectorAll(sel)){
   try{
    const url=new URL(link.href,location.href);
    if(url.origin!==location.origin||url.pathname+url.search===location.pathname+location.search||url.username||url.password||bad(url.href))continue;
    if(sel.startsWith('a[rel')&&!/(?:episode|الحلقة|حلقة|مشاهدة|watch|\bep[-_/]?\d)/i.test(decodeURI(url.pathname)+' '+(link.textContent||'')))continue;
    return url.href
   }catch{}
  }
 }
 return ''
}
function goNext19(){const dest=nextEpisode19();if(dest){v.pause();location.assign(dest)}}
const cancelNext20=document.createElement('button');cancelNext20.className='advance19';cancelNext20.textContent='إلغاء';cancelNext20.hidden=true;cancelNext20.style.bottom='calc(24% + 42px)';root.append(cancelNext20);
cancelNext20.onclick=e=>{stop(e);dismissNext20=true;cancelNext20.hidden=advance.hidden=true;arm()};
function end20(){
 if(window.__soraAutoNext20&&!document.hidden&&!dismissNext20&&nextHref19&&nextHref19===nextEpisode19()&&v.currentSrc===nextSource20&&v.ended&&v.duration>90&&controls===u&&/^https?:/.test(nextHref19)){
  const match=[...document.querySelectorAll('a[data-next-episode][href],a.next-episode[href]')].some(a=>a.href===nextHref19);
  if(match)goNext19()
 }
}
v.addEventListener('ended',end20);
function refreshNext19(){
 if(nextSource20!==v.currentSrc){nextSource20=v.currentSrc;nextHref19='';lastNext19=-3000;dismissNext20=false}
 cancelNext20.hidden=true;
 if(dismissNext20)return;
 
 if(v.duration>90&&v.duration-v.currentTime<=45){
  if(Date.now()-lastNext19>2000){lastNext19=Date.now();nextHref19=nextEpisode19()}
  if(advance.hidden&&nextHref19&&controls===u){clearTimeout(timer);fadeControls(u,true)}
  advance.hidden=!nextHref19;
  const auto=!!(window.__soraAutoNext20&&nextHref19&&[...document.querySelectorAll('a[data-next-episode][href],a.next-episode[href]')].some(a=>a.href===nextHref19));
  cancelNext20.hidden=!auto;
  const title=auto?'التالية خلال '+Math.ceil(v.duration-v.currentTime)+' ث':'الحلقة التالية';
  if(advance.textContent!==title)advance.textContent=title;
 }else if(!advance.hidden){advance.hidden=true;arm()}
}
function chooseCaption19(item){
 if(!item)return;
 captionOverrides15.set(v,v.currentSrc);chosen=true;item.action();
 try{localStorage.setItem('sora.cc.choice19',item.title)}catch{}
}
function chooseQuality19(quality,value){
 quality.choose(value);
 const name=quality.options.find(o=>String(o[0])===String(value))?.[1];
 if(name)try{localStorage.setItem('sora.video.quality19',name)}catch{}
}
function chooseRate19(rate){
 unlock();v.playbackRate=Number(rate);
 try{localStorage.setItem('sora.rate.19',String(rate))}catch{}
}
let qualityApplied=false,qualityRetries=0;

function preferArabic15(){
 if(captionSource!==v.currentSrc){
  captionSource=v.currentSrc;chosen=false;qualityApplied=false;qualityRetries=0;
  try{const rate=Number(localStorage.getItem('sora.rate.19'));if(rate>=.5&&rate<=2&&!lock)v.playbackRate=rate}catch{}
 }
 if(!qualityApplied&&qualityRetries<7&&Date.now()-lastCaptionTry>=1200){
  qualityRetries++;
  try{
   const label=localStorage.getItem('sora.video.quality19');
   if(!label)qualityApplied=true;
   else{const q=playerQuality(v),item=q?.options.find(o=>o[1]===label);
    if(item){qualityApplied=true;if(String(q.current)!==String(item[0]))q.choose(item[0])}}
  }catch{}
 }
 if(chosen||captionOverrides15.get(v)===v.currentSrc||importedTracks.has(v)||!soraMode(v)||Date.now()-lastCaptionTry<1200)return;
 lastCaptionTry=Date.now();
 try{
  const options=captionChoices();let preferred='';
  try{preferred=localStorage.getItem('sora.cc.choice19')}catch{}
  const ar=options.find(x=>x.title===preferred)||options.find(x=>/العربي|عربي|arabic|^ara?($|[-_ ])/i.test(x.title));
  if(ar){if(!ar.selected)ar.action();chosen=captionChoices().some(x=>x.selected&&x.title===ar.title)}
 }catch{}
}
const refresh=()=>{if(!dragging){preferArabic15();refreshNext19()}const d=v.duration,valid=Number.isFinite(d)&&d>0,t=dragging&&preview!==null?preview:v.currentTime||0;time.textContent=fmt(t);rest.textContent=valid?'−'+fmt(Math.max(0,d-t)):'−--:--';seekBar.setAttribute('aria-disabled',String(!valid));seekBar.setAttribute('aria-valuemax',String(valid?d:0));seekBar.setAttribute('aria-valuenow',String(Math.round(t)));seekBar.setAttribute('aria-valuetext',fmt(t));seekBar.style.setProperty('--pct',(valid?Math.max(0,Math.min(100,t/d*100)):0)+'%');thumb.style.left=valid?`clamp(16px, ${Math.max(0,Math.min(100,t/d*100))}%, calc(100% - 16px))`:'16px'};
const updatePlay=()=>{if(v.paused&&controls===u)fadeControls(u,true);pb.replaceChildren(glyph(v.paused?'play':'pause'));pb.setAttribute('aria-label',v.paused?'تشغيل':'إيقاف مؤقت');arm()};
const updateAudio=()=>{mute.replaceChildren(ui.icon(v.muted?'muted':'mute'));mute.style.removeProperty('opacity');mute.setAttribute('aria-pressed',String(v.muted))};
const updateLock=()=>{const button=root.querySelector('[data-sora-control="lock"]');button?.setAttribute('aria-pressed',String(lock?.v===v));button?.setAttribute('aria-label',lock?.v===v?'إلغاء تثبيت السرعة':'تثبيت سرعة 2×')};
const arm=()=>{clearTimeout(timer);if(!panel.hidden||v.paused||!advance.hidden)return;timer=setTimeout(()=>{if(!dragging&&controls===u)fadeControls(u,false)},4200)};
 u.__soraDismissPanel=()=>{if(panel.hidden)return false;panel.hidden=true;u.removeAttribute('data-island');arm();return true};u.__soraVideo=v;u.__soraReveal=()=>{fadeControls(u,true);arm()};
 keepControls=()=>{refresh();arm()};
function commitSeek(value){const d=v.duration;if(!Number.isFinite(d)||d<=0||!Number.isFinite(value))return;try{v.currentTime=Math.max(0,Math.min(d,value))}catch{}}
// Bound memory and avoid opening a second media connection while scrubbing.
const stamp=document.createElement('div');stamp.className='stamp15';seekBar.append(stamp);
const stills=new Map();
let sampleStep19=window.__soraLowPower19?10:3;
let sampled=-1,source15='';
function sample15(){
 const step=window.__soraLowPower19?10:3;
 if(source15!==v.currentSrc||sampleStep19!==step){source15=v.currentSrc;sampleStep19=step;stills.clear();sampled=-1}
 if(dragging||v.paused||v.seeking||v.mediaKeys||!v.videoWidth||!Number.isFinite(v.duration)||document.hidden)return;
 const t=Math.floor(v.currentTime/sampleStep19);
 if(t===sampled)return;
 sampled=t;
 try{
  const c=document.createElement('canvas');c.width=160;c.height=90;
  const k=Math.min(160/v.videoWidth,90/v.videoHeight),w=v.videoWidth*k,h=v.videoHeight*k;
  c.getContext('2d').drawImage(v,(160-w)/2,(90-h)/2,w,h);
  c.soraTime=v.currentTime;stills.set(t,c);if(stills.size>(window.__soraLowPower19?18:96))stills.delete(stills.keys().next().value);
 }catch{}
}
v.addEventListener('timeupdate',sample15);
const reset15=()=>{stills.clear();sampled=-1};v.addEventListener('emptied',reset15);
let frame20=0,box20=null,still20=null;
const time20=document.createTextNode('');stamp.append(time20);
stamp.style.width='116px';stamp.style.paddingInline='6px';
function positionPreview(e){
 const a=box20||(box20=seekBar.getBoundingClientRect()),d=v.duration;
 if(!a.width||!Number.isFinite(d)||d<=0)return;
 preview=Math.max(0,Math.min(1,(e.clientX-a.left)/a.width))*d;
 if(frame20)return;
 frame20=requestAnimationFrame(()=>{
  frame20=0;if(!dragging||preview===null||!u.isConnected)return;
  let c=null,dist=sampleStep19;
  const bucket=Math.floor(preview/sampleStep19);
  for(const n of [bucket,bucket-1,bucket+1]){
   const item=stills.get(n);if(item&&Math.abs(item.soraTime-preview)<dist){c=item;dist=Math.abs(c.soraTime-preview)}
  }
  if(c!==still20){still20?.remove();if(c)stamp.prepend(c);still20=c}
  time20.data=fmt(preview);
  const edge=Math.min(a.width/2,60);
  stamp.style.left=Math.min(a.width-edge,Math.max(edge,preview/d*a.width))+'px';
  refresh()
 })
}
seekBar.addEventListener('pointerdown',e=>{if(seekBar.getAttribute('aria-disabled')==='true'||dragging)return;stop(e);clearTimeout(timer);dragging=true;seekBar.classList.add('active');dragPointer=e.pointerId;preview=v.currentTime;try{seekBar.setPointerCapture(e.pointerId)}catch{}positionPreview(e)});
seekBar.addEventListener('pointermove',e=>{if(dragging&&e.pointerId===dragPointer){stop(e);positionPreview(e)}});
function finish(e,commit){if(!dragging||e.pointerId!==dragPointer)return;stop(e);if(commit)positionPreview(e);const value=preview;cancelAnimationFrame(frame20);frame20=0;box20=null;dragging=false;seekBar.classList.remove('active');preview=null;dragPointer=null;if(commit&&value!==null)commitSeek(value);refresh();arm()}
seekBar.addEventListener('pointerup',e=>finish(e,true));seekBar.addEventListener('pointercancel',e=>finish(e,false));seekBar.addEventListener('lostpointercapture',e=>finish(e,false));seekBar.addEventListener('keydown',e=>{if(['ArrowRight','ArrowLeft','Home','End'].includes(e.key)){stop(e);commitSeek(e.key==='Home'?0:e.key==='End'?v.duration:v.currentTime+(e.key==='ArrowRight'?5:-5));refresh();arm()}});
for(const n of ['timeupdate','durationchange','loadedmetadata'])v.addEventListener(n,refresh);for(const n of ['play','pause'])v.addEventListener(n,updatePlay);v.addEventListener('volumechange',updateAudio);v.addEventListener('ratechange',updateLock);root.addEventListener('click',e=>{if(!e.composedPath().includes(panel)&&!e.composedPath().includes(settings))u.__soraDismissPanel?.();arm()},true);let placeFrame20=0;const place=()=>{if(!placeFrame20)placeFrame20=requestAnimationFrame(()=>{placeFrame20=0;if(u.isConnected)layout20()})};const layout20=()=>{box20=null;if(!v.isConnected||!soraMode(v)||v.webkitDisplayingFullscreen){hide();return}const a=visibleMedia(v);if(a.width<120||a.height<75){hide();return}u.toggleAttribute('data-expanded',expanded?.v===v);
 const viewport=window.visualViewport;
 const layout=expanded?.v===v&&innerHeight>innerWidth?
  {left:viewport?.offsetLeft||0,top:viewport?.offsetTop||0,width:viewport?.width||innerWidth,height:viewport?.height||innerHeight}:a;
 positionBox(u,layout);
 positionBox(surface,{left:a.left-layout.left,top:a.top-layout.top,width:a.width,height:a.height});
 u.style.setProperty('--sora-picture-center',(ui.pictureCenter(a.top-layout.top,a.height)/layout.height*100)+'%');
 const mode=(expanded?.v===v?'full':'inline')+(innerWidth>innerHeight?'Landscape':'Portrait');
 const signature=mode+'-'+Math.round(layout.width)+'-'+Math.round(layout.height)+'-'+Math.round(a.top-layout.top);
 if(u.dataset.studioMode!==signature){u.dataset.studioMode=signature;studioApply(u)}
 cross.hidden=expanded?.v!==v;
 const expandedIcon=expanded?.v===v?'collapse':'expand';
 if(expand.dataset.icon!==expandedIcon){expand.dataset.icon=expandedIcon;expand.replaceChildren(ui.icon(expandedIcon))}
 updateLock();
 u.__panel94();
 expand.setAttribute('aria-label',expanded?.v===v?'استعادة حجم الفيديو':'تكبير مساحة الفيديو');placeLock();clearance.update()};addEventListener('scroll',place,true);addEventListener('resize',place);window.visualViewport?.addEventListener('resize',place);v.addEventListener('resize',place);v.addEventListener('loadedmetadata',place);const observer=typeof ResizeObserver==='function'?new ResizeObserver(place):null;observer?.observe(v);const visibility19=()=>{if(!document.hidden)place()};
 document.addEventListener('visibilitychange',visibility19);
 document.addEventListener('fullscreenchange',place);
 const surfaceObserver=new ResizeObserver(place);if(v.parentElement)surfaceObserver.observe(v.parentElement);
 (document.fullscreenElement||document.documentElement).append(u);controls=u;layout20();requestAnimationFrame(()=>fadeControls(u,true));uiCleanup=()=>{v.removeEventListener('ended',end20);cancelAnimationFrame(frame20);cancelAnimationFrame(placeFrame20);v.removeEventListener('timeupdate',sample15);v.removeEventListener('emptied',reset15);reset15();clearTimeout(timer);document.removeEventListener('visibilitychange',visibility19);
 document.removeEventListener('fullscreenchange',place);surfaceObserver.disconnect();observer?.disconnect();v.removeEventListener('resize',place);v.removeEventListener('loadedmetadata',place);removeEventListener('scroll',place,true);removeEventListener('resize',place);window.visualViewport?.removeEventListener('resize',place);for(const n of ['timeupdate','durationchange','loadedmetadata'])v.removeEventListener(n,refresh);for(const n of ['play','pause'])v.removeEventListener(n,updatePlay);v.removeEventListener('volumechange',updateAudio);v.removeEventListener('ratechange',updateLock)};refresh();updateAudio();updatePlay()}
function dragCrop(ex){const v=ex.v,w=innerWidth,h=innerHeight;if(!v.videoWidth||!v.videoHeight)return;const fit=getComputedStyle(v).objectFit;if(fit==='cover'||fit==='fill')return;const k=Math.min(w/v.videoWidth,h/v.videoHeight),x=Math.max(0,(w-v.videoWidth*k)/2),y=Math.max(0,(h-v.videoHeight*k)/2);const el=ex.surface;if(!ex.items.has(el))ex.items.set(el,new Map());const props=ex.items.get(el);if(!props.has('clip-path'))props.set('clip-path',{value:el.style.getPropertyValue('clip-path'),priority:el.style.getPropertyPriority('clip-path')});el.style.setProperty('clip-path',`inset(${y}px ${x}px ${y}px ${x}px)`,'important')}
function endGesture(){clearTimeout(holdTimer);if(!g?.locked)hideHoldBadge();if(g?.fast&&lock?.v!==g.v){try{g.v.playbackRate=g.rate}catch{}}g=null}
function clearTap(){clearTimeout(tapTimer);pending=null}
function toggleMenu(v){if(!soraMode(v))return;prepareInline(v);interactedVideos.add(v);autoLandscape(v);if(controls?.__soraVideo===v){if(controls.__soraDismissPanel?.())return;if(controls.hasAttribute("data-dim"))controls.__soraReveal?.();else fadeControls(controls,false);return}show(v)}
function registerTap(v,x){const r=visibleMedia(v),side=x<r.left+r.width*.35?-1:x>r.left+r.width*.65?1:0;if(pending?.v===v&&pending.side===side){clearTap();if(side===0)togglePlayback(v);else seek(v,side*10);return}clearTap();if(side===0){toggleMenu(v);return}pending={v,side};tapTimer=setTimeout(()=>{pending=null;toggleMenu(v)},185)}
let lastTouch=0;
addEventListener('touchstart',e=>{endGesture();if(e.touches.length!==1){clearTap();return}const t=e.touches[0],v=videoAt(e,t.clientX,t.clientY);if(!v||!soraMode(v))return;prepareInline(v);lastTouch=Date.now();g={v,x:t.clientX,y:t.clientY,rate:lock?.v===v?lock.rate:v.playbackRate,fast:false,moved:false};if(expanded?.v===v)stop(e);holdTimer=setTimeout(()=>{if(!g||!soraMode(g.v)||g.moved||g.v.paused)return;clearTap();g.fast=true;if(lock?.v===g.v){g.releaseLock=true;showHoldBadge(g.v);holdBadge.textContent='↩';return}if(controls)fadeControls(controls,false);try{g.v.playbackRate=2}catch{}showHoldBadge(g.v)},275)},{capture:true,passive:false});
addEventListener('touchmove',e=>{if(!g)return;if(!soraMode(g.v)){clearTap();endGesture();return}const t=e.touches[0];if(!t){endGesture();return}const dx=t.clientX-g.x,dy=t.clientY-g.y;if(g.fast){stop(e);if(g.releaseLock)return;if(holdBadge&&!g.locked){holdBadge.style.transform='translateY('+Math.min(36,Math.max(0,dy))+'px)';holdBadge.textContent=dy>10?'2× ↓':'2×'}if(dy > 36&&Math.abs(dx)<115&&!g.locked){g.locked=true;locked(g.v,g.rate)}return}if(expanded?.v===g.v&&(g.swipe||(dy>12&&dy>Math.abs(dx)*1.25))){stop(e);clearTimeout(holdTimer);clearTap();g.swipe=true;g.moved=true;const el=expanded.surface;dragCrop(expanded);const d=Math.max(0,dy),scale=Math.max(.62,1-d/Math.max(1,innerHeight)*.55);el.style.setProperty('transition','none','important');el.style.setProperty('transform-origin','center center','important');el.style.setProperty('transform',`translate3d(${dx*.35}px,${d}px,0) scale(${scale})`,'important');if(controls)fadeControls(controls,false);g.dy=d;return}if(Math.hypot(dx,dy)>18){g.moved=true;clearTap();endGesture()}},{capture:true,passive:false});
addEventListener('touchend',e=>{if(!g)return;const a=g;endGesture();if(a.releaseLock)unlock();if(a.swipe&&expanded?.v===a.v){stop(e);clearTap();lastTouch=Date.now();const el=expanded.surface;if(a.dy>Math.min(150,innerHeight*.22)){autoLandscapeTried.add(a.v);exitExpandedSmooth(a.v,()=>{hide();show(a.v)})}else{el.style.setProperty('transition','transform 300ms cubic-bezier(.2,.8,.2,1)','important');el.style.setProperty('transform','none','important');const ex=expanded;setTimeout(()=>{if(expanded===ex&&!ex.leaving)el.style.setProperty('clip-path','none','important')},300);controls?.__soraReveal?.()}return}if(!soraMode(a.v)){clearTap();hide();return}stop(e);lastTouch=Date.now();suppress=lastTouch+650;if(a.fast||a.moved){clearTap();return}registerTap(a.v,a.x)},{capture:true,passive:false});
// Some players use pointer handlers instead of clicks. Stop only non-control surface events,
// never the site's actual buttons, sliders, links or menus. Leave scrolling default available.
for(const n of ['pointerdown','pointerup'])addEventListener(n,e=>{const v=videoAt(e,e.clientX,e.clientY);if(v&&soraMode(v))e.stopImmediatePropagation()},{capture:true});
addEventListener('click',e=>{const v=videoAt(e,e.clientX,e.clientY);if(!v||!soraMode(v))return;stop(e);if(Date.now()-lastTouch<800)return;registerTap(v,e.clientX)},true);
addEventListener('contextmenu',e=>{const v=videoAt(e,e.clientX,e.clientY);if(v&&soraMode(v))stop(e)},true);
addEventListener('dblclick',e=>{const v=videoAt(e,e.clientX,e.clientY);if(v&&soraMode(v))stop(e)},true);
for(const n of ['touchcancel','pagehide','fullscreenchange','webkitbeginfullscreen','webkitendfullscreen'])addEventListener(n,()=>{clearTap();endGesture();hide();if(n==='pagehide')unlock();if(n==='pagehide')restoreInline()},{capture:true});
// Small mode switch outside the video when space permits; no changes to site player DOM or media source.
function activeVideo(){if(expanded?.v?.isConnected)return expanded.v;let best=null,area=0;for(const v of videos()){if(v.webkitDisplayingFullscreen)continue;const r=v.getBoundingClientRect(),st=getComputedStyle(v),w=Math.min(r.right,innerWidth)-Math.max(r.left,0),h=Math.min(r.bottom,innerHeight)-Math.max(r.top,0);if(w<120||h<75||st.display==='none'||st.visibility==='hidden'||Number(st.opacity)===0)continue;if(w*h>area){best=v;area=w*h}}return best}
function refreshModeButton(){
 if(!modeButton)return;
 modeButton.setAttribute('aria-label','اختيار المشغّل');
 modeButton.setAttribute('aria-expanded',String(!modeMenu.hidden));
}
function modeNotice(text) {
 const notice=document.createElement('small');notice.textContent=text;
 const menu=modeMenu?.hidden ? controls?.shadowRoot?.querySelector('.sora-player-menu') : modeMenu;
 menu?.append(notice);
}
window.soraIPhone16=()=>{
 const v=activeVideo();
 if(v&&(v.webkitEnterFullscreen||v.webkitEnterFullScreen)&&v.webkitSupportsFullscreen!==false){
  try{(v.webkitEnterFullscreen||v.webkitEnterFullScreen).call(v);clearTap();endGesture();hide();unlock();restoreExpanded();return true}catch{}
 }
 const frame=[...document.querySelectorAll('iframe')].filter(f=>f.clientWidth>180&&f.clientHeight>90).sort((a,b)=>b.clientWidth*b.clientHeight-a.clientWidth*a.clientHeight)[0];
 if(frame){frame.contentWindow.postMessage({soraNative16:true},'*');return true}
 return false;
};
if(!topFrame)addEventListener('message',e=>{if(e.source===parent&&e.data?.soraNative16===true)window.soraIPhone16()});
function openFullscreen(candidate){
 const v=candidate instanceof HTMLVideoElement?candidate:modeVideo;
 const fn=v&&(v.webkitEnterFullscreen||v.webkitEnterFullScreen);
 if(!fn||v.webkitSupportsFullscreen===false){modeNotice('مشغّل الآيفون غير متاح لهذا الفيديو');return}
 try{
  fn.call(v);
  clearTap();endGesture();hide();unlock();restoreExpanded();suppress=0;
  if(modeMenu)modeMenu.hidden=true;
 }catch{modeNotice('تعذر فتح مشغّل الآيفون؛ جرّب تشغيل الفيديو أولًا')}
}
function modeChoices121(video,fallback) {
 const choices=[
  {title:'مشغّل سورا',icon:'play.circle',selected:playerChoice==='sora',action:()=>applyPlayer90('sora')},
  {title:'مشغّل الموقع',icon:'safari',selected:playerChoice==='original',action:()=>applyPlayer90('original')}
 ];
 if(video){
  choices.push({title:'مشغّل الآيفون',icon:'iphone',action:fallback});
 }
 return choices;
}
function fillPlayerModes(menu,video,dismiss){
 const ui=window.soraPlayerUI112;
 for(const [value,label] of [['sora','مشغّل سورا'],['original','مشغّل الموقع']]){
  const button=ui.row(label,()=>{dismiss();applyPlayer90(value)},playerChoice===value?'✓':'');
  button.setAttribute('aria-pressed',String(playerChoice===value));
  menu.append(button);
 }
 if(video){
  menu.append(ui.row('مشغّل الآيفون',()=>openFullscreen(video)));
 }
}
function mountMode(){
 if(modeRoot||!document.body)return;
 const ui=window.soraPlayerUI112;
 modeRoot=document.createElement('div');
 modeRoot.className='sora-player-ui';modeRoot.id='sora52-mode';
 modeRoot.style.cssText='position:fixed!important;z-index:2147483647!important;pointer-events:none!important;display:none!important';
 const shadow=modeRoot.attachShadow({mode:'closed'});
 ui.addStyles(shadow);
 const css=document.createElement('style');
 css.textContent=`.toggle{pointer-events:auto;width:38px;height:38px;color:#fff;background:#191920b9;border:1px solid #ffffff32;border-radius:14px;font:600 20px system-ui;cursor:pointer;touch-action:manipulation}.menu{position:absolute;top:43px;left:0;width:170px;max-height:190px;pointer-events:auto;transform-origin:top left}`;
 modeButton=document.createElement('button');
 modeButton.type='button';modeButton.className='toggle';modeButton.textContent='⋯';
 modeMenu=document.createElement('div');
 modeMenu.className='menu sora-player-menu sora-player-enter';modeMenu.hidden=true;
 function dismiss(){modeMenu.hidden=true;refreshModeButton()}
 modeButton.addEventListener('click',event=>{
  event.stopPropagation();
  if(!modeMenu.hidden){dismiss();return}
  const reveal=()=>{
   modeMenu.replaceChildren();
   fillPlayerModes(modeMenu,modeVideo,dismiss);
   modeMenu.hidden=false;refreshModeButton();
  };
  if(ui.native(modeButton,modeChoices121(modeVideo,reveal),'player'))return;
  modeMenu.replaceChildren();
  fillPlayerModes(modeMenu,modeVideo,dismiss);
  modeMenu.hidden=false;refreshModeButton();
 });
 shadow.append(css,modeButton,modeMenu);
 document.documentElement.append(modeRoot);
 document.addEventListener('click',event=>{if(!event.composedPath().includes(modeRoot))dismiss()},true);
 document.addEventListener('keydown',event=>{if(event.key==='Escape')dismiss()});
}
function placeMode(){if(!document.body)return;mountMode();if(modeVideo?.webkitDisplayingFullscreen){modeRoot.style.setProperty('display','none','important');return}const v=activeVideo();if(v!==modeVideo){clearTap();endGesture();hide();unlock();suppress=0;restoreInline();modeVideo=v;if(modeMenu)modeMenu.hidden=true}if(!v||document.fullscreenElement||document.webkitFullscreenElement){modeRoot.style.setProperty('display','none','important');return}if(requestedSora&&!failedVideos.has(v)&&!v.error&&(v.currentSrc||v.srcObject||v.readyState>0))manualVideos.add(v);if(!soraMode(v)){if(v.paused&&!siteOwnsControls(v)&&!v.hasAttribute('autoplay'))v.controls=true;if(g){clearTap();endGesture()}if(controls)hide();if(lock)unlock();suppress=0}else{const takingOver=inlineState?.v!==v;prepareInline(v);if(takingOver)show(v);if(expanded?.v===v&&expanded.auto&&innerWidth<innerHeight){restoreExpanded();autoLandscapeTried.delete(v)}else if(innerWidth>innerHeight&&interactedVideos.has(v)&&!expanded)autoLandscape(v)}const r=visibleMedia(v);placeLock();modeRoot.style.setProperty('display',expanded?.v===v||controls?.__soraVideo===v||(topFrame&&window.__soraNativeDock98)?'none':'block','important');modeRoot.style.setProperty('left',(expanded?.v===v?Math.max(130,Math.min(innerWidth-42,r.left+155)):Math.max(5,Math.min(innerWidth-170,r.left+5)))+'px','important');modeRoot.style.setProperty('top',(expanded?.v===v?Math.max(5,r.top+8):Math.max(5,r.top+12))+'px','important');refreshModeButton()}
function startMode(){placeMode();let queued=false;const schedule=()=>{if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;placeMode()})};for(const n of ['scroll','resize','loadedmetadata','playing','play','pause','fullscreenchange'])addEventListener(n,schedule,{capture:true,passive:true});let tick=setInterval(()=>{if(!document.hidden&&(modeVideo||document.querySelector('video')))placeMode()},1000);addEventListener('pagehide',()=>clearInterval(tick));addEventListener('pageshow',e=>{if(e.persisted){clearInterval(tick);tick=setInterval(()=>{if(!document.hidden&&(modeVideo||document.querySelector('video')))placeMode()},1000);placeMode()}})}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',startMode,{once:true});else startMode();

// Federated indexed search: only display extracted search-engine results from allowed source hosts.
if(topFrame&&/^www\.google\.[a-z.]+$/.test(host)&&location.pathname==='/search'&&location.hash.startsWith('#sora45=')){
function startSearch(){let data;try{data=JSON.parse(decodeURIComponent(location.hash.slice(8)))}catch{return}if(!data||typeof data.q!=='string'||!Array.isArray(data.sites)||data.sites.length>150)return;const sites=data.sites.filter(s=>typeof s.n==='string'&&/^[a-z0-9.-]+$/i.test(s.h));const q=data.q.trim().slice(0,120);if(!q||!sites.length||!document.body)return;
const wrap=document.createElement('section');wrap.style.cssText='position:relative;z-index:2147483000;direction:rtl;padding:16px;background:#10121b;color:#f5f5fb;font:15px system-ui;border:1px solid #333;border-radius:16px;margin:10px;';const title=document.createElement('h2');title.textContent='نتائج SORA المفهرسة: '+q;const note=document.createElement('p');note.style.cssText='color:#b9b7c9;font-size:13px';note.textContent='البحث جارٍ في المصادر… النتائج المفهرسة لا تضمن توفر البث.';const list=document.createElement('div');list.style.cssText='display:grid;gap:8px';const hideButton=document.createElement('button');hideButton.textContent='إخفاء لوحة النتائج';hideButton.style.cssText='margin:8px 0;padding:8px 12px;background:#c1adff;color:#161124;border:0;border-radius:8px';hideButton.onclick=()=>{list.hidden=!list.hidden;hideButton.textContent=list.hidden?'إظهار لوحة النتائج':'إخفاء لوحة النتائج'};wrap.append(title,note,hideButton,list);document.body.prepend(wrap);
const normal=h=>h.toLowerCase().replace(/^www\./,'');const matches=(h,d)=>normal(h)===normal(d)||normal(h).endsWith('.'+normal(d));const results=new Map();const used=new Set();const tokens=q.toLowerCase().normalize('NFKC').split(/\s+/).filter(Boolean);
function addDoc(doc){let count=0;for(const heading of doc.querySelectorAll('a h3,h3')){let a=heading.closest('a[href]');if(!a)continue;let u;try{u=new URL(a.getAttribute('href'),location.origin);if(u.hostname===location.hostname&&u.pathname==='/url'){const dest=u.searchParams.get('q')||u.searchParams.get('url');if(!dest)continue;u=new URL(dest)}if(!/^https?:$/.test(u.protocol))continue}catch{continue}const s=sites.find(x=>matches(u.hostname,x.h));const text=(heading.textContent||'').trim();if(!s||!text||u.pathname==='/'||used.has(u.href))continue;const hay=(text+' '+decodeURI(u.pathname)).toLowerCase().normalize('NFKC').replace(/[-_]/g,' ');if(!tokens.every(t=>hay.includes(t)))continue;used.add(u.href);const key=s.h;let group=results.get(key);if(!group){group={site:s,items:[]};results.set(key,group)}if(group.items.length<5)group.items.push({u:u.href,t:text});count++}return count}
function display(){list.replaceChildren();for(const group of [...results.values()].sort((a,b)=>a.site.n.localeCompare(b.site.n))){const s=group.site;const card=document.createElement('article');card.style.cssText='border:1px solid #303340;background:#1a1d29;border-radius:12px;padding:12px';const head=document.createElement('div');head.style.cssText='display:flex;align-items:center;gap:10px;font-weight:700';const img=document.createElement('img');img.src='https://www.google.com/s2/favicons?sz=64&domain='+encodeURIComponent(s.h);img.width=32;img.height=32;img.alt='';img.style.borderRadius='6px';const name=document.createElement('span');name.textContent=s.n;head.append(img,name);card.append(head);for(const item of group.items){const a=document.createElement('a');a.href=item.u;a.textContent=item.t;a.style.cssText='display:block;padding:10px 0;color:#d6caff;text-decoration:none;font-size:14px';card.append(a)}list.append(card)}}
let batches=[];for(let i=0;i<sites.length;i+=10)batches.push(sites.slice(i,i+10));function query(group){return q+' ('+group.map(s=>'site:'+s.h).join(' OR ')+')'}
(async()=>{let failed=0,done=0;try{addDoc(document);done++;display()}catch{failed++}for(const group of batches.slice(1)){await new Promise(r=>setTimeout(r,350));try{const u=new URL('/search',location.origin);u.searchParams.set('q',query(group));u.searchParams.set('safe','active');u.searchParams.set('num','10');const res=await fetch(u.href,{credentials:'same-origin',signal:AbortSignal.timeout?AbortSignal.timeout(8500):undefined});if(!res.ok)throw Error('HTTP');const doc=new DOMParser().parseFromString(await res.text(),'text/html');if(doc.querySelector('form[action*="sorry"],#captcha-form')||/\/sorry\//.test(res.url))throw Error('verification');addDoc(doc);done++;display()}catch{failed++;break}note.textContent=`تم فحص ${done} من ${batches.length} مجموعات · ${results.size} مواقع لها نتائج مفهرسة`;}note.textContent=`${results.size} مواقع لها نتائج مطابقة مفهرسة. ${failed?'تعذّر إكمال البحث؛ بعض المصادر لم تُفحص.':'انتهى فحص الاستعلامات المتاحة.'} لا يثبت ذلك توفر البث.`;if(!results.size){const p=document.createElement('p');p.textContent='لم نجد نتائج مؤكدة من الفهرس. يمكنك استخدام نتائج Google الأصلية أسفل اللوحة.';list.append(p)}})();}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',startSearch,{once:true});else startSearch()}
// SORA 5.1: independent in-page navigation. Do not alter video, page geometry, or existing gestures.
if(topFrame && !window.__soraNativeDock98 && !/^www\.google\.[a-z.]+$/.test(host)) (function(){
 let CATALOG=[{"label": "الأنمي", "items": [["JJBA", "https://jjba.lol/"], ["Gotaku", "https://gotaku.to/"], ["AnimeX", "https://animex.one/"], ["AniClover", "https://aniclover.cc/"], ["ReAnime", "https://reanime.cz/"], ["animepahe", "https://animepahe.pw/"], ["Anikoto", "https://anikototv.bz/"], ["Enma", "https://enma.lol/"], ["Miruro", "https://miruro.to/"], ["anipm", "https://ani.pm/"], ["anidream", "https://anidream.to/"], ["AnimeNexus", "https://anime.nexus/"], ["Anikage", "https://anikage.cc/"], ["AniDap", "https://anidap.lol/"], ["Aniflix", "https://aniflix.uno/"], ["Anistream", "https://anistream.one/"], ["KickAssAnime", "https://kaa.lt/"], ["Justanime", "https://justanime.to/"], ["AniWaves", "https://aniwaves.tv/"], ["Animeheaven", "https://animeheaven.me/"], ["Anitaku", "https://anitaku.io/"], ["Lunar", "https://lunarx.to/"], ["FAnime", "https://fanime.tv/"]]}, {"label": "أفلام ومسلسلات", "items": [["MovieBox", "https://movieboxph.org/"], ["HiTV", "https://hitvweb.org/"], ["1Waves", "https://1waves.gd/"], ["1Flex", "https://1flex.org/"], ["1Tube", "https://1tube.org/"], ["MeowTV", "https://meowtv.ru/"], ["Cinelite", "https://cinelite.xyz/"], ["Rivo", "https://rivo.st/"], ["RiveStream", "https://rivestream.app/"], ["FlickyStream", "https://flickystream.mov/"], ["CinemaBZ", "https://cinema.army/"], ["Primeflix", "https://primeflix.to/"], ["Nepu", "https://nepu.cc/"], ["Flixgaze", "https://flixgaze.com/"], ["Movy", "https://movy.sx/"], ["Cinejoy", "https://cinejoy.pk/"], ["HollyMovieHD", "https://hollymoviehd.cc/"], ["CinemaCity", "https://cinemacity.cc/"], ["Onlyflix", "https://onlyflix.to/"], ["Bingr", "https://bingr.st/"], ["PopcornMovies", "https://popcornmovies.st/"], ["LookMovie", "https://lookmovie2.to/"], ["Dulo", "https://dulo.mov/"], ["StreamingUnity", "https://streamingunity.day/"], ["Netplayz", "https://netplayz.top/"], ["Atlantic", "https://atlantic.bz/"]]}, {"label": "مواقع التطبيقات", "items": [["VyseTV", "https://vysetv.cc/"], ["BeeTV", "https://beetvs.com.co/"], ["HDO Box", "https://hdobox.net/"], ["MovieBox (دليل التطبيقات)", "https://moviesbox.com.co/"], ["NetMirror", "https://netmirror.gg/"], ["PikaShow", "https://pikashowtv.in/"], ["MobiFlix", "https://mobiflix.net/"], ["YouCine", "https://youcineapkpro.com/"], ["PlayFy", "https://playfy.live/"]]}];
 const bridgeSend=s=>{try{window.webkit.messageHandlers.soraOpen.postMessage(s);return true}catch{return false}};
 window.soraSetCatalog=items=>{if(Array.isArray(items)){CATALOG=items;if(tab==='sites')renderPanel()}};
 const KEY='sora.siteDock.v1';
 let state={compact:false,history:false,saved:[],recent:[]};
 try{const x=JSON.parse(localStorage.getItem(KEY)||'null');if(x&&typeof x==='object'){state.compact=x.compact===true;state.history=x.history===true;for(const k of ['saved','recent'])if(Array.isArray(x[k]))state[k]=x[k].filter(i=>i&&typeof i.title==='string'&&typeof i.url==='string'&&safeLocal(i.url)).slice(0,40)}}catch{}
 function safeLocal(s){try{const u=new URL(s,location.href);return u.origin===location.origin&&/^https?:$/.test(u.protocol)&&!u.username&&!u.password&&!/(?:^|\/)(?:login|logout|signin|signup|register|account|auth|oauth|callback|password|checkout|payment)(?:\/|$)/i.test(u.pathname)&&!/(?:token|secret|password|code|signature|session|auth|key)=/i.test(u.search+u.hash)}catch{return false}}
 function pageItem(){const u=new URL(location.href);if(!safeLocal(u.href))return null;return {url:u.href,title:(document.title||u.pathname||host).trim().slice(0,160)}}
 function persist(){try{localStorage.setItem(KEY,JSON.stringify(state));return true}catch{return false}}
 let root,shadow,dock,panel,restore,tab=null,query='',viewing=false,lastWatch='',previousHref=location.href,toastTimer;
 const icons={home:'<path d="M3 10l9-7 9 7v10h-6v-7H9v7H3z"/>',sites:'<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',fav:'<path d="M20.8 5.6a5 5 0 0 0-7.1 0L12 7.3l-1.7-1.7a5 5 0 0 0-7.1 7.1L12 21l8.8-8.3a5 5 0 0 0 0-7.1z"/>',history:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',settings:'<circle cx="12" cy="12" r="3"/><path d="M12 2v4m0 12v4M2 12h4m12 0h4M5 5l3 3m8 8 3 3M19 5l-3 3M8 16l-3 3"/>',close:'<path d="m6 6 12 12M18 6 6 18"/>',down:'<path d="m6 9 6 6 6-6"/>',back:'<path d="m14 6-6 6 6 6"/>',refresh:'<path d="M20 7v5h-5M20 12a8 8 0 1 1-2.5-5.8"/>',link:'<path d="M10 14l4-4m-6 7-2 2a4 4 0 0 1-6-6l5-5a4 4 0 0 1 6 0m2 8a4 4 0 0 0 6 0l5-5a4 4 0 0 0-6-6l-2 2" transform="translate(2 0) scale(.85)"/>',arrow:'<path d="M6 18 18 6M7 6h11v11"/>',search:'<circle cx="10" cy="10" r="6"/><path d="m15 15 5 5"/>',plus:'<path d="M12 5v14M5 12h14"/>'};
 const svg=n=>`<svg viewBox="0 0 24 24" aria-hidden="true">${icons[n]||''}</svg>`;
 const make=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!==undefined)e.textContent=txt;return e};
 function button(label,icon,fn,cls=''){const b=make('button',cls);b.type='button';b.setAttribute('aria-label',label);if(icon)b.innerHTML=svg(icon);if(label)b.append(make('span','',label));b.addEventListener('click',fn);return b}
 function iconFor(url){const u=new URL(url),wrap=make('span','logo','✦'),img=make('img');img.alt='';img.loading='lazy';img.referrerPolicy='no-referrer';const paths=[u.origin+'/favicon.ico',u.origin+'/apple-touch-icon.png',u.origin+'/favicon.png','https://www.google.com/s2/favicons?sz=64&domain='+encodeURIComponent(u.hostname)];let i=0;img.onerror=()=>{if(++i<paths.length)img.src=paths[i];else img.remove()};img.onload=()=>{img.style.opacity='1'};img.src=paths[0];wrap.append(img);return wrap}
 function go(raw){try{const u=new URL(raw,location.href);if(!/^https?:$/.test(u.protocol)||u.username||u.password)return;closePanel();location.assign(u.href)}catch{}}
 function toast(text){let el=shadow.querySelector('.toast');if(!el){el=make('div','toast');el.setAttribute('role','status');shadow.append(el)}el.textContent=text;el.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.hidden=true,2400)}
 function closePanel(){tab=null;panel.hidden=true;for(const b of dock.querySelectorAll('[data-tab]'))b.setAttribute('aria-selected','false')}
 function switchTab(t){if(viewing)return;if(t==='home'){closePanel();if(!bridgeSend('__soraHome'))go(location.origin+'/');return}if(t==='sites')bridgeSend('__soraCatalog');if(tab===t){closePanel();return}tab=t;query='';panel.hidden=false;renderPanel();for(const b of dock.querySelectorAll('[data-tab]'))b.setAttribute('aria-selected',String(b.dataset.tab===t))}
 function entry(title,url,remove,status){const row=make('div','entry');const a=button('',null,()=>{if(status){closePanel();if(!bridgeSend('__soraSite:'+url))go(url)}else go(url)},'entry-link');a.setAttribute('aria-label',title);const label=make('span','entry-title');label.append(make('strong','',title),make('small','',new URL(url).hostname));a.append(iconFor(url),label);if(status){const dot=make('span','','●');dot.style.color=({up:'#22c55e',down:'#ef4444',unknown:'#eab308'})[status]||'#eab308';dot.setAttribute('aria-label',status);a.append(dot)}const arrow=make('span','entry-arrow');arrow.innerHTML=svg('arrow');a.append(arrow);row.append(a);if(remove)row.append(button('حذف','close',remove,'iconbtn'));return row}
 function sectionTitle(text,sub){const wrap=make('div','section-title');wrap.append(make('strong','',text));if(sub)wrap.append(make('small','',sub));return wrap}
 function renderPanel(){panel.replaceChildren();const head=make('div','panel-head');const title=make('div','panel-title');title.append(make('small','','SORA / STUDIO'),make('strong','',({home:'تصفح الموقع',sites:'المصادر',fav:'المفضلة',history:'المشاهدة',settings:'خيارات الموقع'})[tab]));head.append(title,button('إغلاق','close',closePanel,'iconbtn'));panel.append(head);const body=make('div','panel-body');panel.append(body);
 if(tab==='home'){const card=make('div','hero');card.append(iconFor(location.origin),make('strong','',host),make('small','',(document.title||host).slice(0,120)));body.append(card);const grid=make('div','quick');grid.append(button('صفحة الموقع الرئيسية','home',()=>go(location.origin+'/')),button('رجوع','back',()=>{closePanel();history.back()}),button('تحديث','refresh',()=>location.reload()),button('خيارات','settings',()=>switchTab('settings')));body.append(grid);body.append(make('p','note','للرجوع إلى قائمة التطبيق الأصلية، استخدم زر المصادر من قائمة الثلاث نقاط.'))}
 if(tab==='sites'){const field=make('input','search');field.type='search';field.placeholder='ابحث عن مصدر باسمه';field.setAttribute('aria-label','البحث عن مصدر');field.value=query;body.append(field);const list=make('div','catalog');body.append(list);const draw=()=>{list.replaceChildren();const q=field.value.trim().toLowerCase();for(const cat of CATALOG){const items=cat.items.filter(i=>!q||(i[0]+' '+i[1]).toLowerCase().includes(q));if(!items.length)continue;list.append(sectionTitle(cat.label));for(const [n,u,status] of items)list.append(entry(n,u,null,status||'unknown'))}if(!list.childElementCount)list.append(make('p','note','لا يوجد مصدر مطابق.'))};field.oninput=()=>{query=field.value;draw()};draw();body.append(make('p','note','حالة الاتصال لا تضمن تشغيل الفيديو.'))}
 if(tab==='fav'){const item=pageItem();body.append(make('p','note','حفظ صفحات هذا الموقع فقط، وليس مزامنة مفضلة التطبيق.'));if(item){const saved=state.saved.some(x=>x.url===item.url);body.append(button(saved?'إزالة الصفحة من المفضلة':'حفظ الصفحة الحالية',saved?'close':'plus',()=>{state.saved=saved?state.saved.filter(x=>x.url!==item.url):[item,...state.saved].slice(0,40);toast(persist()?'تم تحديث المفضلة':'تعذر الحفظ الدائم');renderPanel()},'primary'))}for(const i of state.saved)body.append(entry(i.title,i.url,()=>{state.saved=state.saved.filter(x=>x.url!==i.url);persist();renderPanel()}));if(!state.saved.length)body.append(make('p','note','لا توجد صفحات محفوظة في هذا الموقع.'))}
 if(tab==='history'){body.append(make('p','note','سجل اختياري لصفحات الفيديو التي شغّلتها داخل هذا الموقع. لا يحفظ توقيت الفيديو.'));body.append(button(state.history?'إيقاف سجل المشاهدة':'تفعيل سجل المشاهدة','history',()=>{state.history=!state.history;persist();renderPanel()},'primary'));for(const i of state.recent)body.append(entry(i.title,i.url));if(state.recent.length)body.append(button('مسح سجل هذا الموقع','close',()=>{state.recent=[];persist();renderPanel()},'plain'));else body.append(make('p','note','لا توجد صفحات مشاهدة مسجلة.'))}
 if(tab==='settings'){body.append(sectionTitle('واجهة SORA داخل الموقع','إعدادات مستقلة لكل موقع'));body.append(button('تعريب الصفحة (Google Translate)',null,()=>{if(!confirm('سيُرسل رابط الصفحة إلى Google Translate وقد لا يعمل الفيديو في النسخة المترجمة. متابعة؟'))return;const u=new URL('https://translate.google.com/translate');u.searchParams.set('sl','auto');u.searchParams.set('tl','ar');u.searchParams.set('u',location.href);go(u.href)},'plain'));body.append(button('طي شريط التنقل','down',()=>{state.compact=true;persist();closePanel();updateVisibility()},'primary'));body.append(make('p','note','لا يتم تكبير الصفحة أو الفيديو. تختفي أدوات SORA عند اكتشاف فيديو رئيسي ظاهر. المشغل الأصلي والترجمة يبقيان كما هما.'));body.append(make('p','note','المفضلة والسجل يُحفظان محليًا ضمن نطاق الموقع، وقد يستطيع الموقع نفسه قراءتهما. السجل متوقف افتراضيًا.'));body.append(button('مسح بيانات واجهة هذا الموقع','close',()=>{state={compact:false,history:false,saved:[],recent:[]};persist();closePanel();updateVisibility();toast('تم مسح بيانات الواجهة')},'plain'))}}
 function visible(el){const r=el.getBoundingClientRect(),s=getComputedStyle(el);return r.width>=120&&r.height>=75&&Math.min(r.bottom,innerHeight)-Math.max(r.top,0)>=Math.min(75,r.height*.4)&&Math.min(r.right,innerWidth)-Math.max(r.left,0)>=Math.min(120,r.width*.5)&&s.visibility!=='hidden'&&s.display!=='none'&&s.opacity!=='0'}
 function isWatching(){if(document.fullscreenElement||document.webkitFullscreenElement)return true;const videos=[...document.querySelectorAll('video')].filter(visible);if(videos.length){if(state.history&&videos.some(v=>!v.paused&&!v.ended)){const i=pageItem();if(i&&i.url!==lastWatch){lastWatch=i.url;state.recent=[i,...state.recent.filter(x=>x.url!==i.url)].slice(0,40);persist()}}return true}return [...document.querySelectorAll('iframe')].some(f=>{if(!visible(f))return false;const r=f.getBoundingClientRect();if(r.width<180||r.height<100)return false;const info=[f.getAttribute('src'),f.getAttribute('title'),f.id,typeof f.className==='string'?f.className:'',f.parentElement?.className].join(' ');return /(?:player|embed|stream|video|watch|playback|plyr|jwplayer)/i.test(info)})}
 function updateVisibility(){if(!dock)return;viewing=isWatching();dock.hidden=viewing||state.compact;restore.hidden=viewing||!state.compact;if(viewing&&tab)closePanel()}
 function mount(){if(root||!document.body)return;root=make('div');root.id='sora51-site-dock';root.style.cssText='all:initial!important;position:fixed!important;inset:0!important;z-index:2147482000!important;pointer-events:none!important;display:block!important;visibility:visible!important;';shadow=root.attachShadow({mode:'closed'});const style=make('style');style.textContent=`:host{color-scheme:dark}*{box-sizing:border-box}button,input{font:inherit}button{cursor:pointer;color:inherit;touch-action:manipulation}button:focus-visible,input:focus-visible{outline:2px solid #d7bcff;outline-offset:2px}[hidden]{display:none!important}svg{display:block;width:21px;height:21px;stroke:currentColor;fill:none;stroke-width:1.65;stroke-linecap:round;stroke-linejoin:round;flex:none}.dock,.panel,.restore,.toast{font:13px -apple-system,BlinkMacSystemFont,system-ui,sans-serif;direction:rtl;color:#f5efff;pointer-events:auto}.dock{position:absolute;bottom:max(9px,env(safe-area-inset-bottom));left:10px;right:10px;max-width:520px;margin:auto;display:grid;grid-template-columns:repeat(4,minmax(0,1fr)) 32px;gap:3px;padding:6px;background:linear-gradient(135deg,#251b36f7,#14111ff7);border:1px solid #a98ce34d;border-radius:21px;box-shadow:0 9px 35px #0009;backdrop-filter:blur(16px)}.dock button,.quick button{min-width:0;border:0;background:transparent;border-radius:13px;padding:7px 1px;color:#c8badc;display:grid;justify-items:center;align-content:center;gap:5px;min-height:49px;font-size:10px;line-height:1.2}.dock button[aria-selected=true]{background:#7352a853;color:#f5e4ff}.dock .collapse span,.iconbtn span,.restore span{display:none}.dock .collapse svg{width:17px}.panel{position:absolute;bottom:calc(max(9px,env(safe-area-inset-bottom)) + 72px);left:10px;right:10px;max-width:520px;margin:auto;max-height:min(64vh,560px);display:flex;flex-direction:column;overflow:hidden;background:linear-gradient(145deg,#21182e,#10101a);border:1px solid #a98ce354;border-radius:25px;box-shadow:0 16px 45px #000b}.panel-head{display:flex;align-items:center;justify-content:space-between;padding:16px 17px 12px;border-bottom:1px solid #ffffff12}.panel-title{display:grid;gap:4px}.panel-title small{color:#c4a3f5;letter-spacing:2px;font-size:10px;direction:ltr;text-align:right}.panel-title strong{font-size:20px}.panel-body{overflow:auto;overscroll-behavior:contain;padding:12px 14px 17px;min-height:0;-webkit-overflow-scrolling:touch}.iconbtn{display:grid;place-items:center;background:#ffffff0c;border:1px solid #ffffff12;border-radius:12px;min-width:38px;height:38px}.entry{display:flex;align-items:center;gap:6px;margin:6px 0}.entry-link{width:100%;min-width:0;display:flex;align-items:center;gap:10px;text-align:right;padding:9px;border-radius:14px;background:#ffffff08;border:1px solid #ffffff12}.entry-title{min-width:0;flex:1;display:grid;gap:3px}.entry-title strong,.entry-title small{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.entry-title strong{font-size:13px}.entry-title small{font-size:10px;color:#bfb1d3;direction:ltr;text-align:right}.entry-arrow{color:#b499dc;flex:none}.entry-arrow svg{width:15px}.logo{flex:none;position:relative;display:grid;place-items:center;width:36px;height:36px;background:#312545;border:1px solid #ffffff19;border-radius:11px;color:#d9c2ff;overflow:hidden;font-size:19px}.logo img{position:absolute;inset:2px;width:calc(100% - 4px);height:calc(100% - 4px);object-fit:contain;border-radius:8px;background:#21192c;opacity:0}.section-title{margin:16px 0 7px;display:grid;gap:4px}.section-title strong{font-size:14px;color:#d9c1ff}.section-title small,.note{color:#bfb2d3;font-size:12px;line-height:1.7;margin:9px 0}.hero{display:grid;justify-items:center;gap:7px;text-align:center;padding:17px;background:radial-gradient(ellipse at 50% 0,#694b9070,transparent 90%),#221a31;border:1px solid #ffffff14;border-radius:18px}.hero .logo{width:48px;height:48px}.hero strong{font-size:18px;direction:ltr}.hero small{color:#cabddd;max-width:100%;overflow-wrap:anywhere}.quick{display:grid;grid-template-columns:repeat(4,1fr);gap:5px;margin-top:10px}.quick button{background:#ffffff08;border:1px solid #ffffff13;padding:9px 4px}.search{width:100%;padding:11px 12px;border:1px solid #ffffff25;border-radius:12px;background:#0c0b15;color:#fff;font-size:16px}.primary,.plain{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;padding:12px 8px;border-radius:12px;margin:8px 0;border:1px solid #ffffff19;background:#553b79;color:#f8f0ff;font-weight:600}.plain{background:#ffffff08;color:#cfbddd}.primary svg,.plain svg{width:17px;height:17px}.restore{position:absolute;bottom:max(12px,env(safe-area-inset-bottom));right:12px;display:grid;place-items:center;width:42px;height:42px;border:1px solid #9b7bcd88;border-radius:16px;background:#20172eea;box-shadow:0 4px 15px #0008}.toast{position:absolute;bottom:calc(max(9px,env(safe-area-inset-bottom)) + 72px);left:20px;right:20px;max-width:420px;margin:auto;text-align:center;padding:12px;border:1px solid #ffffff22;border-radius:14px;background:#302145;pointer-events:none;z-index:2}@media (max-height:450px){.panel{max-height:calc(100vh - 92px)}}`;
 shadow.append(style);dock=make('nav','dock');dock.setAttribute('aria-label','تنقل SORA داخل الموقع');for(const [t,label] of [['home','الرئيسية'],['sites','المواقع'],['fav','المفضلة'],['history','المشاهدة']]){const b=button(label,t,()=>switchTab(t));b.dataset.tab=t;b.setAttribute('aria-selected','false');dock.append(b)}dock.append(button('طي الشريط','down',()=>{state.compact=true;persist();closePanel();updateVisibility()},'collapse'));panel=make('section','panel');panel.setAttribute('aria-label','لوحة SORA');panel.hidden=true;restore=button('إظهار شريط SORA','sites',()=>{state.compact=false;persist();updateVisibility()},'restore');restore.hidden=true;shadow.append(panel,dock,restore);document.body.append(root);updateVisibility();
 // Controls inside the isolated overlay are not delegated to page or player handlers.
 // Do not suppress document scrolling or input outside the overlay.
 shadow.addEventListener('keydown',e=>{if(e.key==='Escape')closePanel()});
 let scheduled=false;const schedule=()=>{if(scheduled)return;scheduled=true;requestAnimationFrame(()=>{scheduled=false;updateVisibility()})};for(const n of ['scroll','resize','play','pause','ended','loadedmetadata','fullscreenchange','webkitbeginfullscreen','webkitendfullscreen','visibilitychange'])addEventListener(n,schedule,{capture:true,passive:true});let timer=setInterval(()=>{if(document.hidden)return;if(location.href!==previousHref){previousHref=location.href;lastWatch='';closePanel()}updateVisibility()},1200);addEventListener('pagehide',()=>clearInterval(timer),{once:true});addEventListener('pageshow',e=>{if(e.persisted){clearInterval(timer);timer=setInterval(updateVisibility,1200);updateVisibility()}});
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
})();

})();

;(()=>{if(window!==window.top||!/^https?:$/.test(location.protocol)||window.__soraAdClose79)return;window.__soraAdClose79=true;let button,target;const selector='.ad-modal,.ad-popup,.popup-ad,.interstitial-ad,.advertisement-container,[data-testid="advertisement"],.vpn-offer,.vpn-popup';function scan(){if(document.hidden||!document.body)return;let found=null;for(const e of document.querySelectorAll(selector)){if(e.closest('.sora-player-ui')||e.matches('video,iframe')||e.querySelector('video,form,iframe:not([src*="ad"])'))continue;const r=e.getBoundingClientRect(),st=getComputedStyle(e);if(r.width<100||r.height<80||r.bottom<0||r.top>innerHeight||st.display==='none'||st.visibility==='hidden')continue;if(st.position!=='fixed'&&st.position!=='absolute'&&!e.closest('[role="dialog"]'))continue;found=e;break}target=found;if(!found){if(button)button.hidden=true;return}if(!button){button=document.createElement('button');button.type='button';button.textContent='×';button.setAttribute('aria-label','إغلاق الإعلان');button.style.cssText='position:fixed!important;top:max(12px,env(safe-area-inset-top))!important;right:12px!important;width:44px!important;height:44px!important;border-radius:50%!important;background:#222!important;color:white!important;border:1px solid #aaa!important;font:28px system-ui!important;z-index:2147483647!important;pointer-events:auto!important';button.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();if(target?.isConnected){const close=target.querySelector('button[aria-label="Close"],button[aria-label="إغلاق"],button.close,.ad-close');if(close)close.click();else target.style.setProperty('display','none','important')}button.hidden=true;target=null});document.documentElement.append(button)}button.hidden=false}window.soraCloseAd=()=>{scan();if(target&&button&&!button.hidden){button.click();return true}return false};let timer=setInterval(scan,1600);addEventListener('pagehide',()=>clearInterval(timer));addEventListener('pageshow',e=>{if(e.persisted){clearInterval(timer);timer=setInterval(scan,1600)}})})();

;(()=>{'use strict';if(!/^https?:$/.test(location.protocol)||window.__soraEpisode86)return;window.__soraEpisode86=true;
let sent='',lastPosition=0,lastUpdate=0,pendingResume=null,frameSent='',attempts=0,nextFrameAt=0,signature='';
function isBrandArt122(raw) {
 try {
  const url=new URL(raw,location.href);
  return !/^https:$/.test(url.protocol)||/(?:^|[\/_\-.])(?:logo|favicon|brand|social|placeholder|site-icon)(?:[\/_\-.]|$)/i.test(url.pathname);
 }catch{return true}
}
function metadata122(video) {
 const meta=selector=>document.querySelector(selector)?.content?.trim()||'';
 const headings=[...document.querySelectorAll('main h1,article h1,h1,[data-episode-title]')].map(node=>node.textContent?.trim()).filter(Boolean);
 const infos=[];
 for(const script of [...document.querySelectorAll('script[type="application/ld+json"]')].slice(0,12)){
  if(script.textContent.length>90000)continue;
  try{
   const value=JSON.parse(script.textContent);
   infos.push(...(Array.isArray(value)?value:Array.isArray(value?.['@graph'])?value['@graph']:[value]));
  }catch{}
 }
 const episode=infos.find(it=>/(?:TVEpisode|Movie|VideoObject)/i.test(String(it?.['@type']||'')));
 const show=episode?.partOfSeries?.name||'';
 const ownTitle=episode?.name||'';
 const number=episode?.episodeNumber;
 const longTitle=number&&show?show+' · الحلقة '+number:ownTitle;
 const title=[longTitle,...headings,meta('meta[property="og:title"]'),document.title].filter(Boolean)
  .find(value=>!/^\s*(?:jjba(?:\.lol)?\s*[-|]|.*watch anime and read manga|home$|watch anime online$)/i.test(value))||'';
 const initialPoster=video?.poster||document.querySelector('video[poster]')?.poster||'';
 const art=episode?.thumbnailUrl||episode?.image;
 const firstArt=Array.isArray(art)?art[0]:art;
 const structured=typeof firstArt==='string'?firstArt:firstArt?.url;
 const inline=document.querySelector('[aria-current="page"] img, .episode.active img, .episode.selected img, [data-episode].active img')||
 [...document.querySelectorAll('a[href] img')].slice(0,250).find(img=>img.closest('a').href.split('#')[0]===location.href.split('#')[0]);
 const poster=[inline?.dataset?.src,inline?.dataset?.lazySrc,inline?.dataset?.original,inline?.dataset?.poster,structured,inline?.currentSrc,initialPoster,inline?.src].find(url=>typeof url==='string'&&url&&!/^(data:|blob:)/i.test(url)&&!isBrandArt122(url));
 const metaArt=[document.querySelector('link[rel="image_src"]')?.href,meta('meta[property="og:image:secure_url"]'),meta('meta[property="og:image"]'),meta('meta[name="twitter:image"]'),meta('meta[property="twitter:image"]'),meta('meta[itemprop="thumbnailUrl"]'),document.querySelector('main [itemprop="image"] img,main img[itemprop="image"],.episode-poster img,.watch-poster img')?.currentSrc]
  .find(url=>typeof url==='string'&&url&&!/^(data:|blob:)/i.test(url)&&!isBrandArt122(url));
 let image='';
 try { if(poster||metaArt) image=new URL(poster||metaArt,location.href).href }catch{}
 return {title:String(title).slice(0,145),image,coverType:poster?'episode':''};
}
const embedded131=window!==window.top;
let shadowVideos131=[],lastWalk131=-Infinity;
function duration14(video){
 if(Number.isFinite(video.duration)&&video.duration>0)return video.duration;
 // Only accept a stable zero-based VOD range. Exclude sliding live windows.
 const ranges=video.seekable;
 if(!ranges?.length||ranges.start(0)>.1||video.srcObject)return 0;
 const end=ranges.end(ranges.length-1);
 if(!Number.isFinite(end)||end<48||end<video.currentTime)return 0;
 const prev=range14.get(video);
 if(!prev||Math.abs(prev.end-end)>.25){range14.set(video,{end,time:Date.now()});return 0}
 return Date.now()-prev.time>=3500?end:0;
}
const range14=new WeakMap();
// Some file players withhold the total duration until metadata is loaded.
// Keep elapsed time only for a seekable episode, never invent a duration.
function untimedEpisode19(video) {
 if(video.srcObject||video.duration===Infinity||video.currentTime<12||video.readyState<2||!video.seekable?.length)return false;
 const first=video.seekable.start(0),end=video.seekable.end(video.seekable.length-1);
 if(first>.1||end<video.currentTime||!Number.isFinite(end))return false;
 if(/(?:^|[\/._-])live(?:[\/._-]|$)|بث مباشر/i.test(location.pathname+' '+document.title))return false;
 return /(?:episode[\/.-]?\d*|[\/]watch[\/]|الحلقة|حلقة|s\d+e\d+)/i.test(location.pathname+' '+document.title);
}
function episodeVideo() {
 if(performance.now()-lastWalk131>5000){
  lastWalk131=performance.now();shadowVideos131=[];
  const visit=root=>{
   for(const node of root.querySelectorAll('*'))if(node.shadowRoot){
    shadowVideos131.push(...node.shadowRoot.querySelectorAll('video'));visit(node.shadowRoot);
   }
  };
  visit(document);
 }
 return [...document.querySelectorAll('video'),...shadowVideos131].filter(video =>
  video.isConnected &&
  (duration14(video)>=48||(!duration14(video)&&untimedEpisode19(video))) &&
  (video.getBoundingClientRect().width >= 120 || video.webkitDisplayingFullscreen || (!video.paused && video.videoWidth>=320 && video.currentTime>=2)) &&
  !video.closest('[data-ad],.video-ad,.ad-container,#ad-player')
 ).sort((a,b) => Number(a.paused)-Number(b.paused) ||
  b.getBoundingClientRect().width-a.getBoundingClientRect().width)[0];
}
// Frames relay only numeric playback state. The top document owns history metadata.
const childFrames131=new Map();
let recentChild131=null;
function relay131(data){
 if(embedded131)window.parent.postMessage({soraWatch131:true,...data},'*');
}
function resumeChild131(){
 if(!pendingResume||!recentChild131||pendingResume.expires<Date.now())return;
 const {source,origin,duration}=recentChild131;
 if(duration>0&&duration-pendingResume.position<8)return;
 source.postMessage({soraRestore131:pendingResume.position},origin);
 pendingResume=null;
}
addEventListener('message',event=>{
 const data=event.data;
 if(!data||typeof data!=='object')return;
 if(embedded131&&event.source===parent&&Number.isFinite(data.soraRestore131)&&data.soraRestore131>=0){
  window.soraResumeEpisode(data.soraRestore131);return;
 }
 if(data.soraWatch131!==true||!/^https?:\/\//.test(event.origin))return;
 const frame=Array.from(document.querySelectorAll('iframe')).find(f=>f.contentWindow===event.source);
 if(!frame||frame.closest('[data-ad],.video-ad,.ad-container,#ad-player'))return;
 const bounds=frame.getBoundingClientRect();
 if(bounds.width<120||bounds.height<65||getComputedStyle(frame).visibility==='hidden')return;
 const {position,duration,playing}=data;
 if(!Number.isFinite(duration)||!Number.isFinite(position)||position<0)return;
 if(!duration){
  if(position<12||position>86400||!/(?:episode|watch|الحلقة|حلقة|s\d+e\d+)/i.test(location.pathname+' '+document.title))return;
 }else if(duration<48||position>duration+1)return;
 if(!eligible131())return;
 const now=Date.now();
 if(now-(childFrames131.get(frame)||0)<200&&!data.final)return;
 childFrames131.set(frame,now);
 for(const key of childFrames131.keys())if(!key.isConnected)childFrames131.delete(key);
 if(!playing&&recentChild131&&recentChild131.source!==event.source)return;
 recentChild131={source:event.source,origin:event.origin,duration};
 if(pendingResume&&pendingResume.expires>=now){resumeChild131();return}
 if(embedded131){relay131({position,duration,playing:!!playing,final:!!data.final});return}
 if(position<1)return;
 scan(true);
 if(sent===location.href)window.webkit?.messageHandlers?.soraHistory?.postMessage({url:sent,position:String(position),duration:String(duration)});
});
function reportProgress(force=false) {
 if (sent !== location.href || !eligible131()) return;
 const video = episodeVideo();
 if (!video || !Number.isFinite(video.currentTime))return;
 if(embedded131){
  const now=Date.now();
  if(!force&&now-lastUpdate<3500)return;
  if(video.paused&&video.currentTime<1)return;
  lastUpdate=now;lastPosition=video.currentTime;
  relay131({position:video.currentTime,duration:duration14(video),playing:!video.paused,final:force});return;
 }
 if(video.currentTime<1)return;
 const now=Date.now();
 if (!force && (now-lastUpdate < 7000 || Math.abs(video.currentTime-lastPosition)<2)) return;
 lastPosition=video.currentTime;
 lastUpdate=now;
 if(video.readyState>=2 && video.currentTime>=5 && frameSent!==sent && attempts<3 && now>=nextFrameAt && !video.mediaKeys){
  attempts++;nextFrameAt=now+10000;
  try {
   const canvas=document.createElement('canvas');
   const scale=Math.min(1,640/Math.max(video.videoWidth,video.videoHeight));
   canvas.width=Math.round(video.videoWidth*scale);
   canvas.height=Math.round(video.videoHeight*scale);
   const ctx=canvas.getContext('2d',{willReadFrequently:true});
   ctx.drawImage(video,0,0,canvas.width,canvas.height);
   const pixels=ctx.getImageData(0,0,canvas.width,canvas.height).data;
   let lo=255,hi=0;
   for(let i=0;i<pixels.length;i+=127*4){const value=Math.max(pixels[i],pixels[i+1],pixels[i+2]);lo=Math.min(lo,value);hi=Math.max(hi,value)}
   if(hi-lo>30){
    const image=canvas.toDataURL('image/jpeg',.70);
    if(image.length<250000){
     window.webkit?.messageHandlers?.soraHistory?.postMessage({url:sent,frame:image});
     frameSent=sent;
    }
   }
  }catch{}
 }
 window.webkit?.messageHandlers?.soraHistory?.postMessage({
  url:sent, position:String(video.currentTime), duration:String(duration14(video))
 });
}
window.soraResumeEpisode = position => { pendingResume={position,expires:Date.now()+45000}; restorePosition() };
function restorePosition() {
 if (!pendingResume || Date.now()>pendingResume.expires) { pendingResume=null; return }
 const video=episodeVideo();
 if(recentChild131&&(!video||video.paused)){resumeChild131();return}
 if(!video||!video.seekable.length||(duration14(video)>0&&duration14(video)-pendingResume.position<8))return;
 const position=pendingResume.position===0?video.seekable.start(0):pendingResume.position;
 if(position<video.seekable.start(0)||position>video.seekable.end(video.seekable.length-1))return;
 try { video.currentTime=position; pendingResume=null } catch {}
}
for(const type of ['loadedmetadata','canplay','playing'])addEventListener(type,restorePosition,true);
for(const type of ['pause','ended','seeked'])addEventListener(type,()=>reportProgress(true),true);
addEventListener('pagehide',()=>reportProgress(true));
document.addEventListener('visibilitychange',()=>{if(document.hidden)reportProgress(true)});
let blocked=/\/(?:login|signin|signup|register|account|checkout|payment|oauth|auth)(?:\/|$)/i;
function eligible131(){
 return !!document.body&&!blocked.test(location.pathname)&&
 (embedded131||(!/(?:token|secret|password|signature|session|auth|key)=/i.test(location.search+location.hash)&&location.href.length<=2300));
}
function scan(fromChild=false){
 if((document.hidden&&fromChild!==true)||!eligible131())return;
 if(embedded131){sent=location.href;restorePosition();reportProgress();return}
 const path=location.pathname,looksEpisode=/(?:^|[\/_.-])(?:episode|episodes|ep[\d-]|watch|play|player|chapter|season[\d-]|\de\d{1,3})(?:[\/_.-]|$)/i.test(path) ||
 (/\/(?:series|anime|show|tv)\//i.test(path)&&!!document.querySelector('video,iframe[src*="embed"],iframe[src*="player"]'));
 if(fromChild!==true && !looksEpisode && !episodeVideo() && !(/الحلقة|حلقة|episode\s*\d+|s\d+e\d+/i.test(document.title)&&document.querySelector('video,iframe[src*="embed"],iframe[src*="player"]')))return;
 if(/(?:token|secret|password|signature|session|auth|key)=/i.test(location.search+location.hash))return;
 const u=location.href;
 if(u.length>2300)return;
 if(sent!==u){sent=u;lastPosition=0;lastUpdate=0;frameSent='';attempts=0;nextFrameAt=0;signature=''}
 const entry=metadata122(episodeVideo());
 const version=[entry.title,entry.image,entry.coverType].join('|');
 if(version!==signature){
  try{window.webkit?.messageHandlers?.soraHistory?.postMessage({url:u,...entry});signature=version}catch{}
 }
 if(fromChild!==true){restorePosition();reportProgress()}
}
let nextTick131=0;
addEventListener('timeupdate',event=>{
 if(event.target?.tagName!=='VIDEO'||performance.now()<nextTick131||event.target.currentTime<1)return;
 nextTick131=performance.now()+1000;
 if(sent!==location.href)scan();
 else if(lastPosition===0||Date.now()-lastUpdate>4500)reportProgress(true);
},true);
addEventListener('playing',()=>{scan();if(embedded131)reportProgress(true)},true);

if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',scan,{once:true});else scan();
for(const type of ['webkitbeginfullscreen','webkitendfullscreen','durationchange']){
 addEventListener(type,e=>{
  if(e.target?.tagName!=='VIDEO'||e.target.currentTime<1)return;
  if(sent!==location.href)scan();else reportProgress(true);
 },true);
}
let timer=setInterval(scan,4200);addEventListener('pagehide',()=>clearInterval(timer),{once:true});
addEventListener('pageshow',e=>{if(e.persisted){clearInterval(timer);timer=setInterval(scan,4200);scan()}});addEventListener('popstate',()=>setTimeout(scan,350));
})();

// SORA 9.1: monitor startup and stalls, including iframe and open shadow-root players.
;(()=>{'use strict';if(!/^https?:$/.test(location.protocol)||window.__soraStall91)return;window.__soraStall91=true;
const states=new WeakMap(), known=new Set();let timer=0,lastReport=0,lastSuccess=0,serial=0,lastScan=0;
const nonce=Math.random().toString(36).slice(2,10);
function visible(v){const r=v.getBoundingClientRect(),style=getComputedStyle(v);return r.width>=100&&r.height>=65&&r.bottom>0&&r.right>0&&r.top<innerHeight&&r.left<innerWidth&&!v.ended&&style.visibility!=='hidden'&&style.display!=='none'&&style.opacity!=='0';}
function track(v){let t=states.get(v);if(!t){t={id:nonce+'-'+(++serial),intent:false,at:Date.now(),time:v.currentTime||0,reported:false,reportAt:0,started:false,touched:0,initial:false};states.set(v,t)}known.add(v);return t;}
function tell(v,kind){try{window.webkit?.messageHandlers?.soraMedia?.postMessage({kind,position:Number.isFinite(v.currentTime)?v.currentTime:0,videoID:track(v).id,source:v.currentSrc||v.src||'',code:v.error?.code||0})}catch{}}
function send(v,kind){const now=Date.now();if(!visible(v)||document.hidden||now-lastReport<20000)return;lastReport=now;const t=track(v);t.reported=true;t.reportAt=now;tell(v,kind)}
function event(e){const v=e.composedPath?.().find(x=>x instanceof HTMLVideoElement)||e.target;if(!(v instanceof HTMLVideoElement)||!visible(v))return;const t=track(v),now=Date.now();switch(e.type){
case 'play':t.intent=true;t.initial=!t.started;t.at=now;t.time=v.currentTime||0;t.reported=false;break;
case 'playing':t.intent=true;t.initial=false;t.at=now;t.time=v.currentTime||0;t.reported=false;break;
case 'pause':if(!v.error&&(!t.initial||t.started||now-t.touched>25000)){t.intent=false;t.reported=false;}break;
case 'ended':t.intent=false;t.reported=false;t.started=false;t.initial=false;break;
case 'emptied':t.started=false;t.reported=false;t.at=now;t.intent=now-t.touched<25000;t.initial=t.intent;break;
case 'error':if(t.intent&&v.error?.code===3){send(v,'decode');break}if(t.intent&&(v.error?.code===2||(v.error?.code===4&&t.initial&&!!(v.currentSrc||v.src))))send(v,'network');break;
case 'timeupdate':if(v.currentTime>t.time+.3){t.at=now;t.time=v.currentTime;t.started=true;t.initial=false;t.reported=false;if(!v.paused&&now-lastSuccess>12000){lastSuccess=now;tell(v,'playing')}}break;
}}
const wired=new WeakSet();function register(v){track(v);if(wired.has(v))return;wired.add(v);for(const n of ['play','playing','pause','ended','emptied','error','timeupdate'])v.addEventListener(n,event,{passive:true})}
function collect(){const now=Date.now();for(const v of document.querySelectorAll('video'))register(v);if(now-lastScan>12000){lastScan=now;const walk=root=>{for(const e of root.querySelectorAll('*'))if(e.shadowRoot){for(const v of e.shadowRoot.querySelectorAll('video'))register(v);walk(e.shadowRoot)}};walk(document)}for(const v of known)if(!v.isConnected)known.delete(v);return known;}
addEventListener('pointerdown',e=>{if(!e.isTrusted)return;for(const v of collect()){if(!visible(v)||!v.paused)continue;const r=v.getBoundingClientRect();if(e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom){const t=track(v);t.intent=true;t.initial=!t.started;t.touched=Date.now();t.at=t.touched;t.reported=false;}}},true);
function scan(){if(document.hidden)return;for(const v of collect()){if(!visible(v)||v.seeking)continue;const t=track(v),now=Date.now(),time=v.currentTime||0;if(v.paused&&!v.error&&!(t.intent&&t.initial&&now-t.touched<45000&&v.networkState!==0))continue;if(!v.paused&&!t.intent){t.intent=true;t.at=now;t.time=time;}if(!v.paused&&t.intent&&!v.seeking&&!v.error&&!v.ended&&v.readyState<3&&now-t.at>4500&&now-(t.gap94||0)>15000){
 try{const ranges=v.buffered;for(let i=0;i<ranges.length-1;i++){const end=ranges.end(i),next=ranges.start(i+1);if(Math.abs(time-end)<.16&&next>time&&next-time<.42&&ranges.end(i+1)-next>.3){t.gap94=now;v.currentTime=next+.025;break}}}catch{}
 }if(Math.abs(time-t.time)>.3){t.time=time;t.at=now;t.reported=false;continue;}const networkError=v.error?.code===2||(v.error?.code===4&&t.initial&&!!(v.currentSrc||v.src));if(t.intent&&(!t.reported||now-t.reportAt>55000)&&now-t.at>10500&&(networkError||(!v.error&&v.readyState<3)))send(v,'stall');}}
function start(){clearInterval(timer);collect();timer=setInterval(scan,2400)}start();addEventListener('pagehide',()=>clearInterval(timer));addEventListener('pageshow',e=>{if(e.persisted)start()});
})();

// Watch actual episode taps without swallowing the page's events.
;(()=>{
 if(window!==top||!/^https?:$/.test(location.protocol)||!window.webkit?.messageHandlers?.soraMedia)return;
 let timer,last='',at=0,shown=0;
 const state=()=>[location.href,...[...document.querySelectorAll('video,iframe')].slice(0,15).map(v=>v.currentSrc||v.src)].join('|');
 const playing=()=>[...document.querySelectorAll('video')].some(v=>!v.paused&&!v.ended);
 function suggest(reason){
  if(document.hidden||playing()||Date.now()-shown<60000)return;
  shown=Date.now();
  const bridge=window.webkit.messageHandlers.soraMedia;
  if(window.__soraAssist18){bridge.postMessage({kind:'assist17',reason});return}
  // On the v17 host a user must explicitly request the existing recovery path.
  if(location.protocol!=='https:'||location.username||location.password||!document.body)return;
  const current=location.href,host=document.createElement('div');
  host.style.cssText='all:initial!important;display:block!important;position:fixed!important;z-index:2147483646!important;bottom:calc(14px + env(safe-area-inset-bottom))!important;left:50%!important;transform:translateX(-50%)!important;width:min(340px,94vw)!important';
  const root=host.attachShadow({mode:'closed'}),box=document.createElement('div');
  box.dir='rtl';
  box.style.cssText='display:flex;align-items:center;justify-content:space-between;gap:6px;padding:8px 12px;border-radius:20px;color:white;background:#161c29f5;font:13px system-ui;box-shadow:0 4px 16px #0004';
  box.textContent=reason==='episode'?'الحلقة ما اشتغلت؟':reason==='error'?'تعذّر الفتح':'الصفحة فارغة';
  const close=()=>host.remove();
  for(const [title,action] of [['تجربة اتصال بديل',()=>{
   if(location.href===current&&!document.hidden&&!playing())bridge.postMessage({kind:'stall',videoID:'page18'});
  }],['إغلاق',()=>{}]]){
   const b=document.createElement('button');b.type='button';b.textContent=title;
   b.style.cssText='border:none;border-radius:15px;background:#ffffff14;color:#b7edff;font:600 13px system-ui;min-height:44px;padding:4px 9px';
   b.onclick=event=>{if(event.isTrusted){close();action()}};box.append(b);
  }
  root.append(box);document.body.append(host);
  setTimeout(close,25000);addEventListener('pagehide',close,{once:true});
  document.addEventListener('playing',close,{once:true,capture:true});
 }
 document.addEventListener('click',e=>{
  if(!e.isTrusted)return;
  const el=e.target?.closest?.('a,button,[role=button],[data-episode],li');
  if(!el||el.closest('form,[contenteditable]'))return;
  const label=(el.getAttribute('aria-label')||el.innerText||'').trim().slice(0,100);
  if(!/(?:الحلقة|حلقة|\bep(?:isode)?\s*#?\s*\d)/i.test(label)&&!el.hasAttribute('data-episode'))return;
  const key=state()+'|'+label;
  clearTimeout(timer);
  if(last===key&&Date.now()-at<16000&&!playing()){
   timer=setTimeout(()=>{if(el.isConnected&&state()+'|'+label===key&&!el.matches('[aria-current=true],[aria-selected=true]'))suggest('episode')},4200);
  }
  last=key;at=Date.now();
 },{capture:true,passive:true});
 const start=location.href;
 function checkBlank(){
  if(location.href!==start||document.readyState!=='complete'||!document.body||document.hidden)return;
  const text=document.body.innerText.trim();
  if(text){
   if(text.length<1500&&/an error occurred in the server components render|^(502 bad gateway|503 service unavailable|504 gateway timeout|خطأ في الخادم|الخدمة غير متاحة|تعذر الاتصال بالخادم|تعذّر تحميل الصفحة)/i.test(text)){
    suggest('error');return
   }
   if(!/^(?:[.…·\s]+|جار[يٍ]? (?:التحميل|الفتح)|loading)[.…\s]*$/i.test(text))return;
  }
  const visible=n=>{
   const r=n.getBoundingClientRect();
   const interactive=/^(FORM|INPUT|BUTTON|VIDEO)$/.test(n.tagName);
   return r.width>=(interactive?32:104)&&r.height>=(interactive?28:56)&&r.bottom>0&&r.top<innerHeight&&getComputedStyle(n).visibility!=='hidden'&&getComputedStyle(n).opacity!=='0';
  };
  if([...document.querySelectorAll('video,canvas,iframe,input,form,button,a[href],img,svg')].some(visible))return;
  suggest('blank')
 }
 let retryBlank;
 const watch=()=>setTimeout(()=>{checkBlank();retryBlank=setTimeout(checkBlank,7500)},5500);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&document.readyState==='complete'){clearTimeout(retryBlank);retryBlank=setTimeout(checkBlank,3800)}});
 const blankTimer=document.readyState==='complete'?watch():null;
 let afterLoad;
 if(!blankTimer)addEventListener('load',()=>{afterLoad=watch()},{once:true});
 addEventListener('pagehide',()=>{clearTimeout(timer);clearTimeout(blankTimer);clearTimeout(afterLoad);clearTimeout(retryBlank)});
})();
