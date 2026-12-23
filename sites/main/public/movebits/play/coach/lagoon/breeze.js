// The top 600 rows of the lagoon use the raft as a fixed reference.
// Prepare the sky layers once. All coordinates below are in the original artwork.
function bayBreeze(art){
 function layer(w,h){
  const canvas=document.createElement('canvas')
  canvas.width=w;canvas.height=h
  return canvas.getContext('2d')
 }
 const sky=layer(900,500)
 sky.drawImage(art,0,0)
 // Replace the sky behind the pennants. Leave the distant hills and lighthouse in place.
 const air=layer(900,360)
 const blue=air.createLinearGradient(0,0,0,360)
 for(const [p,color] of [[0,'#73aada'],[.27,'#87bbdb'],[.61,'#a4cad5'],[.82,'#c6caca'],[1,'#ebbfac']])blue.addColorStop(p,color)
 air.fillStyle=blue;air.fillRect(0,0,900,360)
 const sun=air.createRadialGradient(0,346,0,0,346,625)
 sun.addColorStop(0,'#ffde98');sun.addColorStop(.44,'#ffe5c28c');sun.addColorStop(1,'#ffeaca00')
 air.fillStyle=sun;air.fillRect(0,0,900,360)
 air.globalCompositeOperation='destination-in'
 const mist=air.createLinearGradient(0,22,0,360)
 mist.addColorStop(0,'#0000');mist.addColorStop(.225,'#000');mist.addColorStop(.844,'#000');mist.addColorStop(1,'#0000')
 air.fillStyle=mist;air.fillRect(0,0,900,360)
 sky.drawImage(air.canvas,0,0)
 const foreground=new Path2D('M0 199L20 99L37 92L63 148L94 81L99 79L130 130L151 59L157 57L192 104L207 32L214 28L252 72L261 0L215 24Q110 75 35 87L24 85L43 0H0Z M831 316L835 316L835 322L845 333H842V342H847L849 354H816L818 343H823V333H821L831 322Z')
 // Carry the lit water and horizon through the original mooring point.
 const patch=layer(92,133)
 patch.drawImage(art,92,361,78,133,0,0,92,133)
 patch.globalCompositeOperation='destination-in'
 const edge=patch.createLinearGradient(0,0,92,0)
 edge.addColorStop(0,'#0000');edge.addColorStop(.39,'#000');edge.addColorStop(.87,'#000');edge.addColorStop(1,'#0000')
 patch.fillStyle=edge;patch.fillRect(0,0,92,133)
 const fade=patch.createLinearGradient(0,0,0,133)
 fade.addColorStop(0,'#0000');fade.addColorStop(.09,'#000');fade.addColorStop(.63,'#000');fade.addColorStop(1,'#0000')
 patch.fillStyle=fade;patch.fillRect(0,0,92,133)
 sky.drawImage(patch.canvas,4,361)
 sky.globalCompositeOperation='destination-in'
 const horizon=sky.createLinearGradient(0,447,0,495)
 horizon.addColorStop(0,'#000');horizon.addColorStop(1,'#0000')
 sky.fillStyle=horizon;sky.fillRect(0,0,900,500)

 // Separate sunlit vapour from blue sky. Fade the cut edge of each bank into mist.
 function cloud(x,y,w,h){
  const g=layer(w,h)
  g.drawImage(art,x,y,w,h,0,0,w,h)
  const pixels=g.getImageData(0,0,w,h),d=pixels.data
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
   const p=4*(j*w+i)
   const warm=clamp((d[p]-d[p+2]-8)/34)
   const bank=x===0
   const edge=bank?clamp((i-14)/139)*clamp((w-i)/30):clamp((w-i)/65)
   const clear=bank?i<180&&j<58:i<50&&j<66
   d[p+3]=clear?0:255*warm*edge*clamp((h-j)/24)*clamp(j/9)
  }
  g.putImageData(pixels,0,0)
  return g.canvas
 }
 const cumulus=cloud(0,137,504,211),wisp=cloud(686,70,214,161)
 const boat=layer(58,70)
 boat.translate(-30,-372)
 boat.clip(new Path2D('M33 430L59 433L59 428L40 429L62 375L62 372H64L64 381L79 429L63 428V433L85 431L79 440H39Z'))
 boat.drawImage(art,0,0)
 // Feather a small patch of the surrounding water over each painted shoal.
 // Leave the original artwork intact for reduced motion.
 function clearWater(x,y,w,h){
  const g=layer(w,h)
  g.drawImage(art,x,y,w,h,0,0,w,h)
  const pixels=g.getImageData(0,0,w,h),d=pixels.data
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
   d[4*(w*j+i)+3]=255*clamp(Math.min(i,w-i,j,h-j)/20)
  }
  g.putImageData(pixels,0,0)
  return g.canvas
 }
 const left=clearWater(334,1376,173,107),right=clearWater(523,1454,171,128)
 return (ctx,deck,time,height)=>{
  ctx.save();ctx.scale(.4,deck/600)
  ctx.drawImage(sky.canvas,0,0)
  const phase=time/240
  function drift(img,x,y,width,height,span,alpha){
   const left=(x+width+span*phase)%span-width
   ctx.globalAlpha=alpha
   ctx.drawImage(img,left,y,width,height)
  }
  drift(wisp,640,123,290,116,1240,.88)
  drift(wisp,67,165,211,84,1240,.72)
  drift(wisp,348,248,242,65,1240,.71)
  drift(cumulus,-26,140,523,209,1600,.96)
  drift(cumulus,775,194,356,148,1600,.78)
  ctx.globalAlpha=1
  // Crossings start and end outside the viewport. Each pair uses a different altitude.
  for(const [start,duration,y,size] of [[-6,24,212,1],[36,20,230,.71],[78,28,186,.84],[129,23,242,.65],[175,26,201,.95],[210,18,223,.56]]){
   const u=((time-start+240)%240)/duration
   if(u>1)continue
   const x=1010-1130*u
   const height=y-34*Math.sin(2*Math.PI*u)+8*Math.sin(13*u)
   gull(ctx,x,height,size,u*duration)
   gull(ctx,x+72*size,height+40*size+9*Math.sin(8*u),size*.61,u*duration+.8)
  }
  ctx.save();ctx.clip(foreground);ctx.drawImage(art,0,0);ctx.restore()
  sail(ctx,boat.canvas,time)
  ctx.restore()
  ctx.save()
  ctx.translate(0,deck)
  ctx.scale(.4,(height-deck)/1148)
  ctx.translate(0,-600)
  ctx.drawImage(left,30,1376)
  ctx.drawImage(right,694,1454)
  shoal(ctx,phase,1,97,1430,[1,.8,.74])
  shoal(ctx,phase,-1,788,1515,[.92,.82,.68,.61])
  ctx.restore()
 }
}

