//Para la célula procariota
// este código tiene la página con una pantalla de carga
//(modificarle para las demás)
//
// CAMBIO: toda la escena (canvas, marcadores, panel, pantalla de carga)
// ahora vive dentro de #scene-container en vez de document.body/window,
// para que no se monte encima del navbar.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { text } from './CSS/textStyle';

let rotacionActiva = false;

// ─── 0. CONTENEDOR ────────────────────────────────────────────────────────────
// Todo lo que antes iba a document.body ahora va aquí.
const container = document.getElementById('scene-container');
if (!container) {
    throw new Error('Falta <div id="scene-container"></div> en el HTML');
}

// ─── 1. ESCENA BASE ───────────────────────────────────────────────────────────
const scene = new THREE.Scene();
scene.background = new THREE.Color("#6d6b6b");
const camera = new THREE.PerspectiveCamera(
    40,
    container.clientWidth / container.clientHeight, // antes: window.innerWidth/innerHeight
    0.1,
    1000
);
camera.position.set(15, 10, 20);

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setSize(container.clientWidth, container.clientHeight); // antes: window.innerWidth/innerHeight
// OPTIMIZACIÓN: Limitamos el pixel ratio a un máximo de 2 para no ahogar la GPU
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
container.appendChild(renderer.domElement); // antes: document.body.appendChild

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
    { id: 'Flagelo', num:1, position: new THREE.Vector3(12.90, -4.71, 12.24), title: 'Flajelo', body: 'Organismos moviles parecidos a pelos que que se proyectan desde la superficie de de diversas celulas eucariotas. Escencialmente tienen la misma estructura de los cilios pero se encuentran en menor número.', color: '#7f99b1' },
    { id: 'Cilios', num:2, position: new THREE.Vector3(9.43, -1.40, -2.83), title: 'Cilios', body: 'Organelos moviles parecidos a pelos que se proyectan desde la superficie de de diversas celulas eucariotas. Los cilios tienden a existir en grandes cantidades en la superficie de la celula', color: '#178c95' },
    { id: 'Nucleoide', num:3, position: new THREE.Vector3(2.09, 3.79, 0.40), title: 'Necleiode', body: 'la region no muy definida de una celula procariota que contiene su material genetico', color: '#ff6b9d' },
    { id: 'Plasmido', num:4, position: new THREE.Vector3(4.27, 2.12, 3.88), title: 'Plasmido', body: 'Las células de Schwann, también llamadas neurolemocitos, constituyen un tipo específico de células gliales... ', color: '#ff6b9d' },
    { id: 'Ribosomas', num:5, position: new THREE.Vector3(7.52, -1.05, 6.19), title: 'Ribosoma', body: 'Se definen como gránulos densos pequeños de DNA y proteínas que unen los aminoácidos formando proteínas. Se clasifican en "fijos" (unidos a la superficie citoplasmática de los orgánulos) y "libres" (suspendidos libremente en el citoplasma)', color: '#0e0eb7' },
    { id: 'Periplasma', num:6, position: new THREE.Vector3(2.31, 3.31, 5.65), title: 'Periplasma', body: '', color: '#742b98' },
    { id: 'Pared Celular', num:7, position: new THREE.Vector3(3.17, 2.60, 7.08), title: 'Pared Celular', body: 'Estructura rígida e inerte que provee andamiajey la protección a la célula', color: '#b17c0c' },
	{ id: 'Membrana Celular', num:8, position: new THREE.Vector3(3.27, 2.25, 6.70), title: 'Membrana Celular', body: 'Se define como la membrana que sirve como puerta y como barrera para la entrada y salida de sustancias de la célula', color: '#146257' }
];

// ─── 5. CSS OPTIMIZADO PARA TRANSFORMS Y PANTALLA DE CARGA ───────────────────
const style = document.createElement('style');
style.textContent = text;
document.head.appendChild(style);

