'use strict';
// One local index for the library and search. No query is sent until submit.
window.mountDiscovery14=function({el,txt,safeURL,episodeTitle121,makeEpisodeThumb,resumeEpisode,libraryItems,collections,renderEpisodes,applyPageZoom}){
 const rail=txt('nav','','rail14');
 rail.setAttribute('aria-label','أقسام المواقع');
 const tools=document.querySelector('.catalog-tools12');
 tools.before(rail);
 let signature='';
 function catalog(){
  const groups=getBuckets().filter(b=>el(b.id));
  const key=JSON.stringify(groups.map(b=>[b.id,b.label,b.items.length]));
  if(key===signature)return;
  signature=key;rail.replaceChildren();
  const jump=el('soraJump');
  jump.length=1;jump.tabIndex=-1;
  for(const b of groups){
   jump.add(new Option(b.label,b.id));
   const target=el(b.id),head=target.previousElementSibling;
   head.classList.toggle('unused14',b.id==='personal'&&!b.items.length);
   target.classList.toggle('unused14',b.id==='personal'&&!b.items.length);
   if(!b.items.length)continue;
   const pill=txt('button',b.label);
   pill.type='button';
   pill.dataset.group=b.id;pill.dataset.count=b.items.length;
   pill.onclick=()=>{
    jump.value=b.id;jump.dispatchEvent(new Event('change'));
    jump.selectedIndex=0;
   };
   rail.append(pill);
  }
 }
 catalog();
 window.mountDesk15(rail,tools,applyPageZoom);
 window.addEventListener('sora-catalog14',catalog);
 const form=el('search94'),field=form.querySelector('input');
 const local=txt('section','','matches14');
 local.setAttribute('aria-label','نتائج من جهازك');form.after(local);
 function find(){
  const words=searchWords(field.value);
  const matches=s=>{const t=searchWords(s).join(' ');return words.every(w=>t.includes(w))};
  local.replaceChildren();
  const queries=read('sora.searches.19',[]);
  if(!words.length&&Array.isArray(queries)&&queries.length){
   const row=txt('div','','rail14');
   for(const q of queries){const chip=txt('button',q);chip.onclick=()=>{field.value=q;find();form.requestSubmit()};row.append(chip)}
   const clear=txt('button','مسح السجل');clear.onclick=()=>{localStorage.removeItem('sora.searches.19');find()};row.append(clear);local.append(row);
  }
  const seen=new Set();
  function group(heading,entries,site){
   const row=txt('div','','rail14');
   for(const item of entries){
    if(seen.has(item.url)||!safeURL(item.url))continue;
    const title=site?item.name:episodeTitle121(item.title,item.url);
    if(words.length&&!matches(title+' '+(item.host||'')))continue;
    seen.add(item.url);
    const chip=txt('button','');chip.type='button';
    if(site)chip.append(iconFor(title,item.url));
    else makeEpisodeThumb(chip,item);
    chip.append(txt('span',title));
    chip.onclick=()=>site?openInside(item.url):resumeEpisode(item);
    row.append(chip);
    if(row.children.length>=12)break;
   }
   if(row.childElementCount)local.append(txt('h3',heading),row);
  }
  group(words.length?'من المكتبة':'شاهدت مؤخرًا',libraryItems(),false);
  const sources=getBuckets().flatMap(b=>b.items);
  group(words.length?'المواقع':'مواقعك',words.length?sources:sources.filter(x=>favoriteUrls.includes(x.url)||x.personal),true);
  if(!local.childElementCount&&!words.length)group('تصفّح المواقع',sources,true);
 }
 field.addEventListener('input',find);
 window.addEventListener('sora-search14',find);
 const history=el('historyGrid');
 const picker=txt('div','','rail14 library14');
 let mode='all';
 function filterLibrary(){
  let visible=0;
  for(const tile of history.querySelectorAll('.sora-recent-card')){
   const show=mode==='all'||tile.dataset.phase===mode;
   tile.hidden=!show;if(show)visible++;
  }
  const saved=['later','done'].includes(mode);
  history.hidden=saved;
  collections.display(mode);
  none.hidden=saved||visible>0||mode==='all';
 }
 const savedGrid=txt('div','');savedGrid.id='shelf19';savedGrid.hidden=true;history.after(savedGrid);
 window.addEventListener('sora-collections19',filterLibrary);
 const none=txt('p','ما فيه حلقات بهذا التصنيف','empty');none.hidden=true;
 for(const [value,label] of [['all','الكل'],['watching','قيد المشاهدة'],['later','المشاهدة لاحقًا'],['done','المكتملة']]){
  const button=txt('button',label);button.type='button';
  button.setAttribute('aria-pressed',String(mode===value));
  button.onclick=()=>{mode=value;if(mode==='watching'||mode==='all'){history.dataset.view=mode;renderEpisodes()}for(const b of picker.children)b.setAttribute('aria-pressed',String(b===button));filterLibrary()};
  picker.append(button);
 }
 history.before(picker,none);
 new MutationObserver(filterLibrary).observe(history,{childList:true});
 filterLibrary();
}


