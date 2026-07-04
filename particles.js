// particles.js — ambient dust field drifting through the scene.
// Cheap additive point-sprites driven by a compact inline shader so no
// extra network request is needed for a tiny amount of GLSL.

import * as THREE from 'three';
import { makeRandom } from './utils.js';

const VERT = /* glsl */ `
  uniform float uTime;
  uniform float uSize;
  uniform float uPixelRatio;
  attribute float aSeed;
  attribute float aSpeed;
  varying float vSeed;
  void main(){
    vSeed = aSeed;
    vec3 p = position;
    p.y += sin(uTime * aSpeed + aSeed * 6.2831) * 0.35;
    p.x += cos(uTime * aSpeed * 0.6 + aSeed * 6.2831) * 0.25;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    float depthFade = clamp(1.0 - (-mv.z / 14.0), 0.15, 1.0);
    gl_PointSize = uSize * uPixelRatio * depthFade * (0.6 + aSeed * 0.8);
  }
`;

const FRAG = /* glsl */ `
  varying float vSeed;
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  void main(){
    vec2 uv = gl_PointCoord - 0.5;
    float d = length(uv);
    float alpha = smoothstep(0.5, 0.0, d);
    vec3 color = mix(uColorA, uColorB, vSeed);
    gl_FragColor = vec4(color, alpha * 0.65);
  }
`;

export class ParticleField {
  constructor(scene, count = 900) {
    this.scene = scene;
    this.count = count;
    const rand = makeRandom(42);

    const positions = new Float32Array(count * 3);
    const seeds = new Float32Array(count);
    const speeds = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      const radius = 4 + rand() * 10;
      const theta = rand() * Math.PI * 2;
      const y = (rand() - 0.5) * 10;
      positions[i * 3] = Math.cos(theta) * radius;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = Math.sin(theta) * radius - 3;
      seeds[i] = rand();
      speeds[i] = 0.15 + rand() * 0.4;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));
    geometry.setAttribute('aSpeed', new THREE.BufferAttribute(speeds, 1));

    this.material = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uSize: { value: 22 },
        uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
        uColorA: { value: new THREE.Color('#c9a876') },
        uColorB: { value: new THREE.Color('#bfe3f0') },
      },
      vertexShader: VERT,
      fragmentShader: FRAG,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    this.points = new THREE.Points(geometry, this.material);
    this.scene.add(this.points);
  }

  update(time) {
    this.material.uniforms.uTime.value = time;
  }

  setVisible(v) {
    this.points.visible = v;
  }

  dispose() {
    this.points.geometry.dispose();
    this.material.dispose();
  }
}
