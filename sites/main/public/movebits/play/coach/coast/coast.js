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
   float margin=.037+1.05*max(st.y-.55,0.)+.073*smoothstep(.46,.53,st.y)*(1.-smoothstep(.54,.61,st.y));
   vec3 p=vec3((st.x-.5)*aspect*(1.+margin),(.5-st.y)*1.025,-1.)*depth;
   float sea=smoothstep(.444,.463,st.y)*(1.-smoothstep(.545,.59,st.y));
   float breakLine=.546-.016*st.x;
   float foam=1.-smoothstep(.009,.047,abs(st.y-breakLine));
   float phase=1.72*time+1.65*p.x+1.45*p.z;
   // Swell moves toward the viewer, slows down and slides up the sand.
   p.y+=sea*(.019*sin(phase)+.009*sin(phase*1.85-3.2*p.x));
   p.z+=foam*(.28*sin(1.6*time+st.x*2.)+.06*sin(3.2*time+st.x*12.));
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
    if(y>.449 && y<.545){
     float line=sin(y*365.+time*3.+sin(coord.x*19.+time)*1.8);
     float sun=pow(max(0.,line),5.)*(1.-smoothstep(.45,.54,y));
     paint+=vec3(1.,.88,.67)*sun*(.018+.09*exp(-coord.x*4.));
    }
    gl_FragColor=vec4(paint,1.);
   }`
 }))
 ground.frustumCulled=false
 scene.add(ground)

 // Highlights follow the same surface as the waves.
 const points=new THREE.BufferGeometry(),seeds=[]
 for(let i=0;i<112;i++){
  seeds.push(i<56?.31*Math.random():Math.random(),i<82?.45+.075*Math.random():.534+.012*Math.random(),Math.random())
 }
 points.setAttribute('position',new THREE.Float32BufferAttribute(seeds,3))
 const glints=new THREE.Points(points,new THREE.ShaderMaterial({
  transparent:true,depthWrite:false,uniforms,
  vertexShader:projection+`
   varying float shine;
   void main(){
    float seed=position.z;
    float pulse=sin(time*(1.4+1.6*seed)+seed*213.);
    shine=pow(max(0.,pulse),6.)*(.9-.48*position.x);
    vec3 p=shore(position.xy+vec2(.004*sin(time+seed*74.),0.));
    p.z+=.055;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
    gl_PointSize=3.+(5.+8.*seed)*shine;
   }`,
  fragmentShader:`
   varying float shine;
   void main(){
    vec2 q=abs(gl_PointCoord-.5)*2.;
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
  const target=(index-2)*.113+hover*.14+.08*Math.sin(t*.73)
  // Damped camera truck. The focus distance holds the center of the bay steady.
  const k=drag?.active?19:9
  const delta=travel-target,rate=velocity+k*delta,damping=Math.exp(-k*dt)
  travel=target+(delta+rate*dt)*damping
  velocity=(velocity-k*rate*dt)*damping
  camera.position.x=travel*camera.aspect
  camera.position.y=.027*Math.sin(t*.96)
  const aspect=uniforms.aspect.value
  camera.setViewOffset(aspect,1,-travel*aspect/16,0,aspect,1)
  renderer.render(scene,camera)
  if(!canvas.classList.contains('live'))canvas.classList.add('live')
 }
 function sync(){
  const visible=!document.documentElement.hasAttribute("data-away")&&shade.hidden&&!motion.matches&&!document.hidden&&!home.hidden&&!home.inert&&!home.classList.contains('waving')&&!context.isContextLost()
  cancelAnimationFrame(frame)
  if(visible){previous=performance.now();frame=requestAnimationFrame(draw)}
  if(motion.matches||context.isContextLost())canvas.classList.remove('live')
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
