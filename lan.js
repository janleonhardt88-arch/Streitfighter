// The host simulates both fighters. Only input and presentation state cross the channel.

const guest=()=>!!lan&&!lan.host
function send(packet){
 const ch=lan?.ch
 if(ch?.readyState==='open')ch.send(JSON.stringify(packet))
}
function clearInput(){
 backTap=null
 keys={};touch.clear();demand={};buffer=0
 if(lan){lan.held={};lan.pending={};lan.buffer=0}
}
function endLan(reason){
 const old=lan
 lan=null
 clearTimeout(old?.timer);old?.pc?.close()
 stopScan()
 clearInput()
 menu()
 if(reason)showPair('Verbindung beendet',reason)
 else pairBox.close()
}
function connected(session,ch){
 if(lan!==session)return
 session.ch=ch
 ch.onclose=()=>{if(lan===session)endLan('Die andere Seite hat das Duell verlassen.') }
 ch.onmessage=e=>{
  if(lan!==session)return
  try{
   if(typeof e.data!=='string'||e.data.length>64000)throw Error()
   const p=JSON.parse(e.data)
   session.last=performance.now()
   if(p.ping){send({pong:p.ping});return}
   if(p.pong){session.ms=Math.round(performance.now()-p.pong);return}
   if(session.host)hostCommand(p)
   else receiveState(p)
  }catch{endLan('Bitte beide Spiele neu laden und erneut verbinden.')}
 }
 ch.onopen=()=>{
  if(lan!==session)return
  clearTimeout(session.timer)
  stopScan();pairBox.close()
  menu();edit=session.host?0:1
  session.active=true;session.last=performance.now()
  session.ok=[false,false];session.tick=0;session.ping=0;session.ms=0
  clearInput()
  if(session.host)broadcast()
 }
 if(ch.readyState==='open')ch.onopen()
}
function lanSelect(){
 if(mode!=='end')return
 if(guest()){send({key:'select',seq:lan.seq});return}
 clearInput();lan.seq++;lan.ok=[false,false];menu();broadcast()
}
function hostCommand(p){
 if(p.seq!==lan.seq)return
 if(p.key==='select'&&mode==='end'){lanSelect();return}
 if(p.key==='pause'&&mode==='fight'&&paused===p.was)pause()
 if(mode==='select'&&p.key==='pick'&&Number.isInteger(p.i)&&names[p.i]&&p.i!==pick){
  cpu=p.i;lan.ok=[false,false]
 }
 if(p.key==='ready'&&(mode==='select'||mode==='end')&&p.pick===pick&&p.cpu===cpu&&p.arena===arena)lanReady(1)
 if(mode==='fight'&&!paused&&ready<=0&&p.key==='input'){
  lan.lastInput=performance.now()
  lan.held={l:!!p.l,r:!!p.r,s:!!p.s}
  for(const key of ['jump','special','jab','heavy','fox'])if(p[key]){lan.pending[key]=true;lan.buffer=.115}
 }
}
function lanReady(j){
 if(guest()){send({key:'ready',seq:lan.seq,pick,cpu,arena});return}
 lan.ok[j]=!lan.ok[j]
 if(lan.ok.every(Boolean)){
  lan.ok=[false,false];lan.seq++
  lan.lastInput=0;clearInput();start(mode==='select'||matchWon())
 }
 broadcast()
}
function remoteMove(b,a,d){
 const chain=lan.pending.special&&b.link&&b.act==='jab'&&!b.cd
 const queued=b.lag>d&&!chain&&lan.buffer>0
 update(b,a,d,{...lan.held,...lan.pending})
 lan.buffer-=d
 if(!queued)lan.pending={}
}
function broadcast(){
 if(lan.ch.bufferedAmount>32000)return
 send({mode,seq:lan.seq,ok:lan.ok,pick,cpu,arena,actors,paused,clock,points,round,winner,ready,camera,t,shake,flash,fx,
  shots:shots.map(({a,b,...rest})=>rest)})
}
function receiveState(p){
 if(!['select','fight','finish','end'].includes(p.mode))throw Error()
 const change=lan.seq!==p.seq
 if(change||paused!==p.paused||ready>0)clearInput()
 if(change&&p.mode==='select'){menu();edit=1}
 else if(change)score(arenaMusic)
 if(paused!==p.paused){paused=p.paused;if(paused){song.pause();voice.pause()}else audio()}
 if(p.mode==='finish'&&mode==='fight')sound(600,150,.54,'triangle',.2)
 if(p.mode==='fight'&&!change){
  p.actors.forEach((v,i)=>{
   const old=actors[i]
   if(!old)return
   if(v.fox&&v.stars>(old.fox?old.stars:0))sound(450+v.stars*130,1190,.15,'triangle',.13)
   if(v.wind>=chargeTime&&old.wind<chargeTime)sound(660,1140,.13,'sine',.10)
   if(v.power&&v.act==='special'&&old.act!=='special')sound(380,1220,.18,'triangle',.13)
   if(v.blocks>old.blocks)sound(540,180,.18,'triangle',.14)
   if(v.hp<old.hp)sound(150,45,.15)
   if(v.act&&v.act!==old.act){
    sound(v.act==='special'?680:360,120)
    if(v.i===0&&v.act==='special'&&!muted){voice.currentTime=0;voice.play().catch(()=>{})}
   }
  })
 }
 lan.seq=p.seq;lan.ok=p.ok
 ;({mode,pick,cpu,arena,actors,clock,points,round,winner,ready,camera,t,shake,flash,fx,shots}=p)
}
function networkFrame(ms){
 if(ms-lan.last>12000){endLan('Keine Antwort. Prüft das WLAN und koppelt die Handys erneut.');return}
 if(lan.host&&mode==='fight'&&!paused&&ready<=0){
  if(!lan.lastInput)lan.lastInput=ms
  if(ms-lan.lastInput>800){pause();broadcast()}
 }
 if(ms-lan.ping>1000){lan.ping=ms;send({ping:ms})}
 if(ms-lan.tick<22)return
 lan.tick=ms
 if(lan.host)broadcast()
 else if(mode==='fight'&&!paused&&lan.ch.bufferedAmount<8000){
  send({key:'input',seq:lan.seq,l:!!down('l'),r:!!down('r'),s:!!down('s'),...demand})
  demand={}
 }
}
function lanButton(x,y,w,h,caption){
 const me=guest()?1:0
 button(lan.ok[me]?'Warten … ✓':lan.ok[1-me]?'▶ '+caption:caption,x,y,w,h,()=>lanReady(me),lan.ok[me]?'#176a82':'#aa3647',22)
}
