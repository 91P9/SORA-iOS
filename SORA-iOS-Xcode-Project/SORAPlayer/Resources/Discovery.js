'use strict';
// One local index for the library and search. No query is sent until submit.
window.mountDiscovery14=function({el,txt,safeURL,episodeTitle121,makeEpisodeThumb,resumeEpisode,libraryItems}){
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
   pill.onclick=()=>{
    jump.value=b.id;jump.dispatchEvent(new Event('change'));
    jump.selectedIndex=0;
   };
   rail.append(pill);
  }
 }
 catalog();
 window.addEventListener('sora-catalog14',catalog);
 const form=el('search94'),field=form.querySelector('input');
 const local=txt('section','','matches14');
 local.setAttribute('aria-label','نتائج من جهازك');form.after(local);
 function find(){
  const words=searchWords(field.value);
  const matches=s=>{const t=searchWords(s).join(' ');return words.every(w=>t.includes(w))};
  local.replaceChildren();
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
  none.hidden=visible>0||mode==='all';
 }
 const none=txt('p','ما فيه حلقات بهذا التصنيف','empty');none.hidden=true;
 for(const [value,label] of [['all','الكل'],['watching','قيد المشاهدة'],['done','تمت مشاهدتها']]){
  const button=txt('button',label);button.type='button';
  button.setAttribute('aria-pressed',String(mode===value));
  button.onclick=()=>{mode=value;for(const b of picker.children)b.setAttribute('aria-pressed',String(b===button));filterLibrary()};
  picker.append(button);
 }
 history.before(picker,none);
 new MutationObserver(filterLibrary).observe(history,{childList:true});
 filterLibrary();
}

