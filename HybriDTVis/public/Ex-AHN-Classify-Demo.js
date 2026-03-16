import * as THREE from 'three'

import CustomStats from './Cmp-Stats.js'

import { Potree } from './potree-core/dist/index.js'
import Environment from './Cmp-Environment.js'
import UIPanel from './Cmp-UI.js'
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
const baseUrl = "./converted/AHN-4-Classified/";
const potree = new Potree();

const cloud = await PointCloudEntity.fromPotree("metadata.json",baseUrl);
cloud.applyDefaultMaterial();
cloud.normalizeToSize(200);
cloud.setRotation(-Math.PI / 2, 0, 0);
cloud.setPosition(-100, 0, 100);
pointClouds.push(cloud.object);
scene.add(cloud.object);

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
