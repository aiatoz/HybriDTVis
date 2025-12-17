import * as THREE from 'three';
import { Potree } from './potree-core/dist/index.js'

export default class PointCloudEntity {

  constructor(pointCloud) {
    this.object = pointCloud; // Potree.PointCloudOctree
  }

  // -------------------------
  // Static Loader
  // -------------------------
  static async fromPotree(metadataPath, baseUrl) {
    return new Promise((resolve, reject) => {
      const potree = new Potree();

      potree.loadPointCloud(metadataPath, baseUrl)
        .then(pco => resolve(new PointCloudEntity(pco)))
        .catch(err => reject(err));
    });

  }

  // -------------------------
  // Utilities
  // -------------------------

  getBoundingBox() {
    return this.object.boundingBox.clone();
  }

  recenter() {
    const bbox = this.getBoundingBox();
    const center = new THREE.Vector3();
    bbox.getCenter(center);

    // Move cloud so its center is at origin
    this.object.position.sub(center);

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

  applyDefaultMaterial({
    size = 7.0,
    shape = 5,
    inputEncoding = 1,
    outputEncoding = 1
  } = {}) {
    const mat = this.object.material;

    mat.size = size;
    mat.shape = shape;
    mat.inputColorEncoding = inputEncoding;
    mat.outputColorEncoding = outputEncoding;
  }

  setRotation(x = 0, y = 0, z = 0) {
    this.object.rotation.set(x, y, z);
  }

  setPosition(x = 0, y = 0, z = 0) {
    this.object.position.set(x, y, z);
  }
}

