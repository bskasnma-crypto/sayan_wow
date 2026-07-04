// lighting.js — a minimal, animated lighting rig. The Core itself is fully
// shaded inside its own GLSL (see fragment.glsl), so these lights exist to
// softly influence the wireframe echo and give the void some ambience.

import * as THREE from 'three';

export class LightingRig {
  constructor(scene) {
    this.scene = scene;

    this.hemi = new THREE.HemisphereLight(0xbfe3f0, 0x0a0906, 0.35);
    scene.add(this.hemi);

    this.key = new THREE.PointLight(0xc9a876, 6, 20, 2);
    this.key.position.set(4, 3, 4);
    scene.add(this.key);

    this.rim = new THREE.PointLight(0xbfe3f0, 4, 20, 2);
    this.rim.position.set(-4, -2, -3);
    scene.add(this.rim);

    this._moodTarget = 1;
    this._mood = 1;
  }

  setMood(intensity) {
    this._moodTarget = intensity;
  }

  update(time) {
    this._mood += (this._moodTarget - this._mood) * 0.04;
    this.key.position.x = Math.sin(time * 0.2) * 4.4;
    this.key.position.z = Math.cos(time * 0.2) * 4.4;
    this.rim.intensity = 4 * this._mood;
    this.key.intensity = 6 * this._mood;
    this.hemi.intensity = 0.35 * this._mood;
  }
}
