// No network, browser or dependency installation. Exercise the actual embedded scripts.
const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const assert=require('node:assert/strict'),test=require('node:test');
const src=file=>fs.readFileSync(path.join(__dirname,'../SORA-iOS-Xcode-Project/SORAPlayer/Resources',file),'utf8');
const browser=src('browser.js'),shell=src('sora86.js');
function run(script,env={}){
 const c=vm.createContext({URL,...env}); c.window=c;c.top=c;
 vm.runInContext(script,c);return c;
}
const ui=run(browser.slice(0,browser.indexOf('\n})();')+6)).soraPlayerUI112;
for(const mode of ['inlineLandscape','fullLandscape']){
 test(mode+' track scales and roundtrips',()=>{
  for(const width of [320,620,852,874,1024]){
   for(const [raw,expected] of [[undefined,90],[10,20],[67,67],[110,92]]){
    const layout=ui.defaultLayout();
    layout.modes[mode].find(x=>x.id==='seek').span18=raw;
    const list=ui.normalizeLayout(JSON.parse(JSON.stringify(layout))).modes[mode];
    const geo=id=>ui.geometry(list.find(x=>x.id===id),width,402,mode,list);
    assert.ok(Math.abs(parseFloat(geo('seek').width)-width*expected/100)<.01);
    assert.ok(parseFloat(geo('elapsed').top)>parseFloat(geo('seek').top));
   }
  }
 });
}
function history(){
 return run(shell.slice(shell.indexOf('function safeURL'),shell.indexOf('window.soraMediaURL121'))+
  shell.slice(shell.indexOf('const identity19='),shell.indexOf('function makeEpisodeThumb')),
  {episodes:[],favoriteEpisodes:[],meta94:{},lastPlaying12:'',resumeSelected:'',episodeTitle121:t=>t||'حلقة محفوظة',saveEpisodes(){},renderEpisodes(){},renderFavoriteEpisodes(){},renderResume(){}});
}
test('same episode tracking variants merge, distinct query or hash remains separate',()=>{
 const c=history(),a='https://example.org/watch/?utm_campaign=t&ep=2&c=1#t=42',b='https://example.org/watch?c=1&ep=2';
 assert.equal(c.episodeKey15(a),c.episodeKey15(b));
 assert.notEqual(c.episodeKey15(a),c.episodeKey15(b+'0'));
 assert.notEqual(c.episodeKey15(b+'#ep1'),c.episodeKey15(b+'#ep2'));
 c.soraRecordEpisode({url:a,title:'first',image:'https://example.org/art',coverType:'episode'});
 c.soraRecordProgress(a,50,120); c.soraRecordProgress(b,20,120);
 c.soraEpisodeImage(a,'data:image/jpeg;base64,AA==','frame');
 assert.equal(c.episodes.length,1);assert.equal(c.episodes[0].position,20);
 assert.equal(c.episodeArt(c.episodes[0]),'https://example.org/art');
 c.rejectEpisodeArt('https://example.org/art');
 assert.equal(c.episodeArt(c.episodes[0]),'data:image/jpeg;base64,AA==');
 const old=c.mergeEpisodes18([{url:a,position:12},{url:b,position:70,image:'https://example.org/old',coverType:'episode'}]);
 assert.equal(old.length,1);assert.equal(old[0].position,12);assert.equal(old[0].image,'https://example.org/old');
});
test('shield blocks ad hosts and clickunders, leaves legitimate episode paths alone',()=>{
 const calls=[],blocked=[];
 const c=run(src('shieldEarly.js'),{location:new URL('https://site.test'),document:{getElementById:()=>({}),addEventListener(){}},open:url=>calls.push(url),webkit:{messageHandlers:{soraPopup:{postMessage:url=>blocked.push(url)}}}});
 for(const u of ['https://cdn.doubleclick.net/frame','https://foo.test/popunder/1','https://foo.test/clickunder'])assert.equal(c.open(u),null);
 c.open('https://notdoubleclick.net/video');c.open('/episode/12');c.open('/popunder');
 assert.equal(blocked.length,3);assert.equal(calls.length,3);
});
function watch(text,options={}){
 const msgs=[],jobs=[],events={};
 const item={getBoundingClientRect:()=>({top:0,bottom:200,height:200,width:320})};
 const c=run(browser.slice(browser.indexOf('// Watch actual episode taps')),{
  location:new URL('https://example.org/1'),__soraAssist18:true,
  webkit:{messageHandlers:{soraMedia:{postMessage:event=>msgs.push(event)}}},
  setTimeout:(fn,ms)=>jobs.push({fn,ms}),clearTimeout(){},innerHeight:402,
  getComputedStyle:()=>({visibility:'visible'}),addEventListener(){},
  document:{body:{innerText:text},readyState:'complete',hidden:!!options.hidden,
   querySelectorAll:q=>options.video&&q==='video'?[{paused:false,ended:false}]:options.visual&&q.includes('canvas')?[item]:[],
   addEventListener:(k,v)=>events[k]=v}
 });
 return {msgs,events,c,flush:()=>jobs.splice(0).forEach(job=>job.fn())};
}
test('assist for visible empty page only, skip content, background, iframe, video and navigation',()=>{
 for(const [text,opt,want] of [['',{},1],['loaded',{},0],['',{hidden:true},0],['',{visual:true},0],['',{video:true},0],['',{nav:true},0]]){
  const a=watch(text,opt);if(opt.nav)a.c.location.href='https://example.org/2';a.flush();assert.equal(a.msgs.length,want);if(want)assert.equal(a.msgs[0].reason,'blank');
 }
});
test('only repeated trusted taps without a navigation suggest recovery',()=>{
 const a=watch('Episode 1');
 const el={innerText:'Episode 1',getAttribute:()=>'',matches:()=>false,isConnected:true,closest:()=>null};
 const event={target:{closest:()=>el},isTrusted:true};
 a.events.click({...event,isTrusted:false});a.events.click(event);a.flush();assert.equal(a.msgs.length,0);
 a.events.click(event);a.flush();assert.equal(a.msgs[0].reason,'episode');
});
test('desktop navigation tracks scroll when hidden phone rail has no layout',()=>{
 const elements={},events={},calls=[];
 class Box{
  constructor(y=0){this.y=y;this.dataset={};this.children=[];this.attrs={};this.offsetWidth=160;this.scrollTop=0;this.classList={toggle(){}}}
  append(...nodes){this.children.push(...nodes.filter(x=>typeof x==='object'))}
  before(){} scrollTo(){} click(){this.onclick()}
  getClientRects(){return [this.getBoundingClientRect()]}
  getBoundingClientRect(){return {top:this.y,height:100,bottom:this.y+100}}
  setAttribute(k,v){this.attrs[k]=v} getAttribute(k){return this.attrs[k]}
  matches(){return this.attrs['aria-pressed']==='true'}
  replaceChildren(){this.children=[]}
  querySelectorAll(){return this.children.flatMap(n=>n.dataset.destination?[n]:n.querySelectorAll())}
 }
 const rail=new Box(),tools=new Box(),body=new Box();body.dataset.page='home';rail.offsetWidth=0;tools.parentElement=new Box();
 elements.favView={hidden:true};
 for(const [id,y] of [['anime',64],['films',420]]){
  const b=new Box();b.dataset.group=id;b.onclick=()=>calls.push(id);rail.append(b);
  elements[id]=new Box(y);elements[id].previousElementSibling=new Box(y-30);
 }
 const observer=class{observe(){}};
 const c=run(src('Discovery.js'),{innerHeight:402,document:{body,createElement:()=>new Box(),getElementById:id=>elements[id]},
  MutationObserver:observer,ResizeObserver:observer,localStorage:{getItem:()=>'1',setItem(){}},
  selectTab:name=>{calls.push(name);body.dataset.page=name},requestAnimationFrame:fn=>fn(),addEventListener:(k,v)=>events[k]=v});
 c.mountDesk15(rail,tools);
 const panel=body.children[0],groups=panel.children[2],active=()=>groups.children.filter(x=>x.matches()).map(x=>x.dataset.target);
 assert.deepEqual(active(),['anime']);elements.anime.y=-200;elements.films.y=62;elements.films.previousElementSibling.y=32;
 events.scroll();assert.deepEqual(active(),['films']);
 panel.querySelectorAll().find(b=>b.dataset.destination==='settings').click();events.scroll();assert.deepEqual(active(),[]);
 groups.children[0].click();assert.deepEqual(calls,['settings','home','anime']);
});
test('audit diagnostics show actual reported reasons and omit missing values on v17',()=>{
 const c=run(shell.slice(shell.indexOf('function auditBreakdown18'),shell.indexOf('window.soraProxyAuditUpdate=')));
 assert.deepEqual([...c.auditBreakdown18({fast:2,otherLive:1,timeout:4,auth:0,network:-1,offline:2})],['خلال ثانية · 2','أكثر من ثانية · 1','انتهت المهلة · 4','انقطع الإنترنت · 2']);
 assert.equal(c.auditBreakdown18().length,0);
});
test('preview 17.1 offers manual retry and never dispatches before a trusted tap',()=>{
 const messages=[],timers=[],nodes=[];
 function createElement(){const el={style:{},attachShadow(){return createElement()},append(){},remove(){}};nodes.push(el);return el}
 const c=run(browser.slice(browser.indexOf('// Watch actual episode taps')),{
  location:new URL('https://example.org/1'),webkit:{messageHandlers:{soraMedia:{postMessage:event=>messages.push(event)}}},
  setTimeout:(fn,ms)=>timers.push({fn,ms}),clearTimeout(){},addEventListener(){},
  document:{createElement,body:{innerText:'An error occurred in the Server Components render',append(){}},readyState:'complete',querySelectorAll:()=>[],addEventListener(){}}
 });
 timers.shift().fn();
 const retry=nodes.find(n=>n.textContent==='تجربة اتصال بديل');
 assert.ok(retry);retry.onclick({isTrusted:false});assert.equal(messages.length,0);
 retry.onclick({isTrusted:true});assert.equal(messages.length,1);assert.equal(messages[0].kind,'stall');
});
test('all inline shell scripts parse',()=>{
 const chunks=Array.from(src('index.html').matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi),x=>x[1].trim()).filter(Boolean);
 assert.ok(chunks.length);for(const chunk of chunks)new vm.Script(chunk);
});
test('saved watch history renders phone and desktop together, then updates, hides and restores',()=>{
 class Element {
  constructor(tag,text='',className=''){Object.assign(this,{tag,textContent:text,className,children:[],dataset:{},attrs:{}})}
  append(...nodes){this.children.push(...nodes)}
  prepend(node){this.children.unshift(node)}
  focus(){this.focused=true}
  replaceChildren(...nodes){this.children=nodes}
  get firstElementChild(){return this.children[0]}
  before(node){elements[node.id]=node}
  setAttribute(key,value){this.attrs[key]=value}
  addEventListener(){}
  querySelectorAll(selector){
   const out=[];
   for(const node of this.children){
    if(node.tag===selector||'.'+node.className===selector)out.push(node);
    out.push(...node.querySelectorAll(selector));
   }
   return out;
  }
  querySelector(selector){
   if(selector==='.sora-watch-tile[aria-current=true] progress')return this.querySelectorAll('.sora-watch-tile').find(t=>t.attrs['aria-current']==='true')?.querySelector('progress');
   if(selector.includes(' ')){const [a,b]=selector.split(' ');return this.querySelector(a)?.querySelector(b)}
   return this.querySelectorAll(selector)[0]||null;
  }
 }
 const phone=new Element('section'),elements={soraResume:phone};
 const episodes=[1,2].map(n=>({url:'https://show.test/'+n,title:'Episode '+n,host:'show.test',duration:300,position:60}));
 const c=run(shell.slice(shell.indexOf('function showRecentReel114('),shell.indexOf('function renderEpisodes()')),{
  Image:class extends Element{constructor(){super('img')}},txt:(...args)=>new Element(...args),el:id=>elements[id],document:{createElement:tag=>new Element(tag)},
  location:new URL('file:///index.html'),episodes,favoriteEpisodes:[],resumeSelected:'',resumeDirection:0,
  episodeTitle121:title=>title,episodeArt:()=>'',makeEpisodeThumb(){},scheduleResumeFade114(){},reducedMotion:()=>true
 });
 c.renderResume();
 const desktop=elements.deskResume17;
 const label=()=>phone.querySelector('.sora-resume-meta').textContent;
 assert.equal(desktop.querySelectorAll('.play17').length,2);
 assert.equal(label(),'باقي '+(4).toLocaleString('ar-SA')+' د');
 assert.equal(desktop.querySelector('small').textContent,'show.test · '+label());
 episodes[0].position=292;c.renderResume();
 assert.equal(label(),'شاهدتها');assert.equal(desktop.querySelector('small').textContent,'show.test · شاهدتها');
 assert.equal(desktop.querySelector('progress').value,292);
 phone.querySelectorAll('.sora-watch-tile')[1].onclick();
 assert.equal(phone.firstElementChild.dataset.url,episodes[1].url);
 episodes.forEach(e=>e.hidden14=true);c.renderResume();assert.ok(phone.hidden&&desktop.hidden);
 episodes.forEach(e=>e.hidden14=false);c.renderResume();
 assert.equal(desktop.querySelectorAll('.play17').length,2);assert.ok(!phone.hidden&&!desktop.hidden);
});

