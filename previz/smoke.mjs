// CLE2-37: deployed browser smoke. Requires Playwright Chromium (installed by CI).
import { chromium } from 'playwright';
const base=process.env.PREVIZ_URL||'https://daegu-agent-crew.github.io/creative-loop-engineering2/previz/';
const browser=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const page=await browser.newPage({viewport:{width:390,height:844},acceptDownloads:true});
const errors=[];
page.on('pageerror',e=>errors.push('pageerror: '+e.message));
page.on('console',m=>{if(m.type()==='error')errors.push('console: '+m.text())});
const check=(ok,message)=>{if(!ok)throw Error(message)};
try{
  const response=await page.goto(base,{waitUntil:'networkidle'});
  check(response?.status()===200,'page HTTP status');
  await page.waitForFunction(()=>document.body.dataset.renderer,{timeout:20000});
  const backend=await page.locator('body').getAttribute('data-renderer');
  check(backend==='webgl',`expected WebGL 3D, got ${backend}`);
  const gl=await page.locator('#view').evaluate(canvas=>canvas.getContext('webgl2'));
  check(!!gl,'WebGL2 context missing');
  check(await page.locator('#objects li').count()===3,'sample scene missing');
  await page.locator('#voxel').click();
  check(await page.locator('#voxel').evaluate(e=>e.classList.contains('active')),'voxel switch failed');
  await page.locator('#white').click();
  await page.locator('#add').click();
  check(await page.locator('#objects li').count()===4,'add failed');
  await page.locator('#px').fill('4');await page.locator('#px').press('Tab');
  const downloadPromise=page.waitForEvent('download');await page.locator('#save').click();
  const download=await downloadPromise;
  const {readFile}=await import('node:fs/promises');
  const data=JSON.parse((await readFile(await download.path())).toString());
  check(data.objects.length===4&&data.objects.at(-1).position[0]===4,'JSON export differs from edit');
  await page.locator('#remove').click();
  check(await page.locator('#objects li').count()===3,'delete failed');
  await page.locator('#file').setInputFiles({name:'scene.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))});
  await page.waitForFunction(()=>document.querySelectorAll('#objects li').length===4,null,{timeout:5000});
  await page.locator('#file').setInputFiles({name:'bad.json',mimeType:'application/json',buffer:Buffer.from('{bad')});
  await page.waitForFunction(()=>(document.querySelector('#message')?.textContent||'').includes('불러오기 실패'),null,{timeout:5000});
  await page.screenshot({path:'previz-mobile.png',fullPage:true});
  check(errors.length===0,errors.join(' | '));
  console.log('CLE2-37 PASS: WebGL 3D, style toggle, add/edit/delete, JSON round-trip, invalid JSON, mobile viewport; console errors 0');
}finally{await browser.close()}
