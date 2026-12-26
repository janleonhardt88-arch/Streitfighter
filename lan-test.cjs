const fs=require('fs'),{spawn}=require('child_process'),path=require('path')
const assert=require('node:assert/strict')
fs.mkdirSync('qa',{recursive:true})
const delay=t=>new Promise(r=>setTimeout(r,t))
const processes=[]
async function peer(port){
let proc=spawn('C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless=new','--disable-background-timer-throttling','--disable-renderer-backgrounding','--mute-audio','--no-first-run','--disable-background-networking','--user-data-dir='+path.resolve('qa/testbrowser'+port),'--remote-debugging-port='+port,'about:blank'],{windowsHide:true,stdio:'ignore'})
processes.push(proc)
let page;for(let i=0;i<90;i++){try{page=(await (await fetch('http://127.0.0.1:'+port+'/json/list')).json()).find(p=>p.type=='page');if(page)break}catch{}await delay(200)}
let ws=new WebSocket(page.webSocketDebuggerUrl)
await new Promise(r=>ws.onopen=r)
let id=0,pending={}
ws.onmessage=e=>{let m=JSON.parse(e.data);if(m.id)pending[m.id](m.result);if(m.method=='Runtime.exceptionThrown')console.log(m.params.exceptionDetails.exception.description.slice(0,200))}
function call(method,params={}){return new Promise(r=>{pending[++id]=r;ws.send(JSON.stringify({id,method,params}))})}
async function ev(expression){let a=await call('Runtime.evaluate',{expression,returnByValue:true});if(a.exceptionDetails)throw Error(a.exceptionDetails.exception.description);return a.result.value}
const shot=async n=>fs.writeFileSync('qa/'+n+'.jpg',Buffer.from((await call('Page.captureScreenshot',{format:'jpeg',quality:90})).data,'base64'))
async function tap(x,y){let p=await ev('cv.getBoundingClientRect().toJSON()');await call('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:p.x+x*p.width/960,y:p.y+y*p.height/540}]});await delay(70);await call('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await delay(120)}
await call('Runtime.enable');await call('Emulation.setDeviceMetricsOverride',{width:844,height:390,mobile:true,deviceScaleFactor:1});await call('Emulation.setTouchEmulationEnabled',{enabled:true})
await call('Page.navigate',{url:require('url').pathToFileURL(path.resolve(process.env.GAME||'Streitfighter.html')).href})
async function until(expr){for(let j=0;j<150;j++){if(await ev(expr))return;await delay(110)}throw Error(expr)}
await until("typeof pairMenu==='function'&&typeof lan!=='undefined'&&typeof mode!=='undefined'")
// Feed the other screen into a synthetic camera. Desktop Chrome lacks BarcodeDetector.
await call('Runtime.addBinding',{name:'decodePNG'})
ws.addEventListener('message',async event=>{
 const packet=JSON.parse(event.data)
 if(packet.method!=='Runtime.bindingCalled')return
 const image=Buffer.from(packet.params.payload.split(',')[1],'base64')
 const python=require('child_process').spawnSync(process.env.QR_PYTHON||'python',['-c',
  'import cv2,numpy as np,sys; im=cv2.imdecode(np.frombuffer(sys.stdin.buffer.read(),np.uint8),0); d=cv2.QRCodeDetector();print(next(filter(bool,(d.detectAndDecode(cv2.resize(im,(k,k)))[0] for k in (480,512,544,560,580,640,700,800,400))),""))'],{input:image})
 if(python.status!==0)throw Error('OpenCV required for desktop camera simulation')
 await ev('resolveQR('+JSON.stringify(python.stdout.toString().trim())+')')
})
await ev(`menu();muted=true;window.screenQR=document.createElement('canvas')
screenQR.width=screenQR.height=800
navigator.mediaDevices.getUserMedia=async()=>screenQR.captureStream(12)
if(!window.jsQR)window.BarcodeDetector=class {
 static getSupportedFormats(){return ['qr_code']}
 async detect(c){
  if(!window.hasFrame||window.decoding)return [];window.decoding=true
  const rawValue=await new Promise(r=>{window.resolveQR=r;decodePNG(c.toDataURL())})
  return rawValue?[{rawValue}]:[]
 }
}`)
await delay(200)
return {ev,until,tap,shot,ws}
}
;(async()=>{
 const [a,b]=await Promise.all([peer(9551),peer(9552)])
 await a.tap(303,480);await b.tap(303,480)
 for(const p of [a,b])await p.until('pairBox.open')
 await a.ev("pairBox.querySelector('div button').click()")
 await b.ev("pairBox.querySelector('div button:last-child').click()")
 async function transfer(from,to){
  await from.until("!matrix.hidden")
  await from.shot(from===a?'invite':'response')
  const png=await from.ev('matrix.toDataURL()')
  await to.ev(`void (async()=>{
    const img=new Image()
    img.src='${png}';await img.decode()
    const c=screenQR.getContext('2d')
    c.fillStyle='#252535';c.fillRect(0,0,800,800)
    c.drawImage(img,55,55,690,690);window.hasFrame=true
  })()`)
  await to.until('reader.srcObject===null')
 }
 await transfer(a,b)
 await b.until('!matrix.hidden')
 await a.ev("pairBox.querySelector('div button').click()")
 await transfer(b,a)
 for(const p of [a,b])await p.until("lan?.active")
 await a.tap(480,35)
 await b.tap(785,188)
 await a.until('cpu===2&&arena===1')
 await b.shot('p2select')
 await b.tap(730,480);await a.tap(730,480)
 await a.until("mode==='fight'&&ready<=0")
 await b.until("mode==='fight'&&ready<=0")
 await b.ev("keys.l=true");await a.until("actors[1].x<490");await b.ev("keys.l=false")
 await b.tap(873,440)
 await a.until("actors[1].cd>0")
 await b.shot('p2attack')
 await a.until("actors[0].hp<100")
 await b.tap(480,79)
 await a.until('paused');await b.until('paused')
 assert.deepEqual(await a.ev('actors.map(a=>a.hp)'),await b.ev('actors.map(a=>a.hp)'))
 await a.tap(480,230);await b.until('!paused')
 for(let i=1;i<=2;i++){
  await a.ev("actors[0].hp=0");await b.until("mode==='end'&&points[1]==="+i)
  await a.tap(480,305);await b.tap(480,305)
  await b.until("mode==='fight'")
 }
 await b.until("round===1&&points[1]===0")
 await b.until("ready<=0")
 await b.ev("keys.r=true")
 await a.until("lan.held.r")
 await b.ev("window.savedSend=send;send=()=>{}")
 await a.until("paused&&!lan.held.r")
 await b.ev("send=savedSend")
 await b.until("paused")
 await b.tap(480,376);await a.until('!lan&&mode==="select"')
 console.log("LAN match, pause, rematch and disconnect OK")
})().catch(err=>{console.error(err);process.exitCode=1}).finally(()=>{for(const proc of processes)proc.kill()})
