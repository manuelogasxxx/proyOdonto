import { Modelo3DViewer } from '../../core/Modelo3DViewer.js';

// agua.js está en src/pages/moleculas/, models/ está en la raíz
const MODEL_URL = new URL('../../../public/models/h2o_molecule.glb', import.meta.url).href;

const MARKER_DATA = [];

new Modelo3DViewer({
    containerId: 'scene-container',
    modelUrl: MODEL_URL,
    markers: MARKER_DATA,
    cameraPosition: [15, 10, 15],
}).init();