import {
  WebGLRenderer,
  Scene,
  PerspectiveCamera,
  InstancedMesh,
  ShaderMaterial,
  Vector3,
  Object3D,
  Matrix4,
  DynamicDrawUsage,
  Color,
  InstancedBufferAttribute,
  Box3,
  Ray,
} from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

// Two leaves represent one calendar week. The second samples the transition
// toward the next week so a single spike never breaks the silhouette.
export function weeklyWeights(counts: number[]) {
  const max = Math.max(1, ...counts)
  return counts.map((n) => Math.sqrt(n / max))
}

const vertexShader = /* glsl */ `
  varying vec3 vNormal, vView, vLocal, vObject;
  varying float measure;
  attribute float heat;
  varying float marked;
  uniform float selectedWeek;
  void main(){
    mat3 transform = mat3(instanceMatrix);
    vec3 normalCorrected = normal / vec3(dot(transform[0],transform[0]),dot(transform[1],transform[1]),dot(transform[2],transform[2]));
    vNormal = normalMatrix * transform * normalCorrected;
    vec4 worldPos = instanceMatrix * vec4(position,1.);
    vec4 cameraPos = modelViewMatrix * worldPos;
    vView = -cameraPos.xyz;
    vObject = worldPos.xyz;
    vLocal = position;
    measure = heat;
    marked = 1. - step(.1,abs(floor(float(gl_InstanceID)*.5)-selectedWeek));
    gl_Position = projectionMatrix * cameraPos;
  }
`

const fragmentShader = /* glsl */ `
  varying vec3 vNormal, vView, vLocal, vObject;
  varying float measure;
  uniform vec3 dye;
  varying float marked;

  void main(){
    vec3 N = normalize(vNormal);
    vec3 V = normalize(vView);
    vec3 L = normalize(vec3(-.52,.84,.56));
    float rim = max(abs(vLocal.x),abs(vLocal.y))*2.;
    float farEdge = smoothstep(.97,1.,rim);
    float inner = smoothstep(.35,1.,rim);
    float ambient = .52 + .48 * N.y;
    float light = max(dot(L,N),0.);
    float exposure = mix(.35,1.,smoothstep(.22,1.24,length(vObject.xy)));
    float occlusion = mix(.04,1.,pow(smoothstep(.54,1.,rim),1.6)) * exposure;
    float fresnel = pow(1.-max(0., dot(N,V)),3.);
    float shine = pow(max(dot(normalize(L+V),N),0.),40.);
    float edge = smoothstep(.43,.5,abs(vLocal.z)) * farEdge;
    float sun = (.12 + ambient*.69 + light*.45) * (.09+.95*occlusion);
    vec3 color = dye * (.87+measure*.13) * sun;
    color += vec3(.16,.018,.002) * inner * inner * (.6+ambient*.4);
    color += vec3(.92,.79,.63) * (shine*.41 + fresnel*.13 + edge*.1) * (.2+.8*occlusion);
    color += vec3(.015,.002,.0008);
    gl_FragColor=vec4(mix(color,color*vec3(.052,.07,.17)+vec3(.005,.006,.006),marked),1.);
    #include <colorspace_fragment>
  }
`

