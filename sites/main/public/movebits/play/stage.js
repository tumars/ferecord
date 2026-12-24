// Homepage posters and the exercise sheet use the same five actions.
const poses=[
 ['loose','hold'],['flat','rise'],['center','left','right'],
 ['center','lean-left','lean-right'],['rest','squeeze']
]
const icons=['loose','rise','left','lean-left','squeeze']
const lagoonImage=new Image(),buoy=new Image()
lagoonImage.src=lagoonArt
buoy.src='coach/lagoon/buoy.webp'
let coachSheet=null,water,breeze,bayTime=0
function loadScene(id){
 bayTime=(bayTime+elapsed)%240
 const src='coach/lagoon/'+clips[id]+'.webp'
 if(coachSheet?.getAttribute('src')!==src){
  coachSheet=new Image()
  coachSheet.src=src
 }
}
function wash(top,bottom,...stops){
 const g=c.createLinearGradient(0,top,0,bottom)
 stops.forEach((s,i)=>g.addColorStop(i/(stops.length-1),s))
 return g
}
function twinkle(x,y,r,color){
 c.save();c.translate(x,y);c.scale(r,r)
 c.fillStyle=color;c.fill(star)
 c.restore()
}
const star=new Path2D('M0 -1 Q.14 -.12 .84 0 Q.14 .12 0 1 Q-.14 .12 -.84 0 Q-.14 -.12 0 -1')
const neckExercise=()=>mode===2||mode===3

// Upper and lower portions meet at the raft's deck (row 600 of the 1748 px plate).
// Only the water refracts. The raft, horizon, character and hit line stay registered.
function buildWater(THREE){
 const canvas=$('#lagoon')
 const gl=THREE&&canvas.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'low-power'})
 if(!gl)return null
 const renderer=new THREE.WebGLRenderer({canvas,context:gl})
 const camera=new THREE.PerspectiveCamera(),scene=new THREE.Scene()
 const art=new THREE.Texture(lagoonImage)
 art.needsUpdate=true
 const uniforms={art:{value:art},time:{value:0},deck:{value:0},pad:{value:0},age:{value:0}}
 const plane=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({
  uniforms,
  vertexShader:`
   varying vec2 st;
   void main(){st=vec2(uv.x,1.-uv.y);gl_Position=vec4(position.xy,0.,1.);}
  `,
  fragmentShader:`
   uniform sampler2D art;
   uniform float time,deck,pad,age;
   varying vec2 st;
   void main(){
    float y=st.y<deck?st.y/deck*600.:600.+(st.y-deck)/(1.-deck)*1148.;
    vec2 p=vec2(st.x,y/1748.);
    float sea=smoothstep(.255,.27,p.y)*(1.-smoothstep(.297,.317,p.y))+smoothstep(.413,.45,p.y);
    float a=sin(103.*p.y+time*1.8+sin(p.x*9.));
    float b=sin(225.*p.y-time*1.3+p.x*5.+1.4*a);
    float d=length(vec2(st.x-.5,(st.y-pad)*5.8));
    float wave=exp(-48.*abs(d-.1-age*.53))*max(0.,1.-age);
    p+=sea*vec2(.0019*b,.00165*a+.0008*b+.008*wave);
    vec3 sky=texture2D(art,vec2(p.x,1.-p.y)).rgb;
    sky+=sea*(.018*b+.011*a+vec3(.13,.21,.22)*wave);
    gl_FragColor=vec4(sky,1.);
   }
  `
 }))
 plane.frustumCulled=false
 scene.add(plane)
 let last=-1
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();last=-1})
 return (h,deck,pad,age)=>{
  if(gl.isContextLost())return false
  // Render the refracting surface at 30 Hz, independently of the foreground.
  if(last>=0&&elapsed>=last&&elapsed-last<.030&&age>.05)return true
  last=elapsed
  if(canvas.height!==Math.round(h*1.5))renderer.setSize(540,Math.round(h*1.5),false)
  uniforms.deck.value=deck/h
  uniforms.pad.value=pad/h
  uniforms.time.value=elapsed
  uniforms.age.value=age
  renderer.render(scene,camera)
  return true
 }
}
function scenery(h,deck,pad,age){
 if(!lagoonImage.naturalWidth)return
 if(water===undefined&&!motion.matches){
  try{water=buildWater(window.Coast3D)}catch{water=null}
 }
 if(motion.matches||!water||!water(h,deck,pad,age)){
  c.drawImage(lagoonImage,0,0,900,600,0,0,360,deck+.5)
  c.drawImage(lagoonImage,0,600,900,1148,0,deck,360,h-deck)
 }
 if(motion.matches)return
 if(!breeze)breeze=bayBreeze(lagoonImage)
 breeze(c,deck,(bayTime+elapsed)%240,h)
 for(let i=0;i<23;i++){
  const x=(i%2?1:-1)*(95+i*37%84)
  const y=deck+64+(i*83)%(pad-deck)
  const s=Math.max(0,Math.sin(3*elapsed+i*7.37))
  if(s>.35)twinkle(180+x,y+3*s,(1.5+i%4)*s*s,'#fff9c8dc')
 }
}

