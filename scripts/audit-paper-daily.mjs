import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import http from 'node:http';
import {spawn} from 'node:child_process';
import {once} from 'node:events';

const day=process.argv[2];
if(!/^\d{4}-\d{2}-\d{2}$/.test(day||''))throw new Error('날짜 YYYY-MM-DD 필요');
const root=process.cwd(), rel=`research/auto-trading-paper-daily/${day}/`, dir=path.join(root,rel);
const suppliedBase=process.argv[3];
const outputName=suppliedBase?'browser-public.json':'browser-local.json';
const panelData=JSON.parse(fs.readFileSync(path.join(dir,'panels.json'),'utf8'));
const deckHtml=fs.readFileSync(path.join(dir,'index.html'),'utf8');
const expectedSlides=[...deckHtml.matchAll(/class="([^"]*)"/g)].filter(([,v])=>v.split(/\s+/).includes('slide')).length;
const comicHtml=fs.readFileSync(path.join(dir,'comic.html'),'utf8');
const expectedPanels=[...comicHtml.matchAll(/class="panel"/g)].length;
let server,browser,socket;const pending=new Map();const errors=[];const rows=[];let seq=0;
const profile=fs.mkdtempSync(path.join(os.tmpdir(),'paper-daily-cdp-'));
const screenshots=path.join(dir,'audit');fs.mkdirSync(screenshots,{recursive:true});
let base=suppliedBase;
const send=(method,params={})=>new Promise((resolve,reject)=>{const id=++seq;const timer=setTimeout(()=>{pending.delete(id);reject(new Error(`응답 제한: ${method}`));},20000);pending.set(id,{resolve:r=>{clearTimeout(timer);resolve(r);},reject:e=>{clearTimeout(timer);reject(e);}});socket.send(JSON.stringify({id,method,params}));});
const evaluate=async expression=>{const r=await send('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw new Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value;};
try{
 if(!base){
  server=http.createServer((req,res)=>{let pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);let f=path.resolve(root,'.'+pathname);if(!f.startsWith(root+path.sep)){res.writeHead(403).end();return;}if(fs.existsSync(f)&&fs.statSync(f).isDirectory())f=path.join(f,'index.html');if(!fs.existsSync(f)){res.writeHead(404).end();return;}const mime={'.html':'text/html; charset=utf-8','.webp':'image/webp','.png':'image/png','.json':'application/json','.md':'text/plain; charset=utf-8'};res.writeHead(200,{'content-type':mime[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(res);});
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));base=`http://127.0.0.1:${server.address().port}/${rel}`;
 }
 browser=spawn(process.env.CHROMIUM||'chromium-browser',['--headless','--no-sandbox','--disable-gpu','--hide-scrollbars','--remote-debugging-port=0',`--user-data-dir=${profile}`,'about:blank'],{stdio:['ignore','ignore','pipe']});
 const ws=await new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(new Error('브라우저 준비 제한')),15000);let buffer='';browser.on('error',reject);browser.once('exit',code=>reject(new Error(`브라우저 조기 종료 ${code}`)));browser.stderr.on('data',c=>{buffer+=c;const m=buffer.match(/DevTools listening on (ws:\/\/\S+)/);if(m){clearTimeout(timer);resolve(m[1]);}});});
 const host=ws.replace('ws:','http:').replace(/\/devtools\/browser\/.*$/,'');
 const page=await fetch(host+'/json/new?about:blank',{method:'PUT'}).then(r=>r.json());
 socket=new WebSocket(page.webSocketDebuggerUrl);await new Promise((resolve,reject)=>{socket.onopen=resolve;socket.onerror=reject;});
 socket.onmessage=({data})=>{const m=JSON.parse(data);if(m.method==='Runtime.exceptionThrown')errors.push({kind:'page',details:m.params.exceptionDetails.text});if(m.method==='Runtime.consoleAPICalled'&&m.params.type==='error')errors.push({kind:'console',details:m.params.args.map(a=>a.value||a.description).join(' ')});if(m.method==='Log.entryAdded'&&m.params.entry.level==='error')errors.push({kind:'log',details:m.params.entry.text});if(m.id&&pending.has(m.id)){const h=pending.get(m.id);pending.delete(m.id);m.error?h.reject(new Error(m.error.message)):h.resolve(m.result);}};
 await send('Page.enable');await send('Runtime.enable');await send('Log.enable');
 for(const width of [360,390,768,1440]){
  const height=width===1440?900:844;
  await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:width<=390});
  for(const kind of ['deck','comic']){
   const url=new URL(kind==='deck'?'index.html':'comic.html',base).href;
   const response=await fetch(url);if(response.status!==200)throw new Error(`HTTP ${response.status} ${url}`);
   await send('Page.navigate',{url});
   await evaluate(`(async()=>{for(let i=0;i<40&&document.readyState!=='complete';i++)await new Promise(r=>setTimeout(r,250));await document.fonts.ready;await Promise.all([...document.images].map(im=>im.decode().catch(()=>{})));return true})()`);
   const common=await evaluate(`({overflow:Math.max(0,document.documentElement.scrollWidth-document.documentElement.clientWidth),brokenImages:[...document.images].filter(i=>!i.complete||!i.naturalWidth).length})`);
   let detail;
   if(kind==='deck'){
    detail=await evaluate(`(async()=>{const slides=[...document.querySelectorAll('.slide')];const r=[];for(let i=0;i<slides.length;i++){show(i);await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));const s=slides[i];const clipped=[...s.querySelectorAll('*')].filter(e=>{const c=getComputedStyle(e);return e.textContent.trim()&&['hidden','clip'].includes(c.overflowY)&&e.scrollHeight>e.clientHeight+1;}).length;r.push({slide:i+1,overflow:Math.max(0,s.scrollWidth-s.clientWidth,document.documentElement.scrollWidth-document.documentElement.clientWidth),active:document.querySelectorAll('.slide.active').length,clipped});}show(4);denominator(1);const interaction=document.querySelector('#ratio').textContent.includes('35.8%');denominator(0);show(0);return{count:slides.length,slides:r,interaction,comicLink:!!document.querySelector('a[href="comic.html"]')}})()`);
   }else{
    detail=await evaluate(`(()=>{const data=${JSON.stringify(panelData)};const panels=[...document.querySelectorAll('.panel')];const bubbles=[...document.querySelectorAll('.speech')];const overlaps=(a,b)=>a.x<b.x+b.width&&a.x+a.width>b.x&&a.y<b.y+b.height&&a.y+a.height>b.y;return{count:panels.length,bubbleCount:bubbles.length,imageCount:document.querySelectorAll('.art img').length,deckLink:!!document.querySelector('a[href="index.html"]'),bubbles:bubbles.map(b=>{const a=b.closest('.art').getBoundingClientRect(),q=b.getBoundingClientRect(),id=b.closest('.panel').dataset.panelId,p=data.panels.find(p=>p.id===id),actual={x:(q.left-a.left)/a.width*100,y:(q.top-a.top)/a.height*100,width:q.width/a.width*100,height:q.height/a.height*100};const ranges=[...b.childNodes].filter(n=>n.nodeType===Node.TEXT_NODE).flatMap(n=>{const r=document.createRange();r.selectNodeContents(n);return [...r.getClientRects()].map(x=>({left:x.left,right:x.right,top:x.top,bottom:x.bottom}));});return{id,font:parseFloat(getComputedStyle(b).fontSize),inside:q.left>=a.left-1&&q.right<=a.right+1&&q.top>=a.top-1&&q.bottom<=a.bottom+1,clipped:ranges.some(x=>x.left<q.left||x.right>q.right||x.top<q.top||x.bottom>q.bottom),protectedHits:p.protectedBoxes.filter(z=>overlaps(actual,z)).length,dialogueExact:b.childNodes[0].textContent===p.dialogue,actual};})}})()`);
   }
   const row={kind,width,height,http:response.status,...common,...detail};rows.push(row);
   await evaluate('(async()=>{await Promise.all(document.getAnimations().map(a=>a.finished.catch(()=>{})));return true})()');
   const shot=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});fs.writeFileSync(path.join(screenshots,`${suppliedBase?'public':'local'}-${kind}-${width}.png`),Buffer.from(shot.data,'base64'));
  }
 }
 const hub=new URL('../index.html',base).href;await send('Page.navigate',{url:hub});await evaluate(`(async()=>{for(let i=0;i<40&&document.readyState!=='complete';i++)await new Promise(r=>setTimeout(r,250));return true})()`);
 const hubLinks=await evaluate(`(()=>{const links=[...document.querySelectorAll('a')].map(a=>a.href);return{deck:links.some(u=>u.endsWith('/${day}/')||u.endsWith('/${day}/index.html')),comic:links.some(u=>u.endsWith('/${day}/comic.html'))}})()`);
 const bad=rows.filter(r=>r.overflow||r.brokenImages||(r.kind==='deck'?(r.count!==expectedSlides||!r.interaction||!r.comicLink||r.slides.some(s=>s.overflow||s.active!==1||s.clipped)):(r.count!==expectedPanels||r.count!==6||r.bubbleCount!==6||r.imageCount!==6||!r.deckLink||r.bubbles.some(b=>b.font<16||!b.inside||b.clipped||b.protectedHits||!b.dialogueExact))));
 const report={date:day,mode:suppliedBase?'public':'local',expectedSlides,expectedPanels,rows,hubLinks,errors,pass:!bad.length&&!errors.length&&hubLinks.deck&&hubLinks.comic};fs.writeFileSync(path.join(dir,outputName),JSON.stringify(report,null,2)+'\n');
 if(!report.pass)throw new Error(JSON.stringify({bad,errors,hubLinks}));
 console.log(`PASS ${report.mode}: deck=${expectedSlides} comic=${expectedPanels} widths=360,390,768,1440 renders=8 overflow=0 clipping=0 protected=0 console=0 page=0 hub=2`);
}finally{
 if(socket&&socket.readyState===1)socket.close();
 if(browser&&browser.exitCode===null){const exited=once(browser,'exit');browser.kill('SIGTERM');await Promise.race([exited,new Promise(resolve=>setTimeout(resolve,3000))]);if(browser.exitCode===null){browser.kill('SIGKILL');await exited;}}
 if(server)await new Promise(resolve=>server.close(resolve));
 fs.rmSync(profile,{recursive:true,force:true,maxRetries:5,retryDelay:100});
}
