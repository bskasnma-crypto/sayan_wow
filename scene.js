// scene.js — builds and drives "The Core": the single procedural entity
// that embodies AXIOM's intelligence across the entire scroll narrative.
// It is one shader identity applied to different geometric forms
// (icosahedron -> torus knot -> sphere blob) as the story progresses.

import * as THREE from 'three';
import { loadShaderPair, clamp, lerp, damp } from './utils.js';

const COLOR_BASE = new THREE.Color('#12100e');
const COLOR_WARM = new THREE.Color('#c9a876'); // champagne — craftsmanship
const COLOR_COLD = new THREE.Color('#bfe3f0'); // ice blue — intelligence

export class SceneManager {
  constructor(canvas) {
    this.canvas = canvas;
    this.scene = new THREE.Scene();
    this.clock = new THREE.Clock();

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: false,
      alpha: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.innerWidth < 900 ? 1.5 : 2, window.devicePixelRatio || 1));
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setClearColor(0x000000, 0);

    this.camera = new THREE.PerspectiveCamera(
      42,
      window.innerWidth / window.innerHeight,
      0.1,
      100
    );
    this.camera.position.set(0, 0, 6.4);
    this.baseCameraZ = 6.4;

    this.mouseNDC = new THREE.Vector2(0, 0);
    this.mouseTargetLocal = new THREE.Vector3(999, 999, 999);
    this.mouseCurrentLocal = new THREE.Vector3(999, 999, 999);
    this.raycaster = new THREE.Raycaster();
    this.plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);

    this.morph = 0; // 0..1 across the whole page
    this.ampBoost = 1;
    this.mouseStrength = 0;
    this.targetRotationSpeed = 0.08;

    this.geometries = {};
    this.core = null;
    this.material = null;
    this.ready = false;

    this._onResize = this._onResize.bind(this);
    window.addEventListener('resize', this._onResize);
  }

  async init() {
    const { vertexShader, fragmentShader } = await loadShaderPair(
      'shaders/vertex.glsl',
      'shaders/fragment.glsl'
    );

    this.material = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uMorph: { value: 0 },
        uAmpBoost: { value: 1 },
        uMouse: { value: new THREE.Vector3(999, 999, 999) },
        uMouseStrength: { value: 0 },
        uColorBase: { value: COLOR_BASE },
        uColorWarm: { value: COLOR_WARM },
        uColorCold: { value: COLOR_COLD },
        uGlowIntensity: { value: 1.1 },
      },
      vertexShader,
      fragmentShader,
    });

    this.geometries.ico = new THREE.IcosahedronGeometry(1.65, 12);
    this.geometries.torus = new THREE.TorusKnotGeometry(1.15, 0.38, 220, 32, 2, 3);
    this.geometries.sphere = new THREE.SphereGeometry(1.55, 128, 128);

    this.core = new THREE.Mesh(this.geometries.ico, this.material);
    this.core.position.set(0, 0, 0);
    this.scene.add(this.core);
    this.activeGeomKey = 'ico';

    // faint wireframe echo for extra depth / premium detailing
    this.echo = new THREE.Mesh(
      this.geometries.ico.clone(),
      new THREE.MeshBasicMaterial({
        color: new THREE.Color('#c9a876'),
        wireframe: true,
        transparent: true,
        opacity: 0.05,
      })
    );
    this.echo.scale.setScalar(1.18);
    this.scene.add(this.echo);

    this.ready = true;
    return this;
  }

  setGeometry(key) {
    if (!this.ready || key === this.activeGeomKey || !this.geometries[key]) return;
    this.activeGeomKey = key;
    // quick punch scale transition to sell the "shapeshift"
    this._punch();
    this.core.geometry = this.geometries[key];
    this.echo.geometry = this.geometries[key];
  }

  _punch() {
    if (!this.core) return;
    this._punchT = 0;
  }

  setMorph(v) {
    this.morph = clamp(v, 0, 1);
  }

  setAmpBoost(v) {
    this.ampBoost = v;
  }

  setMouseStrengthTarget(v) {
    this._mouseStrengthTarget = v;
  }

  setMouseNDC(x, y) {
    this.mouseNDC.set(x, y);
  }

  setCameraDolly(z, rotY = 0, rotX = 0) {
    this._cameraTargetZ = z;
    this._cameraTargetRotY = rotY;
    this._cameraTargetRotX = rotX;
  }

  setGlow(v) {
    if (this.material) this.material.uniforms.uGlowIntensity.value = v;
  }

  _updateMouseWorld() {
    this.raycaster.setFromCamera(this.mouseNDC, this.camera);
    const point = new THREE.Vector3();
    const hit = this.raycaster.ray.intersectPlane(this.plane, point);
    if (hit) {
      this.core.worldToLocal(point);
      this.mouseTargetLocal.copy(point);
    }
  }

  update() {
    if (!this.ready) return;
    const dt = Math.min(this.clock.getDelta(), 0.05);
    const t = this.clock.elapsedTime;

    this._updateMouseWorld();
    this.mouseCurrentLocal.x = damp(this.mouseCurrentLocal.x, this.mouseTargetLocal.x, 6, dt);
    this.mouseCurrentLocal.y = damp(this.mouseCurrentLocal.y, this.mouseTargetLocal.y, 6, dt);
    this.mouseCurrentLocal.z = damp(this.mouseCurrentLocal.z, this.mouseTargetLocal.z, 6, dt);

    const targetStrength = this._mouseStrengthTarget ?? 0;
    this.mouseStrength = damp(this.mouseStrength, targetStrength, 4, dt);

    this.material.uniforms.uTime.value = t;
    this.material.uniforms.uMorph.value = damp(
      this.material.uniforms.uMorph.value,
      this.morph,
      2.4,
      dt
    );
    this.material.uniforms.uAmpBoost.value = damp(
      this.material.uniforms.uAmpBoost.value,
      this.ampBoost,
      2,
      dt
    );
    this.material.uniforms.uMouse.value.copy(this.mouseCurrentLocal);
    this.material.uniforms.uMouseStrength.value = this.mouseStrength;

    this.core.rotation.y += this.targetRotationSpeed * dt;
    this.core.rotation.x = Math.sin(t * 0.08) * 0.15;
    this.echo.rotation.copy(this.core.rotation);

    if (this._punchT !== undefined && this._punchT < 1) {
      this._punchT += dt * 2.2;
      const s = 1 - 0.12 * Math.sin(Math.min(this._punchT, 1) * Math.PI);
      this.core.scale.setScalar(s);
      this.echo.scale.setScalar(s * 1.18);
    }

    if (this._cameraTargetZ !== undefined) {
      this.camera.position.z = damp(this.camera.position.z, this._cameraTargetZ, 2, dt);
    }
    if (this._cameraTargetRotY !== undefined) {
      this.camera.position.x = damp(this.camera.position.x, this._cameraTargetRotY, 2, dt);
    }
    if (this._cameraTargetRotX !== undefined) {
      this.camera.position.y = damp(this.camera.position.y, this._cameraTargetRotX, 2, dt);
    }
    this.camera.lookAt(0, 0, 0);
  }

  render(composer) {
    if (composer) {
      composer.render();
    } else {
      this.renderer.render(this.scene, this.camera);
    }
  }

  _onResize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setPixelRatio(Math.min(w < 900 ? 1.5 : 2, window.devicePixelRatio || 1));
    this.renderer.setSize(w, h);
  }

  dispose() {
    window.removeEventListener('resize', this._onResize);
    Object.values(this.geometries).forEach((g) => g.dispose());
    this.material?.dispose();
    this.renderer.dispose();
  }
}
