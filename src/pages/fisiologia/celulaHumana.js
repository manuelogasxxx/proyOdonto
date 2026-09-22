import { Modelo3DViewer } from '../../core/Modelo3DViewer.js';

const MARKER_DATA = [];

new Modelo3DViewer({
    containerId: 'scene-container',
    modelUrl: './src/models/animal_cell.glb',
    markers: MARKER_DATA,
    cameraPosition: [15, 10, 15],
    debugCamera: true,
    backgroundColor: '#FFFFFF',
    debugRaycaster: true, // <- descomenta temporalmente para ubicar marcadores nuevos
}).init();