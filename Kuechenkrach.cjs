const fs=require('fs'),R=44100,menu=process.argv[2]==="menu",bars=menu?8:24,B=R*60/(menu?144:156)/4,N=Math.round(bars*16*B),S=Math.sin,P=Math.PI*2;
let l=new Float32Array(N),r=l.slice(),seed=17;
function play(at,len,n,v,kind,pan=0){
 let f=440*2**((n-69)/12),u=0,last=0;
 for(let i=0;i<len*B;i++){
  const t=i/R,x=(Math.round(at*B)+i)%N,p=P*t*f,a=Math.exp(-t*8);
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;let noise=seed/2147483648-1,h=noise-last;last=noise;
  let y=0;
  if(kind==='horn'||kind==='guitar'){
   u+=P*f/R*(1-.062*Math.exp(-t*82)+.005*S(t*35)*Math.min(1,t*4))
   let h=S(u)+.47*S(2*u)+.31*S(3*u)+.21*S(4*u)+.14*S(5*u)+.08*S(6*u)
   y=kind==='horn'?Math.tanh(h*1.35)*(.7+.3*a):Math.tanh(2.1*(S(u+.47*S(2*u)*a)+.43*S(u*2.008)+.2*S(u*3.01)))*(.54+.46*a)
  }else if(kind==='slap')y=(S(p+1.5*S(2*p)*a)+.48*S(2*p)+.34*S(4*p)*a+.26*h*Math.exp(-t*80))*(.6+.4*a)
  else if(kind==='crash')y=(h+.3*noise)*Math.exp(-5*t)
  else if(kind=='lead'){
   u+=P*f/R*(1-.045*Math.exp(-t*120)+.004*S(t*34)*Math.min(1,t*5));
   y=(S(u+.55*S(u*2)*a)+.43*S(u*2.005)+.24*S(u*3)+.19*S(u*.5))*(.75+.25*a)
  }else if(kind=='bass')y=Math.tanh(1.7*S(p+.75*S(2*p)*a))+.35*S(2*p)+.14*S(3*p)
  else if(kind=='chord')y=(S(p)+.42*S(2*p)+.25*S(3.008*p)+.19*S(4*p))*(.44+.56*a)
  else if(kind=='bell')y=S(p+1.6*S(p*3)*a)*a
  else if(kind=='kick')y=(S(50*P*t+22*(1-Math.exp(-t*43)))+.18*h*Math.exp(-250*t))*Math.exp(-14*t)
  else if(kind=='snare')y=(noise*.65+h*.35)*Math.exp(-16*t)+.72*S(p+3*(1-Math.exp(-45*t)))*Math.exp(-23*t)
  else if(kind=='hat')y=h*Math.exp(-t*(len>1.5?22:65))
  else y=(S(p+4*(1-Math.exp(-t*33)))+.21*noise)*Math.exp(-13*t)
  y*=v*Math.min(1,i/(kind=='chord'?420:kind=='lead'?200:32),(len*B-i)/Math.min(900,len*B*.3));
  l[x]+=y*(1-pan);r[x]+=y*(1+pan);
 }
}
﻿// Two independent scores. Times are sixteenths within the bar.
const selection=[
 [38,57,62,66],[34,58,62,65],[36,55,60,64],[33,57,61,64],
 [38,54,57,62],[43,55,59,62],[36,55,60,64],[33,55,61,64]]
const fanfare=[
 [[0,74,2],[3,69,2],[6,78,5],[12,76,2],[14,74,2]],
 [[0,77,5],[6,74,2],[9,70,2],[12,65,3]],
 [[0,67,2],[3,72,2],[6,76,4],[11,79,4]],
 [[0,76,2],[2,73,2],[4,69,6]],
 [[0,74,2],[3,69,2],[6,78,5],[12,81,3]],
 [[0,83,4],[5,79,2],[8,74,3],[12,71,3]],
 [[0,72,3],[4,76,2],[6,79,5],[12,84,3]],
 [[0,81,6],[7,76,2],[10,73,2],[13,69,2]]]
const battle=[
 [40,59,64,67],[36,55,60,64],[38,57,62,66],[35,54,59,63],
 [40,55,59,64],[43,55,59,62],[33,57,60,64],[35,57,63,66],
 [36,55,60,64],[38,57,62,66],[35,54,59,62],[40,55,59,64],
 [33,52,57,60],[36,55,60,64],[38,54,57,62],[35,57,63,66]]
