import * as THREE from 'three'

import CustomStats from './Cmp-Stats.js'

import { Potree } from './potree-core/dist/index.js'
import Environment from './Cmp-Environment.js'
import generateSceneHierarchy from './Cmp-UI.js'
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


const objPath = "./assets/3D-models/10-398-980-LoD22-3D.obj"; // your co-registered OBJ model
const mtlPath = "./assets/3D-models/10-398-980-LoD22-3D.obj.mtl"; // your co-registered OBJ model
const lodObj = await MeshEntity.fromOBJ(objPath,mtlPath);
lodObj.recenter();
lodObj.normalizeToSize(200);
lodObj.object.rotation.x = -Math.PI / 2;
lodObj.object.position.set(0,-5,0);
scene.add(lodObj.object);

const glbPath = "./assets/3D-models/city_merged.glb";
const lodGLB = await MeshEntity.fromGLTF(glbPath);
lodGLB.recenter();
lodGLB.normalizeToSize(200);
lodGLB.object.rotation.x = -Math.PI / 2;
lodGLB.object.position.set(0,5,0);
scene.add(lodGLB.object);

const potree = new Potree();
const pointClouds = [];
const baseUrl = "./converted/AHN-NoBuilding/";
const cloud = await PointCloudEntity.fromPotree("metadata.json",baseUrl);
cloud.applyDefaultMaterial();
// cloud.recenter();
cloud.normalizeToSize(200);
cloud.setRotation(-Math.PI / 2, 0, 0);
cloud.setPosition(-100, 0, 100);
pointClouds.push(cloud.object);
scene.add(cloud.object);

console.log(scene);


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
// stats.showAllPanels();

generateSceneHierarchy(scene);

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