// Frames selected from the transparent films by Art/lagoon/pack.sh.
// Motion starts on the audible cue. A one-beat exercise still reaches its endpoint.
function poseFrame(id,index,active,age,length){
 const t=clamp(age/Math.min(id===2||id===3?1.35:1,length*.76))
 const progress=motion.matches?1:t
 const range=(a,b)=>Math.round(a+(b-a)*progress)
 if(index<0)return 0
 if(id===2){
  if(index%2)return active?range(29,45):range(46,59)
  return active?range(0,16):range(17,28)
 }
 if(id===3)return (index%2)*24+(active?range(0,23):range(23,0))
 return active?range(0,35):range(35,0)
}
function coach(deck,idx,active,age,length){
 const f=poseFrame(mode,idx,active,age,length)
 const size=Math.min(256,deck-gameSky+4)
 const x=180-(mode===1?size*.085:0)
 const y=deck+size*(mode===0?.071:.018)
 c.save()
 c.translate(180,deck)
 c.scale(mode===0?1.36:1,.21)
 halo(0,0,size*.33,'#562307',.92)
 if(mode===1)halo(4,0,size*.12,'#441f10',.9)
 c.restore()
 if(coachSheet.naturalWidth){
  const cols=coachSheet.naturalWidth/266
  c.drawImage(coachSheet,(f%cols)*266,Math.floor(f/cols)*434,266,434,x-size*266/868,y-size,size*266/434,size)
 }else{
  const img=stills.get(poses[mode][active?(neckExercise()?1+idx%2:1):0])
  if(img.naturalWidth)c.drawImage(img,x-size*190/620,y-size,size*380/620,size)
 }
 if(active)gesture(mode,idx,age,size,deck)
}

// The coach's movement and the flash at the brass shell follow the same cue.
function gesture(id,idx,t,size,deck){
 if(motion.matches||t>1.38||idx<0)return
 const p=t/1.38
 c.save()
 c.translate(180,deck)
 c.globalAlpha=Math.sin(Math.PI*p)**.65
 c.scale(size/230,size/230)
 const side=idx%2?1:-1
 // Arc endpoints are in the coach's local space, not fixed screen coordinates.
 function stroke(x,y,w,h,a,b){
  c.beginPath();c.ellipse(x,y,w,h,0,a,a+(b-a)*clamp(p*2.5))
  c.lineCap='round'
  c.lineWidth=4.5;c.strokeStyle='#cd641ab0';c.stroke()
  c.lineWidth=2.5;c.strokeStyle='#fffcda';c.stroke()
 }
 if(id===0){
  halo(0,-110,33,'#ffd45a',.84)
  for(let j=0;j<5;j++){
   const a=j*PI*.4+t*.52
   twinkle((30-17*p)*Math.cos(a),-110+(23-13*p)*Math.sin(a),3,'#fff9d1')
  }
 }else if(id===1){
  stroke(1,-33,48,47,2.58,3.59)
  stroke(-9,-33,46,44,2.82,3.32)
 }else if(neckExercise()){
  c.scale(-side,1)
  if(id===2){
   stroke(-46,-187,24,11,1.36,4.15)
   stroke(-46,-186,32,19,2.45,3.34)
  }else{
   stroke(0,-168,72,60,3.38,4.55)
   stroke(0,-169,78,65,3.66,4.16)
  }
 }else{
  for(const s of [-1,1]){
   c.scale(s,1)
   stroke(-45,-124,39,45,3.32,4.57)
   stroke(-45,-124,46,52,3.59,4.18)
   c.scale(s,1)
  }
 }
 c.restore()
}
function finale(t,deck){
 if(motion.matches||t<92)return
 for(let j=0;j<46;j++){
  const q=(t-92-(j%9)*.13)/3
  if(q<0||q>1)continue
  const side=j%2?1:-1
  const x=180+side*(142-(j*71%205)*q)
  const y=deck+12-(80+j*73%192)*Math.sin(PI*q)+q*52
  c.save();c.translate(x,y);c.rotate(q*12+j)
  c.globalAlpha=Math.min(1,4*(1-q))
  const tone=['#fff4ae','#ff773d','#fdda51','#83eaf7','#fffef6'][j%5]
  if(j%4) {c.fillStyle=tone;c.fillRect(-2,-5,4,9*Math.cos(14*q+j))}
  else twinkle(0,0,7,tone)
  c.restore()
 }
}

