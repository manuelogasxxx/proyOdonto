import { Modelo3DViewer } from '../../core/Modelo3DViewer.js';

const MARKER_DATA = [];


new Modelo3DViewer({
    containerId: 'scene-container',
    modelUrl: './src/models/morphine_opioid_molecule.glb',
    markers: MARKER_DATA,
    cameraPosition: [0, 10, 15]
    // debugRaycaster: true, // <- descomenta temporalmente para ubicar marcadores nuevos
}).init();