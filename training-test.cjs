const fs=require('fs'),{spawn}=require('child_process'),path=require('path')
const assert=require('node:assert/strict')
fs.mkdirSync('qa',{recursive:true})
const delay=t=>new Promise(r=>setTimeout(r,t))
;(async()=>{
let proc=spawn('C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless=new','--mute-audio','--no-first-run','--disable-background-networking','--user-data-dir='+path.resolve('qa/testbrowser'+(process.env.PORT||9626)),'--remote-debugging-port='+(process.env.PORT||9626),'about:blank'],{windowsHide:true,stdio:'ignore'})
try{
let page;for(let i=0;i<35;i++){try{page=(await (await fetch('http://127.0.0.1:'+(process.env.PORT||9626)+'/json/list')).json()).find(p=>p.type=='page');if(page)break}catch{}await delay(200)}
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
await until("typeof arena!=='undefined'&&spriteSets.every(p=>p.every(s=>s.image.naturalWidth))")
await until("spriteSets.every(p=>p.length===3&&p[2].image.naturalWidth===896)")
assert.equal(await ev(`spriteSets.every((p,i)=>{
 const frames=new Set()
 for(let n=0;n<135;n++){
  const a={i,age:n/120,hp:100,act:'special',power:true}
  frames.add(pose(a))
  if(pose({...a,power:false})>=16)return false
 }
 return [...frames].join()==='16,17,18,19,20,21,22,23'&&p[2].frames.length===8
})`),true)
await ev("menu()");await delay(200)
for(let i=0;i<12;i++){
 await tap(580+i%4*101,185+Math.floor(i/4)*101)
 assert.equal(await ev('pick'),i)
 await shot('pick'+i)
}
await tap(580,185);await tap(340,34)
await until("arenaPicker");await shot('arenas')
await tap(443,232);assert.equal(await ev('arena'),1)
await tap(91,300)
await until("training&&mode==='fight'&&ready<=0")
await shot('practice')
const touchPoint=await ev('(()=>{const p=cv.getBoundingClientRect();return {x:p.x+p.width*876/960,y:p.y+p.height*441/540}})()')
await call('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[touchPoint]})
await until('actors[0].wind>=chargeTime||actors[0].power')
await shot('powerhold')
await call('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
await until('actors[0].power&&shots.length>=2')
await shot('powergo')
await until("actors[1].hp===72")
assert.equal(await ev('clock'),45)
await tap(293,462);assert.ok(await ev('practiceBlock'))
await tap(459,462);await until('actors[1].hp===100')
await tap(876,441);await until('actors[1].blocks>0')
await tap(480,76);await tap(480,376)
assert.ok(await ev("mode==='select'&&!training"))
console.log('Roster, charge, training, guard, reset, exit OK')
await call('Browser.close');ws.close()
}finally{proc.kill()}
})().catch(err=>{console.error(err);process.exit(1)})
