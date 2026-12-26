const fs=require('fs'),R=44100,N=30*R,B=R*60/128/4,S=Math.sin,P=Math.PI*2;
let l=new Float32Array(N),r=l.slice(),seed=17;
function play(at,len,n,v,kind,pan=0){
 let f=440*2**((n-69)/12),u=0,last=0;
 for(let i=0;i<len*B;i++){
  const t=i/R,x=(Math.round(at*B)+i)%N,p=P*t*f,a=Math.exp(-t*8);
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;let noise=seed/2147483648-1,h=noise-last;last=noise;
  let y=0;
  if(kind=='lead'){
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
const prog=[[38,57,60,65],[34,58,62,65],[41,57,60,65],[36,55,60,64],[38,57,62,65],[34,53,58,62],[31,55,58,62],[33,57,61,64]];
const hook=[
'74.. 77 76. 72 69.. 72. 74...','70. 74. 77... 81.. 79 77.. 74','72.. 77 76. 72 69.. 72. 77...','79..... 76. 72.. 67 72. 76.',
'74.. 77 76. 72 69.. 72. 74...','82.. 81 77. 74. 70.. 74 77...','79. 74. 70.. 74 77.. 74 70. 67.','69... 73.. 76 81..... 76 73'];
for(let b=0;b<16;b++){
 let z=b*16,[root,...ch]=prog[b%8],t=0;
 for(let s of hook[b%8].split(' ')){
  let n=parseInt(s),d=s.length-1;
  play(z+t,d*.94,n,.151,'lead',-.08);play(z+t+3,d*.93,n,.036,'lead',.55);
  if(b>=8)play(z+t,d*.86,n-12,.088,'chord',.15);
  t+=d;
 }
 if(t!==16)throw Error(t);
 for(let [i,j] of [[0,0],[3,12],[5,0],[6,7],[8,0],[10,12],[13,7],[15,12]])play(z+i,i==0?2.45:.88,root+j,.176,'bass')
 for(let i of [0,6,11])ch.forEach((n,j)=>play(z+i,i?1.6:3.3,n,.057,'chord',j*.43-.43));
 for(let i=0;i<8;i++){
  play(z+i*2,i%4==3?1.8:1,0,i%2?.052:.034,'hat',.32);
  if(b>=4&&i%2)play(z+i*2,1.9,ch[i%3]+12,.058,'bell',-.5)
 }
 for(let i of [0,3,8,10])play(z+i,2,0,.54,'kick');
 for(let i of [4,12])play(z+i,2,55,.34,'snare',-.08);
 if(b%4==3)[0,1,2,3].forEach(i=>play(z+12+i,1.5,55-i*3,.22,'tom',i*.24-.36));
 if(b%4==0)play(z,3,0,.12,'hat',-.45)
}
const out=Buffer.alloc(N*4)
for(let i=0;i<N;i++)for(let c=0;c<2;c++){
 const a=c?r:l,other=c?l:r;
 let x=a[i]+.105*other[(i+N-4134)%N]+.061*a[(i+N-6247)%N];
 out.writeInt16LE(Math.round(29600*Math.tanh(x*1.52)),4*i+c*2)
}
require('child_process').execFileSync('ffmpeg',['-v','error','-y','-f','s16le','-ar','44100','-ac','2','-i','pipe:0','Kuechenkrach.wav'],{input:out})