// ─── 6. DOM PARA MARCADORES Y PANTALLA DE CARGA ───────────────────────────────
// IMPORTANTE: se cuelgan de "container" (no de document.body) para quedar
// recortados dentro de él. Además, en tu CSS (textStyle.js) las reglas
// #markers-overlay, #info-panel, #loading-screen, .marker, .marker-line,
// .marker-label deben usar "position: absolute" (relativas a #scene-container,
// que debe tener "position: relative") en vez de "position: fixed"
// (que las ancla a toda la ventana).
const overlay = document.createElement('div');
overlay.id = 'markers-overlay';
container.appendChild(overlay); // antes: document.body.appendChild

const infoPanel = document.createElement('div');
infoPanel.id = 'info-panel';
infoPanel.innerHTML = `
  <button id="panel-close">✕</button>
  <div class="panel-accent" id="panel-accent"></div>
  <h2 id="panel-title"></h2>
  <p id="panel-body"></p>
`;
container.appendChild(infoPanel); // antes: document.body.appendChild

const loadingScreen = document.createElement('div');
loadingScreen.id = 'loading-screen';
loadingScreen.innerHTML = `
  <div class="spinner"></div>
  <div id="loading-text" style="font-size: 14px; font-weight: 600; letter-spacing: 0.05em; color: rgba(255,255,255,0.8);">Cargando modelo... 0%</div>
`;
container.appendChild(loadingScreen); // antes: document.body.appendChild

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

    // OPTIMIZACIÓN: Guardamos 'localPos' en lugar de un 'worldPos' estático
    return { dot, line, label, localPos: data.position.clone() };
});

// ─── 8. CARGAR MODELO ────────────────────────────────────────────────────────
const loader = new GLTFLoader();
let modeloNeurona;

loader.load(
    './src/models/celula_procariota.glb',

    // Función onLoad (Éxito)
    (gltf) => {
        modeloNeurona = gltf.scene;
        const box = new THREE.Box3().setFromObject(modeloNeurona);
        const center = box.getCenter(new THREE.Vector3());
        modeloNeurona.position.sub(center);
        scene.add(modeloNeurona);
        console.log('Modelo cargado con éxito');

        // Ocultamos la pantalla de carga suavemente
        const screen = document.getElementById('loading-screen');
        screen.classList.add('hidden');

        // La eliminamos del DOM por completo después de la transición
        setTimeout(() => {
            if(screen.parentNode) screen.parentNode.removeChild(screen);
        }, 500);
    },

    // Función onProgress (Progreso)
    (xhr) => {
        const loadingText = document.getElementById('loading-text');
        if (xhr.total > 0) {
            const percentComplete = (xhr.loaded / xhr.total) * 100;
            loadingText.textContent = `Cargando modelo... ${Math.round(percentComplete)}%`;
        } else {
            const megabytes = (xhr.loaded / 1024 / 1024).toFixed(2);
            loadingText.textContent = `Cargando modelo... ${megabytes} MB`;
        }
    },

    // Función onError (Fallo)
    (err) => {
        console.error('Error cargando el modelo:', err);
        document.getElementById('loading-text').textContent = 'Error al cargar el modelo ❌';
        document.querySelector('.spinner').style.display = 'none';
    }
);

// ─── 9. HELPER: PROYECTAR PUNTO 3D → 2D DENTRO DEL CONTENEDOR ────────────────
const _vec = new THREE.Vector3();

function toScreenPosition(worldPos) {
    _vec.copy(worldPos);
    _vec.project(camera);
    return {
        // antes: window.innerWidth / window.innerHeight
        x: (_vec.x * 0.5 + 0.5) * container.clientWidth,
        y: (-_vec.y * 0.5 + 0.5) * container.clientHeight,
        visible: _vec.z < 1,
    };
}

// ─── 10. BUCLE DE RENDERIZADO OPTIMIZADO ──────────────────────────────────────
const LABEL_OFFSET_X = 16;
const LABEL_OFFSET_Y = -24;
const _tempWorldVec = new THREE.Vector3(); // Evita instanciar vectores en el bucle

