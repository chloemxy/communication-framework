import {spawn} from 'node:child_process'; import os from 'node:os'; import fs from 'node:fs'; import path from 'node:path';
const CHROME='C:/Program Files/Google/Chrome/Application/chrome.exe';
export const sleep=ms=>new Promise(r=>setTimeout(r,ms));
export async function open(w=1600,h=880,scale=2){
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'prism-demo-'));
  const p=spawn(CHROME,['--headless=new','--remote-debugging-port=0',`--user-data-dir=${dir}`,'--hide-scrollbars','--no-first-run','about:blank']);
  let port; for(let i=0;i<100&&!port;i++){await sleep(100); try{port=fs.readFileSync(path.join(dir,'DevToolsActivePort'),'utf8').split('\n')[0]}catch{}}
  const list=await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
  const ws=new WebSocket(list.find(t=>t.type==='page').webSocketDebuggerUrl); await new Promise(r=>ws.onopen=r);
  let id=0; const wait={}; const errors=[];
  ws.onmessage=e=>{const m=JSON.parse(e.data); if(m.id&&wait[m.id]){wait[m.id](m);delete wait[m.id]} if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails.text)};
  const send=(method,params={})=>new Promise((res,rej)=>{const i=++id; wait[i]=m=>m.error?rej(new Error(m.error.message)):res(m.result); ws.send(JSON.stringify({id:i,method,params}))});
  await send('Page.enable'); await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:scale,mobile:false});
  await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-color-scheme',value:'light'}]});
  const ev=async x=>{const r=await send('Runtime.evaluate',{expression:x,awaitPromise:true,returnByValue:true}); if(r.exceptionDetails)throw new Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text); return r.result.value};
  return {errors,send,ev,
    go:async u=>{await send('Page.navigate',{url:u}); await sleep(2500)},
    shot:async f=>{const r=await send('Page.captureScreenshot',{format:'png'}); fs.writeFileSync(f,Buffer.from(r.data,'base64'))},
    click:async(x,y)=>{for(const type of ['mousePressed','mouseReleased']) await send('Input.dispatchMouseEvent',{type,x,y,button:'left',clickCount:1})},
    close:async()=>{try{await send('Browser.close')}catch{} p.kill()}};
}
