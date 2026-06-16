// este código tiene la página con una pantalla de carga 
//(modificarle para las demás)
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

let rotacionActiva = false;

// ─── 1. ESCENA BASE ───────────────────────────────────────────────────────────
const scene = new THREE.Scene();
scene.background = new THREE.Color("#6d6b6b");
const camera = new THREE.PerspectiveCamera(40, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.set(0, 0.2, 0.5);

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setSize(window.innerWidth, window.innerHeight);
// OPTIMIZACIÓN: Limitamos el pixel ratio a un máximo de 2 para no ahogar la GPU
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
    { id: 'Aguja', num:1, position: new THREE.Vector3(-0.07, 0.00, -0.00), title: 'Aguja', body: 'P', color: '#944712' },
    { id: 'Pivote', num:2, position: new THREE.Vector3(-0.05, 0.00, 0.00), title: 'Pivote', body: 'P', color: '#7a6b85' },
    { id: 'Piston', num:3, position: new THREE.Vector3(0.01, 0.00, 0.01), title: 'Pistón', body: 'P', color: '#7a6b85' },
    { id: 'Cilindro', num:4, position: new THREE.Vector3(0.04, 0.00, 0.005), title: 'Cuerpo o Cilindro', body: 'P', color: '#ff6b9d' },
    { id: 'Embolo', num:5, position: new THREE.Vector3(0.08, -0.00, 0.00), title: 'Émbolo', body: 'P', color: '#7a6b85' },
    { id: 'Soporte', num:6, position: new THREE.Vector3(0.07, 0.01, 0.00), title: 'Soporte', body: 'P', color: '#ffd166' }
];

// ─── 5. CSS OPTIMIZADO PARA TRANSFORMS Y PANTALLA DE CARGA ───────────────────
const style = document.createElement('style');
style.textContent = `
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { overflow: hidden; background: #050a14; font-family: 'Segoe UI', sans-serif; }
  #markers-overlay { position: fixed; inset: 0; pointer-events: none; z-index: 10; }

  /* OPTIMIZACIÓN: Usamos transiciones sólo para opacidad y escala. No animamos posiciones top/left */
  .marker {
    position: absolute;
    top: 0; left: 0; /* Anclado en el origen para que translate3d funcione correctamente */
    width: 14px; height: 14px;
    border-radius: 50%;
    border: 2px solid rgba(255,255,255,0.9);
    cursor: pointer;
    pointer-events: all;
    will-change: transform; /* Informa al navegador que este elemento se transformará constantemente */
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

  /* ESTILOS DE LA PANTALLA DE CARGA */
  #loading-screen {
    position: fixed; 
    inset: 0; 
    background: #050a14;
    z-index: 50; 
    display: flex; 
    flex-direction: column; 
    align-items: center; 
    justify-content: center;
    color: white; 
    transition: opacity 0.5s ease;
  }
  #loading-screen.hidden { 
    opacity: 0; 
    pointer-events: none; 
  }
  .spinner { 
    width: 40px; 
    height: 40px; 
    border: 4px solid rgba(255,255,255,0.2); 
    border-top-color: #ff6b9d; 
    border-radius: 50%; 
    animation: spin 1s linear infinite; 
    margin-bottom: 16px; 
  }
  @keyframes spin { 
    to { transform: rotate(360deg); } 
  }
`;
document.head.appendChild(style);

// ─── 6. DOM PARA MARCADORES Y PANTALLA DE CARGA ───────────────────────────────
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

const loadingScreen = document.createElement('div');
loadingScreen.id = 'loading-screen';
loadingScreen.innerHTML = `
  <div class="spinner"></div>
  <div id="loading-text" style="font-size: 14px; font-weight: 600; letter-spacing: 0.05em; color: rgba(255,255,255,0.8);">Cargando modelo... 0%</div>
`;
document.body.appendChild(loadingScreen);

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
    './src/models/medical_syringe.glb', 
    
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

// OPTIMIZACIÓN: Declaramos el Raycaster y Mouse fuera del evento para reutilizarlos siempre
// ─── EVENTO PARA PRUEBAS (CORREGIDO) ──────────────────────────────────────────
const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();

renderer.domElement.addEventListener('click', (e) => {
    if (!modeloNeurona) return;
    
    mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
    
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
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

window.addEventListener('keydown', (e) => {
    if (e.code === 'Space') {
        rotacionActiva = !rotacionActiva;
        console.log('Rotación:', rotacionActiva ? 'activa' : 'pausada');
    }
});