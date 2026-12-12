import { Modelo3DViewer } from '../../core/Modelo3DViewer.js';

const MARKER_DATA = [];

new Modelo3DViewer({
    containerId: 'scene-container',
    modelUrl: '/models/aminoacido.glb',
    markers: MARKER_DATA,
    cameraPosition: [1.5, 1, 1.5],
    debugCamera: true,  
    // debugRaycaster: true, // <- descomenta temporalmente para ubicar marcadores nuevos
}).init();