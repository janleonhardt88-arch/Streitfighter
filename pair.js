const pairBox=document.querySelector('#pair'), matrix=document.querySelector('#matrix'),reader=document.querySelector('#reader')
const scanCanvas=document.createElement('canvas'),scanContext=scanCanvas.getContext('2d',{willReadFrequently:true})
let scanEpoch=0
function stopScan(){
 scanEpoch++
 reader.srcObject?.getTracks().forEach(track=>track.stop())
 reader.srcObject=null;reader.hidden=matrix.hidden=true
}
function showPair(title,body,actions={}){
 stopScan()
 pairBox.querySelector('h2').textContent=title
 pairBox.querySelector('p').textContent=body
 const area=pairBox.querySelector('div')
 area.replaceChildren()
 for(const [name,fn] of Object.entries(actions)){
  const b=document.createElement('button')
  b.textContent=name;b.onclick=fn;area.append(b)
 }
 if(!pairBox.open)pairBox.showModal()
}
pairBox.oncancel=e=>{e.preventDefault();endLan()}
document.querySelector('#leavePair').onclick=()=>endLan()
function pairMenu(){
 if(!window.RTCPeerConnection||!window.CompressionStream||!window.DecompressionStream)return showPair('WLAN-Duell','Bitte die aktuelle Version von Chrome oder Safari verwenden.')
 showPair('WLAN-DUELL','Beide Handys ins gleiche WLAN. Kamera nur zum Scannen. Bilder bleiben auf deinem Gerät.',{
 '1 · Partie erstellen':()=>openPeer(true),
 '2 · Beitreten':()=>openPeer(false)})
}
function failPair(s,why){
 if(lan===s&&!s.active)endLan(why||'Verbindung fehlgeschlagen. Prüft das WLAN und startet beide mit neuen Codes.')
}
function openPeer(host){
 const s=lan={host,seq:0,ok:[false,false]}
 try{
  const pc=s.pc=new RTCPeerConnection({iceServers:[]})
  pc.onconnectionstatechange=()=>{
   if(lan===s&&pc.connectionState==='failed')endLan('Keine direkte Verbindung. Verwendet dasselbe WLAN ohne Gäste-Isolierung.')
  }
  if(host){
   connected(s,pc.createDataChannel('streit-1'))
   makeCode(s).catch(()=>failPair(s))
  }else{
   pc.ondatachannel=e=>{if(e.channel.label==='streit-1'&&!s.ch)connected(s,e.channel)}
   scan(s)
  }
 }catch{failPair(s)}
}
async function makeCode(s){
 const pc=s.pc
 showPair('Einen Moment …','Lokale Verbindung wird vorbereitet.')
 await pc.setLocalDescription(s.host?await pc.createOffer():await pc.createAnswer())
 for(let i=0;i<60&&pc.iceGatheringState!=='complete';i++)await new Promise(r=>setTimeout(r,100))
 const desc=pc.localDescription.sdp
 if(!desc.includes('a=candidate:'))return failPair(s,'Keine lokale Adresse. Bitte WLAN und lokale Netzwerkfreigabe prüfen.')
 const stream=new Blob([desc]).stream().pipeThrough(new CompressionStream('deflate'))
 const data=new Uint8Array(await new Response(stream).arrayBuffer())
 if(lan!==s||s.active)return
 const qr=new QRCode(0,1)
 qr.addData((s.host?'SF1A':'SF1B')+btoa(String.fromCharCode(...data)));qr.make()
 showPair(s.host?'1 / 2 · Einladung':'2 / 2 · Antwort',s.host?'Auf Handy 2 „Beitreten“ wählen und diesen Code scannen. Danach hier weitertippen.':'Auf Handy 1 „Antwort scannen“ antippen und diesen Code zeigen. Beide Spiele offen lassen.',s.host?{'Antwort scannen':()=>scan(s)}:{})
 const n=qr.getModuleCount()
 matrix.width=matrix.height=(n+8)*8
 const c=matrix.getContext('2d');c.fillStyle='white';c.fillRect(0,0,matrix.width,matrix.height)
 c.fillStyle='black'
 for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(qr.isDark(y,x))c.fillRect((x+4)*8,(y+4)*8,8,8)
 matrix.hidden=false
}
async function readCode(s,code){
 if(!code.startsWith(s.host?'SF1B':'SF1A')||code.length>3000){
  pairBox.querySelector('p').textContent='Falscher Code. Bitte den aktuellen '+(s.host?'Antwortcode':'Einladungscode')+' scannen.'
  return false
 }
 stopScan()
 showPair('Verbinden …','Beide Handys im WLAN lassen.')
 try{
  const bytes=Uint8Array.from(atob(code.slice(4)),x=>x.charCodeAt(0))
  const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate'))
  const sdp=await new Response(stream).text()
  if(sdp.length>16384||!sdp.includes('m=application ')||/^m=(?!application )/m.test(sdp))throw Error()
  if(lan!==s)return true
  await s.pc.setRemoteDescription({type:s.host?'answer':'offer',sdp})
  if(!s.host)await makeCode(s)
  else s.timer=setTimeout(()=>failPair(s,'Kein Kontakt. Prüft, ob euer WLAN Geräte untereinander verbindet.'),18000)
 }catch{failPair(s)}
 return true
}
function pasteCode(s){
 showPair('QR-Text einfügen','Mit der Kamera-App den Code auf dem anderen Handy lesen und den Text kopieren.',{'Verbinden':()=>readCode(s,field.value.trim())})
 const field=document.createElement('textarea')
 field.placeholder='QR-Text hier einfügen'
 field.style.cssText='width:100%;user-select:text;-webkit-user-select:text;font:16px Arial'
 pairBox.querySelector('div').prepend(field)
}
async function scan(s){
 showPair(s.host?'Antwort scannen':'Einladung scannen','Den ganzen Code mittig ins Bild halten. Bitte Kamerazugriff erlauben.',{'QR-Text einfügen':()=>pasteCode(s)})
 const epoch=scanEpoch
 try{
  let detector=null
  try{
   if(window.BarcodeDetector&&(await BarcodeDetector.getSupportedFormats()).includes('qr_code'))detector=new BarcodeDetector({formats:['qr_code']})
  }catch{}
  if(epoch!==scanEpoch)return
  if(!detector&&!window.jsQR)return pasteCode(s)
  const stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:1280}},audio:false})
  if(epoch!==scanEpoch){stream.getTracks().forEach(track=>track.stop());return}
  reader.hidden=false;reader.srcObject=stream;await reader.play()
  while(epoch===scanEpoch){
   const code=await decodeFrame(reader,detector)
   if(epoch!==scanEpoch||code&&await readCode(s,code))return
   await new Promise(r=>setTimeout(r,110))
  }
 }catch{
  if(epoch===scanEpoch)showPair('Kamera nicht bereit','Bitte Kamerazugriff erlauben und den Link in Chrome oder Safari öffnen.',{'Erneut versuchen':()=>scan(s),'QR-Text einfügen':()=>pasteCode(s)})
 }
}
async function decodeFrame(video,detector){
 const w=video.videoWidth,h=video.videoHeight,m=Math.min(w,h)
 if(!m)return
 const n=Math.min(m,1000)
 if(scanCanvas.width!==n)scanCanvas.width=scanCanvas.height=n
 scanContext.drawImage(video,(w-m)/2,(h-m)/2,m,m,0,0,n,n)
 if(detector)try{const result=await detector.detect(scanCanvas);if(result.length)return result[0].rawValue}catch{}
 if(window.jsQR)return jsQR(scanContext.getImageData(0,0,n,n).data,n,n,{inversionAttempts:'dontInvert'})?.data
}
