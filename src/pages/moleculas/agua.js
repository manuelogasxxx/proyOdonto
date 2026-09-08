import { Modelo3DViewer } from '../../core/Modelo3DViewer.js';

const MARKER_DATA = [];

new Modelo3DViewer({
    containerId: 'scene-container',
    modelUrl: './src/models/h2o_molecule.glb',
    markers: MARKER_DATA,
    // debugRaycaster: true, // <- descomenta temporalmente para ubicar marcadores nuevos
}).init();