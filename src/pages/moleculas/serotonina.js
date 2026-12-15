import { Modelo3DViewer } from '../../core/Modelo3DViewer.js';

const MODEL_URL = new URL('../../../public/models/serotonin_hormone_molecule.glb', import.meta.url).href;

const MARKER_DATA = [];

new Modelo3DViewer({
    containerId: 'scene-container',
    modelUrl: MODEL_URL,
    markers: MARKER_DATA,
    cameraPosition: [15, 10, 15],
    debugCamera: true,  
    // debugRaycaster: true, // <- descomenta temporalmente para ubicar marcadores nuevos
}).init();