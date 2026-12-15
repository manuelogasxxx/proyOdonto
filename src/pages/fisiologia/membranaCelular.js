// src/membranaCelular.js
//
// Página: Membrana Celular. Solo define QUÉ mostrar; el CÓMO (escena,
// cámara, marcadores, panel, carga, resize...) vive en Modelo3DViewer.js.
import * as THREE from 'three';
import { Modelo3DViewer } from '../../core/Modelo3DViewer.js';
const MODEL_URL = new URL('../../../public/models/membrana_celular.glb', import.meta.url).href;

const MARKER_DATA = [
    { id: 'Fosfolípidos', num: 1, position: new THREE.Vector3(0.27, 0.10, 0.08), title: 'Fosfolípidos', body: 'lípidos que contiene fosfato, son los constituyentes primarios de la bicapa lipídica de una membrana celular. Los fosfolípidos incluyen fosfoglicéridos y esfingomielina', color: '#96650b' },
    { id: 'Proteinas Integrales', num: 2, position: new THREE.Vector3(0.41, 0.04, -0.16), title: 'Proteinas Integrales', body: 'Proteina relacionada con la membrana que penetra o atraviesa la bicapa lipídica.', color: '#0e246a' },
    { id: 'Proteina Periferica', num: 3, position: new THREE.Vector3(-0.10, 0.14, -0.18), title: 'Proteina Periférica', body: 'Proteina relacionada con membranas que se halla fuera de la bicapa lipídicae interactua a traves de enlaces no covalentes', color: '#0e246a' },
    { id: 'Colesterol', num: 4, position: new THREE.Vector3(0.37, -0.09, 0.36), title: 'Colesterol', body: 'Compuesto encontrado en células animales que puede constituir mas de la mitad de los lípidos de la membrana plasmática, con la proporcion relativa en cualquier membrana y afectación de su fluidez', color: '#5d6e0c' },
];

new Modelo3DViewer({
    containerId: 'scene-container',
    modelUrl: MODEL_URL,
    markers: MARKER_DATA,
    // debugRaycaster: true, // <- descomenta temporalmente para ubicar marcadores nuevos
}).init();