// postprocessing.js — cinematic composite pass: bloom for the Core's glow,
// then a single custom shader pass adding film grain, vignette and a hint
// of chromatic aberration so the render never looks like a flat WebGL demo.

import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';

const GradeShader = {
  uniforms: {
    tDiffuse: { value: null },
    uTime: { value: 0 },
    uGrainAmount: { value: 0.045 },
    uVignette: { value: 0.55 },
    uAberration: { value: 0.0016 },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main(){
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform float uTime;
    uniform float uGrainAmount;
    uniform float uVignette;
    uniform float uAberration;
    varying vec2 vUv;

    float hash(vec2 p){
      p = fract(p * vec2(123.34, 456.21));
      p += dot(p, p + 45.32);
      return fract(p.x * p.y);
    }

    void main(){
      vec2 uv = vUv;
      vec2 center = uv - 0.5;

      float ab = uAberration;
      float r = texture2D(tDiffuse, uv + center * ab).r;
      float g = texture2D(tDiffuse, uv).g;
      float b = texture2D(tDiffuse, uv - center * ab).b;
      vec3 color = vec3(r, g, b);

      float vig = smoothstep(0.9, 0.15, length(center) * (1.0 + uVignette * 0.4));
      color *= mix(1.0 - uVignette, 1.0, vig);

      float grain = hash(uv * vec2(1920.0, 1080.0) + fract(uTime)) - 0.5;
      color += grain * uGrainAmount;

      gl_FragColor = vec4(color, 1.0);
    }
  `,
};

export class PostFX {
  constructor(renderer, scene, camera) {
    this.renderer = renderer;
    this.composer = new EffectComposer(renderer);

    this.renderPass = new RenderPass(scene, camera);
    this.composer.addPass(this.renderPass);

    this.bloomPass = new UnrealBloomPass(
      new THREE.Vector2(window.innerWidth, window.innerHeight),
      0.85, // strength
      0.6, // radius
      0.62 // threshold
    );
    this.composer.addPass(this.bloomPass);

    this.gradePass = new ShaderPass(GradeShader);
    this.gradePass.renderToScreen = true;
    this.composer.addPass(this.gradePass);

    window.addEventListener('resize', () => this.resize());
  }

  setBloom(strength) {
    this.bloomPass.strength = strength;
  }

  update(time) {
    this.gradePass.uniforms.uTime.value = time;
  }

  resize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.composer.setSize(w, h);
    this.bloomPass.setSize(w, h);
  }

  render() {
    this.composer.render();
  }
}
