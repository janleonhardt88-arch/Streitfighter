const arenas=['Weihnachtshaus','Am Main','Waldlichtung']
let arena=0,camera=0,sceneCache=[]
const stageBorder=()=>sceneIndex()?360:160
function sceneIndex(){return (arena+(cup?.index||0))%arenas.length}
function track(d){
 const border=stageBorder()
 const [left,right]=actors[0].x<actors[1].x?actors:[actors[1],actors[0]]
 left.x=clamp(left.x,78-border,882+border)
 right.x=clamp(right.x,78-border,882+border)
 // Neither player can push the other offscreen by retreating.
 const limit=774
 if(right.x-left.x>limit){
  const excess=right.x-left.x-limit
  if(left.walk<0&&right.walk>=0)left.x+=excess
  else if(right.walk>0&&left.walk<=0)right.x-=excess
  else{left.x+=excess/2;right.x-=excess/2}
 }
 const target=(left.x+right.x)/2-480
 camera=clamp(camera+(target-camera)*(1-Math.exp(-7*d)),Math.max(-border,right.x-882),Math.min(border,left.x-78))
}
function paintStage(id,layer){
 const out=document.createElement('canvas');out.width=848;out.height=274
 const c=out.getContext('2d');c.imageSmoothingEnabled=false
 let seed=id*7223+layer*157+94
 const rand=n=>{seed=Math.imul(seed,1664525)+1013904223>>>0;return Math.floor(n*seed/4294967296)}
 const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(Math.floor(x),Math.floor(y),Math.ceil(w),Math.ceil(h))}
 function gradient(y,h,...colors){let a=c.createLinearGradient(0,y,0,y+h);colors.forEach((v,i)=>a.addColorStop(i/(colors.length-1),v));rect(0,y,848,h,a)}
 function ellipse(x,y,w,h,col){for(let j=-h;j<=h;j++){let v=Math.sqrt(1-(j/h)**2)*w;rect(x-v,y+j,2*v+1,1,col)}}
 function path(points,col){c.beginPath();for(let [x,y] of points)c.lineTo(x,y);c.closePath();c.fillStyle=col;c.fill()}
 function beam(x,y,u,v,r,col){let count=Math.ceil(Math.max(Math.abs(x-u),Math.abs(y-v)));for(let j=0;j<=count;j++)rect(x+(u-x)*j/count,y+(v-y)*j/count,r,r,col)}
 function leaves(x,y,w,h,p){
  ellipse(x,y,w,h,p[0])
  for(let n=0;n<w*2;n++){let dx=rand(2*w)-w,dy=rand(h*2)-h
   if(dx*dx/w/w+dy*dy/h/h<1.09)ellipse(x+dx,y+dy,2+rand(7),1+rand(4),p[dy<0?1+rand(2):rand(2)])
  }
 }
 if(id===1){
  if(layer===0){
   gradient(0,164,'#352f70','#ae6190','#ff9369','#ffe7a4')
   ellipse(484,103,36,36,'#ffb478');ellipse(484,103,29,29,'#ffe79d')
   for(let n=0;n<60;n++){let x=rand(848),y=32+rand(90);rect(x,y,rand(76)+5,1+rand(2),'#ffbd9866');rect(x+12,y-3,rand(38),1,'#ffdb9966')}
   for(let x=0;x<848;x+=7)rect(x,120+rand(18),10,40,'#87648b')
   function tower(x,h,w,col,style){
    let y=158-h
    rect(x,y,w,h,col);rect(x+w-4,y,4,h,'#b76677');rect(x+1,y+1,2,h-1,'#553c65')
    if(style){rect(x+w/3,y-6,w/3,6,col);rect(x+w/2,y-14,1,16,col);rect(x+w/2,y-14,1,1,'#fffba1')}
    for(let j=4;j<h;j+=5)for(let k=4;k<w-4;k+=4)rect(x+k,y+j,2,2,rand(5)?'#645479':'#ffce87')
   }
   for(let x=0;x<848;x+=14)tower(x,13+rand(28),12+rand(15),'#574269',false)
   for(let [x,h,w] of [[189,50,21],[224,68,16],[296,73,28],[331,85,19],[355,57,20],[388,45,20],[538,69,21],[569,88,24],[601,57,26],[670,72,16]])tower(x,h,w,'#3a335f',true)
   path([[569,70],[581,48],[593,70]],'#403564')
   rect(330,68,2,28,'#302953');rect(330,58,18,8,'#302953')
   gradient(153,63,'#e08779','#8a6082','#3b446a')
   for(let n=0;n<1000;n++){let x=rand(848),y=154+rand(46);rect(x,y,2+rand(22),1,x>453&&x<503?'#ffd38e':'#ffcab450')}
  }
  if(layer===1){
   for(let x=-30;x<900;x+=154){
    rect(x,145,160,6,'#262546');rect(x,145,160,1,'#c79883')
    rect(x,150,15,23,'#443451');rect(x-3,165,21,5,'#63445d')
    for(let j=0;j<154;j++){
     let h=24*Math.sin(j/154*Math.PI);rect(x+j,145-h,1,3,'#493852')
     if(j%8===0)rect(x+j,145-h,1,h,'#493852')
    }
    beam(x+6,148,x+43,130,2,'#262546');beam(x+6,148,x-32,130,2,'#262546')
   }
   for(let x of [271,579]){rect(x,184,8,7,'#261e3e');rect(x+2,112,4,73,'#31223e');rect(x-3,105,14,13,'#36243c');rect(x,106,8,10,'#ffe69c');path([[x-5,105],[x+4,96],[x+13,105]],'#221d3a');ellipse(x+4,111,12,12,'#ffdca12b')}
  }
  if(layer===2){
   for(let x=0;x<848;x+=42){rect(x,170,4,24,'#1b243e');rect(x-1,168,6,3,'#473449')}
   rect(0,171,848,3,'#302a47');rect(0,171,848,1,'#f1ae83');rect(0,185,848,2,'#342843')
   gradient(192,82,'#a4666b','#663e5a','#352a48')
   for(let y=192;y<275;y+=10){rect(0,y,848,1,'#48314b');for(let x=(y%20)*2;x<848;x+=47)rect(x,y,1,10,'#513955')}
   for(let n=0;n<400;n++)rect(rand(848),194+rand(75),2+rand(15),1,'#ffc09136')
   for(let x of [37,139,692,802]){rect(x,174,48,9,'#43283b');rect(x,175,48,2,'#b86649');rect(x-2,184,52,4,'#563345');for(let a of [2,43])rect(x+a,188,3,7,ink)}
  }
 }
 if(id===2){
  if(layer===0){
   gradient(0,219,'#285862','#87b899','#ffe39b','#779a67')
   ellipse(436,110,43,43,'#fff5b071');ellipse(436,110,22,22,'#fff8d9')
   for(let k=0;k<3;k++)for(let x=0;x<850;x+=5){
    let y=124+16*k+Math.sin(x*.03+k)*15+rand(8)
    path([[x-6,y+34],[x,y-rand(21)],[x+10,y+34]],['#95b385','#729c78','#518578'][k])
   }
   for(let n=0;n<62;n++){let x=rand(848);if(Math.abs(x-440)<61)continue;rect(x,1,2+rand(5),190,'#36696688')}
  }
  if(layer===1){
   for(let x=0;x<850;x+=27){
    let h=rand(45),r=5+rand(11)
    if(Math.abs(x-430)>88){
     path([[x-6,183],[x+r,183],[x+r+8,0],[x,0]],'#275457')
     beam(x+3,108,x-38,56,4,'#275457')
     rect(x+2,0,2,174,'#4e7561')
    }
    leaves(x,173+rand(12),25,13,['#214e4e','#37705b','#598951'])
    leaves(x,28+h,38,25,['#204846','#275b48','#448054'])
   }
   for(let x of [311,415,466,532])path([[x,33],[x+24,33],[x-75,190],[x-146,190]],'#fff9ac26')
  }
  if(layer===2){
   for(let x of [5,105,212,615,718,812]){
    path([[x-31,197],[x-11,164],[x-6,0],[x+25,0],[x+13,159],[x+38,197]],'#1b383b')
    beam(x+10,113,x+56,56,8,'#213d39');beam(x,91,x-34,44,10,'#233c3c')
    for(let j=0;j<28;j++)rect(x-4+rand(17),rand(156),2+rand(4),8+rand(36),['#3b5140','#2c4441','#4a5843'][rand(3)])
    leaves(x,32,89,44,['#12373a','#1b4840','#2e6242'])
    leaves(x,177,47,19,['#183f3b','#28624a','#588346'])
   }
   gradient(191,83,'#9b9559','#786040','#324839')
   for(let n=0;n<1700;n++){let x=rand(848),y=193+rand(76);rect(x,y,2+rand(9),1,rand(2)?'#e5bb6844':'#36373855')}
   for(let n=0;n<360;n++){let x=rand(848),y=191+rand(6);beam(x,y,x+rand(7)-3,y-rand(10),1,['#396643','#65853d','#a0a845'][rand(3)]);if(n%9===1)rect(x,y-7,3,2,'#ffda82')}
   for(let x=0;x<850;x+=28)leaves(x,273,32,9+rand(19),['#112f32','#204336','#3c5a35'])
  }
 }
 return out
}
function backdrop(){
 const id=sceneIndex()
 if(!id){
  art(12,-168-Math.round(camera),-138,1296,729)
  box(-6,-6,972,552,'#26163027')
 }else{
  const layers=sceneCache[id]??=Array.from({length:3},(_,k)=>paintStage(id,k))
  g.save();g.imageSmoothingEnabled=false
  for(let j=0;j<3;j++)g.drawImage(layers[j],-368-Math.round(camera*[.24,.57,1][j]),-4,1696,548)
  if(id===1){
   for(let i=0;i<34;i++)box((i*149+t*23-camera*.35+960)%990-16,303+(i*19)%32,12+i%18,2,'#ffe4969a')
  }else{
   for(let i=0;i<44;i++)dot((i*139+Math.sin(t+i)*17-camera*.6+1060)%1040-36,117+(i*43)%250+Math.sin(i+t*2)*8,1+i%3,'#fff996b3')
  }
  g.restore()
 }
 atmosphere(id)
}
// World-space scenery stays behind fighters and never changes hit detection.
function atmosphere(id){
 g.save()
 if(id===0){
  for(let n=0;n<27;n++){
   const y=41+(n*47)%184,x=884-camera+Math.sin(7.5*n)*(27+y*.31)
   const light=.5+.5*Math.sin(t*2.3+n*5)
   g.globalAlpha=.13+light*.61
   dot(x,y,6+light*4,'#ffb94539')
   dot(x,y,1+light*1.6,n%4?'#ffe89b':'#ff7162')
  }
 }else if(id===1){
  for(let i=0;i<6;i++){
   const x=(t*38+380+1590)%1590-260-camera*.24-i*26
   const y=137+Math.sin(t*1.4-i)*4+Math.abs(2-i)*10
   const wing=Math.cos(t*6+i)*4
   line(x-7,y-wing,x,y+2,2,'#432749')
   line(x,y+2,x+7,y-wing,2,'#432749')
  }
  // Passenger ferry, with small reflections under the waterline.
  const x=1110-(t*32+280)%1520-camera*.52
  const y=325+Math.round(Math.sin(t*2))
  box(x-45,y+3,64,2,'#ffdcad99');box(x-24,y+7,80,2,'#ffdcad77')
  box(x,y-8,101,8,'#382442');box(x+6,y-2,87,5,'#5e3549')
  box(x+12,y-19,67,11,'#eb996d');box(x+40,y-27,33,8,'#783c50')
  for(let n=0;n<8;n++)box(x+15+n*8,y-17,5,6,n%3?'#462c46':'#ffe39a')
  box(x+48,y-33,3,7,'#3f2a4d');box(x+43,y-26,25,4,'#ffe8a6')
  box(x+7,y-21,78,3,'#462c46')
 }else{
  for(let n=0;n<17;n++){
   const y=(t*(22+n%5*4)+n*73)%385
   const x=((1240+93*n+Math.sin(t*1.65+n)*30-camera*.76+t*12)%1240)-84
   g.globalAlpha=Math.min(.87,(385-y)/45)
   g.save();g.translate(x,y);g.rotate(Math.sin(t*2.4+n)*1.5)
   box(-6,-2,11,4,n%3?'#c5c659':'#eb9d49');box(-3,-4,5,2,'#e5e785');g.restore()
  }
 }
 g.restore()
}
