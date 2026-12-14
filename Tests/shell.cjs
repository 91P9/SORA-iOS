const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
(async () => {
  const browser = await chromium.launch({channel:'chrome'});
  try {
    const page = await browser.newPage({viewport:{width:393,height:852},hasTouch:true,isMobile:true});
    const errors = [];
    page.on('pageerror', error => {console.log(error.message);errors.push(error.message)});
    page.setDefaultTimeout(5000);
    await page.addInitScript(() => {
      window.webkit = {messageHandlers:{soraOpen:{postMessage:url=>window.openedSite=url}}};
      window.fetch = async () => new Response('<form action="/search"><input name="q" type="search"></form><main><a href="/series/2"><img data-original="/2.jpg">Moonrise</a></main>');
    });
    await page.route('https://**',route=>route.abort());
    await page.goto('file://'+process.cwd()+'/index.html');
    const tap = selector=>page.locator(selector).first().tap();
    const tab = name=>tap('[data-tab="'+name+'"]');
    const shot = name=>page.screenshot({path:process.env.RUNNER_TEMP+'/views/'+name+'.png'});
    assert.equal(await page.getAttribute('body','data-page'),'home');
    await shot('home');
    await tap('#desk15');
    await tap('.deskMenu button');
    await page.reload();
    await page.waitForSelector('.desk15');
    await page.setViewportSize({width:852,height:393});
    await page.evaluate(()=>document.querySelector('#anime').scrollIntoView({block:'start',behavior:'instant'}));
    await page.waitForTimeout(350);
    await shot('desktop');
    assert.equal(await page.getAttribute('#deskNav17 .sections17 [aria-pressed=true]','data-target'),'anime');
    const rail17=page.locator('#deskNav17');
    assert.ok(await rail17.isVisible());
    const fixed17=await rail17.boundingBox();
    assert.ok(fixed17.x<80);
    assert.ok(!await page.locator('.sora-tabs').first().isVisible());
    await page.evaluate(()=>window.scrollBy({top:100,behavior:'instant'}));
    assert.equal((await rail17.boundingBox()).y,fixed17.y);
    await rail17.locator('button').first().tap();
    await page.waitForFunction(()=>window.scrollY<2);
    await page.evaluate(()=>{
      const ui=window.soraPlayerUI112;
      const items=ui.defaultLayout().modes.fullLandscape;
      const w=parseFloat(ui.geometry(items.find(i=>i.id==='seek'),874,402,'fullLandscape',items).width);
      const layout=ui.defaultLayout();
      layout.modes.fullLandscape.find(i=>i.id==='seek').span18=67;
      const saved=ui.normalizeLayout(JSON.parse(JSON.stringify(layout))).modes.fullLandscape;
      if(Math.abs(parseFloat(ui.geometry(saved.find(i=>i.id==='seek'),874,402,'fullLandscape',saved).width)-874*.67)>.1)throw Error('Studio width lost');
      if(w<780||w>810)throw Error('Landscape track '+w);
    });
    await page.evaluate(()=>document.querySelector('#anime').scrollIntoView({block:'start',behavior:'instant'}));
    assert.ok((await page.locator('#anime .site').first().boundingBox()).width>190);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
    const fold='.sora-fold[aria-controls="anime"]';
    await tap(fold);await page.waitForTimeout(350);
    assert.equal(await page.isVisible('#anime'),false);
    await tap(fold);await page.waitForTimeout(350);
    await page.waitForSelector('#anime');
    await page.setViewportSize({width:393,height:852});
    await tap('#desk15');
    await tap('.deskMenu button:last-child');
    await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
    await page.waitForTimeout(300);
    await tap('#toggle');
    await page.fill('#url','https://example.org/');
    await tap('#saveBtn');
    await tap('#personal .managed-row .site');
    assert.equal(await page.evaluate(()=>window.openedSite),'https://example.org/');
    await page.waitForSelector('.sora-last-opened');
    await page.evaluate(()=>window.soraOpenSite112({url:'https://example.org/',name:'Moonrise'}));
    await page.waitForSelector('#soraSiteView');
    const touch=await page.context().newCDPSession(page);
    async function drag(x1,x2,y) {
      for(const [type,x] of [['touchStart',x1],['touchMove',(x1+x2)/2],['touchMove',x2],['touchEnd',x2]]){
        await touch.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]});
      }
      await page.waitForTimeout(320);
    }
    await drag(388,160,150);
    assert.equal(await page.isVisible('#soraSiteView'),false);
    const homeBounds=await page.locator('[data-tab="home"]').boundingBox();
    const searchBounds=await page.locator('[data-tab="search"]').boundingBox();
    await drag(homeBounds.x+30,searchBounds.x+30,homeBounds.y+26);
    assert.equal(await page.getAttribute('body','data-page'),'search');
    await page.fill('#search94 input','Moonrise');
    await tap('#search94 button');
    await tab('recent');
    await tab('search');
    await page.waitForSelector('#results94');
    await page.waitForSelector('.sora-search-result');
    assert.equal(await page.locator('.sora-search-result').first().innerText(),'Moonrise');
    await page.evaluate(()=>{
      const item={url:'https://example.org/episode/1',title:'Moonrise 1'};
      window.soraRecordEpisode(item);
      window.soraEpisodeImage(item.url,'data:image/jpeg;base64,AA==','frame');
      window.soraRecordEpisode({...item,coverType:'episode',image:'https://example.org/still.jpg'});
      window.soraEpisodeImage(item.url,'data:image/jpeg;base64,AQ==','frame');
      const cover=JSON.parse(localStorage.getItem('sora.episodes.v86'))[0];
      if(cover.image!=='https://example.org/still.jpg'||!cover.frame13)throw Error('Art priority');
      for(const n of [1,2]){
        const url='https://example.org/episode/'+n;
        window.soraRecordEpisode({url,title:'Moonrise '+n});
        window.soraRecordProgress(url,80,900);
      }
    });
    await page.reload();
    await page.waitForSelector('.sora-resume-play');
    await page.waitForTimeout(400);
    await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
    await shot('resume');
    await tap('#desk15');await tap('.deskMenu button');
    await page.setViewportSize({width:874,height:402});
    await page.waitForSelector('#deskResume17 .episode17');
    assert.equal(await page.locator('#deskResume17 .episode17').count(),2);
    await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
    await page.waitForTimeout(250);await shot('desktop-resume');
    for(const name of ['recent','fav','search','settings']){
      await tap('#deskNav17 [data-destination="'+name+'"]');
      await page.waitForTimeout(240);
      assert.equal(await page.getAttribute('body','data-page'), name==='fav'?'recent':name);
      assert.equal(await page.getAttribute('#deskNav17 [data-destination][aria-pressed=true]','data-destination'),name);
      assert.ok(!await page.locator('.sora-tabs').first().isVisible());
      assert.equal((await rail17.boundingBox()).x,fixed17.x);
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
      await shot('desk-'+name);
    }
    await tap('#deskNav17 [data-target="anime"]');
    await page.waitForFunction(()=>document.body.dataset.page==='home'&&document.querySelector('#deskNav17 [data-target=anime]').getAttribute('aria-pressed')==='true');
    await tap('#deskNav17 [data-destination=home]');
    await page.waitForFunction(()=>window.scrollY<2);
    await page.setViewportSize({width:393,height:852});
    await tap('#desk15');await tap('.deskMenu button:last-child');
    await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
    await tab('recent');
    await tap('.library14 button:nth-child(2)');
    assert.equal(await page.locator('#historyGrid .sora-recent-card:visible').count(),2);
    await shot('library');
    await tab('search');
    await page.fill('#search94 input','Moonrise');
    assert.ok(await page.locator('.matches14 button').count()>=2);
    await shot('search');
    await tab('home');
    await page.waitForTimeout(300);
    await page.locator('.sora-resume-button').scrollIntoViewIfNeeded();
    const bounds=await page.locator('.sora-resume-button').boundingBox();
    await drag(285,95,bounds.y+35);
    assert.match(await page.getAttribute('.sora-resume-button','data-url'),/episode\/1$/);
    await drag(95,285,bounds.y+35);
    await tap('.sora-resume-play');
    assert.deepEqual(await page.evaluate(()=>window.openedSite),{url:'https://example.org/episode/2',position:'80'});
    await tab('settings');
    await page.fill('#sora86SettingsBody .filter12','شفافية');
    assert.equal(await page.locator('.sora-settings-list>button:visible').count(),1);
    await page.fill('#sora86SettingsBody .filter12','');
    await shot('preferences');
    await page.getByText('أوضاع العرض',{exact:true}).first().tap();
    await page.waitForSelector('.fields13');
    await tap('.presets13 button:last-child');
    assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('sora.display.13'))[1]),115);
    await tap('.presets13 button');
    await shot('sizes');
    await tap('.sora-section-header button');
    for(const title of ['المظهر والخلفية','الاتصال والبروكسي','حجب الإعلانات','إدارة المواقع','الأداء وإمكانية الوصول','ستوديو المشغّل']){
      await page.getByText(title,{exact:true}).first().tap();
      await page.waitForTimeout(300);
      assert.equal(await page.getByText('تعذر فتح هذا القسم').count(),0);
      console.log(title,await page.evaluate(()=>[document.body.scrollHeight,document.body.scrollWidth]));
      if(title==='المظهر والخلفية'){
        await tap('.pin121');
        assert.equal(await page.getAttribute('.pin121','aria-pressed'),'true');
        await shot('themes');
      }
      if(title==='إدارة المواقع'){
        await tap('.more121');
        await page.waitForSelector('.more121[aria-expanded=true]');
        await tap('.batch121 button');
        await tap('.site121 input');
        await page.locator('.sora-settings-card:has(.batch121) select').first().selectOption({index:1});
        await tap('.site121 input');
        assert.equal(await page.textContent('.batch121 span'),'2');
        await shot('manage');
        page.once('dialog',dialog=>dialog.accept('مجموعة اختبار'));
        await tap('.batch121 button:nth-child(3)');
        await page.waitForFunction(()=>JSON.parse(localStorage.getItem('sora.sections.v98')||'{}').custom?.some(c=>c.urls.length===2));
      }
      if(title==='الاتصال والبروكسي'){
        await tap('.help12');
        await page.waitForSelector('#settingHint12');
        await page.waitForTimeout(220);
        await shot('help');
        await page.keyboard.press('Escape');
      }
      if(title==='ستوديو المشغّل'){
        for(const context of ['inline','full']){
          for(const orientation of ['Landscape','Portrait']){
            await tap('[data-part="'+context+'"]');
            await tap('[data-part="'+orientation+'"]');
            assert.equal(await page.getAttribute('.sora-studio-stage','data-mode'),context+orientation);
            await shot(context+orientation);
          }
        }
        await tab('home');
        await tab('settings');
        assert.equal(await page.getAttribute('.sora-studio-stage','data-mode'),'fullPortrait');
        await page.setViewportSize({width:852,height:393});
        await shot('wide');
      }
      if(title==='المظهر والخلفية'){
        const session=await page.context().newCDPSession(page);
        const swipe=async end=>{
          for(const [type,x] of [['touchStart',388],['touchMove',370],['touchMove',end],['touchEnd',end]]){
            await session.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y:190}]});
          }
          await page.waitForTimeout(350);
        };
        await swipe(355);
        assert.equal(await page.locator('.sora-section-header').count(),1);
        await swipe(191);
        assert.equal(await page.locator('.sora-section-header').count(),0);
      }else await tap('.sora-section-header button');
    }
    for(const name of ['home','recent','search','settings']){
      if(!await page.locator('[data-tab="'+name+'"]').count())continue;
      await tab(name);
      await page.waitForTimeout(270);
      await shot('wide-'+name);
      assert.equal(await page.evaluate(()=>document.body.classList.contains('sora-keyboard-open')),false);
      assert.ok(await page.evaluate(()=>document.body.scrollWidth<=innerWidth+1),name+' overflow');
    }
    assert.deepEqual(errors,[]);
    const watch=await browser.newPage({viewport:{width:393,height:852},isMobile:true,hasTouch:true});
    watch.setDefaultTimeout(6000);
    const episodeURL='https://series.example/title/12';
    await watch.route('**/*',route=>{
      const host=new URL(route.request().url()).hostname;
      const embed=src=>'<iframe width="350" height="210" src="'+src+'"></iframe>';
      const html=host==='series.example'?'<title>Test Episode 12</title>'+embed('https://embed.example/b'):
        host==='embed.example'?embed('https://media.example/v?token=sample'):'<video width="320" height="180"></video>';
      return route.fulfill({contentType:'text/html',body:'<meta name="viewport" content="width=device-width">'+html});
    });
    await watch.addInitScript(()=>{window.events131=[];window.webkit={messageHandlers:{soraHistory:{postMessage:m=>window.events131.push(m)}}}});
    await watch.goto(episodeURL);
    for(const frame of watch.frames())await frame.addScriptTag({path:'browser.js'});
    const child=watch.frames().find(f=>f.url().includes('media.example'));
    await child.evaluate(()=>{
      const v=document.querySelector('video');
      Object.defineProperties(v,{duration:{value:1480},currentTime:{value:127,writable:true},paused:{value:false},seekable:{value:{length:1,start:()=>0,end:()=>1480}}});
      v.dispatchEvent(new Event('playing'));
    });
    await watch.waitForFunction(()=>events131.some(m=>m.position==='127'));
    const records=await watch.evaluate(()=>events131.slice());
    assert.ok(records.every(m=>m.url===episodeURL));
    await tab('home');
    await page.evaluate(records=>{for(const e of records)e.position?window.soraRecordProgress(e.url,+e.position,+e.duration):window.soraRecordEpisode(e)},records);
    await page.reload();
    await page.waitForSelector('.sora-resume-play');
    assert.equal(await page.getAttribute('.sora-resume-button','data-url'),episodeURL);
    await tap('.sora-resume-play');
    const request=await page.evaluate(()=>window.openedSite);
    assert.deepEqual(request,{url:episodeURL,position:'127'});
    await child.evaluate(()=>document.querySelector('video').currentTime=0);
    await watch.evaluate(n=>window.soraResumeEpisode(n),Number(request.position));
    await child.waitForFunction(()=>document.querySelector('video').currentTime===127);
    await child.evaluate(()=>{
      const v=document.querySelector('video');
      v.style.width='132px'; v.currentTime=185;
      v.dispatchEvent(new Event('pause'));
    });
    await watch.waitForFunction(()=>events131.some(m=>m.position==='185'));
    await watch.close();
    await page.evaluate(()=>{
      for(let i=0;i<34;i++)window.soraRecordEpisode({url:'https://example.org/episode/browse-'+i});
    });
    await page.reload();
    await page.waitForSelector('.sora-resume-play');
    assert.equal(await page.getAttribute('.sora-resume-button','data-url'),episodeURL);
    const gif='R0lGODlhBAAEAIEAAP8AAAAAAAAAAAAAACH/C05FVFNDQVBFMi4wAwEAAAAh+QQAFAAAACwAAAAABAAEAAAICQABCBxIsCCAgAAh+QQBFAABACwAAAAABAAEAIEAAP8AAAAAAAAAAAAICQABCBxIsCCAgAA7';
    await page.evaluate(async gif=>{
      window.soraWallpaperPart123('fixture','image/gif',false,true,true,gif);
      const img=document.querySelector('#soraWallpaperMedia123');
      await img.decode();
      if(img.naturalWidth!==4)throw Error('GIF decode');
      const decoder=new ImageDecoder({type:'image/gif',data:await (await fetchBlob14(img.src)).arrayBuffer()});
      await decoder.tracks.ready;
      if(decoder.tracks.selectedTrack.frameCount!==2)throw Error('GIF flattened');
      decoder.close();
      function fetchBlob14(url){return new Promise((ok,fail)=>{
        const x=new XMLHttpRequest();x.open('GET',url);x.responseType='blob';x.onload=()=>ok(x.response);x.onerror=fail;x.send();
      })}
    },gif);
    console.log('Small frame, retention and animated wallpaper bytes passed');
    console.log('Nested cross-origin resume and reload passed');
    const player=await browser.newPage({viewport:{width:393,height:852},hasTouch:true,isMobile:true});
    player.setDefaultTimeout(5000);
    await player.route('**/*',route=>route.fulfill({contentType:'text/html',body:'<meta name="viewport" content="width=device-width"><video muted playsinline style="width:100%;aspect-ratio:16/9"></video>'}));
    await player.goto('https://example.org/episode/2');
    await player.addScriptTag({path:'browser.js'});
    await player.evaluate(async()=>{
      const canvas=document.createElement('canvas');
      canvas.width=640;canvas.height=360;
      const ctx=canvas.getContext('2d');
      const video=document.querySelector('video');
      video.srcObject=canvas.captureStream(15);
      setInterval(()=>{
        ctx.fillStyle='#263950';
        ctx.fillRect(0,0,640,360);
        ctx.fillStyle='#eee';
        ctx.fillRect(Math.floor(performance.now()/20)%640,0,3,360);
      },60);
      await video.play();
      window.soraUseCustom90();
    });
    await player.waitForSelector('#sora55-player [data-sora-control="play"]');
    await player.screenshot({path:process.env.RUNNER_TEMP+'/views/player.png'});
    await player.locator('#sora55-player [data-sora-control="play"]').tap();
    await player.waitForFunction(()=>document.querySelector('video').paused);
    await player.locator('#sora55-player [data-sora-control="play"]').tap();
    await player.waitForFunction(()=>!document.querySelector('video').paused);
    await player.evaluate(async()=>{
      const v=document.querySelector('video');
      const delay=ms=>new Promise(r=>setTimeout(r,ms));
      let rate=1.25,pos=100;
      // MediaStream cannot change rate or seek. Simulate only its media properties.
      Object.defineProperties(v,{playbackRate:{get:()=>rate,set:n=>rate=n},currentTime:{get:()=>pos,set:n=>pos=n},duration:{value:900}});
      function emit(kind,x=70,y=100){
        const e=new Event('touch'+kind,{bubbles:true,cancelable:true});
        Object.defineProperty(e,'touches',{value:kind==='end'?[]:[{clientX:x,clientY:y}]});
        v.dispatchEvent(e);
      }
      emit('start');await delay(370);
      if(rate!==2)throw Error('hold '+rate);
      emit('end');if(rate!==1.25)throw Error('release');
      emit('start');await delay(370);emit('move',70,152);emit('end');
      if(rate!==2)throw Error('lock');
      emit('start');await delay(370);
      if(rate!==2)throw Error('early unlock');
      emit('end');if(rate!==1.25)throw Error('unlock');
      for(let i=0;i<4;i++){emit('start',335);emit('end',335)}
      if(pos!==120||!document.querySelector('[data-seek-feedback="20"]'))throw Error('seek '+pos);
      emit('start');emit('end');emit('start');emit('end');
      if(pos!==110)throw Error('reverse seek');
      await delay(850);if(document.querySelector('[data-seek-feedback]'))throw Error('fade');
    });
    console.log('Gesture controls passed');
    await player.evaluate(()=>window.soraUseOriginal90());
    await player.waitForSelector('#sora55-player',{state:'hidden'});
    console.log('Player overlay, playback and handoff verified');
  } finally {await browser.close()}
})();
