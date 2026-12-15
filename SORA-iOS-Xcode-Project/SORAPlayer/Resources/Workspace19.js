'use strict';
// The native site switcher only receives ordinary links and locally available
// artwork. Never send cookies, history, or a remote image request from the sheet.
window.soraPickerSnapshot19=()=>{
 const buckets=getBuckets();
 function row(entry){
  const art=meta94[entry.url]?.icon||'';
  return [entry.name,entry.url,'',/^data:image\/(png|jpeg|webp);base64,/.test(art)&&art.length<48000?art.split(',')[1]:''];
 }
 const fav=buckets.flatMap(g=>g.items).filter(e=>favoriteUrls.includes(e.url));
 return JSON.stringify([{label:'المفضلة',items:fav.map(row)},...buckets.map(b=>({label:b.label,items:b.items.map(row)}))].filter(g=>g.items.length));
};
