import { Modelo3DViewer } from '../../core/Modelo3DViewer.js';

const MARKER_DATA = [];

new Modelo3DViewer({
    containerId: 'scene-container',
    modelUrl: './src/models/purkinje_cel_v01.glb',
    markers: MARKER_DATA,
    cameraPosition: [15, 10, 15],
    debugCamera: true,  
    // debugRaycaster: true, // <- descomenta temporalmente para ubicar marcadores nuevos
}).init();