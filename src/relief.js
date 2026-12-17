import * as THREE from 'three'

export function createDepthGeometry(pixels, width, height) {
  const geometry = new THREE.PlaneGeometry(12, 8, 320, 216)
  const positions = geometry.attributes.position, uvs = geometry.attributes.uv
  for (let i = 0; i < positions.count; i++) {
    const x = Math.min(width - 1, Math.round(uvs.getX(i) * (width - 1)))
    const y = Math.min(height - 1, Math.round((1 - uvs.getY(i)) * (height - 1)))
    positions.setZ(i, pixels[(y * width + x) * 4] / 255 * 1.3)
  }
  return geometry
}

export function mountRelief(host) {
  let renderer
  try { renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true }) } catch { return () => {} }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5))
  renderer.outputColorSpace = THREE.SRGBColorSpace
  const scene = new THREE.Scene()
  const camera = new THREE.OrthographicCamera(-6, 6, 4, -4, .1, 50)
  let stopped = false, ready = false, offsetX = 0, offsetY = 0, centerX = 0
  let geometry, material, photo
  const draw = () => {
    if (!ready || stopped) return
    camera.position.set(centerX + offsetX, offsetY, 10)
    camera.lookAt(centerX, 0, 0)
    renderer.render(scene, camera)
  }
  const resize = () => {
    const { clientWidth: width, clientHeight: height } = host
    if (!width || !height) return
    const aspect = width / height, viewHeight = Math.min(8, 12 / aspect), viewWidth = viewHeight * aspect
    centerX = (12 - viewWidth) / 2
    Object.assign(camera, { left: -viewWidth / 2, right: viewWidth / 2, top: viewHeight / 2, bottom: -viewHeight / 2 })
    camera.updateProjectionMatrix(); renderer.setSize(width, height, false); draw()
  }
  const observer = new ResizeObserver(resize); observer.observe(host)
  const depth = new Image()
  depth.onload = () => {
    if (stopped) return
    const canvas = document.createElement('canvas'); canvas.width = depth.width; canvas.height = depth.height
    const context = canvas.getContext('2d', { willReadFrequently: true }); context.drawImage(depth, 0, 0)
    const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data
    geometry = createDepthGeometry(pixels, canvas.width, canvas.height)
    // shortcut: one photo cannot reveal hidden surfaces; use a multi-view model for full orbit.
    photo = new THREE.TextureLoader().load(new URL('home.jpg', document.baseURI).href, () => {
      if (stopped) return
      ready = true; host.append(renderer.domElement); resize()
    }, undefined, () => {})
    photo.colorSpace = THREE.SRGBColorSpace
    material = new THREE.MeshBasicMaterial({ map: photo, toneMapped: false })
    scene.add(new THREE.Mesh(geometry, material))
  }
  depth.src = new URL('assets/realism/house-depth.png', document.baseURI).href
  const canvas = renderer.domElement
  canvas.tabIndex = 0
  canvas.setAttribute('aria-label', 'Interactive 3D photo of the home. Drag or use arrow keys to change the viewpoint slightly.')
  let drag
  const down = event => { drag = [event.clientX, event.clientY, offsetX, offsetY]; canvas.setPointerCapture(event.pointerId) }
  const move = event => {
    if (!drag) return
    offsetX = THREE.MathUtils.clamp(drag[2] - (event.clientX - drag[0]) / 300, -.55, .55)
    offsetY = THREE.MathUtils.clamp(drag[3] + (event.clientY - drag[1]) / 300, -.3, .3); draw()
  }
  const up = () => { drag = null }
  const key = event => {
    const delta = { ArrowLeft: [-.12, 0], ArrowRight: [.12, 0], ArrowUp: [0, .1], ArrowDown: [0, -.1] }[event.key]
    if (!delta) return
    event.preventDefault(); offsetX = THREE.MathUtils.clamp(offsetX + delta[0], -.55, .55); offsetY = THREE.MathUtils.clamp(offsetY + delta[1], -.3, .3); draw()
  }
  canvas.addEventListener('pointerdown', down); canvas.addEventListener('pointermove', move)
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up); canvas.addEventListener('keydown', key)
  resize()
  return () => {
    stopped = true; depth.onload = null; observer.disconnect()
    canvas.removeEventListener('pointerdown', down); canvas.removeEventListener('pointermove', move)
    canvas.removeEventListener('pointerup', up); canvas.removeEventListener('pointercancel', up); canvas.removeEventListener('keydown', key)
    geometry?.dispose(); material?.dispose(); photo?.dispose(); renderer.dispose(); canvas.remove()
  }
}