// Stagger the fish along two oval currents. All frequencies are whole cycles
// per four minutes so position, heading and fin strokes wrap together.
function shoal(g,phase,side,cx,cy,sizes){
 const t=phase*2*Math.PI
 const path=(side===1?17:13)*t+.36*Math.sin(5*t+side)
 for(let i=0;i<sizes.length;i++){
  const u=path-i*1.05+.32+.07*Math.sin(37*t+i)
  const a=u-.17*Math.sin(2*u)
  const rx=64+4*Math.sin(i*3+7*t),ry=32+5*Math.cos(i*2+9*t)
  const x=cx+side*rx*Math.sin(a),y=cy-side*ry*Math.cos(a)+7*Math.sin(t*7+i*.33+side)
  const turn=Math.atan2(ry*Math.sin(a),rx*Math.cos(a))
  const depth=.5+.5*Math.sin(t*11+u+i*1.8)
  const size=sizes[i]*(.95+.13*depth)
  g.save()
  g.translate(x,y)
  g.scale(side*size,side*size)
  g.rotate(turn)
  g.globalAlpha=.54+.28*depth
  const stroke=(390+23*i)*t+i*2+1.3*Math.sin(41*t+i)
  reefFish(g,stroke,Math.sin(a)**6)
  g.restore()
 }
}

