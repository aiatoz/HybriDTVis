import * as THREE from 'three'

import CustomStats from './Cmp-Stats.js'

import { Potree } from './potree-core/dist/index.js'
import Environment from './Cmp-Environment.js'

import MeshEntity from './Cmp-Mesh.js'
import PointCloudEntity from './Cmp-PointCloud.js'

const scene = new THREE.Scene()

const renderer = new THREE.WebGLRenderer()
renderer.setSize(window.innerWidth, window.innerHeight)
document.body.appendChild(renderer.domElement)

const environment = new Environment(scene, renderer);
const controls = environment.controls;
const camera = environment.camera; 
environment.loadSkybox("assets/skybox1.png", 300);


const pointClouds = [];
const baseUrl = "./converted/AHN-28AN1_16/";
const potree = new Potree();

let pointCloud = null;
let buildingMesh = null;
let scaler = null;

const objPath = "./assets/3D-models/28AN1_16.obj"; // your co-registered OBJ model
// const mtlPath = "./assets/3D-models/10-398-980-LoD22-3D.obj.mtl"; // your co-registered OBJ model

const lodObj = await MeshEntity.fromOBJ(objPath);
lodObj.recenter();
// lodObj.normalizeToSize(200);
lodObj.applyRandomColors();
buildingMesh = lodObj.object;
buildingMesh.rotation.x = -Math.PI / 2;
// scene.add(buildingMesh);

console.log(scene);
tryAlign();

const cloud = await PointCloudEntity.fromPotree("metadata.json",baseUrl);
cloud.applyDefaultMaterial();
scaler = cloud.normalizeToSize(200);
cloud.setRotation(-Math.PI / 2, 0, 0);
cloud.setPosition(-80, 0, 100);
pointCloud = cloud.object;
pointClouds.push(pointCloud);
// scene.add(pointCloud);
tryAlign();


function tryAlign() {
  if (!pointCloud || !buildingMesh) return;

  buildingMesh.scale.setScalar(scaler);
  buildingMesh.rotation.x = -Math.PI / 2;
  buildingMesh.position.set(2,1.3,0);


  // --- STEP 7: Add to scene ---
  scene.add(pointCloud);
  scene.add(buildingMesh);

  console.log("Alignment complete", scene);
}




window.addEventListener(
    'resize',
    function () {
        camera.aspect = window.innerWidth / window.innerHeight
        camera.updateProjectionMatrix()
        renderer.setSize(window.innerWidth, window.innerHeight)
        render()
    },
    false
)


const stats = new CustomStats();
stats.showAllPanels();

function animate() {
    requestAnimationFrame(animate)
    controls.update()
    stats.updateAll();
    potree.updatePointClouds(pointClouds, camera, renderer);
    render()
}

function render() {
    renderer.render(scene, camera)
}

animate()
