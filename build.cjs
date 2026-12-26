const fs=require('fs'),path=require('path')
const root='../../06_private/',dest=root+'Streitfighter/',dir=dest+'Konzept/'
const names=['Oma','Opa','Melanie','Matze','Emilia','Davi','Henry-Kabel','Filipa-Story','Marvin','Chrissi-Endspurt','Jan','Lupi']
function data(file){
 const type={mp3:'audio/mpeg',mp4:'video/mp4',webp:'image/webp',jpg:'image/jpeg',png:'image/png'}[path.extname(file).slice(1)]
 return 'data:'+type+';base64,'+fs.readFileSync(file,'base64')
}
function pack(file,name){
 const out='assets/'+name+'.webp'
 if(!fs.existsSync(out)||fs.statSync(file).mtime>fs.statSync(out).mtime)require('child_process').execFileSync('ffmpeg',['-v','error','-y','-i',file,'-vf','scale=1280:720:flags=lanczos','-c:v','libwebp','-quality','88',out])
 return data(out)
}
const images=names.map(n=>pack(dir+n+'.jpg',n))
let html=fs.readFileSync('game.htm','utf8').replace('/*DATA*/',()=>JSON.stringify([...images,pack(root+'Geschwister-Video/Film/v7/gemini/raum.png','raum'),data('assets/Auswahl.mp3'),data('assets/shout.mp3'),data('assets/Arena.mp3'),data('../03.48_Blechderby/intro/jaja-games.png')]))
fs.writeFileSync(dest+'Streitfighter.html',html)
fs.writeFileSync(dest+'Figuren.html','<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width, initial-scale=1"><title>Streitfighter · Figuren</title><style>body{background:#19142b;color:#ffeebf;margin:auto;width:min(96%,1050px);font:700 18px system-ui}img{width:100%;display:block;margin:10px auto 30px}</style><h1>Streitfighter</h1>'+names.map((n,i)=>n.split('-')[0]+' · '+['Mein Rücken!','Kochlöffel','Dreckwäsche','Schal-Slap','Mondstein','Turbokugel','Kabelsalat','Insta-Story','Sonntagsschuss','Endspurt','Dampfwolke','Pipi-Attacke'][i]+'<img src="'+images[i]+'">').join(''))
