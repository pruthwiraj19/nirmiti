import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { HDRLoader } from 'three/examples/jsm/loaders/HDRLoader.js'

export function mountHouse(host) {
  let renderer
  try { renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true }) } catch { return () => {} }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5))
  renderer.setClearColor(0, 0)
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFShadowMap
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.1
  host.append(renderer.domElement)
  renderer.domElement.tabIndex = 0
  renderer.domElement.setAttribute('aria-label', 'Three dimensional model of a home. Use left and right arrow keys to rotate.')
  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(35, 1, .1, 100)
  camera.position.set(6.8, 4.8, 14.5)
  const controls = new OrbitControls(camera, renderer.domElement)
  controls.enablePan = false; controls.enableZoom = false; controls.enableDamping = true
  controls.target.set(0, 1.8, 0); controls.minPolarAngle = .85; controls.maxPolarAngle = 1.55
  const keydown = event => {
    if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return
    event.preventDefault()
    const offset = camera.position.clone().sub(controls.target)
    offset.applyAxisAngle(new THREE.Vector3(0, 1, 0), event.key === 'ArrowLeft' ? .16 : -.16)
    camera.position.copy(controls.target).add(offset)
    controls.update()
  }
  renderer.domElement.addEventListener('keydown', keydown)
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  controls.autoRotate = !reduced.matches; controls.autoRotateSpeed = .25
  scene.add(new THREE.HemisphereLight(0xddeeff, 0x676e55, 1.2))
  const light = new THREE.DirectionalLight(0xffe5c4, 2.4); light.position.set(-5, 11, 8); light.castShadow = true; light.shadow.mapSize.set(1024,1024); Object.assign(light.shadow.camera,{left:-9,right:9,top:9,bottom:-9,near:.5,far:30}); light.shadow.bias=-.0003; scene.add(light)
  const group = new THREE.Group(); scene.add(group)
  let seed=73; const random=()=>{seed=(seed*16807)%2147483647;return(seed-1)/2147483646}
  function texture(kind) {
    const canvas=document.createElement('canvas');canvas.width=256;canvas.height=256;const ctx=canvas.getContext('2d')
    ctx.fillStyle=kind==='stone'?'#555b58':kind==='wood'?'#a16637':'#9a9990';ctx.fillRect(0,0,256,256)
    if(kind==='wood'){for(let i=0;i<180;i++){ctx.fillStyle=`rgba(45,24,12,${random()*.2})`;ctx.fillRect(random()*256,0,1+random()*2,256)}}
    else {const h=kind==='stone'?32:48,w=kind==='stone'?64:72;for(let y=0;y<256;y+=h)for(let x=-w;x<256;x+=w){const shade=Math.floor(random()*35);ctx.fillStyle=`rgba(${shade+70},${shade+68},${shade+62},.38)`;ctx.fillRect(x+(y/h%2)*w/2+1,y+1,w-2,h-2);for(let j=0;j<30;j++){ctx.fillStyle=`rgba(225,220,205,${random()*.1})`;ctx.fillRect(x+(y/h%2)*w/2+random()*w,y+random()*h,2,2)}}}
    const t=new THREE.CanvasTexture(canvas);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;return t
  }
  const stoneTex=texture('stone'),woodTex=texture('wood'),paveTex=texture('paving');paveTex.repeat.set(4,3)
  const material=(color,extra={})=>new THREE.MeshStandardMaterial({color,roughness:.88,...extra})
  const plaster=material('#edeae0'), trim=material('#fff9ec'), wood=material('#f0c89c',{map:woodTex}), stone=material('#ffffff',{map:stoneTex}), glass=material('#748a86',{metalness:.25,roughness:.15,envMapIntensity:1.1}), frame=material('#252a29',{metalness:.4}), paving=material('#d0cbbd',{map:paveTex}), grass=material('#778d5a'), foliage=[material('#537347'),material('#718c4f'),material('#9cab63')], pot=material('#d4c9ac')
  const assetUrl = name => new URL('assets/realism/'+name,document.baseURI).href
  let disposed=false, environmentTarget
  const loadedTextures=[]
  function loadMap(name, color, repeat) {
    const result=new THREE.TextureLoader().load(assetUrl(name),undefined,undefined,()=>{})
    if(color)result.colorSpace=THREE.SRGBColorSpace
    result.wrapS=result.wrapT=THREE.RepeatWrapping;result.repeat.set(...repeat);result.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());loadedTextures.push(result);return result
  }
  wood.map=loadMap('rosewood_veneer1_color.jpg',true,[1,1]);wood.normalMap=loadMap('rosewood_veneer1_normal.jpg',false,[1,1]);wood.color.set('#ffffff');wood.normalScale.set(.32,.32)
  stone.map=loadMap('concrete_block_wall_03_color.jpg',true,[1.3,1.3]);stone.normalMap=loadMap('concrete_block_wall_03_normal.jpg',false,[1.3,1.3]);stone.color.set('#ffffff');stone.normalScale.set(.65,.65)
  paving.map=loadMap('rectangular_paving_color.jpg',true,[2.6,2.6]);paving.normalMap=loadMap('rectangular_paving_normal.jpg',false,[2.6,2.6]);paving.color.set('#dedbd2');paving.normalScale.set(.35,.35)
  for(const m of [wood,stone,paving])m.needsUpdate=true
  const pmrem=new THREE.PMREMGenerator(renderer)
  new HDRLoader().load(assetUrl('daylight.hdr'),hdr=>{if(disposed){hdr.dispose();return}environmentTarget=pmrem.fromEquirectangular(hdr);scene.environment=environmentTarget.texture;scene.environmentIntensity=.65;hdr.dispose()},undefined,()=>{})
  function box(w,h,d,x,y,z,mat){const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;group.add(mesh);return mesh}
  function windowFrame(x,y,z,w,h){box(w,h,.06,x,y,z,frame);box(w-.09,h-.09,.065,x,y,z+.035,glass);box(.045,h,.08,x,y,z+.08,frame);box(w,.045,.08,x,y,z+.08,frame)}
  box(8.6,.18,7.1,0,-.18,.2,paving);box(3,.08,5.7,-2.7,-.045,-.4,grass)
  box(5.9,2.2,3.05,0,1.08,-.45,plaster);box(5.45,2.15,2.8,.05,3.22,-.58,plaster)
  box(2.65,2.05,.12,1.62,1.02,1.14,stone);box(1.12,2.03,.12,-1.95,1.02,1.14,plaster)
  box(6.1,.22,3.55,0,2.18,-.22,trim);box(6.25,.2,3.5,0,4.34,-.5,trim)
  box(3.55,.17,1.2,.87,2.35,1.42,trim);box(3.6,.12,1.2,.87,4.12,1.22,wood)
  box(3.75,.24,.16,.87,2.43,2.05,trim);box(.16,.9,.16,-.99,2.85,2.04,trim);box(.16,.9,.16,2.73,2.85,2.04,trim)
  windowFrame(-2.05,1.18,1.24,1.05,1.25);windowFrame(2.05,1.16,1.24,1.3,1.2)
  windowFrame(-2.03,3.24,.91,1.02,1.32);windowFrame(1.15,3.22,.91,2.12,1.48)
  function sideWindow(x,y,z,w,h){box(.06,h,w,x,y,z,frame);box(.07,h-.09,w-.09,x+.035,y,z,glass);box(.08,h,.045,x+.07,y,z,frame);box(.08,.045,w,x+.07,y,z,frame)}
  sideWindow(2.97,1.17,-.5,1.15,1.2);sideWindow(2.8,3.17,-.6,1.25,1.25)
  box(.95,1.62,.09,.15,.85,1.25,wood);box(.035,.38,.04,.48,.82,1.32,frame)
  box(1.15,4.14,.12,-1.05,2.17,1.31,frame)
  for(let i=0;i<20;i++)box(.036,4.12,.07,-1.6+i*.057,2.17,1.4,wood)
  box(3.4,.05,.06,.87,3.12,2.02,frame);for(let i=0;i<19;i++)box(.025,.65,.03,-.8+i*.185,2.82,2.03,frame)
  for(let i=0;i<4;i++)box(2.5,.12,.35,.22,.04+i*.12,2.85-i*.3,stone)
  const plantPositions=[[-2.5,1.8,.85,0],[2.3,1.6,.8,0],[-.5,1.7,.55,2.54],[2,1.7,.55,2.54]]
  for(let i=0;i<10;i++)plantPositions.push([-3.7+random()*2.1,-2+random()*4,.45+random()*.35,0])
  const fallbackPlants=[]
  function plant(x,z,scale=1,y=0){if(y>0||x>-3){const planter=new THREE.Mesh(new THREE.CylinderGeometry(.16*scale,.12*scale,.3*scale,16),pot);planter.position.set(x,y+.15*scale,z);planter.castShadow=true;group.add(planter)}for(let i=0;i<9;i++){const leaf=new THREE.Mesh(new THREE.SphereGeometry(.22*scale,8,6),foliage[i%3]);leaf.scale.set(.7,1.25,.65);leaf.position.set(x+(random()-.5)*.45*scale,y+(.5+random()*.35)*scale,z+(random()-.5)*.45*scale);leaf.castShadow=true;group.add(leaf);fallbackPlants.push(leaf)}}
  plantPositions.forEach(args=>plant(...args))
  new GLTFLoader().load(assetUrl('shrub_02/shrub_02_1k.gltf'),gltf=>{
    if(disposed){gltf.scene.traverse(o=>{o.geometry?.dispose();if(o.material){for(const m of Array.isArray(o.material)?o.material:[o.material]){m.map?.dispose();m.normalMap?.dispose();m.roughnessMap?.dispose();m.dispose()}}});return}
    const source=gltf.scene, bounds=new THREE.Box3().setFromObject(source),size=bounds.getSize(new THREE.Vector3()),center=bounds.getCenter(new THREE.Vector3())
    if(!size.y)return
    fallbackPlants.forEach(leaf=>{group.remove(leaf);leaf.geometry.dispose()})
    for(const [x,z,scale,y] of plantPositions){const holder=new THREE.Group(),clone=source.clone(true),inGarden=y===0&&x<=-3,factor=scale*(inGarden?1.7:1.05)/size.y;clone.position.set(-center.x,-bounds.min.y,-center.z);clone.scale.setScalar(1);holder.scale.setScalar(factor);holder.position.set(x,y+(inGarden?0:.28*scale),z);holder.add(clone);clone.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});group.add(holder)}
  },undefined,()=>{})
  const resize = () => { const { clientWidth:w, clientHeight:h } = host; if (!w || !h) return; renderer.setSize(w,h,false); camera.aspect = w/h; camera.updateProjectionMatrix() }
  const observer = new ResizeObserver(resize); observer.observe(host); resize()
  let animationFrame, visible=false; const draw = () => { if(!visible)return; controls.update(); renderer.render(scene,camera); animationFrame = requestAnimationFrame(draw) }
  const intersection=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible){cancelAnimationFrame(animationFrame);resize();draw()}else cancelAnimationFrame(animationFrame)})
  intersection.observe(host)
  const motion = () => { controls.autoRotate = !reduced.matches }; reduced.addEventListener('change', motion)
  return () => { disposed=true;cancelAnimationFrame(animationFrame); reduced.removeEventListener('change', motion); observer.disconnect(); intersection.disconnect(); controls.dispose(); renderer.domElement.removeEventListener('keydown', keydown); group.traverse(o => { o.geometry?.dispose(); if (o.material) for(const m of Array.isArray(o.material)?o.material:[o.material]){m.map?.dispose();m.normalMap?.dispose();m.roughnessMap?.dispose();m.dispose()} }); [stoneTex,woodTex,paveTex,...loadedTextures].forEach(t=>t.dispose()); environmentTarget?.dispose();pmrem.dispose();renderer.dispose();renderer.domElement.remove() }
}
