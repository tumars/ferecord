// The shoreline is at 54% of the artwork, the horizon at 44.3%.
// Coordinates below are normalized to the portrait frame.
async function createBay(THREE){
 const canvas=document.getElementById('bay')
 if(!THREE)return
 const image=new Image()
 image.src=coastArt
 await image.decode()
 const context=canvas.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'low-power'})
 if(!context)return
 const renderer=new THREE.WebGLRenderer({canvas,context})
 const life=shoreLife(canvas)
 life.layer.hidden=true
 const scene=new THREE.Scene()
 const camera=new THREE.PerspectiveCamera(53.13,1,.2,60)
 const texture=new THREE.Texture(image)
 texture.needsUpdate=true
 const uniforms={art:{value:texture},aspect:{value:1},time:{value:0}}
 // Project the artwork onto a distant backdrop and a receding surface.
 // The central camera has a vertical focal length of one frame height.
 const projection=`
 uniform float aspect,time;
 vec3 shore(vec2 st){
   float depth=1./(.024+max(st.y-.443,0.));
   float margin=.034+.53*max(st.y-.48,0.)+.028*smoothstep(.46,.52,st.y)*(1.-smoothstep(.52,.59,st.y));
   vec3 p=vec3((st.x-.5)*aspect*(1.+margin),(.5-st.y)*1.025,-1.)*depth;
   float sea=smoothstep(.444,.463,st.y)*(1.-smoothstep(.545,.59,st.y));
   float breakLine=.546-.016*st.x;
   float foam=1.-smoothstep(.009,.047,abs(st.y-breakLine));
   float phase=1.29*time+1.65*p.x+1.45*p.z;
   // Swell moves toward the viewer, slows down and slides up the sand.
   p.y+=sea*(.019*sin(phase)+.009*sin(phase*1.85-3.2*p.x));
   p.z+=foam*(.22*sin(1.29*time+st.x*2.)+.048*sin(2.58*time+st.x*12.));
   return p;
 }`
 const ground=new THREE.Mesh(new THREE.PlaneGeometry(1,1,72,160),new THREE.ShaderMaterial({
  uniforms,
  vertexShader:projection+`
   varying vec2 coord;
   void main(){
    coord=uv;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(shore(vec2(uv.x,1.-uv.y)),1.);
   }`,
  fragmentShader:`
   varying vec2 coord;
   uniform sampler2D art;
   uniform float time;
   void main(){
    vec3 paint=texture2D(art,coord).rgb;
    float y=1.-coord.y;
    float x=coord.x;
    // Reconstruct the narrow patch of clear sky occupied by the printed gulls.
    if(x<.26 && y>.30 && y<.37){
     vec3 sky=mix(texture2D(art,vec2(x,.70)).rgb,texture2D(art,vec2(x,.63)).rgb,(y-.30)/.07);
     float maskSky=smoothstep(.09,.116,x)*(1.-smoothstep(.234,.26,x));
     paint=mix(paint,sky,maskSky*smoothstep(.30,.32,y)*(1.-smoothstep(.352,.37,y)));
    }
    // Cooler zenith and open sea, warm reflected light from the left.
    float sky=1.-smoothstep(.07,.42,y);
    paint+=vec3(-.056,.008,.035)*sky;
    float sunDistance=length((vec2(x,y)-vec2(.03,.439))*vec2(.84,2.));
    paint+=(1.-paint)*vec3(.25,.14,.046)*exp(-5.*sunDistance);
    float sea=smoothstep(.444,.467,y)*(1.-smoothstep(.497,.542,y));
    paint+=vec3(-.062,.013,.027)*sea;
    if(y>.447 && y<.546){
     float ripple=sin(y*385.-time*2.7+sin(x*24.+time)*1.9);
     float sun=pow(max(0.,ripple),7.)*(1.-smoothstep(.45,.54,y));
     paint+=vec3(1.,.89,.66)*sun*(.012+.105*exp(-x*5.));
    }
    // Short, bright band reflected by the receding sheet of water.
    float wet=(y-.563+.019*x-.003*sin(1.29*time+2.*x))/.009;
    paint+=(1.-paint)*vec3(.23,.18,.12)*exp(-wet*wet)*(1.-.7*x);
    gl_FragColor=vec4(paint,1.);
   }`
 }))
 ground.frustumCulled=false
 scene.add(ground)

 // Highlights follow the same surface as the waves.
 const points=new THREE.BufferGeometry(),seeds=[]
 for(let i=0;i<84;i++){
  const x=Math.random()**1.85
  seeds.push(x,i<58?.453+.073*Math.random():.55-.018*x+.017*Math.random(),Math.random())
 }
 points.setAttribute('position',new THREE.Float32BufferAttribute(seeds,3))
 const glints=new THREE.Points(points,new THREE.ShaderMaterial({
  transparent:true,depthWrite:false,uniforms,
  vertexShader:projection+`
   varying float shine;
   void main(){
    float seed=position.z;
    float pulse=sin(time*(.92+1.2*seed)+seed*213.);
    shine=pow(max(0.,pulse),6.)*(.93-.63*position.x);
    vec3 p=shore(position.xy+vec2(.004*sin(time+seed*74.),0.));
    p.z+=.055;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
    gl_PointSize=3.+(6.+11.*seed)*shine*smoothstep(.44,.53,position.y);
   }`,
  fragmentShader:`
   varying float shine;
   void main(){
    vec2 q=abs(gl_PointCoord-.5)*2.;
    q.y*=1.48;
    float halo=1.-smoothstep(.0,1.,length(q));
    float glow=halo*(.55+.75*exp(-q.x*q.y*50.));
    gl_FragColor=vec4(1.,.967,.80,glow*shine);
   }`
 }))
 glints.frustumCulled=false
 scene.add(glints)
 function resize(){
  const w=canvas.clientWidth,h=canvas.clientHeight
  if(!h||!w)return
  renderer.setPixelRatio(Math.min(1.65,devicePixelRatio,710/w))
  renderer.setSize(w,h,false)
  life.layer.width=canvas.width
  life.layer.height=Math.round(canvas.height*.45)
  camera.aspect=uniforms.aspect.value=w/h
  camera.updateProjectionMatrix()
 }
 new ResizeObserver(resize).observe(canvas)
 resize()
 let frame=0,previous=0,t=0,travel=0,hover=0,velocity=0
 home.addEventListener('pointermove',e=>{
  if(e.pointerType==='mouse')hover=clamp((e.clientX-home.getBoundingClientRect().left)/home.clientWidth)-.5
 })
 home.addEventListener('pointerleave',()=>{hover=0})
 function draw(now){
  frame=requestAnimationFrame(draw)
  const elapsed=now-previous
  if(elapsed<31&&!drag?.active&&Math.abs(velocity)<.09)return
  previous=now
  const dt=Math.min(.05,elapsed/1000)
  t+=dt
  uniforms.time.value=t
  const index=drag?.active?Number(deck.style.getPropertyValue('--index')):selected
  const target=(index-2)*.082+hover*.098+.024*Math.sin(t*.42)
  // Damped camera truck. The focus distance holds the center of the bay steady.
  const k=drag?.active?19:9
  const delta=travel-target,rate=velocity+k*delta,damping=Math.exp(-k*dt)
  travel=target+(delta+rate*dt)*damping
  velocity=(velocity-k*rate*dt)*damping
  camera.position.x=travel*camera.aspect
  camera.position.y=.006*Math.sin(t*.57)
  const aspect=uniforms.aspect.value
  camera.setViewOffset(aspect,1,-travel*aspect/16,0,aspect,1)
  renderer.render(scene,camera)
  life.paint(t,travel,camera.position.y)
  if(!canvas.classList.contains('live'))canvas.classList.add('live')
 }
 function sync(){
  const visible=!document.documentElement.hasAttribute("data-away")&&shade.hidden&&!motion.matches&&!document.hidden&&!home.hidden&&!home.inert&&!home.classList.contains('waving')&&!context.isContextLost()
  cancelAnimationFrame(frame)
  if(visible){previous=performance.now();frame=requestAnimationFrame(draw)}
  if(motion.matches||context.isContextLost()){canvas.classList.remove('live');life.layer.hidden=true}
 }
 new MutationObserver(sync).observe(document.documentElement,{attributes:true,attributeFilter:['data-away']})
 new MutationObserver(sync).observe(home,{attributes:true,attributeFilter:['hidden','inert','class']})
 new MutationObserver(sync).observe(shade,{attributes:true,attributeFilter:['hidden']})
 document.addEventListener('visibilitychange',sync)
 motion.addEventListener('change',sync)
 canvas.addEventListener('webglcontextlost',sync)
 canvas.addEventListener('webglcontextrestored',sync)
 sync()
}
createBay(window.Coast3D).catch(error=>console.warn('保留静态海岸',error))

