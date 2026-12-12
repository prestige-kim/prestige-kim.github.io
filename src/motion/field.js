import vertex from './field.vert?raw'
import fragment from './field.frag?raw'

function points(count) {
  let state = 528
  const random = () => (state = (Math.imul(1664525, state) + 1013904223) >>> 0) / 4294967296
  return Float32Array.from({ length: count * 4 }, random)
}

function link(gl, vertex, fragment) {
  const program = gl.createProgram()
  for (const [type, code] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ]) {
    const shader = gl.createShader(type)
    gl.shaderSource(shader, code)
    gl.compileShader(shader)
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader))
    gl.attachShader(program, shader)
    gl.deleteShader(shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program))
  return program
}

// Sample a mip pyramid to scatter light over a few different radii.
function bloomPass(gl) {
  const post = link(
    gl,
    `#version 300 es
    out vec2 uv;
    void main() {
      uv = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
      gl_Position = vec4(uv*2.-1.,0.,1.);
    }`,
    `#version 300 es
    precision highp float;
    uniform sampler2D frame;
    in vec2 uv;
    out vec4 color;
    void main() {
      vec3 crisp = textureLod(frame,uv,0.).rgb;
      vec3 blur = textureLod(frame,uv,2.6).rgb*.54
        + textureLod(frame,uv,4.8).rgb*.52
        + textureLod(frame,uv,6.6).rgb*.42;
      color = vec4(crisp + blur * vec3(.65,.76,1.12), 1.);
    }`,
  )
  const texture = gl.createTexture()
  const fbo = gl.createFramebuffer()
  gl.bindTexture(gl.TEXTURE_2D, texture)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
  return {
    resize(width, height) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, width, height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null)
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0)
    },
    start() {
      gl.enable(gl.BLEND)
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo)
    },
    finish() {
      gl.disable(gl.BLEND)
      gl.bindFramebuffer(gl.FRAMEBUFFER, null)
      gl.useProgram(post)
      gl.generateMipmap(gl.TEXTURE_2D)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    },
  }
}

export function createField(canvas) {
  const gl = canvas.getContext('webgl2', {
    alpha: false,
    antialias: false,
    depth: false,
    powerPreference: 'low-power',
  })
  if (!gl) return
  const bloom = bloomPass(gl)
  const program = link(gl, vertex, fragment)
  gl.useProgram(program)
  const uniforms = Object.fromEntries(
    ['clock', 'density', 'ratio', 'extent', 'pointer', 'sceneA', 'sceneB', 'mixAmount'].map((key) => [
      key,
      gl.getUniformLocation(program, key),
    ]),
  )
  const count = matchMedia('(max-width: 700px)').matches ? 124000 : 240000
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, points(count), gl.STATIC_DRAW)
  const seed = gl.getAttribLocation(program, 'seed')
  gl.enableVertexAttribArray(seed)
  gl.vertexAttribPointer(seed, 4, gl.FLOAT, false, 0, 0)
  gl.enable(gl.BLEND)
  gl.blendFunc(gl.ONE, gl.ONE)
  gl.clearColor(0, 0, 0, 1)
  function resize() {
    const dpr = Math.min(2, Math.max(1.4, window.devicePixelRatio), 1550 / canvas.clientWidth)
    canvas.width = Math.round(canvas.clientWidth * dpr)
    canvas.height = Math.round(canvas.clientHeight * dpr)
    gl.viewport(0, 0, canvas.width, canvas.height)
    bloom.resize(canvas.width, canvas.height)
    gl.useProgram(program)
    const ratio = canvas.width / canvas.height
    const extent = Math.min(1.01, ratio * 0.87)
    gl.uniform1f(uniforms.ratio, ratio)
    gl.uniform1f(uniforms.extent, extent)
    gl.uniform1f(uniforms.density, (canvas.height * extent) / (count === 124000 ? 420 : 580))
  }
  resize()
  return {
    resize,
    draw({ time, from, to, amount, x = 0, y = 0 }) {
      gl.useProgram(program)
      bloom.start()
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.uniform1f(uniforms.clock, time)
      gl.uniform1i(uniforms.sceneA, from)
      gl.uniform1i(uniforms.sceneB, to)
      gl.uniform1f(uniforms.mixAmount, amount)
      gl.uniform2f(uniforms.pointer, x, y)
      gl.drawArrays(gl.POINTS, 0, count)
      bloom.finish()
    },
  }
}