// A second layout over the same live catalog, including favorites and health.
window.mountDesk15=function(rail,tools,applyPageZoom){
 const catalog=tools.parentElement,slot=document.createElement('div');
 slot.className='deskSlot';rail.before(slot);slot.append(rail);
 const button=document.createElement('button');
 button.id='desk15';button.textContent='•••';button.setAttribute('aria-label','خيارات العرض');
 tools.append(button);
 const key='sora.desktop.v15';
 const sidebar=document.createElement("aside");sidebar.id="deskNav17";
 sidebar.setAttribute("aria-label","تنقل سطح المكتب");
 const brand=document.createElement("strong");brand.textContent="✦ SORA";
 const shortcuts=document.createElement("div"),groups17=document.createElement("div");
 shortcuts.className="short17";groups17.className="sections17";
 sidebar.append(brand,shortcuts,groups17);document.body.append(sidebar);
 function entry(parent,symbol,label,action){
  const b=document.createElement("button"),icon=document.createElement("span");
  icon.textContent=symbol;icon.setAttribute("aria-hidden","true");
  b.append(icon,label);b.type="button";b.onclick=action;parent.append(b);return b;
 }
 for(const [tab,symbol,name] of [['home','⌂','الرئيسية'],['recent','▤','المكتبة'],['fav','♡','المفضلة'],['search','⌕','البحث'],['settings','⚙','الإعدادات']]){
  const b=entry(tab==='settings'?sidebar:shortcuts,symbol,name,()=>window.selectTab(tab));
  b.dataset.destination=tab;
  b.setAttribute('aria-pressed',String(tab==='home'));
 }
 function sync17(){
  const old=groups17.scrollTop;
  if(rail.children.length===groups17.children.length&&[...rail.children].every((e,i)=>groups17.children[i]._source===e)){
   [...rail.children].forEach((e,i)=>groups17.children[i].setAttribute('aria-pressed',String(document.body.dataset.page==='home'&&e.getAttribute('aria-pressed')==='true')));
   return;
  }
  groups17.replaceChildren();
  for(const original of rail.children){
   const b=entry(groups17,'◈',original.textContent,()=>{
    if(document.body.dataset.page!=='home')window.selectTab('home',false);
    original.click();
    schedule();
   });
   b._source=original;
   const count=document.createElement('small');count.textContent=original.dataset.count||'';b.append(count);
   b.dataset.target=original.dataset.group;b.setAttribute('aria-pressed',original.getAttribute('aria-pressed')||'false');
  }
  groups17.scrollTop=old;
 }
 new MutationObserver(sync17).observe(rail,{childList:true,subtree:true,attributes:true,attributeFilter:['aria-pressed']});sync17();
 function display(on){
  document.body.classList.toggle('workspace17',on);
  catalog.classList.toggle('desk15',on);
  button.setAttribute('aria-pressed',String(on));
  localStorage.setItem(key,on?'1':'0');
  rail.scrollTo(0,0);
 }
 if(window.mountWorkspace19)window.mountWorkspace19({rail,tools,display,applyPageZoom});
 else display(localStorage.getItem(key)==='1');
 button.onclick=()=>{
  const on=catalog.classList.contains('desk15');
  const items=[{title:'سطح المكتب',icon:'desktopcomputer',selected:on,action:()=>window.layout19(1)},
   {title:'زجاج',icon:'square.on.square',selected:document.body.dataset.look==='glass',action:()=>window.layout19(2)},
   {title:'سينما',icon:'tv',selected:document.body.dataset.look==='cinema',action:()=>window.layout19(3)}];
  if(window.soraPlayerUI112?.native(button,items))return;
  const menu=document.createElement('dialog');menu.className='deskMenu';
  for(const item of items){
   const b=document.createElement('button');b.textContent=(item.selected?'✓ ':'')+item.title;
   b.onclick=()=>{menu.close();item.action()};menu.append(b);
  }
  menu.onclose=()=>menu.remove();menu.onclick=e=>{if(e.target===menu)menu.close()};
  document.body.append(menu);menu.showModal();
  const r=button.getBoundingClientRect();
  menu.style.top=Math.max(8,Math.min(r.bottom,innerHeight-menu.offsetHeight-10))+'px';
  menu.style.left=Math.max(8,Math.min(r.left,innerWidth-menu.offsetWidth-10))+'px';
 };
 let scheduled=false;
 function mark(){
  scheduled=false;
  const page=document.body.dataset.page;
  const chosen=page==='recent'&&!document.getElementById('favView').hidden?'fav':page;
  for(const b of sidebar.querySelectorAll('[data-destination]'))b.setAttribute('aria-pressed',String(b.dataset.destination===chosen));
  if(page!=='home'){sync17();return}
  if(!rail.offsetWidth&&!sidebar.offsetWidth)return;
  if(window.soraJump19&&document.body.classList.contains('workspace17')){
   const lanes=[...catalog.querySelectorAll('.lane19')];
   const row=lanes.find(group=>{const b=group.getBoundingClientRect();return b.top<=innerHeight*.42&&b.bottom>innerHeight*.42});
   if(row){
    const same=lanes.find(g=>g.dataset.section===sidebar.dataset.activeSection);
    if(!same||Math.abs(row.offsetTop-same.offsetTop)>3)row.onpointerdown();
   }
   sync17();return;
  }
  const buttons=[...rail.children];
  let active=null;
  for(const b of buttons){
   const head=document.getElementById(b.dataset.group)?.previousElementSibling;
   if(!head||!head.getClientRects().length)continue;
   const grid=document.getElementById(b.dataset.group);
   if(head.getBoundingClientRect().top<=innerHeight*.32||(!active&&head.getBoundingClientRect().top<innerHeight*.8))active=b;
   if(grid.getClientRects().length&&grid.getBoundingClientRect().top<=innerHeight*.32&&grid.getBoundingClientRect().bottom>innerHeight*.32){active=b;break}
  }
  for(const b of buttons)if(b.matches('[aria-pressed=true]')!==(b===active))b.setAttribute('aria-pressed',String(b===active));
  if(sidebar.dataset.activeSection!==(active?.dataset.group||'')){
   sidebar.dataset.activeSection=active?.dataset.group||'';
   const item=groups17.children[buttons.indexOf(active)];
   if(item&&sidebar.offsetWidth){
    const box=groups17.getBoundingClientRect(),r=item.getBoundingClientRect();
    if(r.top<box.top||r.bottom>box.bottom)groups17.scrollTop+=r.top-box.top-(box.height-r.height)/2;
   }
  }
  sync17();
 }
 function schedule(){if(!scheduled){scheduled=true;requestAnimationFrame(mark)}}
 new MutationObserver(schedule).observe(document.body,{attributes:true,attributeFilter:['data-page','class']});
 const favorites=document.getElementById('favView');
 if(favorites)new MutationObserver(schedule).observe(favorites,{attributes:true,attributeFilter:['hidden']});
 new ResizeObserver(schedule).observe(catalog);
 addEventListener('resize',schedule);addEventListener('scroll',schedule,{passive:true});addEventListener('sora-catalog14',schedule);schedule();
};
