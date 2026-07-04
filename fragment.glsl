// fragment.glsl — The Core
// Metallic graphite base with a champagne key light and a cold ice-blue
// fresnel rim that pulses — "warm craftsmanship meets cold intelligence".

uniform float uTime;
uniform vec3  uColorBase;
uniform vec3  uColorWarm;
uniform vec3  uColorCold;
uniform float uGlowIntensity;

varying vec3 vNormal;
varying vec3 vViewPosition;
varying float vDisplacement;
varying vec3 vWorldPos;

#include common.glsl

void main(){
  vec3 normal = normalize(vNormal);
  vec3 viewDir = normalize(vViewPosition);

  float fres = fresnel(viewDir, normal, 2.2);

  vec3 lightDirA = normalize(vec3(0.6, 0.8, 0.9));
  vec3 lightDirB = normalize(vec3(-0.7, -0.3, 0.5));

  vec3 key = keyLight(normal, lightDirA, uColorWarm, 1.1);
  vec3 fill = keyLight(normal, lightDirB, uColorCold, 0.5);

  float pulse = 0.5 + 0.5 * sin(uTime * 0.6 + vWorldPos.y * 2.0);

  vec3 base = uColorBase + vDisplacement * 0.4 * uColorWarm;
  vec3 color = base + key + fill;

  vec3 rim = mix(uColorWarm, uColorCold, pulse) * fres * uGlowIntensity;
  color += rim;

  // subtle specular hotspot
  vec3 halfDir = normalize(lightDirA + viewDir);
  float spec = pow(max(dot(normal, halfDir), 0.0), 48.0);
  color += spec * uColorCold * 0.6;

  color = tonemapACES(color * 1.15);

  gl_FragColor = vec4(color, 1.0);
}