// Follow the same off-axis projection as the water mesh. The overlay only
// spans the open sky and the strip of sand above the history chart.
function shoreLife(canvas){
 const layer=document.createElement('canvas')
 layer.setAttribute('aria-hidden','true')
 layer.style.cssText='position:absolute;left:0;top:24%;width:100%;height:45%;pointer-events:none;z-index:-1'
 canvas.after(layer)
 const g=layer.getContext('2d')
 const tau=2*Math.PI
 const ease=x=>clamp(x)**2*(3-2*clamp(x))
 function ellipse(x,y,w,h,color,angle=0){
  g.fillStyle=color;g.beginPath();g.ellipse(x,y,w,h,angle,0,tau);g.fill()
 }
 function crab(size,t,phase,speed){
  g.save();g.scale(size,size)
  // The contact shadow stays on the sand while the shell bobs.
  g.save();g.scale(1,.21)
  const shadow=g.createRadialGradient(3,0,0,5,0,23)
  shadow.addColorStop(0,'#6d3017ac');shadow.addColorStop(1,'#7e391200')
  ellipse(5,0,23,23,shadow)
  g.restore()
  const lift=speed*Math.cos(phase*2)*.48
  g.lineCap='round';g.lineJoin='round'
  for(const side of [-1,1]){
   g.save();g.scale(side,1)
   for(let i=0;i<4;i++){
    const a=phase+i*Math.PI+(side===1?Math.PI:0)
    const foot=side*1.65*Math.sin(a)*speed
    const step=Math.max(0,Math.cos(a))*2.4*speed
    g.beginPath();g.moveTo(6,-6+lift)
    g.lineTo(15-1.8*i+foot*.5,-7+i*.88-step*.5)
    g.lineTo(17-i*2.1+foot,-2+i*.84-step)
    g.lineWidth=2.2;g.strokeStyle='#ac4424';g.stroke()
    g.lineWidth=1.15;g.strokeStyle='#fa8444';g.stroke()
   }
   const wave=Math.max(0,Math.sin(t*1.12+side*2))**5*(1-speed)
   g.translate(7,-7+lift);g.rotate(-.45*wave+.09*Math.sin(t*3+side))
   ellipse(4,-2,5,1.7,'#c95027',-.54)
   g.translate(8,-5)
   const claw=g.createLinearGradient(0,-5,1,3)
   claw.addColorStop(0,'#ffb351');claw.addColorStop(.55,'#f56529');claw.addColorStop(1,'#aa3924')
   g.beginPath();g.moveTo(-4,-5);g.quadraticCurveTo(-1,-3,0,-1)
   g.lineTo(3,-6-wave);g.bezierCurveTo(9,5,-6,7,-4,-5);g.fillStyle=claw;g.fill()
   ellipse(-2,-2,.7,1.25,'#ffdd89',-.4)
   g.restore()
  }
  g.translate(0,-7+lift+.22*Math.sin(t*3))
  const shell=g.createRadialGradient(-4,-5,1,0,-1,11)
  shell.addColorStop(0,'#ffcc68');shell.addColorStop(.43,'#ff7b34')
  shell.addColorStop(.79,'#de4a20');shell.addColorStop(1,'#a9391b')
  ellipse(0,0,10,6.35,shell)
  ellipse(0,3,6.9,2.8,'#ffb55b')
  ellipse(-6,-1.9,1.7,.75,'#fff1b7',-.45)
  const blink=1-.86*Math.max(0,Math.sin(t*1.46))**96
  for(const x of [-4,4]){
   ellipse(x,-5,2.15,3.3,'#fc892f')
   ellipse(x,-6.7,1.62,2.1*blink,'#42211c')
   ellipse(x-.44,-7.3,.62,.7*blink,'#fff5d6')
  }
  g.beginPath();g.moveTo(-1.6,.1);g.quadraticCurveTo(0,2,1.6,.1)
  g.strokeStyle='#722910';g.lineWidth=.85;g.stroke()
  g.restore()
 }
 // A short scuttle, a pause to raise a claw, then a second dash.
 function walk(time,side,period,y,span){
  const u=(time%period)/period
  const run=x=>ease(x/.13)*.59+ease((x-.21)/.12)*.41
  const distance=x=>run(x)-run(x-.51)
  const d=distance(u),v=distance(u+.0005)-distance(u-.0005)
  const depth=y+.009*d
  const x=side*(.378-span*d)
  return {x,depth,phase:d*span*270,speed:Math.min(1,Math.abs(v)*196)}
 }
 function paint(t,travel,bob){
  layer.hidden=false
  const w=layer.width,h=layer.height/.45
  g.clearRect(0,0,w,layer.height)
  const unit=Math.min(w/390,h/780)
  // Birds enter and leave off camera. The smaller member trails the leader.
  for(const [start,duration,y,dir] of [[-5.45,26,.324,1],[34,31,.30,-1],[79,22,.345,1],[116,34,.317,-1]]){
   const age=(t-start+168)%168,u=age/duration
   if(u>1)continue
   for(let i=0;i<2;i++){
    const x=.5+dir*((u-.5)*1.42-i*.086)+travel*.028
    const height=y+.021*i-.027*Math.sin(tau*u)+.006*Math.cos(11*u+i)+.002*Math.sin(2.1*age+i)
    g.save();g.translate(w*x,h*(height-.24));g.scale(-dir,1)
    g.globalAlpha=i?.65:.89
    gull(g,0,0,unit*(i?.34:.53)*(1+.1*Math.sin(9*u)),age+i*.83)
    g.restore()
   }
  }
  for(const {x,depth,phase,speed} of [walk(t+.16,-1,23,.605,.103),walk(t+15.6,1,31,.647,.126)]){
   const invZ=.024+depth-.443
   g.save()
   g.translate(w*(.5+x+travel*(1/16-invZ)),h*(.26+(depth-.5)*1.025+bob*invZ))
   crab(unit*(depth-.443)*4.7,t+Math.sign(x)*2,phase,speed)
   g.restore()
  }
 }
 return {paint,layer}
}
