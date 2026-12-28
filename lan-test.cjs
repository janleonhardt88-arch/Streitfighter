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
// Both phones use the bundled decoder on real QR pixels from a synthetic camera.
assert.equal(await ev('typeof window.jsQR'),'function')
await ev(`menu();muted=true;window.screenQR=document.createElement('canvas')
screenQR.width=screenQR.height=800
navigator.mediaDevices.getUserMedia=async()=>screenQR.captureStream(12)
window.BarcodeDetector=undefined`)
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
    c.drawImage(img,55,55,690,690)
  })()`)
  await to.until('reader.srcObject===null')
 }
 await transfer(a,b)
 await b.until('!matrix.hidden')
 await a.ev("pairBox.querySelector('div button').click()")
 await transfer(b,a)
 for(const p of [a,b])await p.until("lan?.active")
 await a.tap(480,35)
 const cable=process.argv.includes('--cable')
 const hostFox=process.argv.includes('--host-fox')
 const pilates=process.argv.includes('--pilates')
 const fox=hostFox?a:b
 if(cable)await b.tap(785,280)
 else if(pilates){await a.tap(580,275);await b.tap(785,188)}
 else await fox.tap(885,378)
 await a.until((cable?'cpu===6':pilates?'cpu===2&&pick===4':hostFox?'pick===11':'cpu===11')+'&&arena===1')
 await b.shot('p2select')
 await b.tap(730,480);await a.tap(730,480)
 await a.until("mode==='fight'&&ready<=0")
 await b.until("mode==='fight'&&ready<=0")
 if(cable){
  for(const gap of [105,336,337])for(const block of [false,true]){
   // Put P1 against the left edge. Trigger the special via the remote phone.
   await a.ev(`actors=[player(0,-282,1),player(6,-282+${gap},-1)];camera=-360;clock=45;keys={l:${block}};fx=[]`)
   await b.until('!actors[1].cd&&actors[0].x===-282')
   await b.tap(875,437)
   await b.until('actors[1].age>.31&&actors[1].act==="special"')
   await b.shot('lanCable'+gap+(block?'block':'hit'))
   await b.until('actors[1].age>.55')
   for(const peer of [a,b]){
    const [life,distance]=await peer.ev('[actors[0].hp,Math.round(dist(...actors))]')
    assert.equal(life,block||gap===337?100:88)
    assert.equal(distance,gap===337?337:block?gap+34:90)
   }
  }
  await a.ev('keys={}')
 }else if(pilates){
  await b.tap(873,440)
  await a.until("actors[1].kicks===1")
  await b.shot('p2attack')
  await b.until("actors[0].hp===77")
  await a.until("actors[0].lag<=0")
  await a.tap(873,440)
  await b.until("actors[1].hp===66")
 }else{
  const back=hostFox?73:194
  await fox.tap(back,465);await fox.tap(back,465);await fox.tap(873,440)
  await a.until("actors["+(hostFox?0:1)+"].stars>=2")
  await fox.shot(hostFox?'p1fox':'p2fox')
  await b.until("actors["+(hostFox?1:0)+"].hp===73")
 }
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
 // Both peers can return to character selection without repeating the handshake.
 await a.ev('actors[0].hp=0')
 await b.until("mode==='end'")
 await b.tap(366,375)
 await a.until("mode==='select'&&lan.active")
 await b.until("mode==='select'&&edit===1&&lan.active")
 await b.tap(585,382)
 await a.until("cpu===8")
 await a.tap(720,483);await b.tap(720,483)
 await b.until("mode==='fight'&&ready<=0")
 await b.ev("keys.s=true;press('s')")
 await a.until('actors[1].power')
 await b.until('actors[1].power')
 await b.ev("keys.s=false")
 await a.until('actors[0].hp===72')
 await b.ev("keys.r=true")
 await a.until("lan.held.r")
 await b.ev("window.savedSend=send;send=()=>{}")
 await a.until("paused&&!lan.held.r")
 await b.ev("send=savedSend")
 await b.until("paused")
 await b.tap(480,376);await a.until('!lan&&mode==="select"')
 console.log("LAN match, pause, rematch and disconnect OK")
})().catch(err=>{console.error(err);process.exitCode=1}).finally(()=>{for(const proc of processes)proc.kill()})
