'use strict';
// The native site switcher only receives ordinary links and locally available
// artwork. Never send cookies, history, or a remote image request from the sheet.
window.soraPickerSnapshot19=()=>{
 const buckets=getBuckets();
 let budget=720000;
 function row(entry){
  const enabled=typeof soraPreviewsEnabled==='function'&&soraPreviewsEnabled();
  const cached=enabled&&typeof marks20!=='undefined'?marks20.get(entry.url):null;
  const snapshot=enabled?soraPreviewMemory.get(entry.url):null;
  const art=[cached,snapshot,meta94[entry.url]?.icon].find(a=>a&&a.length<Math.min(56000,budget)&&/^data:image\/(png|jpeg|webp);base64,/.test(a));
  if(art)budget-=art.length;
  return [entry.name,entry.url,enabled?'cache':'',art?art.split(',')[1]:'','',art&&(art===cached||art===snapshot)?'photo':'icon'];
 }
 const fav=buckets.flatMap(g=>g.items).filter(e=>favoriteUrls.includes(e.url));
 return JSON.stringify([{label:'المفضلة',items:fav.map(row)},...buckets.map(b=>({label:b.label,items:b.items.map(row)}))].filter(g=>g.items.length));
};

// Move the actual catalog sections into independent scroll containers. Buttons,
// previews, health observers, edits and accessibility labels remain intact.
window.mountWorkspace19=function({rail,tools,display,applyPageZoom}){
 const root=document.documentElement,body=document.body,catalog=tools.parentElement;
 root.classList.toggle('thin20',localStorage.getItem('sora.thin20')==='1');
 const pos=new Map(),densityKey='sora.displayDensity.19';
 const board=node('div','lanes19');tools.after(board);
 let active='',currentScale=100;
 const compact=matchMedia('(prefers-reduced-motion:reduce)');
 const behavior=()=>compact.matches||root.classList.contains('sora-reduce-motion')?'instant':'smooth';
 const desktop=()=>body.classList.contains('workspace17');
 function resetBoard(){
  const anchor=$('extraSections');
  for(const group of [...board.children]){
   const grid=group.querySelector('.grid,#personal');
   if(grid)pos.set(grid.id,grid.scrollTop);
   if(group.hasAttribute('data-pair19')){
    anchor.before(...group.children);group.remove()
   }else{
    group.classList.remove('lane19');anchor.before(group)
   }
  }
 }
 window.beforeCatalog19=resetBoard;
 function focusGroup(id){
  if(!desktop()||!id)return;
  active=id;document.getElementById('deskNav17').dataset.activeSection=id;
  for(const b of rail.children)b.setAttribute('aria-pressed',String(b.dataset.group===id));
  for(const el of board.children)el.classList.toggle('focused19',el.dataset.section===id);
 }
 function refreshBoard(){
  resetBoard();
  board.hidden=!desktop();
  if(!desktop())return;
  for(const bucket of getBuckets()){
   const grid=$(bucket.id),head=grid?.previousElementSibling;
   if(!grid||!head||!bucket.items.length||grid.hasAttribute('data-section-hidden'))continue;
   let group=grid.parentElement;
   if(group===catalog){
    group=node('section','');group.setAttribute('data-pair19','');group.append(head,grid);
   }
   group.classList.add('lane19');group.dataset.section=bucket.id;
   board.append(group);grid.scrollTop=pos.get(bucket.id)||0;
   group.onpointerdown=()=>focusGroup(bucket.id);
   grid.onscroll=()=>{if(desktop()){pos.set(bucket.id,grid.scrollTop);if(active!==bucket.id)focusGroup(bucket.id)}};
  }
  if(![...board.children].some(g=>g.dataset.section===active))active=board.firstElementChild?.dataset.section||'';
  focusGroup(active);
 }
 window.soraJump19=id=>{
  if(!desktop())return false;
  const group=$(id)?.closest('.lane19');
  if(!group)return false;
  focusGroup(id);
  group.scrollIntoView({block:'start',inline:'nearest',behavior:behavior()});return true
 };
 window.soraHome19=()=>{
  if(!desktop())return;
  for(const lane of board.querySelectorAll('.grid,#personal'))lane.scrollTop=0;
  focusGroup(board.firstElementChild?.dataset.section);
 };
 const density=node('button','density19');density.id='density19';density.setAttribute('aria-label','كثافة العرض');
 tools.insertBefore(density,$('desk15'));
 function scale(n,commit=true){
  currentScale=[100,150,200,250,300].includes(+n)?+n:100;
  const step=(currentScale-100)/50;
  for(const [name,val] of Object.entries({tile:135-12*step,photo:104-step*10,gap:12-1.5*step,face:15-.75*step,row:68-6*step,icon:50-5*step,hero:286-24*step,title:21-step,space:16-step*2})){
   root.style.setProperty('--'+name+'19',val+'px');
  }
  root.dataset.density=String(currentScale);
  density.textContent='▦  '+currentScale;
  for(const slider of document.querySelectorAll('.levels19 button'))slider.setAttribute('aria-pressed',String(Number(slider.value)===currentScale));
  if(commit){localStorage.setItem(densityKey,String(currentScale));applyPageZoom()}
 }
 window.scale19=scale;
 window.densityChoices19=()=>{
  const levels=node('div','levels19');levels.setAttribute('role','group');levels.setAttribute('aria-label','كثافة العرض');
  for(const n of [100,150,200,250,300]){
   const btn=node('button','',String(n));btn.value=n;btn.onclick=()=>scale(n);
   btn.setAttribute('aria-pressed',String(n===currentScale));levels.append(btn);
  }
  return levels;
 };
 density.onclick=()=>{
  const panel=node('dialog','actions19 densityPanel19');
  const close=node('button','','تم');close.onclick=()=>panel.close();
  panel.append(node('strong','','كثافة العرض'),window.densityChoices19(),close);body.append(panel);
  panel.onclose=()=>panel.remove();panel.onclick=e=>{if(e.target===panel)panel.close()};panel.showModal();
 };
 scale(localStorage.getItem(densityKey),false);
 function layout(value,store=true){
  value=Number(value);
  if(![1,2,3].includes(value))value=3;
  if(store)save('sora.layout.v98',value);
  root.dataset.soraLayout=String(value);
  body.dataset.look=['','workspace','glass','cinema'][value];
  display(value===1);
  refreshBoard();
 }
 window.layout19=layout;
 layout(localStorage.getItem('sora.desktop.v15')==='1'?1:(Number(root.dataset.soraLayout)===2?2:3),false);
 addEventListener('sora-catalog14',refreshBoard);
 const feature=node('article','feature19');
 const art=document.createElementNS('http://www.w3.org/2000/svg','svg');
 art.setAttribute('viewBox','0 0 800 480');art.setAttribute('preserveAspectRatio','xMidYMid slice');art.setAttribute('aria-hidden','true');
 art.innerHTML=`<defs>
 <radialGradient id="moonlight"><stop stop-color="#fff8db"/><stop offset=".16" stop-color="#ffdeb0" stop-opacity=".58"/><stop offset="1" stop-color="#ffc991" stop-opacity="0"/></radialGradient>
 <linearGradient id="night" x2="0" y2="1"><stop stop-color="#0a142a"/><stop offset=".39" stop-color="#324e82"/><stop offset=".62" stop-color="#b693a2"/><stop offset=".76" stop-color="#fac499"/><stop offset="1" stop-color="#142236"/></linearGradient>
 <linearGradient id="aurora"><stop stop-color="#70e8f3" stop-opacity="0"/><stop offset=".35" stop-color="#94ffff" stop-opacity=".45"/><stop offset="1" stop-color="#6a77fb" stop-opacity="0"/></linearGradient>
 </defs>
 <path fill="url(#night)" d="M0 0H800V480H0Z"/><ellipse fill="url(#moonlight)" cx="244" cy="188" rx="146" ry="154"/>
 <circle cx="244" cy="188" r="35" fill="#fff4d8"/>
 <path d="M-70 218Q300 68 356 92T835 -48Q540 92 380 112T-40 236" fill="url(#aurora)"/>
 <path d="M0 275L84 237L154 265L226 241L320 290L390 274L500 305L655 220L800 284V480H0" fill="#515177"/>
 <path d="M0 207L58 249L83 240L127 264L181 278L203 276L298 310L357 321L421 308L470 300L530 269L597 245L635 250L800 151V480H0" fill="#253452"/>
 <path d="M0 316Q82 308 144 321T305 333H800V480H0" fill="#596185"/>
 <path d="M0 316L120 332L196 355L276 377L344 406L463 405L588 334L680 296L811 289V480H0" fill="#172940"/>
 <path d="M0 293L111 340L150 369L233 380L395 410L513 359L611 332L729 244L800 228V480H0" fill="#0a1321"/>
 <path fill="#fbd9b4" opacity=".68" d="M221 331h46l-22 3h32l-47 3h40l-54 2 30-5z"/>
 `;
 for(let i=1;i<80;i++){
  const dot=document.createElementNS(art.namespaceURI,'circle');
  dot.setAttribute('cx',(i*937)%799);dot.setAttribute('cy',((i*i*53)%211));
  dot.setAttribute('r',(.46+(i%7)*.15));dot.setAttribute('fill','#eafaff');dot.style.opacity=.25+(i%4)*.16;art.append(dot);
 }
 const title=node('strong','',''),eyebrow=node('small','',''),action=node('button','','');
 const copy=node('div','featureText19');copy.append(eyebrow,title,action);feature.append(art,copy);
 $('soraResume').before(feature);
 function welcome(){
  const list=getBuckets().flatMap(b=>b.items);
  const last=localStorage.getItem('sora.lastSource.v86');
  const chosen=list.find(e=>e.url===last)||list.find(e=>favoriteUrls.includes(e.url));
  eyebrow.textContent=chosen?(last===chosen.url?'آخر زيارة':'من المفضلة'):'S O R A';
  title.textContent=chosen?.name||'وش ودّك تشاهد؟';
  action.textContent=chosen?'فتح الموقع  ‹':'ابحث عن عمل  ‹';
  action.onclick=()=>chosen?openInside(chosen.url):selectTab('search');
 }
 welcome();addEventListener('sora-catalog14',welcome);addEventListener('sora-recent19',welcome);
};
window.soraPreviewMenu19=(site,entry,more)=>{
 if(document.querySelector('dialog[open]'))return;
 const dlg=node('dialog','actions19 sitePreview19');
 const art=site.querySelector('.site-visual')?.cloneNode(true);
 dlg.classList.add('preview20');
 if(art){
  const b=node('button','openPreview20');b.setAttribute('aria-label','فتح المعاينة');b.append(art);
  b.onclick=()=>{dlg.close();openInside(entry.url)};dlg.append(b)
 }
 dlg.append(node('strong','',entry.name));
 for(const [text,fn] of [['فتح الموقع',()=>openInside(entry.url)],['عرض الأعمال',()=>window.soraOpenSite112?.(entry)],['خيارات الموقع',()=>more.click()],['إلغاء',()=>{}]]){
  const btn=node('button','',text);btn.onclick=()=>{dlg.close();fn()};dlg.append(btn)
 }
 dlg.onclose=()=>dlg.remove();dlg.onclick=e=>{if(e.target===dlg)dlg.close()};
 document.body.append(dlg);dlg.showModal();
};