// A glossy pearl and its reflection on the surface. The arrow also distinguishes
// lifting, squeezing, looking and tilting without relying on color or small text.
function pearl(y,r,start,idx){
 c.save();c.translate(0,y)
 const tone=start?'#ffb436':'#73edff'
 halo(0,0,2.3*r,tone,.68)
 c.scale(r/24,r/24)
 oval(0,11,28,8,'#0639505e')
 const g=c.createRadialGradient(-8,-10,1,0,0,25)
 const colors=start?['#fff8b4','#ffcc36','#ff7820','#cb3514','#ffb72e']:['#ecffff','#74efff','#209ffc','#285bcc','#5aeaff']
 colors.forEach((v,i)=>g.addColorStop(i/4,v))
 oval(0,0,24,24,g)
 ring(0,0,24,24,2.1,'#fffde4')
 ring(0,0,21,21,1,'#fff8bf9a')
 oval(-10,-15,6,2.7,'#ffffffc9',-.55)
 oval(13,13,2.7,1.4,'#ffffffe8',-.76)
 function arrow(x,y,angle,scale=1){
  c.save();c.translate(x,y);c.rotate(angle);c.scale(scale,scale)
  line([-9,4,0,-5,9,4],7,start?'#bf491d':'#1262ac')
  line([-9,3,0,-6,9,3],4.5,'#fffde8')
  c.restore()
 }
 if(mode===1)arrow(0,1,start?0:PI,1.12)
 else if(neckExercise()){
  if(start)arrow(0,1,(idx%2?1:-1)*(mode===2?PI/2:PI*.30),1.1)
  else{ring(0,0,9,9,4,'#fffde8');oval(0,0,3,3,'#fffde8')}
 }else{
  for(const side of [-1,1])arrow(side*8,1,side*(start?-1:1)*PI/2,.76)
 }
 c.restore()
}
function splash(age,tone){
 const u=age/.86
 if(u>=1||motion.matches)return
 c.save();c.globalAlpha=(1-u)**.78
 const spread=1-(1-u)**2
 // Sheets of water open over the lip, then break into individual drops.
 for(const side of [-1,1]){
  c.save();c.scale(side,1)
  const reach=45+64*spread, crest=4*u*(1-u)*60
  c.fillStyle=wash(-crest,14,'#fffef5','#a3f7ff','#22b0ea00')
  c.beginPath();c.moveTo(42,8)
  c.quadraticCurveTo(reach-15,-crest*.35,reach-5,-crest*.72)
  c.quadraticCurveTo(reach-3,-crest*.41,reach+3,-crest*.5)
  c.quadraticCurveTo(reach+13,-crest,reach+23,-crest)
  c.quadraticCurveTo(reach+9,-crest*.68,reach+8,0)
  c.lineTo(62,15);c.fill()
  c.restore()
 }
 ring(0,4,66+92*spread,17+25*spread,2.6-1.5*u,tone)
 ring(0,5,66+74*spread,15+21*spread,1.5,'#fffde2')
 for(let i=0;i<24;i++){
  const side=i%2?1:-1
  const x=side*(45+i%5*6+(34+15*(i%7))*spread)
  const y=10*Math.sin(i*3.7)-(32+i*37%64)*4*u*(1-u)+u*16
  const r=(2+(i*7)%5)*(1-u*.75)
  if(i%3===0)twinkle(x,y,r*1.9,tone)
  else{
   oval(x,y,r*.76,r*1.5,'#71e5fe',side*.68)
   oval(x-1,y-1,r*.56,r*1.1,'#f5ffff',side*.68)
  }
 }
 c.restore()
}
function seaLane(t,seq,top,pad,active,age){
 const span=pad-top
 const look=Math.min(neckExercise()?4:3.25,span/51)
 const yAt=d=>pad-span*(1.18*d/look-.18*(d/look)**2)
 const wAt=y=>20+78*(y-top)/span
 const phase=t%1
 const color=active?'#ffda6b':'#9ffaff'
 const kick=motion.matches?0:Math.max(0,1-age/.47)
 c.save();c.translate(180,0)
 // Foam tracks converge at the brass shell. Half beats travel down both edges.
 const sheen=wash(top,pad,'#fff8d200','#fffbd0b0','#befffff0','#a2edff00')
 for(const s of [-1,1]){
  line([s*20,top,s*98,pad],1.7,sheen)
  line([s*24,top,s*112,pad],.7,sheen)
 }
 for(let i=Math.ceil(t*2);i<=(t+look)*2;i++){
  const d=i/2-t,y=yAt(d),p=1-d/look
  c.globalAlpha=clamp(4*p)*clamp(3*d)
  for(const s of [-1,1]){
   const x=s*wAt(y)
   const r=(i%2?1.35:3)*(p+.58)
   if(i%2===0)halo(x,y,r*4,'#fff6b3',.7)
   oval(x,y,r,r*.73,i%2?'#a3efff':'#fff6bc')
  }
  if(i%2===0&&i<188){
   const hit=seq.some(([a,b])=>a===i/2||b===i/2)
   if(!hit){
    ring(0,y,6+10*p,2+3*p,1.4,'#dbffffa3')
    twinkle(0,y,4+4*p,active?'#ffea77':'#e3ffff')
   }
  }
 }
 c.globalAlpha=1
 const py=pad+kick*9-(motion.matches?0:Math.sin(phase*2*PI)*1.4)
 if(!motion.matches){
  const flash=(1-phase)**3
  halo(0,top-10,23+flash*10,'#ffe15c',.5+flash*.63)
  twinkle(0,top-10,5+flash*7,'#fffada')
  if(phase<.44&&t<94){
   for(const s of [-1,1])spark(s*(77+phase*28),5+py,3.5*(1-phase*2),'#e4ffff')
  }
 }
 c.save();c.translate(0,py)
 oval(0,10,89,21,'#002b4b65')
 ring(0,6,95,21,1.4,'#b0fcffe0')
 c.save();c.scale(1,.36)
 halo(0,0,136,color,.66+kick*.46)
 c.restore()
 if(!motion.matches){
  c.globalAlpha=1-phase
  ring(0,5,84+phase*35,16+phase*14,1.7,'#c7ffff')
  c.globalAlpha=1
 }
 c.restore()
 const w=171+kick*19,h=w/3*(1-kick*.23)
 if(buoy.naturalWidth)c.drawImage(buoy,-w/2,py-h*.41,w,h)
 else ring(0,py,77,17,7,'#ff8442')

 for(let i=seq.length-1;i>=0;i--){
  const [a,b]=seq[i]
  if(a>t+look||b<t-.2)continue
  const y1=yAt(Math.max(0,a-t)),y2=yAt(Math.min(look,b-t))
  if(y1>y2){
   c.save()
   c.beginPath()
   c.moveTo(-wAt(y1)*.146,y1);c.lineTo(-wAt(y2)*.146,y2)
   c.lineTo(wAt(y2)*.146,y2);c.lineTo(wAt(y1)*.146,y1)
   c.clip()
   const g=c.createLinearGradient(-13,0,13,0)
   for(const [at,v] of [[0,'#ff822d66'],[.23,'#ffbd36'],[.5,'#fffbd5'],[.77,'#ffbd36'],[1,'#ff822d66']])g.addColorStop(at,v)
   c.fillStyle=g
   c.fillRect(-15,y2,30,y1-y2)
   c.restore()
   for(let k=Math.floor(t)+1;k<Math.min(t+look,b);k++)if(k>a)twinkle(0,yAt(k-t),7,'#ffffff')
  }
  for(const edge of [b,a]){
   const d=edge-t
   if(d<0||d>look)continue
   const p=1-d/look
   c.globalAlpha=clamp(4*p)
   pearl(yAt(d),11+14*p,edge===a,i)
  }
 }
 c.globalAlpha=1
 c.translate(0,py)
 if(active||kick){
  halo(0,0,56,color,.8)
  twinkle(0,0,11+kick*14,'#fffce4')
 }
 splash(age,color)
 c.restore()
}
function cueText(current,guide,active,remaining,age,pad,h){
 const kick=motion.matches?0:Math.max(0,1-age/.5)
 const size=Math.min(41,(h-pad)*.238)
 const y=pad+(h-pad)*.46
 c.save();c.translate(180,y);c.scale(1+kick*.09,1+kick*.09)
 c.font='700 '+size+'px OtterTitles,"PingFang SC",sans-serif'
 c.textAlign='center';c.lineJoin='round'
 c.strokeStyle='#043e56';c.lineWidth=6
 c.strokeText(current,0,2)
 c.fillStyle=active?'#e47528':'#227690';c.fillText(current,0,3)
 c.fillStyle=active?wash(-size,0,'#fffde2','#ffdc67'):'#fffdf2'
 c.fillText(current,0,0)
 const spread=c.measureText(current).width/2+20
 for(const s of [-1,1]){
  c.save();c.translate(s*spread,-size*.4);c.scale(s,1)
  for(let i=0;i<3;i++){
   const len=(i===1?14:8)*(1+kick*.44)
   const off=(i-1)*8
   line([0,off,len,off*1.5],3,active?'#ffd463':'#8eefff')
  }
  c.restore()
 }
 c.restore()
 const caption=y+Math.min(33,(h-pad)*.2)
 text(guide,180,caption,15,'#edfdff',600)
 if(beat>=94)return
 const dots=Math.min(8,remaining)
 for(let i=0;i<dots;i++){
  const x=180+16*(i-(dots-1)/2)
  oval(x,caption+19,3.4,3.4,i===0?'#fff6cf':'#bceafa8c')
 }
}
// Five rounded arms with a lit upper rim. The small versions sit in the raft.
const starfish=new Path2D()
for(let i=0;i<5;i++){
 const a=i*2*Math.PI/5,x=Math.sin(a),y=-Math.cos(a)
 const p=(r,w)=>[x*r-y*w,y*r+x*w]
 if(!i)starfish.moveTo(...p(9.7,-7.04))
 starfish.quadraticCurveTo(...p(10,-6),...p(20.5,-2.6))
 starfish.quadraticCurveTo(...p(26,0),...p(20.5,2.6))
 starfish.quadraticCurveTo(...p(10,6),...p(9.7,7.04))
}
starfish.closePath()
function seaStar(x,y,r,rotation,lit=true){
 c.save();c.translate(x,y);c.rotate(rotation);c.scale(r/22,r/22)
 c.lineJoin='round'
 c.lineWidth=r<12?5:3.3
 c.strokeStyle=lit?'#fff6c2':'#f5b05b'
 c.stroke(starfish)
 c.fillStyle=lit?'#b64410':'#fbc16c';c.fill(starfish)
 c.translate(0,-1.8)
 c.fillStyle=lit?wash(-20,19,'#fffda5','#ffdb36','#ff8e0a'):wash(-18,18,'#582712','#a24c1f')
 c.fill(starfish)
 if(lit&&r>11){
  for(let i=0;i<5;i++){
   c.rotate(2*PI/5)
   c.fillStyle='#fffad17a'
   c.beginPath();c.moveTo(0,-17);c.lineTo(-6,-9);c.lineTo(0,0);c.fill()
   oval(0,-13,1.2,1.2,'#fff9d7')
  }
  twinkle(0,0,8.3,'#fffce1')
 }
 c.restore()
}
function starBurst(x,y,age){
 if(age<0||age>=.78||motion.matches)return
 const u=age/.78,p=1-(1-u)**3
 c.save();c.translate(x,y)
 c.globalAlpha=clamp((1-u)*2.5)
 halo(0,0,70,'#ffda36',1-u)
 if(u<.54)ring(0,0,17+30*p,17+30*p,3*(1-u/.54),'#fffbc3')
 for(let i=0;i<15;i++){
  const a=2*PI*i/15,r=(31+i*7%24)*p
  const dx=Math.cos(a)*r,dy=Math.sin(a)*r-9+26*u*u
  if(i%3===0)twinkle(dx,dy,8*(1-u),'#fffee6')
  else line([dx*.78,dy*.78,dx,dy],3*(1-u),i%2?'#ffb020':'#fff79a')
 }
 c.translate(0,8-10*p);c.rotate(-.14)
 const zoom=.48+.52*clamp(u*7)+.12*Math.sin(PI*clamp(u*4))
 c.scale(zoom,zoom);c.transform(1,0,-.16,1,0,0)
 c.lineJoin='round'
 const bonus=new Path2D('M-23-3H-16V-10H-9V-3H-2V4H-9V11H-16V4H-23Z M0-10L11-17H20V15H10V-5L4-1Z')
 c.strokeStyle='#633619';c.lineWidth=7;c.stroke(bonus)
 c.strokeStyle='#fff7d7';c.lineWidth=4;c.stroke(bonus)
 c.fillStyle=wash(-15,15,'#fff889','#ffbe16','#ff7917');c.fill(bonus)
 c.restore()
}
function starGame(t,seq,deck,pad){
 const still=motion.matches,hit=tilt.hit
 const age=hit&&!still?elapsed-hit.at:Infinity
 const flight=clamp((age-.34)/.52)
 const slot=i=>[180+(i-3.5)*16.4+(i<4?-10:10),deck*(1.096-Math.abs(i-3.5)**2*.0017)]
 const lift=(pad-deck)*.34
 const high=pad-lift
 const aim=i=>180+(i%2?113:-113)
 // The eight sockets line up with the wooden lip, leaving the shell clear.
 for(let i=0;i<seq.length;i++){
  const [x,y]=slot(i)
  const fresh=i===hit?.index
  const set=tilt.matched.has(i)&&(!fresh||flight===1)
  const pop=fresh&&age>=.86?Math.sin(PI*clamp((age-.86)/.32)):0
  if(pop>0)halo(x,y,23,'#ffef69',pop)
  seaStar(x,y,(set?8.4:6.95)+pop*4,0,set)
 }
 if(!tilt.active||tilt.side===null)return
 const target=seq.findIndex(([a,b])=>t>=a-1&&t<b)
 if(target>=0&&(!tilt.matched.has(target)||age<.14)){
  const [start,end]=seq[target],x=aim(target)
  const f=still?1:Math.min(clamp((t-start+1)*1.7),clamp((end-t)*4))
  const pulse=still?0:(1-t%1)**3
  const y=high+(1-f)*23+(still?0:3*Math.sin(t*PI))
  c.save();c.globalAlpha=f
  // A string of foam marks the jump from the ring to the next star.
  if(t>=start&&age>=.16)for(let i=1;i<=6;i++){
   const u=i/8,side=target%2?1:-1
   const radius=1.6+(still?0:1.4*Math.max(0,1-Math.abs(u-t%1)*5))
   oval(180+side*113*u,pad-4-lift*u-16*Math.sin(PI*u),radius,radius,'#fff6baba')
  }
  oval(x,high+31,23,5,'#03577f73')
  ring(x,high+31,25+6*pulse,6+pulse,1.4,'#e0fffd')
  if(t>=start){
   halo(x,y,48,'#ffe458',.88+pulse*.35)
   seaStar(x,y,23+3*pulse,(still?0:.12*Math.sin(t*3))+.14*(target%2?1:-1))
   twinkle(x-17,y-14,5+4*pulse,'#fffedd')
   twinkle(x+19,y+8,5,'#fffedd')
  }else twinkle(x,y+24,9,'#fffdc3')
  c.restore()
 }
 // The pearl follows the sensed side. A successful catch sends it out of the ring.
 const jump=clamp(age/.16)
 const px=180+tilt.side*56,py=pad-4
 if(age>=.38){
  const r=still?11:11*clamp((age-.38)*4)
  c.save();c.globalAlpha=r/11
  ring(px,py+6,16,4,1.5,'#afffff')
  halo(px,py,24,'#5cfbff')
  const glass=c.createRadialGradient(px-4,py-5,1,px,py,12)
  glass.addColorStop(0,'white');glass.addColorStop(.52,'#aaffff');glass.addColorStop(.8,'#51bbfa');glass.addColorStop(1,'#3444ad')
  oval(px,py,r,r,glass);ring(px,py,r,r,1.7,'#fffde2')
  c.restore()
 }
 if(age>=1.18||age<0)return
 const x=aim(hit.index)
 if(jump<1){
  for(let i=7;i>=0;i--){
   const u=clamp(jump-i*.065)
   spark(180+(x-180)*u,py-lift*u-16*Math.sin(PI*u),8-i,'#9cfcff')
  }
 }
 starBurst(x,high,age-.12)
 if(age>=.34&&flight<1){
  const [sx,sy]=slot(hit.index)
  const point=u=>[x+(sx-x)*u+hit.side*29*Math.sin(PI*u),high-29+(sy-high+29)*u-25*Math.sin(PI*u)]
  for(let i=9;i>0;i--)twinkle(...point(clamp(flight-i*.023)),7-i*.63,'#fff7a2')
  seaStar(...point(flight),(14-6*flight)*clamp(flight*8),flight*2*PI)
 }
}
function rhythm(){
 const seq=patterns[exercises[mode][2]]
 const idx=seq.findLastIndex(([a])=>a<=beat)
 const [a,b]=seq[idx]||[0,0]
 const active=beat<b,next=seq[idx+1]?.[0]
 const to=active?b:next??96,from=active?a:b
 const remaining=Math.ceil(to-beat)
 const following=active?restWord():leadWord(idx+1)
 let current=active?leadWord(idx):restWord()
 let guide=(remaining===1?'下一拍':remaining+' 拍后')+'  '+following
 if(beat<4){
  current='准备 '+(4-Math.floor(beat))
  if(beat<2)guide=exercises[mode][3]
 }else if(beat>=94){
  current='完成';guide='慢慢放松'
 }else if(!active&&next===undefined)guide='自然呼吸'
 else if(active&&beat-a>=(neckExercise()?3:mode===1?2:1)){
  current=(neckExercise()||mode===1)&&remaining===1?'停一拍':'保持'
 }
 if(game.getAttribute('aria-label')!==current)game.setAttribute('aria-label',current)
 const h=game.height/2,deck=h*.405,pad=h*.742
 const t=motion.matches?Math.floor(beat):beat
 const age=idx<0?Infinity:t-from
 scenery(h,deck,pad,Math.min(2,age))
 coach(deck,idx,active,t-from,to-from)
 seaLane(t,seq,deck+45,pad,active,age)
 if(mode===3&&tiltBridge&&games[3].direction){
  if(tilt.active||tilt.matched.size)starGame(t,seq,deck,pad)
  if(!tilt.active){
   if(elapsed<tilt.noticeUntil)guide=tilt.issue+' · 继续跟练'
  }else if(tilt.side===null)guide='看前方 · 正在连接耳机'
  else if(beat<2)guide='跟拍侧头，摘到海星'
 }
 finale(t,deck)
 cueText(current,guide,active,remaining,beat<4?t%1:age,pad,h)
}
