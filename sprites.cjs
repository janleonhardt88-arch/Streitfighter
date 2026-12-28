const fs=require('fs'),{execFileSync:run}=require('child_process')
const folder='../../06_private/Streitfighter/Sprites/'
const names=['Oma','Opa','Melanie','Matze','Emilia','Davi','Henry','Filipa','Marvin','Chrissi','Jan','Lupi']
const options=JSON.parse(fs.readFileSync('poses.json','utf8').replace(/^\uFEFF/,''))
const files=fs.readdirSync(folder)
const cell=224
function bounds(buf,w,h,axis,start,end){
 const bins=Array(axis?w:h).fill(0)
 for(let y=axis?start:0;y<(axis?end:h);y++)for(let x=axis?0:start;x<(axis?w:end);x++)
 if(buf[(y*w+x)*4+3]>100)bins[axis?x:y]++
 return bins
}
function cuts(b,n){
 let stride=b.length/n,out=[0]
 for(let j=1;j<n;j++){
 let best=1e9,index
 for(let x=Math.round((j-.36)*stride);x<(j+.36)*stride;x++){
 let v=Math.abs(x-j*stride)/stride
 for(let a=-4;a<=4;a++)v+=b[x+a]
 if(v<best){best=v;index=x}
 }
 out.push(index)
 }
 return [...out,b.length]
}
function decode(file,i,op){
 const [w,h]=run('ffprobe',['-v','error','-select_streams','v:0','-show_entries','stream=width,height','-of','csv=p=0',file]).toString().trim().split(',').map(Number)
 const rgba=run('ffmpeg',['-v','error','-i',file,'-frames:v','1','-pix_fmt','rgba','-f','rawvideo','-'],{maxBuffer:80e6})
 const magenta=i===3||op.magenta
 for(let p=0;p<rgba.length;p+=4){
 const r=rgba[p],g=rgba[p+1],b=rgba[p+2]
 let key=magenta?Math.min(r,b)-g:g-Math.max(r,b)
 rgba[p+3]=Math.min(255,Math.max(0,(86-key)*4.5))
 if(key>4){
 if(magenta){rgba[p]=r-key;rgba[p+2]=b-key}else rgba[p+1]=Math.max(r,b)
 }
 }
 return {w,h,rgba}
}
function frame(img,x0,y0,x1,y1){
 let {w,rgba}=img,bx=x1,by=y1,ex=x0,ey=y0,count=0
 const width=x1-x0,height=y1-y0
 let seen=new Uint8Array(width*height),queue=new Int32Array(width*height)
 for(let p=0;p<seen.length;p++){
 if(seen[p])continue
 let x=p%width+x0,y=Math.floor(p/width)+y0
 if(rgba[(y*w+x)*4+3]<120)continue
 let a=x,b=y,c=x,d=y,tail=1;seen[p]=1;queue[0]=p
 for(let q=0;q<tail;q++){
 let pos=queue[q],xx=pos%width,yy=Math.floor(pos/width)
 a=Math.min(a,xx+x0);b=Math.min(b,yy+y0);c=Math.max(c,xx+x0);d=Math.max(d,yy+y0)
 for(let next of [pos-1,pos+1,pos-width,pos+width]){
 if(next<0||next>=seen.length||seen[next]||Math.abs(next%width-xx)>1)continue
 if(rgba[((Math.floor(next/width)+y0)*w+next%width+x0)*4+3]<120)continue
 seen[next]=1;queue[tail++]=next
 }
 }
 if(tail<width*height*.00085){for(let q=0;q<tail;q++){let pos=queue[q];rgba[((Math.floor(pos/width)+y0)*w+pos%width+x0)*4+3]=0}continue}
 bx=Math.min(bx,a);by=Math.min(by,b);ex=Math.max(ex,c);ey=Math.max(ey,d);count+=tail
 }
 if(!count)throw Error('empty sprite')
 return {x:bx,y:by,w:ex-bx+1,h:ey-by+1}
}
function build(i,k){
 const name=names[i]+'-'+k,op=options[name]||{}
 const f=files.find(v=>v.split('.')[0]===(op.file||name))
 if(!f)return
 const dest='assets/'+name+'.webp'
 const img=decode(folder+f,i,op),{rgba,w,h}=img,rows=op.rows||cuts(bounds(rgba,w,h,0,0,w),2)
 const frames=[]
 for(let j=0;j<rows.length-1;j++){
 let cols=op.cols?.[j]||cuts(bounds(rgba,w,h,1,rows[j],rows[j+1]),4)
 for(let l=0;l<cols.length-1;l++)frames.push(frame(img,cols[l],rows[j],cols[l+1],rows[j+1]))
 }
 let atlas=Buffer.alloc(cell*cell*8*4),meta=[]
 for(let j=0;j<8;j++){
 let f=frames[op.order?.[j]??j],{x,y,w:fw,h:fh}=f
 const scale=Math.min((cell-4)/fw,(cell-4)/fh)
 let dw=Math.round(fw*scale),dh=Math.round(fh*scale)
 meta.push([dw,dh,fw,fh])
 for(let v=0;v<dh;v++)for(let u=0;u<dw;u++){
 const src=((y+Math.floor((v+.5)*fh/dh))*w+x+Math.floor((u+.5)*fw/dw))*4
 const dst=((v+(j>>2)*cell)*cell*4+(j%4)*cell+u)*4
 atlas.writeUInt32LE(rgba.readUInt32LE(src),dst)
 }
 }
 run('ffmpeg',['-v','error','-y','-f','rawvideo','-s','896x448','-pix_fmt','rgba','-i','pipe:0','-frames:v','1','-c:v','libwebp','-quality','92',dest],{input:atlas})
 fs.writeFileSync('assets/'+name+'.json',JSON.stringify(meta))
 console.log(name,w,h,frames.map(f=>f.w+'x'+f.h).join(' '))
}
for(let i=0;i<names.length;i++)for(let k=process.argv.includes('--power')?2:0;k<3;k++)if(!process.argv[2]||process.argv[2]==='--power'||process.argv.slice(2).includes(names[i]))build(i,k)
