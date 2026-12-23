// Native features are opt-in. The public web demo doesn't ask for permissions.
const native=window.webkit?.messageHandlers
const tiltBridge=native?.tilt
const tilt={calibrating:false,active:false,matched:new Set()}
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
function tiltControls(container,config,update){
 if(!tiltBridge||selected!==3)return
 const control=button(container,'<span>耳机判向<small>戴好支持头部追踪的耳机，先校准左右</small></span><span class="switch"></span>',()=>{
  endPreview()
  if(config.direction||tilt.calibrating){
   stopTilt()
   update({direction:0})
   control.setAttribute('aria-checked','false')
   hint.textContent='已关闭，仍可听拍跟练。'
   return
  }
  tilt.calibrating=true
  control.setAttribute('aria-checked','true')
  hint.textContent='坐直看前方，稍等片刻。再按提示轻轻侧头。'
  tiltBridge.postMessage(0)
 })
 control.setAttribute('role','switch')
 control.setAttribute('aria-label','耳机判向')
 control.id='headphones'
 control.setAttribute('aria-checked',!!config.direction)
 const hint=document.createElement('p')
 hint.id='tiltHint'
 hint.setAttribute('role','status')
 hint.textContent=config.direction?'已校准。关掉再打开可重新校准。':'只在校准和侧头跟练时读取方向，不保存姿态。'
 container.append(hint)
}
function stopTilt(){
 if(tilt.active||tilt.calibrating)tiltBridge?.postMessage(2)
 tilt.calibrating=tilt.active=false
 $('#direction').hidden=true
}
function watchTilt(){
 if(!tiltBridge||mode!==3||!games[3].direction)return
 tilt.active=true
 $('#direction').hidden=false
 $('#direction').textContent='看前方 · 正在连接耳机'
 tiltBridge.postMessage(games[3].direction)
}
function tiltEvent(state,sign){
 const error=state==='denied'?'请在系统设置中允许「运动与健身」':state==='unavailable'?'未收到方向，请检查耳机连接和头部追踪支持':''
 if(tilt.calibrating){
  const prompt={steady:'先看正前方，保持不动',tryLeft:'左耳慢慢靠近左肩，肩膀不动',return:'很好，慢慢回到正中',tryRight:'右耳慢慢靠近右肩',calibrated:'校准完成，回到正中。下次跟练自动判向。'}
  if(error||state==='calibrated'){
   tilt.calibrating=false
   $('#headphones').setAttribute('aria-checked',!error)
   games[3].direction=error?0:sign
   if(!save('game.3',games[3]))prompt.calibrated='本次校准仅在关闭应用前有效。'
  }
  $('#tiltHint').textContent=error||prompt[state]
  return
 }
 if(!tilt.active||!running||mode!==3)return
 const label=$('#direction')
 if(error){tilt.active=false;label.textContent='耳机不可用 · 继续听拍';return}
 const words={left:'向左倾',right:'向右倾',center:'正中'}
 const position=words[state]
 if(!position)return
 const t=music.currentTime/seconds()
 const index=patterns[3].findIndex(([from,to])=>t>=from&&t<to)
 const match=index>=0&&position===leadWord(index)
 if(match)tilt.matched.add(index)
 label.textContent=match?'✓ '+position+'  ·  方向相符':'耳机  ·  '+position
 if(!motion.matches&&match)label.animate([{scale:.92},{scale:1.06},{scale:1}],{duration:330})
}
