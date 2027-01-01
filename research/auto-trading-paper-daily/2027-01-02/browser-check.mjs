import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import {spawn} from 'node:child_process';
import os from 'node:os';
const root=process.cwd(), mode=process.argv[2]||'local';
const dir='research/auto-trading-paper-daily/2027-01-02';
const out=path.join(root,dir,'checks'); fs.mkdirSync(out,{recursive:true});
const files=mode==='preview'?['preview-before.html','preview.html']:mode==='deck'?['index.html']:['index.html','comic.html'];
const widths=mode==='preview'?[390,1440]:[360,390,768,1440];
const server=http.createServer((req,res)=>{
 const p=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));
 if(!p.startsWith(root+path.sep)||!fs.existsSync(p)||fs.statSync(p).isDirectory()){res.writeHead(404).end();return}
 const ext=path.extname(p), mime={'.html':'text/html; charset=utf-8','.png':'image/png','.webp':'image/webp','.json':'application/json'};
 res.writeHead(200,{'content-type':mime[ext]||'text/plain'});fs.createReadStream(p).pipe(res);
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const profile=fs.mkdtempSync(path.join(os.tmpdir(),'daily-browser-'));
const browser=spawn('chromium-browser',['--headless','--no-sandbox','--disable-gpu','--hide-scrollbars','--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'],{stdio:['ignore','ignore','pipe']});
let socket, seq=0; const pending=new Map(),errors=[], results=[];
try{
 const ws=await new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(Error('시작 시간 초과')),15000);browser.stderr.on('data',b=>{const m=b.toString().match(/DevTools listening on (ws:\/\/\S+)/);if(m){clearTimeout(timer);resolve(m[1])}});browser.on('error',reject);browser.on('exit',c=>reject(Error('브라우저 종료 '+c)))});
 const base=ws.replace('ws:','http:').replace(/\/devtools\/browser\/.*$/,'');
 const pg=await fetch(base+'/json/new?about:blank',{method:'PUT'}).then(r=>r.json());
 socket=new WebSocket(pg.webSocketDebuggerUrl);await new Promise((r,j)=>{socket.onopen=r;socket.onerror=j});
 socket.onmessage=({data})=>{const m=JSON.parse(data);if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails.text);if(m.method==='Runtime.consoleAPICalled'&&m.params.type==='error')errors.push(JSON.stringify(m.params.args));if(m.id&&pending.has(m.id)){const p=pending.get(m.id);pending.delete(m.id);m.error?p.reject(Error(m.error.message)):p.resolve(m.result)}};
 const send=(method,params={})=>new Promise((resolve,reject)=>{let id=++seq;pending.set(id,{resolve,reject});socket.send(JSON.stringify({id,method,params}))});
 await send('Page.enable');await send('Runtime.enable');
 for(const file of files)for(const width of widths){
  const height=width===1440?900:844;
  await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:width<=390});
  const url=mode==='public'?'https://daegu-agent-crew.github.io/creative-loop-engineering2/'+dir+'/'+file:'http://127.0.0.1:'+server.address().port+'/'+dir+'/'+file;
  await send('Page.navigate',{url});await new Promise(r=>setTimeout(r,1000));
  const a=await send('Runtime.evaluate',{awaitPromise:true,returnByValue:true,expression:`(async()=>{
   await document.fonts.ready;
   await Promise.all([...document.images].map(i=>i.complete?Promise.resolve():new Promise(r=>{i.onload=r;i.onerror=r;setTimeout(r,10000)})));
   const slides=[...document.querySelectorAll('.slide')],bubbles=[...document.querySelectorAll('.speech')];
   const rect=e=>{const b=e.getBoundingClientRect();return {x:b.x,y:b.y,width:b.width,height:b.height}};
   return {url:location.href,title:document.title,slides:slides.length,panels:document.querySelectorAll('.panel').length,bubbles:bubbles.length,images:document.images.length,imagesReady:[...document.images].every(i=>i.complete&&i.naturalWidth>0),overflow:Math.max(0,document.documentElement.scrollWidth-document.documentElement.clientWidth),clipped:[...slides.filter(e=>e.scrollHeight>e.clientHeight+2||e.scrollWidth>e.clientWidth+2),...bubbles.filter(e=>{const box=e.getBoundingClientRect();return [...e.childNodes].filter(n=>n.nodeType===Node.TEXT_NODE&&n.textContent.trim()).some(n=>{const range=document.createRange();range.selectNodeContents(n);return [...range.getClientRects()].some(r=>r.left<box.left||r.right>box.right||r.top<box.top||r.bottom>box.bottom)});})].map(e=>e.className),minFont:bubbles.length?Math.min(...bubbles.map(e=>parseFloat(getComputedStyle(e).fontSize))):null,slideBoxes:slides.map(rect)};
  })()`});
  const value=a.result.value; results.push({file,width,height,...value});
  if(file==='index.html'){
   for(let i=0;i<value.slides;i++){
    await send('Runtime.evaluate',{expression:"document.querySelectorAll('.slide')["+i+"].scrollIntoView({block:'start',behavior:'instant'});"});
    await new Promise(r=>setTimeout(r,80));
    const shot=await send('Page.captureScreenshot',{format:'png'});
    fs.writeFileSync(path.join(out,mode+'-deck-'+width+'-'+(i+1)+'.png'),Buffer.from(shot.data,'base64'));
   }
  }else{
   const metrics=await send('Page.getLayoutMetrics');
   const shot=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip:{x:0,y:0,width,height:Math.min(16000,Math.ceil(metrics.cssContentSize.height)),scale:1}});
   fs.writeFileSync(path.join(out,mode+'-'+file.replace('.html','')+'-'+width+'.png'),Buffer.from(shot.data,'base64'));
  }
 }
 const result={mode,results,consoleAndPageErrors:errors};
 fs.writeFileSync(path.join(out,mode+'-browser.json'),JSON.stringify(result,null,2));
 console.log(JSON.stringify({mode,results:results.map(({slideBoxes,...rest})=>rest),consoleAndPageErrors:errors},null,2));
 const bad=results.some(r=>r.overflow||r.clipped.length||!r.imagesReady|| (r.file==='index.html'&&r.slides!==11)||(r.file==='comic.html'&&(r.panels!==6||r.bubbles!==6||r.minFont<16)));
 if(bad||errors.length)process.exitCode=1;
}finally{
 socket?.close();
 browser.kill('SIGTERM');
 await new Promise(resolve=>{if(browser.exitCode!==null||browser.signalCode!==null)return resolve();browser.once('exit',resolve);setTimeout(resolve,3000)});
 await new Promise(r=>server.close(r));
 fs.rmSync(profile,{recursive:true,force:true,maxRetries:5,retryDelay:100});
}