function reefFish(g,stroke,bend){
 // Flex increases toward the fork of the tail and lags behind the body.
 const swish=Math.sin(stroke)
 const joint=1.9*swish+3*bend
 g.save()
 g.translate(-12,joint)
 g.rotate(-.42*Math.sin(stroke-.65)-.48*bend)
 g.beginPath();g.moveTo(2,0);g.lineTo(-11,-6)
 g.quadraticCurveTo(-6,0,-11,6);g.closePath()
 g.fillStyle='#b69956';g.fill()
 g.restore()
 const body=g.createLinearGradient(0,-7,0,7)
 body.addColorStop(0,'#74ced7');body.addColorStop(.52,'#328faa');body.addColorStop(1,'#186182')
 g.beginPath();g.moveTo(-14,joint)
 g.bezierCurveTo(-4,-9,10,-10,19,0)
 g.bezierCurveTo(9,10,-4,8,-14,joint);g.fillStyle=body;g.fill()
 g.beginPath();g.moveTo(-12,joint-1);g.quadraticCurveTo(-1,-8,13,-4)
 g.strokeStyle='#efcb77';g.lineWidth=1.5;g.stroke()
 g.beginPath();g.moveTo(6,2);g.lineTo(-2,9+swish);g.lineTo(1,3)
 g.fillStyle='#d9a761';g.fill()
 g.beginPath();g.arc(12,-.5,1.6,0,2*Math.PI);g.fillStyle='#103f5a';g.fill()
}

function gull(g,x,y,scale,t){
 g.save();g.translate(x,y);g.scale(scale,scale)
 // The wingtips trail the wrists on a downstroke. Bank gently between bursts.
 const stroke=Math.max(0,Math.sin(t*1.08))**2
 const wrist=-10-stroke*9*Math.sin(t*15)
 const tip=-6-stroke*19*Math.sin(t*15-.56)
 g.rotate(.18*Math.sin(t*1.2))
 for(const s of [-1,1]){
  g.save();g.scale(s,1)
  const reach=31-Math.abs(tip)*.25
  g.beginPath();g.moveTo(0,1)
  g.bezierCurveTo(8,wrist,14,wrist,reach,tip)
  g.bezierCurveTo(15,wrist+4,13,wrist+1,3,5)
  g.fillStyle=s<0?'#fff8db':'#ffe3bf';g.fill()
  g.strokeStyle='#b66e4566';g.lineWidth=1;g.stroke()
  g.beginPath();g.moveTo(reach-7,tip+(wrist-tip)*.4)
  g.lineTo(reach,tip);g.lineTo(reach-7,tip+(wrist-tip)*.4+2)
  g.fillStyle='#715247';g.fill();g.restore()
 }
 g.fillStyle='#f98d39';g.beginPath();g.moveTo(-12,2);g.lineTo(-5,0);g.lineTo(-5,4);g.fill()
 g.fillStyle='#fff2c9';g.beginPath();g.ellipse(0,2,7,3,-.1,0,2*Math.PI);g.fill()
 g.restore()
}

function sail(g,boat,t){
 const leg=(t+18)%240
 const u=(leg%120)/120
 const x=-110+1120*u
 const y=450+(leg>=120?4:12)*Math.sin(Math.PI*u)+1.65*Math.sin(t*Math.PI*.7)
 g.save()
 if(leg>=120){g.translate(900,0);g.scale(-1,1)}
 g.save();g.translate(x,y)
 const size=(leg>=120?.72:.91)+.19*Math.sin(Math.PI*u)
 g.scale(size,size)
 // Reflected hull and sail break into shorter, fainter stripes down the water.
 for(let i=0;i<14;i++){
  g.globalAlpha=.35*(1-i/14)
  g.drawImage(boat,0,66-4*i,58,4,-29+Math.sin(i*3+t*Math.PI*.8)*(2+i*.6),i*2,58,1.6)
 }
 g.globalAlpha=1
 g.rotate(.045*Math.sin(t*Math.PI*.5)+.017*Math.sin(t*Math.PI*1.1))
 g.drawImage(boat,-29,-68)
 g.restore()
 for(let i=0;i<7;i++){
  const p=(t*.8+i/7)%1
  g.strokeStyle='rgba(255,251,216,'+(.52*Math.sin(Math.PI*p))+')'
  g.beginPath();g.moveTo(x-17-52*p,y+1+6*p)
  g.lineTo(x-23-72*p,y+1+7*p);g.stroke()
 }
 g.restore()
}
