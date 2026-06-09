import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

let rotacionActiva = false;

// ─── 1. ESCENA BASE ───────────────────────────────────────────────────────────
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(40, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.set(0, 2, 5);

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
document.body.appendChild(renderer.domElement);

// ─── 2. CONTROLES ────────────────────────────────────────────────────────────
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;

// ─── 3. LUCES ────────────────────────────────────────────────────────────────
scene.add(new THREE.AmbientLight(0xffffff, 0.6));
const dirLight = new THREE.DirectionalLight(0xffffff, 1);
dirLight.position.set(10, 10, 10);
scene.add(dirLight);

// ─── 4. DATOS DE MARCADORES ──────────────────────────────────────────────────
const MARKER_DATA = [
    { id: 'nucleo', num:1, position: new THREE.Vector3(-1.02, 0.04, 1.63), title: 'Nucleo', body: 'El elemento principal y más importante del soma es el núcleo, en el que se hayan las instrucciones genéticas que rigen la formación, crecimiento, funcionamiento y muerte de la neurona, es decir el ADN.', color: '#944712' },
    { id: 'axon', num:2, position: new THREE.Vector3(-0.75, -0.21, 1.20), title: 'Axón', body: 'Prolongación larga que conduce impulsos eléctricos desde el soma hacia otras neuronas o músculos. Puede medir hasta 1 metro en humanos.', color: '#7a6b85' },
    { id: 'dendrite', num:3, position: new THREE.Vector3(-0.83, 0.36, 0.84), title: 'Dendritas', body: 'Extensiones cortas y ramificadas que reciben señales de otras neuronas y las transmiten al cuerpo celular (soma).', color: '#7a6b85' },
    { id: 'cellSwa', num:4, position: new THREE.Vector3(-0.44, -0.36, 1.23), title: 'Célula de Schwann', body: 'Las células de Schwann, también llamadas neurolemocitos, constituyen un tipo específico de células gliales... ', color: '#ff6b9d' },
    { id: 'soma', num:5, position: new THREE.Vector3(-1.04, 0.17, 1.40), title: 'Soma (Cuerpo Celular)', body: 'Núcleo de la neurona. Contiene el núcleo celular y la maquinaria metabólica que mantiene viva a la célula.', color: '#7a6b85' },
    { id: 'myelin', num:6, position: new THREE.Vector3(-0.05, -0.31, 1.03), title: 'Vaina de Mielina', body: 'Capa aislante de lípidos producida por células de Schwann. Acelera la conducción del impulso nervioso hasta 100 m/s.', color: '#ffd166' },
    { id: 'Terminal Axón', num:7, position: new THREE.Vector3(1.79, -0.69, 0.38), title: 'Nodo de Ranvier', body: 'Los nódulos de Ranvier... Permiten el contacto entre el axón con el espacio extracelular...', color: '#7a6b85' }
];

// ─── 5. CSS ───────────────────────────────────────────────────────────────────
const style = document.createElement('style');
style.textContent = `
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { overflow: hidden; background: #050a14; font-family: 'Segoe UI', sans-serif; }
  #markers-overlay { position: fixed; inset: 0; pointer-events: none; z-index: 10; }

  .marker {
    position: absolute;
    top: 0; left: 0;
    width: 14px; height: 14px;
    border-radius: 50%;
    border: 2px solid rgba(255,255,255,0.9);
    cursor: pointer;
    pointer-events: all;
    will-change: transform;
    z-index: 11;
  }
  .marker::after {
    content: ''; position: absolute; inset: -5px; border-radius: 50%;
    border: 1px solid currentColor; opacity: 0.4; animation: pulse 2s infinite;
  }

  .marker-line {
    position: absolute;
    top: 0; left: 0;
    pointer-events: none;
    transform-origin: 0 0;
    height: 1px;
    background: linear-gradient(90deg, rgba(255,255,255,0.7) 0%, rgba(255,255,255,0.0) 100%);
    will-change: transform;
    z-index: 10;
  }

  .marker-label {
    position: absolute;
    top: 0; left: 0;
    font-size: 11px; font-weight: 600; letter-spacing: 0.06em;
    color: rgba(255,255,255,0.85); white-space: nowrap; pointer-events: none;
    text-shadow: 0 1px 6px rgba(0,0,0,0.8);
    will-change: transform;
  }

  #info-panel {
    position: fixed; bottom: 32px; right: 32px; width: 300px;
    background: rgba(8, 16, 30, 0.88); backdrop-filter: blur(18px);
    border: 1px solid rgba(255,255,255,0.12); border-radius: 16px; padding: 24px;
    pointer-events: all; z-index: 20; transform: translateY(20px); opacity: 0;
    transition: opacity 0.3s ease, transform 0.3s ease; box-shadow: 0 8px 40px rgba(0,0,0,0.5);
  }
  #info-panel.visible { opacity: 1; transform: translateY(0); }
  #info-panel .panel-accent { width: 36px; height: 3px; border-radius: 2px; margin-bottom: 14px; }
  #info-panel h2 { font-size: 17px; font-weight: 700; color: #fff; margin-bottom: 10px; letter-spacing: 0.02em; }
  #info-panel p { font-size: 13px; line-height: 1.7; color: rgba(255,255,255,0.65); }
  #panel-close { position: absolute; top: 14px; right: 16px; background: none; border: none; color: rgba(255,255,255,0.4); font-size: 18px; cursor: pointer; pointer-events: all; line-height: 1; transition: color 0.2s; }
  #panel-close:hover { color: #fff; }
`;
document.head.appendChild(style);

// ─── 6. DOM PARA MARCADORES ───────────────────────────────────────────────────
const overlay = document.createElement('div');
overlay.id = 'markers-overlay';
document.body.appendChild(overlay);

const infoPanel = document.createElement('div');
infoPanel.id = 'info-panel';
infoPanel.innerHTML = `
  <button id="panel-close">✕</button>
  <div class="panel-accent" id="panel-accent"></div>
  <h2 id="panel-title"></h2>
  <p id="panel-body"></p>
`;
document.body.appendChild(infoPanel);

let activeMarker = null;

infoPanel.addEventListener('click', (e) => {
    if (e.target.closest('#panel-close')) {
        e.stopPropagation();
        infoPanel.classList.remove('visible');
        activeMarker = null;
    }
});

// ─── 7. CREAR MARCADORES EN DOM ───────────────────────────────────────────────
const domMarkers = MARKER_DATA.map((data) => {
    const dot = document.createElement('div');
    dot.className = 'marker';
    dot.style.background = data.color;
    dot.style.color = data.color;
    dot.style.boxShadow = `0 0 10px ${data.color}88`;
    dot.dataset.id = data.id;

    const line = document.createElement('div');
    line.className = 'marker-line';

    const label = document.createElement('div');
    label.className = 'marker-label';
    label.textContent = data.num;
    label.style.color = '#FFFFFF';

    overlay.appendChild(line);
    overlay.appendChild(dot);
    overlay.appendChild(label);

    dot.addEventListener('click', (e) => {
        e.stopPropagation();
        activeMarker = data.id;
        document.getElementById('panel-accent').style.background = data.color;
        document.getElementById('panel-title').textContent = '';
        document.getElementById('panel-body').innerHTML = `<strong>${data.title}</strong><br><br>${data.body}`;
        infoPanel.classList.add('visible');
    });

    // _px/_py guardan la última posición escrita al DOM para el delta check
    return { dot, line, label, localPos: data.position.clone(), _px: -9999, _py: -9999 };
});

// ─── 8. CARGAR MODELO ────────────────────────────────────────────────────────
const loader = new GLTFLoader();
let modeloNeurona;

loader.load('./src/models/neurona_moderna.glb', (gltf) => {
    modeloNeurona = gltf.scene;
    const box = new THREE.Box3().setFromObject(modeloNeurona);
    const center = box.getCenter(new THREE.Vector3());
    modeloNeurona.position.sub(center);
    scene.add(modeloNeurona);
    needsRender = true;
    console.log('Modelo cargado con éxito');
}, undefined, (err) => {
    console.error('Error cargando el modelo:', err);
});

// ─── 9. HELPER: PROYECTAR PUNTO 3D → 2D PANTALLA ─────────────────────────────
const _vec = new THREE.Vector3();

function toScreenPosition(worldPos) {
    _vec.copy(worldPos);
    _vec.project(camera);
    return {
        x: (_vec.x * 0.5 + 0.5) * window.innerWidth,
        y: (-_vec.y * 0.5 + 0.5) * window.innerHeight,
        visible: _vec.z < 1,
    };
}

// ─── 10. OPTIMIZACIÓN: DIRTY FLAG + FPS CAP ──────────────────────────────────
let needsRender = true;
let lastTime = 0;
const FPS_LIMIT = 60;
const FRAME_MIN_TIME = 1000 / FPS_LIMIT;

// Cualquier interacción de cámara marca el frame como necesario
controls.addEventListener('change', () => { needsRender = true; });

const LABEL_OFFSET_X = 16;
const LABEL_OFFSET_Y = -24;
const _tempWorldVec = new THREE.Vector3();

function updateMarkers() {
    domMarkers.forEach((m) => {
        _tempWorldVec.copy(m.localPos);
        if (modeloNeurona) {
            modeloNeurona.localToWorld(_tempWorldVec);
        }

        const screen = toScreenPosition(_tempWorldVec);

        if (!screen.visible) {
            const hideStyle = 'scale(0)';
            if (m.dot.style.transform !== hideStyle) {
                m.dot.style.transform = hideStyle;
                m.line.style.transform = hideStyle;
                m.label.style.transform = hideStyle;
                m._px = -9999;
                m._py = -9999;
            }
            return;
        }

        // OPTIMIZACIÓN: delta check — solo escribe al DOM si la posición cambió ≥0.5px
        if (Math.abs(screen.x - m._px) < 0.5 && Math.abs(screen.y - m._py) < 0.5) return;
        m._px = screen.x;
        m._py = screen.y;

        m.dot.style.transform = `translate3d(${screen.x}px, ${screen.y}px, 0) translate(-50%, -50%)`;
        m.label.style.transform = `translate3d(${screen.x + 12}px, ${screen.y}px, 0) translateY(-50%)`;

        const dx = LABEL_OFFSET_X * 2.5;
        const dy = LABEL_OFFSET_Y;
        const len = Math.sqrt(dx * dx + dy * dy);
        const angle = Math.atan2(dy, dx) * (180 / Math.PI);

        m.line.style.width = `${len}px`;
        m.line.style.transform = `translate3d(${screen.x}px, ${screen.y}px, 0) rotate(${angle}deg)`;
    });
}

// ─── 11. BUCLE DE RENDERIZADO OPTIMIZADO ──────────────────────────────────────
function animate(timestamp = 0) {
    requestAnimationFrame(animate);

    // OPTIMIZACIÓN: FPS cap — descarta frames que lleguen antes de FRAME_MIN_TIME
    const delta = timestamp - lastTime;
    if (delta < FRAME_MIN_TIME) return;
    lastTime = timestamp - (delta % FRAME_MIN_TIME);

    if (modeloNeurona && rotacionActiva) {
        modeloNeurona.rotation.y += 0.001;
        needsRender = true;
    }

    controls.update();

    // OPTIMIZACIÓN: render-on-demand — solo dibuja si algo cambió
    if (!needsRender) return;
    needsRender = false;

    renderer.render(scene, camera);
    updateMarkers();
}

animate();

// ─── 12. OPTIMIZACIÓN: PAUSA CUANDO EL TAB NO ESTÁ VISIBLE ───────────────────
document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
        controls.enabled = false;
    } else {
        controls.enabled = true;
        needsRender = true;
    }
});

// ─── EVENTO PARA PRUEBAS ──────────────────────────────────────────────────────
const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();

renderer.domElement.addEventListener('click', (e) => {
    if (!modeloNeurona) return;

    mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;

    raycaster.setFromCamera(mouse, camera);
    const hits = raycaster.intersectObject(modeloNeurona, true);

    if (hits[0]) {
        const puntoMundo = hits[0].point.clone();
        modeloNeurona.worldToLocal(puntoMundo);
        console.log(`new THREE.Vector3(${puntoMundo.x.toFixed(2)}, ${puntoMundo.y.toFixed(2)}, ${puntoMundo.z.toFixed(2)})`);
    }
});

// ─── 13. RESPONSIVE ──────────────────────────────────────────────────────────
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    needsRender = true;
});

window.addEventListener('keydown', (e) => {
    if (e.code === 'Space') {
        rotacionActiva = !rotacionActiva;
        console.log('Rotación:', rotacionActiva ? 'activa' : 'pausada');
    }
});