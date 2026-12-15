// src/membranaCelular.js
//
// Página: Membrana Celular. Solo define QUÉ mostrar; el CÓMO (escena,
// cámara, marcadores, panel, carga, resize...) vive en Modelo3DViewer.js.
import * as THREE from 'three';
import { Modelo3DViewer } from '../../core/Modelo3DViewer.js';
const MODEL_URL = new URL('../../../public/models/neurona_moderna.glb', import.meta.url).href;

const MARKER_DATA = [
    { id: 'nucleo', num:1, position: new THREE.Vector3(-1.02, 0.04, 1.63), title: 'Nucleo', body: 'El elemento principal y más importante del soma es el núcleo, en el que se hayan las instrucciones genéticas que rigen la formación, crecimiento, funcionamiento y muerte de la neurona, es decir el ADN.', color: '#944712' },
    { id: 'axon', num:2, position: new THREE.Vector3(-0.75, -0.21, 1.20), title: 'Axón', body: 'Prolongación larga que conduce impulsos eléctricos desde el soma hacia otras neuronas o músculos. Puede medir hasta 1 metro en humanos.', color: '#7a6b85' },
    { id: 'dendrite', num:3, position: new THREE.Vector3(-0.83, 0.36, 0.84), title: 'Dendritas', body: 'Extensiones cortas y ramificadas que reciben señales de otras neuronas y las transmiten al cuerpo celular (soma).', color: '#7a6b85' },
    { id: 'cellSwa', num:4, position: new THREE.Vector3(-0.44, -0.36, 1.23), title: 'Célula de Schwann', body: 'Las células de Schwann, también llamadas neurolemocitos, constituyen un tipo específico de células gliales... ', color: '#ff6b9d' },
    { id: 'soma', num:5, position: new THREE.Vector3(-1.04, 0.17, 1.40), title: 'Soma (Cuerpo Celular)', body: 'Núcleo de la neurona. Contiene el núcleo celular y la maquinaria metabólica que mantiene viva a la célula.', color: '#7a6b85' },
    { id: 'myelin', num:6, position: new THREE.Vector3(-0.05, -0.31, 1.03), title: 'Vaina de Mielina', body: 'Capa aislante de lípidos producida por células de Schwann. Acelera la conducción del impulso nervioso hasta 100 m/s.', color: '#ffd166' },
    { id: 'Terminal Axón', num:7, position: new THREE.Vector3(1.79, -0.69, 0.38), title: 'Nodo de Ranvier', body: 'Los nódulos de Ranvier... Permiten el contacto entre el axón con el espacio extracelular...', color: '#7a6b85' }
];

new Modelo3DViewer({
    containerId: 'scene-container',
    modelUrl: MODEL_URL,
    markers: MARKER_DATA,
    // debugRaycaster: true, // <- descomenta temporalmente para ubicar marcadores nuevos
}).init();