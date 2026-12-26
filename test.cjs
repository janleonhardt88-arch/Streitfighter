const fs=require('fs'),{spawn}=require('child_process'),path=require('path')
const assert=require('node:assert/strict')
fs.mkdirSync('qa',{recursive:true})
const delay=t=>new Promise(r=>setTimeout(r,t))
;(async()=>{
let proc=spawn('C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless=new','--mute-audio','--no-first-run','--disable-background-networking','--user-data-dir='+path.resolve('qa/testbrowser'+(process.env.PORT||9333)),'--remote-debugging-port='+(process.env.PORT||9333),'about:blank'],{windowsHide:true,stdio:'ignore'})
try{
let page;for(let i=0;i<35;i++){try{page=(await (await fetch('http://127.0.0.1:'+(process.env.PORT||9333)+'/json/list')).json()).find(p=>p.type=='page');if(page)break}catch{}await delay(200)}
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
async function until(expr){for(let j=0;j<90;j++){if(await ev(expr))return;await delay(110)}throw Error(expr)}
await until('typeof logoTime!=="undefined" && logoTime>1.45');await shot('logo');await until('sceneTime>.93');await shot('story');await until("mode==='title'&&sceneTime>2.8");await shot('title')
await tap(480,458);await until("mode==='select'");await delay(90);
const music=async()=>console.log(await ev('[mode,selectionMusic.paused,arenaMusic.paused,Math.round(song.duration)]'))
await music();console.log(await ev('[mode,pics.map(i=>i.naturalWidth),song.duration]'));await shot('select');await tap(536,485);await delay(1500);await shot('fight');await music();await tap(874,442);await delay(180);await shot('special');console.log(await ev('[mode,actors.map(p=>[p.i,p.hp,p.cd])]'))
let startTime=Date.now(),j=0
while(await ev("mode==='fight'")&&Date.now()-startTime<52000){
 let [x,y]=await ev("actors.map(p=>p.x)")
 if(Math.abs(x-y)>125&&j%3!==0)await tap(x<y?194:73,465)
 else await tap(j%5===0?875:740,448)
 j++
}
await delay(1200);await shot('roundEnd');console.log('First round',await ev('[mode,clock,points]'))
await tap(480,304);await delay(1750);console.log('Rematch',await ev('[mode,round]'))
await tap(480,74);console.log('Pause',await ev('paused'));await music();await tap(480,231)
await call('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:216,y:336,id:1},{x:706,y:318,id:2}]})
await delay(150);console.log('Multi',await ev('[...touch.values()]'));await call('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
for(let i=0;i<12;i++){await ev('pick='+i+';cpu=(pick+1)%12;start(true);ready=0;actors[1].think=5;actors[0].x=393;actors[1].x=555;demand.special=true;step(.01);for(let n=0;n<27;n++)step(.01)');await delay(55);await shot('p'+i)}
await ev('clock=.05');await delay(1300);await shot('end');await tap(470,302);console.log(await ev('[mode,round]'));await tap(480,74);await tap(480,380);await music()
await tap(113,477);await shot('help');await tap(478,476)
await tap(801,487);await delay(1450)
assert.equal(await ev('new Set([pick,...cup.opponents]).size'),4)
await tap(774,348);assert.equal(await ev('actors[0].act'),'heavy')
await shot('power')
for(let bout=0;bout<3;bout++){
 for(let win=0;win<2;win++){
  assert.equal(await ev('cpu===cup.opponents[cup.index]'),true)
  await ev('ready=0;actors[1].hp=0');await delay(1310)
  assert.equal(await ev('mode'),'end');assert.equal(await ev('points[0]'),win+1)
  if(win===1)await shot('win'+bout)
  await tap(480,309)
 }
}
console.log('Cup complete; restarted',await ev('[mode,round,cup.index,points]'))
await call('Browser.close');ws.close()
}finally{proc.kill()}
})().catch(err=>{console.error(err);process.exit(1)})
