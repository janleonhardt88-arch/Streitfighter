const fs=require('fs'),path=require('path')
const root='../../06_private/',dest=root+'Streitfighter/',dir=dest+'Konzept/'
const names=['Oma','Opa','Melanie-Pilates','Matze','Emilia','Davi','Henry-Kabel','Filipa-Story','Marvin','Chrissi-Endspurt','Jan','Lupi']
function data(file){
 const type={mp3:'audio/mpeg',mp4:'video/mp4',webp:'image/webp',jpg:'image/jpeg',png:'image/png'}[path.extname(file).slice(1)]
 return 'data:'+type+';base64,'+fs.readFileSync(file,'base64')
}
function pack(file,name){
 const out='assets/'+name+'.webp'
 if(!fs.existsSync(out)||fs.statSync(file).mtime>fs.statSync(out).mtime)require('child_process').execFileSync('ffmpeg',['-v','error','-y','-i',file,'-vf','scale=1280:720:flags=lanczos','-c:v','libwebp','-quality','88',out])
 return data(out)
}
const source=file=>fs.readFileSync(file,'utf8').replace(/^\uFEFF/,'')
const qrModules=fs.readdirSync('vendor/QRCode').filter(f=>f.endsWith('.js')).map(f=>
 JSON.stringify('./'+f.slice(0,-3))+':function(module,require){\n'+source('vendor/QRCode/'+f)+'\n}')
const encoder=`/*
${source("vendor/QRCode/MIT.txt")}
${source("vendor/QRCode/LICENSE")}
*/
const QRCode=(()=>{
 const factories={${qrModules.join(',\n')}},cache={}
 function load(id){
  if(!cache[id]){const m=cache[id]={exports:{}};factories[id](m,load)}
  return cache[id].exports
 }
 return load('./index')
})()`
const decoder=`/* jsQR 1.4.0 (npm jsqr)\n${source('vendor/jsQR-LICENSE.txt')}\n*/\n${source('vendor/jsQR.js')}`
const network=[encoder,source('pair.js'),source('lan.js')].join('\n')
const base=source('game.htm').replace('/*FOX_SHEET*/',()=>data('fuchstuch.webp')).replace('/*PAIRUI*/',()=>source('pair.htm')+'<script>'+decoder+'</script>')
 .replace('/*NETWORK*/',()=>network).replace('/*STAGES*/',()=>fs.readFileSync('stages.js','utf8'))
const config=JSON.parse(fs.readFileSync('poses.json','utf8').replace(/^\uFEFF/,''))
function render(bundle){
 return base.replace(/\r\n/g,'\n').replace('/*DATA*/',()=>JSON.stringify(bundle))
}
// Standalone checkouts reuse the shipped art and audio. No private source folders needed.
if(!process.argv.includes('--originals')){
 const old=fs.readFileSync('Streitfighter.html','utf8')
 const begin=old.indexOf('const data=')+'const data='.length
 const media=JSON.parse(old.slice(begin,old.indexOf(',cv=document.querySelector',begin)))
 if(process.argv.includes('--power')){
  media[17].forEach((pair,i)=>{
   const id=names[i].split('-')[0]+'-2'
   pair[2]=[data('assets/'+id+'.webp'),JSON.parse(fs.readFileSync('assets/'+id+'.json')),config[id]]
  })
 }
 media[17].forEach((pair,i)=>pair.forEach((art,k)=>{art[2]=config[names[i].split('-')[0]+'-'+k]||{}}))
 fs.writeFileSync('Streitfighter.html',render(media))
 process.exit(0)
}
const images=names.map(n=>pack(dir+n+'.jpg',n))
const sets=names.map(n=>[0,1,2].map(k=>{
 let id=n.split('-')[0]+'-'+k
 return [data('assets/'+id+'.webp'),JSON.parse(fs.readFileSync('assets/'+id+'.json')),config[id]||{}]
}))
let html=render([...images,pack(root+'Geschwister-Video/Film/v7/gemini/raum.png','raum'),data('assets/Auswahl.mp3'),data('assets/shout.mp3'),data('assets/Arena.mp3'),data('../03.48_Blechderby/intro/jaja-games.png'),sets])
fs.writeFileSync('Streitfighter.html',html)
fs.writeFileSync(dest+'Streitfighter.html',html)
fs.writeFileSync(dest+'Figuren.html','<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width, initial-scale=1"><title>Streitfighter · Figuren</title><style>body{background:#19142b;color:#ffeebf;margin:auto;width:min(96%,1050px);font:700 18px system-ui}img{width:100%;display:block;margin:10px auto 30px}</style><h1>Streitfighter</h1>'+names.map((n,i)=>n.split('-')[0]+' · '+['Mein Rücken!','Kochlöffel','Pilates-Wirbel','Schal-Slap','Mondstein','Turbokugel','Kabelsalat','Insta-Story','Sonntagsschuss','Endspurt','Dampfwolke','Pipi-Attacke'][i]+'<img src="'+images[i]+'">').join(''))
