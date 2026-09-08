import { Modelo3DViewer } from '../../core/Modelo3DViewer.js';

const MARKER_DATA = [];

new Modelo3DViewer({
    containerId: 'scene-container',
    modelUrl: './src/models/serotonin_hormone_molecule.glb',
    markers: MARKER_DATA,
    cameraPosition: [15, 10, 15],
    debugCamera: true,  
    // debugRaycaster: true, // <- descomenta temporalmente para ubicar marcadores nuevos
}).init();