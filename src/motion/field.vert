#version 300 es
precision highp float;

uniform float clock;
uniform float mixAmount;
uniform float density;
uniform float ratio;
uniform float extent;
uniform vec2 pointer;
uniform int sceneA;
uniform int sceneB;
in vec4 seed;
out vec3 ink;

const float TAU = 6.28318530718;
mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c,s,-s,c); }

// A closed, twisting sheet threaded with independently moving strands.
vec3 current(float u, float v, float time) {
  float t = time * .26;
  float r = .565+.23*cos(3.*u+t*.6);
  float twist = u*3. + t;
  float s = u*2.+t*.28;
  vec3 p = vec3(r*cos(s),r*sin(s),.32*sin(3.*u+t*.6));
  float width = .198+.052*sin(5.*u+t);
  float layer = sin(v*5.5 + u*4.+t)*.43+v;
  p.xy += (vec2(cos(s+twist*.6),sin(s+twist*.6))*.42+vec2(cos(s),sin(s))*.75)*layer*width;
  p.z += .13*sin(v*3.5+u*4.+t);
  p.xz *= rot(.23*sin(t*.57)+.33);
  p.yz *= rot(-.45 + .21*cos(t*.53));
  p.xy *= rot(-.62);
  p.y *= .86;
  return p;
}

vec3 wave(float u, float v, float time) {
  float x = u/3.141593-1.;
  float y = sin(5.1*x+time*.42+v*2.)*.22+cos(x*2.9-time*.24+v*1.32)*.16;
  vec3 p = vec3(x*1.23, y+.25*v, cos(4.*x+v*3.+time*.36)*.35);
  p.y += .12*sin(8.*x+v*4.-time*.24);
  p.xy *= rot(-.27);
  return p;
}

vec3 orbit(float u, float v, float time) {
  float b = v*1.56;
  float r = .71+.056*cos(4.*u+5.*b+time*.54)+.08*sin(6.*b+3.*u+time*.27);
  vec3 p = vec3(cos(b)*cos(u),sin(b),cos(b)*sin(u))*r;
  p.xz *= rot(time*.15+.92*cos(3.*b+time*.13));
  p.yz *= rot(.54);
  p.xy *= rot(.45);
  return p;
}

vec3 shape(int scene,float u,float v) {
  if(scene==0) return current(u,v,clock>24.?clock-48.:clock);
  if(scene==1) return wave(u,v,clock)*.86;
  return orbit(u,v,clock);
}

void main(){
  float lane = seed.y * 2. - 1.;
  float phase = TAU*clock/48.;
  float u = fract(seed.x + clock/48. + sin(seed.y*12.)*.011)*TAU;
  float w = seed.w;
  float v = mix(lane, floor(lane*44.+.5)/44., .976);
  v += .021*sin(10.*u+v*7.-phase*3.)+.027*sin(12.*lane+u*4.+phase*5.);

  vec3 p = shape(sceneA,u,v);
  if(mixAmount>0.) p=mix(p,shape(sceneB,u,v),mixAmount);
  float spread = pow(seed.z,6.)*.135 + pow(seed.z,28.)*.78 + .001;
  spread += sin(mixAmount*3.14159) * .12;
  p += spread * vec3(cos(w*115.),sin(w*138.41),cos(w*934.));
  p.xz *= rot(-pointer.x*.17);
  p.yz *= rot(-pointer.y*.17);
  float perspective = 1. / (1. - p.z*.24);
  vec2 pos = p.xy * perspective * extent;
  gl_Position=vec4(pos.x/ratio,pos.y,0.,1.);

  float pulse = .5+.5*cos(u*3.-phase*4.+v*3.);
  float light = .5+.5*sin(u*2.+v*2.5+phase*2.);
  float focus = smoothstep(-.60,.58,p.z);
  float shimmer=pow(.5+.5*sin(556.*w+phase*10.),7.);
  float size = (.58+.62*w+.6*pow(w,14.))*(.91+.22*focus);
  gl_PointSize=max(1.25,density*size*1.12);
  vec3 base = mix(vec3(.083,.108,.94),vec3(.063,.40,1.),light);
  base = mix(base,vec3(.66,.88,1.),pulse*focus*.87);
  float strength = (.125+pow(w,5.)*.59+shimmer*.24)*(.69+focus*.77);
  strength *= (.72+.52*pulse)*(.53+.47*pow(.5+.5*cos(v*39.+u*1.2),2.));
  strength *= 1.-.62*smoothstep(.028,.82,spread);
  ink = base*strength*1.27;
}
