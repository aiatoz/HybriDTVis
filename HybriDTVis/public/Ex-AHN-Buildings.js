import * as THREE from 'three'

import TileCityRealistic from './Cmp-TileCityRealistic.js'
import CustomStats from './Cmp-Stats.js'

import { Potree } from './potree-core/dist/index.js'
import Environment from './Cmp-Environment.js'
import { GLTFLoader } from './jsm/loaders/GLTFLoader.js';
import MeshEntity from './Cmp-Mesh.js';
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
const baseUrl = "./converted/AHN-NoBuilding/";
const potree = new Potree();

let pointCloud = null;
let buildingMesh = null;

const glbPath = "./assets/3D-models/city_merged.glb"; // your exported GLB model

const lodGLB = await MeshEntity.fromGLTF(glbPath);
lodGLB.recenter();
lodGLB.normalizeToSize(200);
buildingMesh = lodGLB.object;
buildingMesh.rotation.x = -Math.PI / 2;
scene.add(buildingMesh);
tryAlign();

const cloud = await PointCloudEntity.fromPotree("metadata.json",baseUrl);
cloud.applyDefaultMaterial();
cloud.normalizeToSize(200);
cloud.setRotation(-Math.PI / 2, 0, 0);
cloud.setPosition(-100, 0, 100);
pointCloud = cloud.object
pointClouds.push(pointCloud);
scene.add(pointCloud);
tryAlign();

function tryAlign() {
  if (!pointCloud || !buildingMesh) return; // Wait until both loaded

  const centerMesh = new THREE.Vector3(-20,0,0);
  buildingMesh.position.add(centerMesh);
  buildingMesh.position.y = 1.7;

  // console.log("Aligned GLB to point cloud with offset:", offset);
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
