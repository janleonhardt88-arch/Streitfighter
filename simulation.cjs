const fs=require('fs'),vm=require('vm')
const s=fs.readFileSync('game.htm','utf8').split('<script>').at(-1).split('</script>')[0].replace('/*STAGES*/',()=>fs.readFileSync('stages.js','utf8')).replace('/*DATA*/','[]')
const scope={Image:class{},console,document:{querySelector:()=>({getContext(){},play(){return Promise.resolve()}})},Audio:class{pause(){} play(){return Promise.resolve()}},requestAnimationFrame(){}}
vm.runInNewContext(s.replace('rnd=Math.random','rnd=()=>Math.random()')+`
audio=()=>{};muted=true;let seed=17;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
for(easy of [true,false]){
 for(let kind of ['idle','jab','chase','sp','both','strong','mixed','charge','advance']){
 let won=0,dead=0,total=0
 for(let j=0;j<120;j++){pick=j%12;cpu=(j%12+1+Math.floor(j/12))%12;start(true);ready=0
 for(let f=0;f<4400&&mode==='fight';f++){let [a,b]=actors
 if(f%8===0){demand.jab=['jab','chase','both'].includes(kind);demand.special=['sp','both','strong','mixed'].includes(kind)}
 if(kind==='charge'||kind==='advance'){keys.s=true;demand.special=true;if(kind==='advance'){keys.l=a.x>b.x;keys.r=!keys.l}}
 if(kind==='strong'&&f%10===0)demand.heavy=true
if(kind==='mixed'){
 let r=dist(a,b);keys.l=a.x>b.x;keys.r=!keys.l
 if(a.link&&!a.cd)demand.special=true
 else if(!a.lag&&r<reach[a.i])demand.jab=true
 else if(!a.lag&&r<reach[a.i]+38)demand.heavy=true
}
if(kind==='chase'||kind==='both'){keys.l=a.x>b.x;keys.r=!keys.l}
 step(1/60)}
 if(winner===0)won++;else if(winner===1)dead++;total+=45-clock
 }
 console.log(easy,kind,won,dead,Math.round(total/120))
 }
}
`,scope)
