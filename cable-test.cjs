const fs=require('fs'),{spawn}=require('child_process'),path=require('path')
const assert=require('node:assert/strict')
fs.mkdirSync('qa',{recursive:true})
const delay=t=>new Promise(r=>setTimeout(r,t))
;(async()=>{
let proc=spawn('C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless=new','--mute-audio','--no-first-run','--disable-background-networking','--user-data-dir='+path.resolve('qa/testbrowser'+(process.env.PORT||9565)),'--remote-debugging-port='+(process.env.PORT||9565),'about:blank'],{windowsHide:true,stdio:'ignore'})
try{
let page;for(let i=0;i<35;i++){try{page=(await (await fetch('http://127.0.0.1:'+(process.env.PORT||9565)+'/json/list')).json()).find(p=>p.type=='page');if(page)break}catch{}await delay(200)}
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
const baseline=process.argv.includes('--before')
for(const gap of [105,336,337])for(const block of [false,true]){
 await ev(`menu();pick=6;cpu=0;arena=1;start(true);ready=0;// Put the blocking defender at the wall so walking backwards doesn't change the tested distance.
actors[1].x=${block?1242:480+gap/2};actors[0].x=actors[1].x-${gap};camera=${block?360:0};bot=()=>({r:${block}});actors[1].guard=${block};action(...actors,true);mode='proof'`)
 let out=[]
 for(const time of [.16,.24,.355,.49,.70]){
  const state=await ev(`(()=>{mode='fight';while(actors[0].age<${time}&&mode==='fight')step(1/180);mode='proof';return actors.map(p=>[Math.round(p.x),p.hp])})()`)
  out.push(state)
  if(gap!==337||time===.24){
   await delay(65);await shot((baseline?'old':'cable')+gap+(block?'block':'hit')+Math.round(time*1000))
  }
 }
 console.log(gap,block,JSON.stringify(out))
 if(!baseline){
  const [a,b]=out[4]
  assert.equal(b[1],block||gap===337?100:88)
  if(gap===337)assert.equal(b[0]-a[0],337)
  else if(block)assert.equal(b[0]-a[0],gap+34)
  else{
   assert.equal(b[0]-a[0],90)
   assert.ok(out[1][1][0]>out[2][1][0]&&out[2][1][0]>out[3][1][0])
  }
 }
}
await call('Browser.close');ws.close()
}finally{proc.kill()}
})().catch(err=>{console.error(err);process.exit(1)})
