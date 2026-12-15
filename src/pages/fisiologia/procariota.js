import * as THREE from 'three';
import { Modelo3DViewer } from '../../core/Modelo3DViewer.js';
const MODEL_URL = new URL('../../../public/models/celula_procariota.glb', import.meta.url).href;

const MARKER_DATA = [
    { id: 'Flagelo', num:1, position: new THREE.Vector3(12.90, -4.71, 12.24), title: 'Flajelo', body: 'Organismos moviles parecidos a pelos que que se proyectan desde la superficie de de diversas celulas eucariotas. Escencialmente tienen la misma estructura de los cilios pero se encuentran en menor número.', color: '#7f99b1' },
    { id: 'Cilios', num:2, position: new THREE.Vector3(9.43, -1.40, -2.83), title: 'Cilios', body: 'Organelos moviles parecidos a pelos que se proyectan desde la superficie de de diversas celulas eucariotas. Los cilios tienden a existir en grandes cantidades en la superficie de la celula', color: '#178c95' },
    { id: 'Nucleoide', num:3, position: new THREE.Vector3(2.09, 3.79, 0.40), title: 'Necleiode', body: 'la region no muy definida de una celula procariota que contiene su material genetico', color: '#ff6b9d' },
    { id: 'Plasmido', num:4, position: new THREE.Vector3(4.27, 2.12, 3.88), title: 'Plasmido', body: 'Las células de Schwann, también llamadas neurolemocitos, constituyen un tipo específico de células gliales... ', color: '#ff6b9d' },
    { id: 'Ribosomas', num:5, position: new THREE.Vector3(7.52, -1.05, 6.19), title: 'Ribosoma', body: 'Se definen como gránulos densos pequeños de DNA y proteínas que unen los aminoácidos formando proteínas. Se clasifican en "fijos" (unidos a la superficie citoplasmática de los orgánulos) y "libres" (suspendidos libremente en el citoplasma)', color: '#0e0eb7' },
    { id: 'Periplasma', num:6, position: new THREE.Vector3(2.31, 3.31, 5.65), title: 'Periplasma', body: '', color: '#742b98' },
    { id: 'Pared Celular', num:7, position: new THREE.Vector3(3.17, 2.60, 7.08), title: 'Pared Celular', body: 'Estructura rígida e inerte que provee andamiajey la protección a la célula', color: '#b17c0c' },
    { id: 'Membrana Celular', num:8, position: new THREE.Vector3(3.27, 2.25, 6.70), title: 'Membrana Celular', body: 'Se define como la membrana que sirve como puerta y como barrera para la entrada y salida de sustancias de la célula', color: '#146257' }
];

new Modelo3DViewer({
    containerId: 'scene-container',
    modelUrl: MODEL_URL,
    markers: MARKER_DATA,
    cameraPosition: [15, 10, 20]
    // debugRaycaster: true, // <- descomenta temporalmente para ubicar marcadores nuevos
}).init();