const fs=require('fs'),vm=require('vm')
const s=fs.readFileSync('game.htm','utf8').split('<script>').at(-1).split('</script>')[0].replace('/*STAGES*/',()=>fs.readFileSync('stages.js','utf8')).replace('/*DATA*/','[]')
const scope={Image:class{},console,document:{querySelector:()=>({getContext(){},play(){return Promise.resolve()}})},Audio:class{pause(){} play(){return Promise.resolve()}},requestAnimationFrame(){}}
vm.runInNewContext(s.replace('rnd=Math.random','rnd=()=>Math.random()')+`
audio=()=>{};muted=true;let seed=17;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
for(let i=0;i<12;i++){
 pick=i;cpu=(i+1)%12;start(true);ready=0;actors[1].think=5;actors[0].x=240;actors[1].x=240+[420,140,420,203,420,336,250,310,420,302,300,114][i];demand.special=true;
 for(let f=0;f<145;f++)step(1/90)
 console.log(names[i],100-actors[1].hp)
 if(actors[1].hp===100)throw Error(names[i])
}
const normalBot=bot;bot=()=>({})
for(const dir of [1,-1]){
 for(const [id,key,delta,damage] of [[4,'jab',145,11],[4,'heavy',155,22],[4,'special',420,34],[2,'special',420,23],[2,'special',440,23],[2,'special',640,0]]){
  pick=id;cpu=0;start(true);ready=0
  const [a,b]=actors
  b.think=10;a.x=480-dir*delta/2;b.x=480+dir*delta/2
  demand[key]=true
  for(let n=0;n<145;n++)step(1/90)
  if(100-b.hp!==damage)throw Error('Damage '+id+' '+key+' '+delta+' '+dir+' '+(100-b.hp))
  if(id===2&&shots.length)throw Error('Unexpected projectile')
 }
}
// A blocked cable must leave time for a strong counter at close range.
for(const dir of [1,-1]){
 for(const hz of [90,120,180])for(const gap of [76,105,336,337]){
  for(const block of [false,true]){
   pick=4;cpu=6;start(true);ready=0
   const [guard,henry]=actors
   guard.x=dir>0?78-stageBorder():882+stageBorder()
   henry.x=guard.x+dir*gap
   henry.dir=-dir
   keys=block?{l:dir>0,r:dir<0}:{}
   action(henry,guard,true)
   for(let n=0;n<hz;n++)step(1/hz)
   const want=gap>=337?gap:block?gap+34:Math.min(gap,90)
   if(Math.abs(dist(guard,henry)-want)>.01||guard.hp!==(block||gap===337?100:88))throw Error('Cable '+[gap,dir,block])
  }
 }
 pick=4;cpu=6;start(true);ready=0
 const [guard,henry]=actors
 guard.x=480;henry.x=480+dir*105;henry.dir=-dir
 keys={l:dir>0,r:dir<0}
 action(henry,guard,true)
 for(let n=0;n<100&&!henry.fired;n++)step(1/120)
 keys={};demand.heavy=true;buffer=.115
 for(let n=0;n<90;n++)step(1/120)
 if(guard.hp!==100||henry.hp!==78)throw Error('Counter '+dir+' '+henry.hp)
}
console.log('Cable boundaries and counter OK')
for(const dir of [1,-1])for(let i=0;i<12;i++){
 pick=i;cpu=(i+1)%12;start(true);ready=0
 const [a,b]=actors
 const gap=[420,150,420,250,420,336,250,450,420,560,300,145][i]
 a.x=480-dir*gap/2;b.x=480+dir*gap/2
 keys.s=true;demand.special=true
 for(let f=0;f<60;f++)step(1/120)
 if(a.wind<chargeTime)throw Error('Charge '+i)
 keys.s=false
 for(let f=0;f<290;f++)step(1/120)
 if(dir===1)console.log(powers[i][0],100-b.hp,a.hits)
 if((i===3||i===11)&&(a.hits!==2||b.hp!==(i===3?71:72)))throw Error('Follow-up '+i+' '+dir+' '+b.hp)
 if(!a.power||b.hp===100||!a.hits)throw Error('Power '+i+' '+dir)
}
for(const i of [0,4,11]){
 pick=i;cpu=3;start(true);ready=0
 keys.s=true;demand.special=true
 for(let f=0;f<52;f++)step(1/120)
 keys.l=true;step(.01)
 if(actors[0].cd||actors[0].wind||actors[0].act)throw Error('Feint')
}
bot=normalBot
pick=0;cpu=1;start(true);ready=0;actors[1].think=5;demand.special=true;
for(let f=0;f<170;f++){if(f===53)action(actors[1],actors[0],true);step(1/90)}
console.log("Return",actors.map(a=>a.hp))
if(actors[0].hp===100)throw Error("No reflection")
for(const dir of [1,-1]){
 const back=dir===1?'l':'r',forward=dir===1?'r':'l'
 for(const combo of ['double','single','held','late','expired','wrong','reversed','none']){
  pick=11;cpu=2;start(true);ready=0
  const [a,b]=actors
  b.think=10
  if(dir<0)[a.x,b.x]=[b.x,a.x]
  if(combo!=='none')press(back,true,0)
  if(combo==='reversed')[a.x,b.x]=[b.x,a.x]
  if(!['single','none'].includes(combo))press(combo==='wrong'?forward:back,combo!=='held',combo==='late'?510:175)
  press('s',true,combo==='late'?620:combo==='expired'?710:320)
  for(let n=0;n<200;n++)step(1/90)
  if(combo==='double'){
   if(a.stars!==3||b.hp!==73)throw Error('Super '+dir+' '+b.hp+' '+a.stars)
  }else if(a.stars||!shots.some(q=>q.i===11&&!q.star))throw Error(combo)
 }
}
pick=11;cpu=2;start(true);ready=0;actors[1].think=5
press('jump',true,0);step(1/90)
press('l',true,10);press('l',true,160);press('s',true,260)
for(let n=0;n<50&&!shots.length;n++)step(1/90)
if(!shots[0]?.star||shots[0].y<100||Math.abs(shots[0].y-actors[0].y-foxBelly(actors[0].age))>6)throw Error('Airborne fox')
console.log('Fox combo and Pipi fallback OK')
`,scope)
