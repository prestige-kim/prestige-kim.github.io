#version 300 es
precision highp float;
in vec3 ink;
out vec4 color;
void main(){
  vec2 d = gl_PointCoord*2.-1.;
  color = vec4(ink*(1.-smoothstep(.10,1.,dot(d,d))),1.);
}
