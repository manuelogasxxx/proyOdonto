import * as THREE from 'three';
import { Modelo3DViewer } from '../../core/Modelo3DViewer.js';
const MODEL_URL = new URL('../../../public/models/medical_syringe.glb', import.meta.url).href;

const MARKER_DATA = [
    { id: 'Aguja', num:1, position: new THREE.Vector3(-0.07, 0.00, -0.00), title: 'Aguja', body: 'P', color: '#944712' },
    { id: 'Pivote', num:2, position: new THREE.Vector3(-0.05, 0.00, 0.00), title: 'Pivote', body: 'P', color: '#7a6b85' },
    { id: 'Piston', num:3, position: new THREE.Vector3(0.01, 0.00, 0.01), title: 'Pistón', body: 'P', color: '#7a6b85' },
    { id: 'Cilindro', num:4, position: new THREE.Vector3(0.04, 0.00, 0.005), title: 'Cuerpo o Cilindro', body: 'P', color: '#ff6b9d' },
    { id: 'Embolo', num:5, position: new THREE.Vector3(0.08, -0.00, 0.00), title: 'Émbolo', body: 'P', color: '#7a6b85' },
    { id: 'Soporte', num:6, position: new THREE.Vector3(0.07, 0.01, 0.00), title: 'Soporte', body: 'P', color: '#ffd166' }
];

new Modelo3DViewer({
    containerId: 'scene-container',
    modelUrl: MODEL_URL,
    markers: MARKER_DATA,
    cameraPosition: [0, 0.2, 0.5]
    //debugRaycaster: true, // <- descomenta temporalmente para ubicar marcadores nuevos
}).init();