export function createSculpture(canvas: HTMLCanvasElement, totals: number[]) {
  const weights = weeklyWeights(totals)
  const N = weights.length * 2
  if (!N) throw Error('No contribution history')
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' })
  const scene = new Scene()
  const camera = new PerspectiveCamera(31, 1, 0.1, 20)
  camera.position.set(0, 0, 5.65)
  const geometry = new RoundedBoxGeometry(1, 1, 1, 2, 0.042)
  const material = new ShaderMaterial({
    vertexShader,
    fragmentShader,
    uniforms: { dye: { value: new Color('#ff4409') }, selectedWeek: { value: -1 } },
  })
  const mesh = new InstancedMesh(geometry, material, N)
  const heats = Float32Array.from({ length: N }, (_, i) => {
    const week = Math.floor(i / 2)
    return i % 2 ? (weights[week] + weights[(week + 1) % weights.length]) / 2 : weights[week]
  })
  geometry.setAttribute('heat', new InstancedBufferAttribute(heats, 1))
  mesh.instanceMatrix.setUsage(DynamicDrawUsage)
  mesh.frustumCulled = false
  scene.add(mesh)
  const dummy = new Object3D()
  const x = new Vector3(),
    y = new Vector3(),
    z = new Vector3(),
    basis = new Matrix4()
  let canvasWidth = 0,
    canvasHeight = 0
  function resize(width: number, height: number, dpr: number) {
    const w = Math.max(1, Math.round(width * dpr)),
      h = Math.max(1, Math.round(height * dpr))
    if (w === canvasWidth && h === canvasHeight) return
    canvasWidth = w
    canvasHeight = h
    camera.aspect = w / h
    camera.position.z = Math.max(5.65, 6.35 / camera.aspect)
    camera.updateProjectionMatrix()
    renderer.setSize(w, h, false)
  }
  const radial = new Vector3(),
    corner = new Vector3(),
    matrix = new Matrix4()
  // Frame all eight corners of every leaf in camera space. Keep headroom for
  // rounded edges, perspective changes and unusually busy contribution weeks.
  function frameArtwork() {
    mesh.updateMatrix()
    let minX = Infinity,
      minY = Infinity,
      maxX = -Infinity,
      maxY = -Infinity
    const slope = Math.tan((camera.fov * Math.PI) / 360)
    for (let i = 0; i < N; i++) {
      mesh.getMatrixAt(i, matrix)
      matrix.premultiply(mesh.matrix)
      for (let j = 0; j < 8; j++) {
        corner.set((j & 1) - 0.5, ((j >> 1) & 1) - 0.5, ((j >> 2) & 1) - 0.5).applyMatrix4(matrix)
        const h = slope * (camera.position.z - corner.z)
        const px = corner.x / (camera.aspect * h),
          py = corner.y / h
        minX = Math.min(px, minX)
        maxX = Math.max(px, maxX)
        minY = Math.min(py, minY)
        maxY = Math.max(py, maxY)
      }
    }
    camera.zoom = Math.min(1.9 / (maxX - minX), 1.86 / (maxY - minY), 1.15)
    camera.updateProjectionMatrix()
    camera.projectionMatrix.elements[8] = (camera.zoom * (maxX + minX)) / 2
    camera.projectionMatrix.elements[9] = (camera.zoom * (maxY + minY)) / 2
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
  }
  const { cos, sin, PI } = Math
  function draw(time: number, pointerX = 0, pointerY = 0, form = 0) {
    const t = time * 0.28
    const wave = Math.max(0, 1 - Math.abs(form - 1))
    const fan = Math.max(0, form - 1)
    for (let i = 0; i < N; i++) {
      const a = (i / N) * PI * 2
      const heat = heats[i]
      const r = 1.04 + 0.043 * cos(a * 3 + t) + 0.04 * heat - 0.09 * wave
      const k = 0.5 * a + 0.43 + 0.38 * sin(2 * a - t) + t * 0.48 + wave * (a + 0.45) + fan * (a * 0.5 - 0.5)
      const h = 0.26 * sin(a * 2 + t * 0.73) + wave * 0.15 * sin(a * 3 + t) + fan * 0.09 * cos(4 * a - t)
      dummy.position.set(r * cos(a), r * sin(a), h)
      radial.set(cos(a), sin(a), 0)
      z.set(
        -sin(a),
        cos(a),
        0.49 * cos(a * 2 + t * 0.73) + wave * 0.34 * cos(a * 3 + t) - fan * 0.3 * sin(4 * a - t),
      ).normalize()
      x.copy(radial).applyAxisAngle(z, k)
      y.crossVectors(z, x)
      dummy.quaternion.setFromRotationMatrix(basis.makeBasis(x, y, z))
      const length = 0.99 + 0.15 * heat + 0.067 * sin(3 * a + t) - 0.28 * wave
      const width = 0.45 + 0.06 * heat + 0.07 * sin(a * 2 - t) + 0.23 * wave + 0.22 * fan
      dummy.scale.set(length, width, 0.023)
      dummy.updateMatrix()
      mesh.setMatrixAt(i, dummy.matrix)
    }
    mesh.rotation.set(
      -0.72 + 0.1 * sin(0.64 * t) + 0.22 * pointerY + wave * 0.18,
      0.12 + 0.15 * cos(0.51 * t) + 0.32 * pointerX,
      0.43 - 0.12 * sin(0.35 * t),
    )
    mesh.instanceMatrix.needsUpdate = true
    frameArtwork()
    renderer.render(scene, camera)
  }
  // Intersect the oriented bounds of each leaf, not its hundreds of triangles.
  // Keep the nearest visible face so the tooltip follows the actual surface.
  const unit = new Box3(new Vector3(-0.5, -0.5, -0.5), new Vector3(0.5, 0.5, 0.5))
  const ray = new Ray(),
    local = new Ray(),
    hit = new Vector3(),
    inverse = new Matrix4()
  function pick(u: number, v: number) {
    ray.origin.copy(camera.position)
    ray.direction.set(u, -v, 0.5).unproject(camera).sub(camera.position).normalize()
    let closest = Infinity,
      index = -1
    for (let i = 0; i < N; i++) {
      mesh.getMatrixAt(i, matrix)
      matrix.premultiply(mesh.matrixWorld)
      local.copy(ray).applyMatrix4(inverse.copy(matrix).invert())
      if (!local.intersectBox(unit, hit)) continue
      const distance = hit.applyMatrix4(matrix).distanceToSquared(ray.origin)
      if (distance < closest) {
        closest = distance
        index = i
      }
    }
    return Math.floor(index / 2)
  }
  function highlight(week: number) {
    if (material.uniforms.selectedWeek.value === week) return
    material.uniforms.selectedWeek.value = week
    renderer.render(scene, camera)
  }
  return {
    draw,
    resize,
    pick,
    highlight,
    dispose() {
      mesh.dispose()
      geometry.dispose()
      material.dispose()
      renderer.dispose()
    },
  }
}
