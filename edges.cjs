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
await until("typeof arena!=='undefined'&&spriteSets.every(p=>p.every(s=>s.image.naturalWidth))")
await ev("menu();start(true);ready=0;mode='proof';actors[0].x=313;actors[1].x=686;actors[0].act='special';actors[0].age=.24;actors[1].guard=true")
for(let i=0;i<3;i++)for(let dir of [-1,1]){
 let result=await ev('(()=>{arena='+i+';camera=0;actors[0].x=300;actors[1].x=660;for(let j=0;j<390;j++){actors.forEach(a=>a.x+='+dir+'*2);track(1/60);if(actors.some(a=>a.x-camera<77||a.x-camera>883))throw Error("offscreen")}return camera})()')
 assert.equal(result,dir*(i===0?160:360))
 console.log(i,dir,result)
 await ev('actors[0].x=camera+225;actors[1].x=camera+693')
 await delay(110);await shot('edge'+i+'-'+dir)
}
await ev('arena=0;camera=0;actors[0].x=225;actors[1].x=693;actors[0].i=8;actors[0].act="";action(actors[0],actors[1],true);actors[1].think=10;mode="fight";for(let n=0;n<27;n++)step(.01);mode="proof"')
await delay(80);await shot('volley')
await ev('actors[0].i=11;actors[0].act="";shots=[];action(actors[0],actors[1],true);mode="fight";for(let n=0;n<31;n++)step(.01);mode="proof"')
await delay(80);await shot('pee')
await call('Browser.close');ws.close()
}finally{proc.kill()}
})().catch(err=>{console.error(err);process.exit(1)})
