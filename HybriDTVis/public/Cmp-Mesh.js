import * as THREE from 'three';
import { OBJLoader } from './jsm/loaders/OBJLoader.js';
import { MTLLoader } from './jsm/loaders/MTLLoader.js';
import { GLTFLoader } from './jsm/loaders/GLTFLoader.js';

export default class MeshEntity {

  constructor(object3D, sourceType = "unknown") {
    this.object = object3D;          // THREE.Object3D
    this.sourceType = sourceType;    // "obj" | "gltf"
  }

  /* ===============================
     STATIC LOADERS (ASYNC)
     =============================== */

  static fromOBJ( objPath, mtlPath = "", basePath = "" ) {
    return new Promise((resolve, reject) => {

      const mtlLoader = new MTLLoader();
    //   mtlLoader.setPath(basePath);
      console.log(mtlPath);

      mtlLoader.load(mtlPath, (materials) => {
        materials.preload();

        const objLoader = new OBJLoader();
        objLoader.setMaterials(materials);
        // objLoader.setPath(basePath);

        objLoader.load(
          objPath,
          (object) => resolve(new MeshEntity(object, "obj")),
          undefined,
          reject
        );
      }, undefined, reject);
    });
  }

  static fromGLTF(gltfPath ) {
    console.log(gltfPath);
    return new Promise((resolve, reject) => {

      const loader = new GLTFLoader();
      loader.load(
        gltfPath,
        (gltf) => resolve(new MeshEntity(gltf.scene, "gltf")),
        undefined,
        reject
      );
    });
  }

  /* ===============================
     GEOMETRY UTILITIES
     =============================== */

  getBoundingBox() {
    return new THREE.Box3().setFromObject(this.object);
  }

  recenter() {
    const bbox = this.getBoundingBox();
    const center = new THREE.Vector3();
    bbox.getCenter(center);

    this.object.traverse(child => {
      if (child.isMesh && child.geometry) {
        child.geometry.computeBoundingBox();
        child.geometry.translate(
          -center.x,
          -center.y,
          -center.z
        );
      }
    });

    this.object.position.set(0, 0, 0);
    return center;
  }

  normalizeToSize(targetSize = 200) {
    const bbox = this.getBoundingBox();
    const size = new THREE.Vector3();
    bbox.getSize(size);

    const maxDim = Math.max(size.x, size.y, size.z);
    const scale = targetSize / maxDim;

    this.object.scale.setScalar(scale);
    return scale;
  }

  /* ===============================
     MATERIAL / RENDER HELPERS
     =============================== */

  setMaterialOptions(options = {}) {
    this.object.traverse(child => {
      if (child.isMesh && child.material) {
        Object.assign(child.material, options);
        child.material.needsUpdate = true;
      }
    });
  }

  applyMaterial(
    color = 0xcccccc,
    roughness = 0.7,
    metalness = 0.0,
    doubleSide = true
  ) {
    const material = new THREE.MeshStandardMaterial({
      color,
      roughness,
      metalness,
      side: doubleSide ? THREE.DoubleSide : THREE.FrontSide
    });

    this.object.traverse(child => {
      if (child.isMesh) {
        child.material = material;
        child.material.needsUpdate = true;
      }
    });

    return material;
  }

  applyRandomColors(
    roughness = 0.7,
    metalness = 0.0,
    doubleSide = true
  ) {
    this.object.traverse(child => {
      if (child.isMesh) {
        const randomColor = new THREE.Color(
          Math.random(),
          Math.random(),
          Math.random()
        );

        child.material = new THREE.MeshStandardMaterial({
          color: randomColor,
          roughness,
          metalness,
          side: doubleSide ? THREE.DoubleSide : THREE.FrontSide
        });

        child.material.needsUpdate = true;
      }
    });
  }

}