const calls=[
 [[0,71,2],[3,76,4],[8,74,1],[9,71,2],[12,67,3]],
 [[0,69,2],[3,72,3],[7,67,2],[10,64,5]],
 [[0,66,2],[3,69,4],[8,74,2],[11,76,1],[12,78,3]],
 [[0,75,6],[8,71,2],[11,66,2],[14,63,2]],
 [[0,71,2],[3,76,4],[8,74,1],[9,71,2],[12,79,3]],
 [[0,78,2],[3,74,3],[7,71,2],[10,67,3],[14,69,2]],
 [[0,72,5],[6,76,2],[9,81,3],[13,79,2]],
 [[0,78,2],[3,75,5],[10,71,1],[12,75,1],[14,78,2]],
 [[0,79,7],[8,76,2],[11,72,4]],[[0,74,3],[4,69,2],[7,78,7]],
 [[0,74,6],[7,71,3],[11,66,4]],[[0,67,3],[3,71,3],[6,76,8]],
 [[0,81,4],[6,76,3],[10,72,3],[14,69,2]],[[0,67,3],[4,72,2],[7,76,7]],
 [[0,78,3],[4,74,2],[7,69,4],[12,74,3]],[[0,75,6],[7,78,3],[11,83,4]]]
for(let bar=0;bar<bars;bar++){
 const z=bar*16,j=bar%16,[root,...ch]=menu?selection[bar]:battle[j]
 if(menu){
  for(const [i,n,len] of fanfare[bar]){
   play(z+i,len*.94,n,.158,'horn',-.14)
   play(z+i,len*.87,n-12,.117,'lead',.16)
   play(z+i+2.5,len,n,.034,'horn',.55)
   if(len>=4)play(z+i,len*.89,ch[1],.09,'chord',-.36)
  }
  for(const i of [0,3,6,10,12]){
   play(z+i,1.7,root+(i===10?7:0),.194,'bass')
   ch.forEach((p,k)=>play(z+i,i===6?3.5:1.55,p,.06,'chord',k*.36-.36))
  }
  for(const i of [0,3,6,10])play(z+i,2,0,.53,'kick')
  if(!(bar%2))play(z,11,0,.128,'crash',-.32)
  if(bar===3||bar===7)for(let k=0;k<12;k++)play(z+10+k/2,.84,56,.074+.013*k,'snare',k*.04-.25)
 }else{
  for(const [i,n,len] of calls[j]){
   play(z+i,len*.98,n,.16,'guitar',-.11)
   play(z+i+2.99,len,n,.041,'guitar',.64)
   play(z+i,len*.92,n-12,bar>=16?.114:.073,'horn',.18)
   if(bar>=16&&len>=3)play(z+i,len*.86,ch[2]+12,.064,'lead',.42)
  }
  for(let i=0;i<16;i+=2){
   play(z+i,1.66,root+[0,0,12,7,0,12,7,12][i/2],.191,'bass')
   if(i%4===2)play(z+i,.93,root+12,.086,'guitar',-.44)
  }
  for(const i of [0,3,7,10])ch.forEach((p,k)=>play(z+i,i===0?2.25:1.34,p,.056,'horn',k*.38-.38))
  for(const i of [0,3,6,8,11,14])play(z+i,2,0,.52,'kick')
  if(!(bar%4))play(z,9,0,.14,'crash',-.4)
 }
 for(let i=0;i<16;i+=2)play(z+i,i%8===6?1.95:.86,0,i%4?.065:.037,'hat',.32)
 for(const i of [4,12]){
  play(z+i,3,55,.4,'snare',-.08);play(z+i+.22,2,53,.13,'snare',.32)
 }
 if(bar%4===3)for(let i=0;i<4;i++)play(z+12+i,1.7,57-i*3,.26,'tom',i*.24-.36)
}

const out=Buffer.alloc(N*4)
for(let i=0;i<N;i++)for(let c=0;c<2;c++){
 const a=c?r:l,other=c?l:r;
 let x=a[i]+.105*other[(i+N-4134)%N]+.061*a[(i+N-6247)%N];
 out.writeInt16LE(Math.round(29600*Math.tanh(x*1.52)),4*i+c*2)
}
require('child_process').execFileSync('ffmpeg',['-v','error','-y','-f','s16le','-ar','44100','-ac','2','-i','pipe:0',menu?'Auswahl.wav':'Arena.wav'],{input:out})
