import { Modelo3DViewer } from '../../core/Modelo3DViewer.js';

const MARKER_DATA = [];
const MODEL_URL = new URL('../../../public/models/adrenalina_noradrenalina.glb', import.meta.url).href;

new Modelo3DViewer({
    containerId: 'scene-container',
    modelUrl: MODEL_URL,
    markers: MARKER_DATA,
    cameraPosition: [10, 100, 110]
    //debugRaycaster: true, // <- descomenta temporalmente para ubicar marcadores nuevos
}).init();