// vertex.glsl — The Core
// Displaces a base geometry (icosahedron / torus knot / sphere) with layered
// fbm noise to create a living, breathing metallic organism. A mouse-driven
// attractor bulges the surface toward the cursor for tactile interaction.

uniform float uTime;
uniform float uMorph;        // 0..1 drives frequency / amplitude of the noise field
uniform float uAmpBoost;     // scroll-driven intensity multiplier
uniform vec3  uMouse;        // world-space mouse ray point
uniform float uMouseStrength;

varying vec3 vNormal;
varying vec3 vViewPosition;
varying float vDisplacement;
varying vec3 vWorldPos;

#include noise.glsl

void main(){
  vec3 pos = position;
  vec3 n = normalize(normal);

  float freq = mix(1.4, 3.2, uMorph);
  float amp  = mix(0.16, 0.34, uMorph) * uAmpBoost;

  float n1 = fbm(pos * freq + uTime * 0.15, 4);
  float n2 = fbm(pos * freq * 2.1 - uTime * 0.1, 3);
  float displacement = n1 * 0.7 + n2 * 0.3;

  // Cursor attraction — bulge the surface toward the mouse point
  float distToMouse = distance(pos, uMouse);
  float pull = smoothstep(1.4, 0.0, distToMouse) * uMouseStrength;
  displacement += pull * 0.55;

  vec3 displaced = pos + n * displacement * amp;

  vDisplacement = displacement;
  vNormal = normalMatrix * n;

  vec4 mvPosition = modelViewMatrix * vec4(displaced, 1.0);
  vViewPosition = -mvPosition.xyz;
  vWorldPos = (modelMatrix * vec4(displaced, 1.0)).xyz;

  gl_Position = projectionMatrix * mvPosition;
}
