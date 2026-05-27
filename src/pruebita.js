import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

// 1. Configuración Básica
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xA8A7A5);
const camera = new THREE.PerspectiveCamera(40, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.set(0, 4, 10); // Alejar un poco la cámara inicial

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(window.devicePixelRatio);
document.body.appendChild(renderer.domElement);

// 2. Controles (para rotar con el mouse)
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true; // Movimiento más suave

// 3. Luces
const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
scene.add(ambientLight);

const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
directionalLight.position.set(10, 10, 10);
scene.add(directionalLight);

// 4. Cargar el Modelo
const loader = new GLTFLoader();
let modeloNeurona;

// Nota: Como el archivo está en public/, la ruta es directa empezando con '/'
loader.load('/neurona/multipolar_neuron.glb', (gltf) => {
    modeloNeurona = gltf.scene;
    
    // Centrar el modelo automáticamente
    const box = new THREE.Box3().setFromObject(modeloNeurona);
    const center = box.getCenter(new THREE.Vector3());
    modeloNeurona.position.sub(center);
    
    scene.add(modeloNeurona);
    console.log("¡Modelo cargado con éxito!");
}, undefined, (error) => {
    console.error("Error cargando el modelo:", error);
});

// 5. Bucle de Renderizado
function animate() {
    requestAnimationFrame(animate);
    
    // Animación de rotación pasiva
    if (modeloNeurona) {
        modeloNeurona.rotation.y += 0.001;
    }
    
    controls.update();
    renderer.render(scene, camera);
}

animate();

// 6. Responsividad (ajustar al redimensionar la ventana)
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});