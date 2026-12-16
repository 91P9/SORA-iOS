const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
(async()=>{
 const browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'});
 const p=await browser.newPage({viewport:{width:402,height:874},hasTouch:true,isMobile:true});
 const errors=[];
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});
 p.on('console',msg=>{if(msg.type()==='error'&&msg.text().startsWith('SORA ')){errors.push(msg.text());console.error(msg.text())}});
 p.setDefaultTimeout(4500);
 await p.route('https://**',r=>r.abort());
 await p.addInitScript(()=>{
  window.studyEvents=[];window.webkit={messageHandlers:{soraStudy19:{postMessage(kind){window.studyEvents.push(kind)}},soraOpen:{postMessage(item){window.opened=item}}}};
  window.fetch=async()=>{throw Error('offline')};
 });
 const shot=async name=>{await p.waitForTimeout(300);await p.screenshot({path:process.env.RUNNER_TEMP+'/views/'+name+'.png'})};
 try {
  await p.goto(pathToFileURL(path.resolve('index.html')).href);
  await shot('19-cinema');
  assert.equal(await p.getAttribute('body','data-look'),'cinema');
  await p.evaluate(()=>{
   if(!save(key,sites=Array.from({length:14},(_,i)=>({name:'قناتي '+(i+1),url:'https://site'+i+'.test/'}))))throw Error("seed");
   render();
   const catalog=JSON.parse(window.soraPickerSnapshot19());
   if(!catalog.some(g=>g.items.length===14&&g.items[0][1]==='https://site0.test/'))throw Error('native site list unavailable');
  });
  await p.evaluate(()=>window.layout19(2));await shot('19-glass');
  await p.setViewportSize({width:874,height:402});
  await p.evaluate(()=>window.layout19(1));await shot('19-columns');
  await p.evaluate(()=>{
   const a=$('anime'),b=$('personal');
   if(a.scrollHeight<=a.clientHeight||b.scrollHeight<=b.clientHeight)throw Error('must have scrollable columns');
   a.scrollTop=90;
   if(a.scrollTop<80||b.scrollTop!==0)throw Error('shared scroll');
   b.scrollTop=50;
   if(b.scrollTop<45||a.scrollTop<80)throw Error('lost position');
   selectTab('recent');selectTab('home');
  });
  const heights=[];
  for(const density of [100,150,200,250,300]){
   heights.push(await p.evaluate(n=>{
    window.scale19(n);
    if(document.documentElement.scrollWidth>innerWidth+1)throw Error('landscape overflow '+n);
    return document.querySelector('#anime .site').offsetHeight;
   },density));
  }
  console.log('Density heights',heights);
  assert.ok(heights.every((v,i)=>!i||v<heights[i-1]));
  await shot('19-compact');
  await p.setViewportSize({width:402,height:874});
  await p.reload();await shot('19-vertical');
  assert.equal(await p.getAttribute('html','data-density'),'300');
  assert.equal(await p.getAttribute('body','data-look'),'workspace');
  for (const tab of ['home','recent','settings','search']){
   await p.evaluate(t=>window.selectTab(t),tab);
   assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),tab+' overflow');
  }
  await p.evaluate(()=>{
   window.selectTab('home');window.layout19(3);window.scale19(100);
   for(let i=1;i<=42;i++){
    const url='https://show.test/episode/'+i;
    window.soraRecordEpisode({url,title:'الحلقة '+i});window.soraRecordProgress(url,i>36?600:180,600);
   }
   if(!window.soraSaveLater19({url:'https://show.test/episode/15',title:'الحلقة 15'}))throw Error('save later');
  });
  await p.reload();
  const urls=await p.locator('.sora-watch-tile').evaluateAll(rows=>rows.map(e=>e.dataset.episodeUrl));
  assert.equal(urls.length,6);assert.ok(urls[0].endsWith('/36'));
  assert.ok(await p.evaluate(()=>JSON.parse(localStorage.getItem('sora.episodes.v86')).length===42));
  await p.evaluate(()=>selectTab('recent'));
  const chips=p.locator('.library14 button');
  await chips.nth(3).tap();assert.equal(await p.locator('#shelf19 .saved19').count(),0);
  await chips.nth(2).tap();assert.equal(await p.locator('#shelf19 .saved19').count(),1);
  await p.tap('.saved19 .more19');
  await p.locator('.actions19 button').filter({hasText:'تحديد كمكتملة'}).tap();
  await chips.nth(3).tap();assert.equal(await p.locator('#shelf19 .saved19').count(),1);
  await shot('19-saved');
  await chips.first().tap();
  await p.locator('#historyGrid .sora-recent-action').nth(1).tap();
  await p.locator('.actions19 button').filter({hasText:'حذف من آخر مشاهدة'}).tap();
  assert.equal(await p.locator('#historyGrid .sora-recent-card').count(),41);
  await p.tap('#undo19 button');assert.equal(await p.locator('#historyGrid .sora-recent-card').count(),42);
  await p.evaluate(()=>selectTab('search'));
  await p.fill('#search94 input','Sky');await p.tap('#search94 button');
  await p.waitForSelector('.missed19');assert.equal(await p.locator('.sora-search-source').count(),0);
  await p.evaluate(()=>selectTab('settings'));
  const settings=async t=>p.getByText(t,{exact:true}).first().tap();
  await p.fill('.filter12','تشخيص');
  await settings('دراسة الأخطاء');
  const signals=await p.evaluate(()=>{window.soraStudy19('https://private.test/token?query=SECRET');return window.studyEvents});
  assert.ok(signals.includes('open')&&signals.some(x=>['search','unsupported'].includes(x)));
  assert.ok(signals.every(kind=>['search','unsupported','open'].includes(kind)));
  console.log('Search classification, diagnostic entry and bridge allowlist passed');
  await p.fill('.filter12','');
  await settings('الأداء وإمكانية الوصول');await p.tap('#powerToggle19');
  assert.equal(await p.getAttribute('#powerToggle19','aria-checked'),'true');
  await p.tap('.sora-section-header button');
  await settings('ستوديو المشغّل');
  await p.tap('[data-part=full]');await p.tap('[data-part=Landscape]');
  await p.tap('.profiles19 summary');
  const choose=async (key,value)=>p.locator('.profiles19 select[aria-label="'+key+'"]').selectOption(value);
  await choose('قالب الوضع','comfort');await choose('لون الترجمة','#ffea87');
  await choose('خلفية الترجمة','transparent');
  await p.locator('.profiles19 button').first().tap();
  await choose('قالب الوضع','minimal');
  await p.locator('.profiles19 button').last().tap();
  await choose('نسخ التوزيع إلى','inlineLandscape');
  await p.tap('.sora-studio-save');
  await p.reload();
  assert.ok(await p.evaluate(()=>document.documentElement.classList.contains('power19')));
  await p.evaluate(()=>selectTab('settings'));await settings('ستوديو المشغّل');
  await p.tap('[data-part=Landscape]');
  const draft=await p.evaluate(()=>JSON.parse(localStorage.getItem('sora.studio.layout.v86')));
  assert.equal(draft.ink19,'#ffea87');assert.equal(draft.shade19,'transparent');
  for(const mode of ['fullLandscape','inlineLandscape'])assert.equal(draft.modes[mode].find(x=>x.id==='play').w,68);
  assert.ok(draft.modes.inlineLandscape.some(x=>x.id==='expand'));
  await shot('19-profile');
  assert.deepEqual(errors,[]);
  console.log('SORA 19 flows passed');
 }catch(e){await shot('19-error');throw e}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
