'use strict';
// Store lightweight bookmarks independently of watch history. Only an explicit
// action can mark a work complete. Finishing a stream never writes this flag.
window.library19 = function ({key,entries,refresh,valid,open,thumb,title,remove}) {
 const storage='sora.collections.19';
 const data=read(storage,{});
 const list=name=>Array.isArray(data?.[name])?data[name].filter(i=>valid(i?.url)):[];
 const groups={later:list('later'),done:list('done')};
 const identifiers=xs=>new Set(xs.map(x=>key(x.url)));
 const keys={later:identifiers(groups.later),done:identifiers(groups.done)};
 const has=(name,a)=>keys[name].has(key(a.url));
 const current=a=>entries().find(e=>key(e.url)===key(a.url))||a;
 const snapshot=a=>({url:a.url,host:new URL(a.url).hostname,title:title(a.title,a.url),
   image:a.image?.startsWith('https:')?a.image:a.remoteImage||'',coverType:a.coverType,date:Date.now()});
 function toggle(name,a,force) {
  if(!valid(a?.url))return false;
  const old=groups[name],add=force??!has(name,a);
  const next=old.filter(x=>key(x.url)!==key(a.url));
  if(add)next.unshift(snapshot(current(a)));
  if(!save(storage,{...groups,[name]:next}))return false;
  groups[name]=next;keys[name]=identifiers(next);refresh();return true;
 }
 window.soraSaveLater19=item=>toggle('later',item,true);
 function menu(anchor,a,more=[]){
  const selected=current(a);
  const items=[
   {title:has('later',a)?'إزالة من المشاهدة لاحقًا':'المشاهدة لاحقًا',icon:'bookmark',action:()=>toggle('later',a)},
   {title:has('done',a)?'إلغاء الاكتمال':'تحديد كمكتملة',icon:'checkmark.circle',action:()=>toggle('done',a)},
   ...more
  ];
  if(entries().includes(selected)){
   if(selected.position>0)items.push({title:selected.hidden14?'إظهار في أكمل المشاهدة':'إخفاء من أكمل المشاهدة',icon:selected.hidden14?'eye':'eye.slash',action:()=>{
    const row=current(a);row.hidden14=!row.hidden14;refresh();
   }});
   items.push({title:'حذف من آخر مشاهدة',destructive:true,icon:'trash',action:()=>remove(selected)});
  }
  if(window.soraPlayerUI112?.native(anchor,items))return;
  const sheet=node('dialog','actions19');
  sheet.append(node('strong','',title(a.title,a.url)));
  for(const item of items){
   const b=node('button',item.destructive?'destructive':'',item.title);
   b.onclick=()=>{sheet.close();item.action()};sheet.append(b);
  }
  const close=node('button','','إلغاء');close.onclick=()=>sheet.close();
  sheet.append(close);sheet.onclose=()=>sheet.remove();sheet.onclick=e=>{if(e.target===sheet)sheet.close()};
  document.body.append(sheet);sheet.showModal();
 }
 function display(name){
  const box=document.getElementById('shelf19');
  if(!box)return;
  box.replaceChildren();
  box.hidden=!groups[name];if(box.hidden)return;
  const history=new Map(entries().map(e=>[key(e.url),e]));
  for(const saved of groups[name]){
   const a=history.get(key(saved.url))||saved;
   const card=node('article','saved19'),play=node('button','open19'),art=node('span','art19');
   thumb(art,a);play.append(art,node('strong','',title(a.title,a.url)),node('small','',new URL(a.url).hostname));
   play.onclick=()=>open(current(a));
   const opts=node('button','more19','•••');opts.setAttribute('aria-label','خيارات العمل');
   opts.onclick=()=>menu(opts,a);play.oncontextmenu=e=>{e.preventDefault();menu(play,a)};
   card.append(play,opts);box.append(card);
  }
  if(!box.children.length)box.append(node('p','empty',name==='done'?'حدّد عملًا كمكتمل من قائمة الحلقة':'احفظ حلقة من الموقع أو المشغّل'));
 }
 return {menu,display,has,all:()=>groups.later.concat(groups.done)};
};

window.notifyUndo19=function(label,undo){
 document.getElementById('undo19')?.remove();
 const toast=node('div','','');toast.id='undo19';toast.setAttribute('role','status');
 const button=node('button','','تراجع');
 button.onclick=()=>{toast.remove();undo()};toast.append(label,button);document.body.append(toast);
 setTimeout(()=>toast.remove(),6500);
};