test('shared positioning resolves collisions in four modes without changing saved coordinates',()=>{
 for(const [mode,items] of Object.entries(ui.defaultLayout().modes)){
  const [w,h]=mode.endsWith('Landscape')?[850,390]:[380,mode==='fullPortrait'?840:210];
  const back=items.find(e=>e.id==='back'); back.x=50;back.y=43;
  const initial=JSON.stringify(items);
  const boxes=Object.values(ui.arrange(items,w,h,mode)).map(b=>['left','top','width','height'].map(k=>parseFloat(b[k])));
  assert.equal(JSON.stringify(items),initial);
  for(const [i,[x,y,bw,bh]] of boxes.entries()){
   assert.ok(x>=bw/2 && y>=bh/2 && w>=x+bw/2 && h>=y+bh/2,mode);
   for(const [cx,cy,cw,ch] of boxes.slice(i+1))assert.ok(Math.abs(cx-x)>=(cw+bw)/2 || Math.abs(cy-y)>=(ch+bh)/2,mode);
  }
 }
});
test('landscape track has no 199 to 200 cliff and caption settings are constrained',()=>{
 const draft=ui.defaultLayout();
 const list=draft.modes.fullLandscape,bar=list.find(e=>e.id==='seek');
 for(const w of [199,200,221,250]){
  bar.w=w;assert.equal(parseFloat(ui.geometry(bar,874,402,'fullLandscape',list).width),874*.90);
 }
 draft.ink19='#ffea87';draft.shade19='transparent';
 assert.equal(ui.normalizeLayout(draft).ink19,'#ffea87');assert.equal(ui.normalizeLayout(draft).shade19,'transparent');
 draft.ink19='url(bad)';assert.equal(ui.normalizeLayout(draft).ink19,'#ffffff');
});
test('elapsed-only episodes retain real progress and exclude live streams',()=>{
 const c=history(),url='https://show.test/episode/9';
 c.soraRecordProgress(url,25,0);
 assert.equal(c.episodes[0].position,25);assert.equal(c.episodes[0].duration,0);
 c.episodes[0].hidden14=true;c.soraRecordProgress(url+'?utm_source=test',54,360);
 assert.equal(c.episodes.length,1);assert.equal(c.episodes[0].hidden14,true);
 c.soraRecordProgress(url,68,0);assert.equal(c.episodes[0].duration,360);
 const x=run(browser.slice(browser.indexOf('function untimedEpisode19'),browser.indexOf('function episodeVideo()')),{location:new URL(url),document:{title:'Episode 9'}});
 const v={duration:NaN,currentTime:23,readyState:3,seekable:{length:1,start:()=>0,end:()=>28}};
 assert.ok(x.untimedEpisode19(v));assert.equal(x.untimedEpisode19({...v,duration:Infinity}),false);
 x.location=new URL('https://show.test/live/channel');assert.equal(x.untimedEpisode19(v),false);
});
