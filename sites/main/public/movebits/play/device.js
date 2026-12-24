// Native features are opt-in. The public web demo doesn't ask for permissions.
const native=window.webkit?.messageHandlers
const tiltBridge=native?.tilt
const tilt={calibrating:false,active:false,issue:'',noticeUntil:0,side:null,hit:null,matched:new Set()}
if(native?.reminders){
 const bar=document.createElement('div')
 bar.id='quickLinks'
 bar.innerHTML='<button aria-label="活动提醒"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M5 10a7 7 0 0 1 14 0c0 5 2 5 2 7H3c0-2 2-2 2-7M10 20q2 2 4 0M12 2v1"/></svg>活动提醒</button><button></button>'
 home.prepend(bar)
 bar.onpointerdown=e=>e.stopPropagation()
 bar.firstElementChild.onclick=()=>{endWave();native.reminders.postMessage(true)}
 bar.lastElementChild.onclick=review
 function tally(){
  const today=new Date().toDateString()
  const n=historyLog.filter(e=>new Date(e.date).toDateString()===today).length
  bar.lastElementChild.textContent='今天 '+n+' 次  ›'
  bar.lastElementChild.setAttribute('aria-label','今天练习 '+n+' 次，查看记录')
 }
 new MutationObserver(tally).observe($('#summary strong'),{childList:true})
 tally()
}
const tiltEntry=button($('#choice'),icon('headphones')+'耳机判向<small></small><b></b>',openTilt)
$('#begin').before(tiltEntry)
tiltEntry.id='tiltEntry'
tiltEntry.firstElementChild.classList.add('headset')
tiltEntry.setAttribute('aria-controls','sheet')
function refreshTilt(){
 tiltEntry.hidden=!tiltBridge||selected!==3
 if(tiltEntry.hidden)return
 const on=!!games[3].direction
 tiltEntry.classList.toggle('ready',on&&!tilt.issue)
 tiltEntry.querySelector('small').textContent=tilt.issue||(on?'开练时自动连接':'跟拍侧头摘星')
 tiltEntry.querySelector('b').innerHTML=(tilt.issue?'重试':on?'已开启':'去开启')+icon('next')
}
function openTilt(){
 endWave();endPreview()
 sheet.innerHTML='<header>'+icon('headphones')+'<h2 id="sheetName">耳机判向</h2><button class="icon" aria-label="完成">'+icon('close')+'</button></header>'+
  '<div id="calibration"><div id="tiltArt"><img alt=""></div>'+
  '<div id="tiltSteps" aria-hidden="true"><span>看前方</span><span>向左倾</span><span>回正</span><span>向右倾</span></div>'+
  '<div role="status" aria-atomic="true"><p id="tiltPrompt"></p><p id="tiltHint"></p></div>'+
  '<button class="primary"></button><button id="tiltOff">关闭判向</button>'+
  '<small>仅在校准和侧头跟练时读取方向，不保存姿态。</small></div>'
 sheet.querySelector('header button').onclick=closeSheet
 tiltStep(tilt.issue?'retry':games[3].direction?'enabled':'intro')
 shade.hidden=false;home.inert=true;sheet.scrollTop=0;syncPortrait()
 sheet.querySelector('header button').focus({preventScroll:true})
}
function setDirection(sign){
 games[3].direction=sign
 tilt.issue=''
 const saved=save('game.3',games[3])
 refreshTilt()
 if(!saved)$('#calibration small').textContent='无法保存，设置仅本次有效。'
}
function tiltStep(state){
 const steps={
  intro:['戴上耳机，跟着节拍侧头','戴好支持头部追踪的耳机。跟着节拍向海星一侧轻轻侧头，就能摘到星星。'],
  enabled:['耳机判向已开启','开始练习时看正前方，耳机连上后就能识别左右。换了耳机可重新校准。'],
  connecting:['正在连接耳机','坐稳，放松双肩。若系统询问，请允许使用「运动与健身」。'],
  steady:['看向正前方','保持头部不动，稍等片刻。',0],
  tryLeft:['向左倾','左耳慢慢靠近左肩，肩膀不动。',1],
  return:['慢慢回正','脸朝前，放松双肩。',2],
  tryRight:['向右倾','右耳慢慢靠近右肩，肩膀不动。',3],
  calibrated:['校准完成','慢慢回正。跟着节拍向海星一侧轻轻侧头，每次可以摘一颗星。',4],
  denied:['需要运动权限','请在系统设置的「隐私与安全性」中，允许 MoveBits 使用「运动与健身」。'],
  unavailable:['未收到耳机方向','请检查蓝牙连接，戴好支持头部追踪的耳机。也可以关闭此页直接跟练。'],
  paused:['校准已暂停','准备好后可以重新校准。'],
  retry:['重新连接耳机','请检查耳机连接和「运动与健身」权限，再开始校准。']
 }
 const [title,hint,index]=steps[state]
 $('#tiltPrompt').textContent=title
 $('#tiltHint').textContent=hint
 $('#tiltArt img').src='coach/demo/'+(index===1?'lean-left':index===3?'lean-right':'center')+'.webp'
 $('#tiltSteps').querySelectorAll('span').forEach((s,i)=>s.className=i===index?'now':i<index?'past':'')
 const primary=$('#calibration .primary'),off=$('#tiltOff')
 off.hidden=tilt.calibrating||!games[3].direction
 off.onclick=()=>{setDirection(0);closeSheet()}
 if(tilt.calibrating){
  primary.textContent='取消校准'
  primary.onclick=closeSheet
 }else if(state==='calibrated'){
  primary.textContent='开始练习'
  primary.onclick=()=>{
   shade.hidden=true;home.inert=false
   start(3)
  }
 }else{
  primary.textContent=state==='intro'?'开始校准':state==='enabled'?'重新校准':'重试'
  primary.onclick=()=>{
   tilt.calibrating=true
   tiltStep('connecting')
   tiltBridge.postMessage(0)
  }
 }
}
function stopTilt(){
 if(tilt.active||tilt.calibrating)tiltBridge?.postMessage(2)
 tilt.calibrating=tilt.active=false
 tilt.hit=null
 tilt.side=null
 $('#direction').hidden=true
 hushStar()
 if(chime?.state==='running')chime.suspend().catch(()=>{})
}
// The track still supplies all timing cues. Only a new catch plays this pair.
let chime,gain
function hushStar(){
 if(gain){gain.disconnect();gain=null}
}
function catchSound(){
 if(music.muted||chime?.state!=='running')return
 const now=chime.currentTime
 hushStar()
 gain=chime.createGain()
 gain.connect(chime.destination)
 for(const [pitch,delay,volume] of [[1174.66,0,.085],[1760,.065,.061]]){
  const note=chime.createOscillator(),env=chime.createGain(),at=now+delay
  note.frequency.value=pitch
  env.gain.setValueAtTime(0,at)
  env.gain.linearRampToValueAtTime(volume,at+.006)
  env.gain.exponentialRampToValueAtTime(.0001,at+.34)
  note.connect(env).connect(gain)
  note.start(at);note.stop(at+.35)
 }
}
function watchTilt(){
 if(!tiltBridge||mode!==3||!games[3].direction)return
 tilt.active=true
 try{
  chime??=new AudioContext()
  chime.resume().catch(()=>{})
 }catch{ /* A blocked effects channel must not interrupt the exercise. */ }
 $('#direction').hidden=false
 $('#direction').textContent='看前方，正在连接耳机'
 tiltBridge.postMessage(games[3].direction)
}
function tiltEvent(state,sign){
 const error=state==='denied'?'需要运动权限':state==='unavailable'?'未收到方向':''
 if(tilt.calibrating){
  if(error||state==='calibrated')tilt.calibrating=false
  if(error&&games[3].direction){tilt.issue=error;refreshTilt()}
  if(state==='calibrated')setDirection(sign)
  tiltStep(state)
  return
 }
 if(!tilt.active||!running||mode!==3)return
 const label=$('#direction')
 if(error){
  tilt.active=false
  tilt.issue=error
  tilt.noticeUntil=music.currentTime+3
  label.textContent=error+'，继续跟练'
  return
 }
 const side={left:-1,right:1,center:0}[state]
 if(side===undefined)return
 tilt.side=side
 tilt.issue=''
 const at=music.currentTime,t=at/seconds()
 const index=patterns[3].findIndex(([from,to])=>t>=from&&t<to)
 const position=side===0?'正中':side<0?'向左倾':'向右倾'
 const caught=index>=0&&position===leadWord(index)&&!tilt.matched.has(index)
 if(caught){
  tilt.matched.add(index)
  tilt.hit={index,side,at}
  catchSound()
 }
 label.textContent=position+(caught?'，摘到第 '+tilt.matched.size+' 颗星':'')
}
