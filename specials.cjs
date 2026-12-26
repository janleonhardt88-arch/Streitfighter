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
pick=0;cpu=1;start(true);ready=0;actors[1].think=5;demand.special=true;
for(let f=0;f<170;f++){if(f===53)action(actors[1],actors[0],true);step(1/90)}
console.log("Return",actors.map(a=>a.hp))
if(actors[0].hp===100)throw Error("No reflection")
`,scope)
