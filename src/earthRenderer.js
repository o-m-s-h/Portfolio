// Cast parallel rays at a unit sphere, then rotate their intersections into
// Earth coordinates. The sun stays fixed while the surface and clouds move.
const vertex = `#version 300 es
  out vec2 point;
  void main() {
    vec2 corner = vec2(gl_VertexID == 1 ? 3. : -1., gl_VertexID == 2 ? 3. : -1.);
    point = corner * 1.21;
    gl_Position = vec4(corner, 0., 1.);
  }`

const fragment = `#version 300 es
  precision highp float;
  in vec2 point;
  uniform vec3 angles;
  uniform bool atmosphere;
  uniform sampler2D surface;
  uniform sampler2D night;
  uniform sampler2D clouds;
  out vec4 pixel;
  const float pi = 3.14159265;

  mat2 rotation(float angle) {
    float c = cos(angle), s = sin(angle);
    return mat2(c, s, -s, c);
  }

  vec2 coordinates(vec3 normal) {
    normal.xy = rotation(-.19) * normal.xy;
    normal.yz = rotation(-angles.y) * normal.yz;
    float lon = atan(normal.x, normal.z) + angles.x;
    float lat = asin(clamp(normal.y, -1., 1.));
    return vec2(.5 + lon / (2. * pi), .5 - lat / pi);
  }

  void main() {
    float r = length(point);
    float aa = fwidth(r);
    vec3 sun = normalize(vec3(-.84, .56, .34));
    float litEdge = smoothstep(-.66, .94, dot(point, sun.xy));
    float edge = atmosphere ? 1. + aa : 1.;
    float halo = 0.;
    if (atmosphere) {
      float outside = max(0., r - 1.);
      halo = (.25 * exp(-98. * outside) + .09 * exp(-22. * outside)) * (.14 + litEdge);
    }
    if (r >= edge) {
      pixel = atmosphere ? vec4(.22, .51, .48, halo) : vec4(0.);
      return;
    }

    vec3 normal = vec3(point, sqrt(max(0., 1. - r * r)));
    float light = dot(sun, normal);
    float daylight = smoothstep(-.18, .23, light);
    float diffuse = sqrt(max(0., light));
    vec2 uv = coordinates(normal);
    vec3 ground = texture(surface, uv).rgb;
    vec3 lights = texture(night, uv).rgb;
    float sea = smoothstep(.01, .105, ground.b - ground.r);
    vec3 water = vec3(.018, .15, .21) + ground * vec3(.24, .52, .48);
    water.g += ground.b * .14;
    ground = mix(ground * vec3(1.12, 1.02, .79), water, sea);

    // Sample the cloud shell at a slightly greater radius for limb parallax.
    vec3 shell = vec3(point, sqrt(max(0., 1.009 - r * r)));
    vec2 weather = coordinates(normalize(shell)) + vec2(angles.z, 0.);
    float density = texture(clouds, weather).r;
    float polar = smoothstep(.11, .32, min(uv.y, 1. - uv.y));
    float cover = pow(density, 2.1) * mix(.2, 1., polar);
    float shadow = texture(clouds, weather + vec2(-.0013, -.001)).r;
    float glint = pow(max(0., dot(normal, normalize(sun + vec3(0., 0., 1.)))), 52.);
    ground *= 1. - .29 * shadow * polar;
    ground += vec3(.65, .6, .47) * glint * sea;
    vec3 day = mix(ground, vec3(1., .97, .88), cover * .91) * (.24 + .85 * diffuse);
    vec3 dark = lights * vec3(1.18, .96, .69) * (1. - .45 * cover);
    dark += vec3(1., .69, .32) * smoothstep(.10, .65, lights.r) * .89;
    dark += vec3(.008, .048, .055) + .023 * cover;
    vec3 color = mix(dark, day, daylight);
    float rim = atmosphere ? 1. - normal.z : 0.;
    color += vec3(.03, .13, .14) * daylight * (.24 + rim * rim);
    color = mix(color, vec3(.49, .8, .77), pow(rim, 3.2) * (.15 + .6 * litEdge));
    color += vec3(.99, .94, .8) * pow(rim, 12.) * (.1 + .55 * litEdge);
    float alpha = mix(1., halo, smoothstep(1. - aa, edge, r));
    pixel = vec4(color, alpha);
  }`

export async function loadMaps() {
  return Promise.all(['surface', 'night', 'clouds'].map(async name => {
    const image = new Image()
    image.src = './earth/' + name + '.webp'
    await image.decode()
    return image
  }))
}

export function createEarth(canvas, maps) {
  const gl = canvas.getContext('webgl2', { antialias: false, depth: false, premultipliedAlpha: false })
  if (!gl) return null
  const program = gl.createProgram()
  function attach(type, source) {
    const shader = gl.createShader(type)
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
    gl.deleteShader(shader)
  }
  attach(gl.VERTEX_SHADER, vertex)
  attach(gl.FRAGMENT_SHADER, fragment)
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program)
    return null
  }
  gl.useProgram(program)
  const angles = gl.getUniformLocation(program, 'angles')
  const atmosphere = gl.getUniformLocation(program, 'atmosphere')
  const textures = ['surface', 'night', 'clouds'].map((name, index) => {
    const texture = gl.createTexture()
    gl.activeTexture(gl.TEXTURE0 + index)
    gl.bindTexture(gl.TEXTURE_2D, texture)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, maps[index])
    gl.generateMipmap(gl.TEXTURE_2D)
    gl.uniform1i(gl.getUniformLocation(program, name), index)
    return texture
  })
  return {
    draw({ longitude, latitude, drift }, showAtmosphere) {
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.uniform3f(angles, longitude, latitude, drift)
      gl.uniform1i(atmosphere, showAtmosphere)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    },
    dispose() {
      textures.forEach(texture => gl.deleteTexture(texture))
      gl.deleteProgram(program)
    },
  }
}