function animate() {
    requestAnimationFrame(animate);

    if (modeloNeurona && rotacionActiva) {
        modeloNeurona.rotation.y += 0.001;
    }

    controls.update();
    renderer.render(scene, camera);

    // Actualizar posición de cada marcador
    domMarkers.forEach(({ dot, line, label, localPos }) => {
        // SOLUCIÓN AL BUG DE ROTACIÓN: Transformamos la posición local a global dinámicamente
        _tempWorldVec.copy(localPos);
        if (modeloNeurona) {
            modeloNeurona.localToWorld(_tempWorldVec);
        }

        const screen = toScreenPosition(_tempWorldVec);

        if (!screen.visible) {
            const hideStyle = 'scale(0)';
            if (dot.style.transform !== hideStyle) {
                dot.style.transform = hideStyle;
                line.style.transform = hideStyle;
                label.style.transform = hideStyle;
            }
            return;
        }

        // OPTIMIZACIÓN: Traducimos posiciones usando translate3d (Cómputo en GPU)
        dot.style.transform = `translate3d(${screen.x}px, ${screen.y}px, 0) translate(-50%, -50%)`;

        // Etiqueta a la derecha del punto
        label.style.transform = `translate3d(${screen.x + 12}px, ${screen.y}px, 0) translateY(-50%)`;

        // Línea decorativa
        const lx = screen.x;
        const ly = screen.y;
        const ex = screen.x + LABEL_OFFSET_X * 2.5;
        const ey = screen.y + LABEL_OFFSET_Y;
        const dx = ex - lx;
        const dy = ey - ly;
        const len = Math.sqrt(dx * dx + dy * dy);
        const angle = Math.atan2(dy, dx) * (180 / Math.PI);

        line.style.width = `${len}px`;
        line.style.transform = `translate3d(${lx}px, ${ly}px, 0) rotate(${angle}deg)`;
    });
}

animate();

// ─── EVENTO PARA PRUEBAS (CORREGIDO) ──────────────────────────────────────────
// OPTIMIZACIÓN: Declaramos el Raycaster y Mouse fuera del evento para reutilizarlos siempre
const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();

renderer.domElement.addEventListener('click', (e) => {
    if (!modeloNeurona) return;

    // Coordenadas relativas al canvas (no a la ventana), para que el click
    // sea correcto sin importar dónde esté colocado #scene-container.
    const rect = renderer.domElement.getBoundingClientRect();
    mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

    raycaster.setFromCamera(mouse, camera);
    const hits = raycaster.intersectObject(modeloNeurona, true);

    if (hits[0]) {
        // 1. Clonamos el punto del impacto (que está en coordenadas del mundo)
        const puntoMundo = hits[0].point.clone();

        // 2. Lo transformamos al espacio LOCAL de la neurona
        modeloNeurona.worldToLocal(puntoMundo);

        // 3. Imprimimos el punto local corregido
        console.log(`new THREE.Vector3(${puntoMundo.x.toFixed(2)}, ${puntoMundo.y.toFixed(2)}, ${puntoMundo.z.toFixed(2)})`);
    }
});

// ─── 11. RESPONSIVE ──────────────────────────────────────────────────────────
// ResizeObserver en vez de "window.resize": reacciona al tamaño real del
// contenedor (por ejemplo si el navbar cambia de alto al colapsar en móvil,
// o si el layout cambia sin que cambie el tamaño de la ventana).
const resizeObserver = new ResizeObserver(() => {
    const w = container.clientWidth;
    const h = container.clientHeight;
    if (w === 0 || h === 0) return;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
});
resizeObserver.observe(container);

window.addEventListener('keydown', (e) => {
    if (e.code === 'Space') {
        rotacionActiva = !rotacionActiva;
        console.log('Rotación:', rotacionActiva ? 'activa' : 'pausada');
    }
});