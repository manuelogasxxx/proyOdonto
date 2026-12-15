import { Modelo3DViewer } from '../../core/Modelo3DViewer.js';

const MODEL_URL = new URL('../../../public/models/morphine_opioid_molecule.glb', import.meta.url).href;

const MARKER_DATA = [];


new Modelo3DViewer({
    containerId: 'scene-container',
    modelUrl: MODEL_URL,
    markers: MARKER_DATA,
    cameraPosition: [0, 10, 15]
    // debugRaycaster: true, // <- descomenta temporalmente para ubicar marcadores nuevos
}).init();