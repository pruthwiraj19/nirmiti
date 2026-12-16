import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'

export function mountHouse(host) {
  let renderer
  try { renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true }) } catch { return () => {} }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5))
  renderer.setClearColor(0, 0)
  renderer.outputColorSpace = THREE.SRGBColorSpace
  host.append(renderer.domElement)
  renderer.domElement.tabIndex = 0
  renderer.domElement.setAttribute('aria-label', 'Three dimensional model of a home. Use left and right arrow keys to rotate.')
  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(35, 1, .1, 100)
  camera.position.set(8, 6, 9)
  const controls = new OrbitControls(camera, renderer.domElement)
  controls.enablePan = false; controls.enableZoom = false; controls.enableDamping = true
  controls.target.set(0, 1.1, 0); controls.minPolarAngle = .8; controls.maxPolarAngle = 1.5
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
  controls.autoRotate = !reduced.matches; controls.autoRotateSpeed = .55
  scene.add(new THREE.HemisphereLight(0xfff5dd, 0x6c7457, 2.3))
  const light = new THREE.DirectionalLight(0xffe2b8, 2.2); light.position.set(-4, 9, 5); scene.add(light)
  const group = new THREE.Group(); scene.add(group)
  const material = color => new THREE.MeshStandardMaterial({ color, roughness: .9 })
  const plaster = material('#eee1c4'), clay = material('#b65334'), wood = material('#70513c'), glass = material('#597b75'), ground = material('#ddd0ae'), green = material('#5d7556')
  function box(w,h,d,x,y,z,mat) { const mesh = new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat); mesh.position.set(x,y,z); group.add(mesh) }
  box(5,.18,4,0,0,0,ground); box(3.2,2.1,2.5,0,1.13,0,plaster)
  box(3.55,.18,2.8,0,2.25,0,clay); box(1.8,1.35,1.7,-.5,3,0,plaster)
  box(2.1,.16,2,-.5,3.72,0,clay); box(.65,1.2,.06,1, .72,1.28,wood)
  box(.75,.85,.06,-.55,1.35,1.28,glass); box(.8,.65,.06,-.5,3.05,.87,glass)
  box(.08,.9,.08,-.55,1.35,1.31,plaster); box(.86,.08,.08,-.55,1.35,1.31,plaster)
  box(.08,.7,.08,-.5,3.05,.9,plaster); box(.08,1.9,.08,1.35,1,1.72,wood)
  box(1.3,.12,.7,.75,1.95,1.6,wood); box(.65,.4,.55,-1.9,.28,1.2,clay)
  const tree = new THREE.Mesh(new THREE.SphereGeometry(.5, 12, 10), green); tree.position.set(-1.9,1,1.2); group.add(tree)
  const resize = () => { const { clientWidth:w, clientHeight:h } = host; if (!w || !h) return; renderer.setSize(w,h,false); camera.aspect = w/h; camera.updateProjectionMatrix() }
  const observer = new ResizeObserver(resize); observer.observe(host); resize()
  let frame; const draw = () => { controls.update(); renderer.render(scene,camera); frame = requestAnimationFrame(draw) }; draw()
  const motion = () => { controls.autoRotate = !reduced.matches }; reduced.addEventListener('change', motion)
  return () => { cancelAnimationFrame(frame); reduced.removeEventListener('change', motion); observer.disconnect(); controls.dispose(); renderer.domElement.removeEventListener('keydown', keydown); group.traverse(o => { o.geometry?.dispose(); if (o.material) o.material.dispose() }); renderer.dispose(); renderer.domElement.remove() }
}
