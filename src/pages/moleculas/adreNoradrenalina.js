import { Modelo3DViewer } from '../../core/Modelo3DViewer.js';

const MARKER_DATA = [];

new Modelo3DViewer({
    containerId: 'scene-container',
    modelUrl: './src/models/adrenalina_noradrenalina.glb',
    markers: MARKER_DATA,
    cameraPosition: [10, 100, 110]
    //debugRaycaster: true, // <- descomenta temporalmente para ubicar marcadores nuevos
}).init();