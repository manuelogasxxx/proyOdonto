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
renderer.setPixelRatio(window.devicePixelRatio);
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
// Cada marcador tiene una posición en el espacio 3D del modelo y su contenido.
// Ajusta las coordenadas xyz a los puntos de interés de tu modelo.
//se cambió position por localPosition para que ahora sean hijos del modelo
const MARKER_DATA = [
    {
        id: 'nucleo',
        num:1,
        position: new THREE.Vector3(-1.07, 0.04, 0.62),
        title: 'Nucleo',
        body: 'El elemento principal y más importante del soma es el núcleo, en el que se hayan las instrucciones genéticas que rigen la formación, crecimiento, funcionamiento y muerte de la neurona, es decir el ADN.',
        color: '#944712'
    },
    {
        id: 'axon',
        num:2,
        position: new THREE.Vector3(-0.80, -0.17, 0.18),
        title: 'Axón',
        body: 'Prolongación larga que conduce impulsos eléctricos desde el soma hacia otras neuronas o músculos. Puede medir hasta 1 metro en humanos.',
        color: '#7a6b85',
    },
    {
        id: 'dendrite',
        num:3,
        position: new THREE.Vector3(-0.83, 0.40, -0.20),
        title: 'Dendritas',
        body: 'Extensiones cortas y ramificadas que reciben señales de otras neuronas y las transmiten al cuerpo celular (soma).',
        color: '#7a6b85',
    },
    {
        id: 'cellSwa',
        num:4,
        position: new THREE.Vector3(-0.50, -0.31, 0.20),
        title: 'Célula de Schwann',
        body: 'Las células de Schwann, también llamadas neurolemocitos, constituyen un tipo específico de células gliales situadas en el sistema nervioso periférico. Las células gliales son células del tejido nervioso encargadas de realizar funciones auxiliares y de soporte de las neuronas (sostén, nutrición o guía y control de las migraciones neuronales en las primeras fases del desarrollo, entre otras).',
        color: '#ff6b9d',
    },
    {
        id: 'soma',
        num:5,
        position: new THREE.Vector3(-1.12, 0.22, 0.40),
        title: 'Soma (Cuerpo Celular)',
        body: 'Núcleo de la neurona. Contiene el núcleo celular y la maquinaria metabólica que mantiene viva a la célula.',
        color: '#7a6b85',
    },
    {
        id: 'myelin',
        num:6,
        position: new THREE.Vector3(-0.12, -0.27, 0.02),
        title: 'Vaina de Mielina',
        body: 'Capa aislante de lípidos producida por células de Schwann. Acelera la conducción del impulso nervioso hasta 100 m/s.',
        color: '#ffd166',
    },
    {
        id: 'Terminal Axón',
        num:7,
        position: new THREE.Vector3(1.61, -0.53, -0.66),
        title: 'Nodo de Ranvier',
        body: 'Los nódulos de Ranvier, o nodos de Ranvier, son unas pequeñas aperturas que se encuentran de manera intercalada entre las vainas de mielina que cubren los axones neuronales. Permiten el contacto entre el axón con el espacio extracelular, y con esto, hacen posible la entrada de electrolitos de sodio, de potasio, y otros elementos químicos.',
        color: '#7a6b85',
    }
];

// ─── 5. CSS PARA MARCADORES Y PANEL ──────────────────────────────────────────
const style = document.createElement('style');
style.textContent = `
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { overflow: hidden; background: #050a14; font-family: 'Segoe UI', sans-serif; }

  /* Overlay container (NO intercepta clicks salvo en sus hijos) */
  #markers-overlay {
    position: fixed; inset: 0;
    pointer-events: none;
    z-index: 10;
  }

  /* Punto marcador */
  .marker {
    position: absolute;
    width: 14px; height: 14px;
    border-radius: 50%;
    border: 2px solid rgba(255,255,255,0.9);
    cursor: pointer;
    pointer-events: all;
    transform: translate(-50%, -50%);
    transition: transform 0.2s ease, box-shadow 0.2s ease;
    z-index: 11;
  }
  .marker::after {
    content: '';
    position: absolute;
    inset: -5px;
    border-radius: 50%;
    border: 1px solid currentColor;
    opacity: 0.4;
    animation: pulse 2s infinite;
  }
  .marker:hover {
    transform: translate(-50%, -50%) scale(1.4);
  }
  @keyframes pulse {
    0%, 100% { transform: scale(1); opacity: 0.4; }
    50% { transform: scale(1.7); opacity: 0; }
  }

  /* Línea conectora */
  .marker-line {
    position: absolute;
    pointer-events: none;
    transform-origin: 0 0;
    height: 1px;
    background: linear-gradient(90deg, rgba(255,255,255,0.7) 0%, rgba(255,255,255,0.0) 100%);
    z-index: 10;
  }

  /* Etiqueta de nombre junto al marcador */
  .marker-label {
    position: absolute;
    font-size: 11px;
    font-weight: 600;
    letter-spacing: 0.06em;
    color: rgba(255,255,255,0.85);
    white-space: nowrap;
    pointer-events: none;
    text-shadow: 0 1px 6px rgba(0,0,0,0.8);
    transform: translateY(-50%);
  }

  /* Panel de información */
  #info-panel {
    position: fixed;
    bottom: 32px; right: 32px;
    width: 300px;
    background: rgba(8, 16, 30, 0.88);
    backdrop-filter: blur(18px);
    border: 1px solid rgba(255,255,255,0.12);
    border-radius: 16px;
    padding: 24px;
    pointer-events: all;
    z-index: 20;
    transform: translateY(20px);
    opacity: 0;
    transition: opacity 0.3s ease, transform 0.3s ease;
    box-shadow: 0 8px 40px rgba(0,0,0,0.5);
  }
  #info-panel.visible {
    opacity: 1;
    transform: translateY(0);
  }
  #info-panel .panel-accent {
    width: 36px; height: 3px;
    border-radius: 2px;
    margin-bottom: 14px;
  }
  #info-panel h2 {
    font-size: 17px;
    font-weight: 700;
    color: #fff;
    margin-bottom: 10px;
    letter-spacing: 0.02em;
  }
  #info-panel p {
    font-size: 13px;
    line-height: 1.7;
    color: rgba(255,255,255,0.65);
  }
  #panel-close {
    position: absolute;
    top: 14px; right: 16px;
    background: none;
    border: none;
    color: rgba(255,255,255,0.4);
    font-size: 18px;
    cursor: pointer;
    pointer-events: all;
    line-height: 1;
    transition: color 0.2s;
  }
  #panel-close:hover { color: #fff; }
`;
document.head.appendChild(style);

// ─── 6. DOM PARA MARCADORES ───────────────────────────────────────────────────
const overlay = document.createElement('div');
overlay.id = 'markers-overlay';
document.body.appendChild(overlay);

// Panel de info
const infoPanel = document.createElement('div');
infoPanel.id = 'info-panel';
infoPanel.innerHTML = `
  <button id="panel-close">✕</button>
  <div class="panel-accent" id="panel-accent"></div>
  <h2 id="panel-title"></h2>
  <p id="panel-body"></p>
`;
document.body.appendChild(infoPanel);

//resolvió el bug para cerrar el panel
// Asignamos el evento al panel completo
infoPanel.addEventListener('click', (e) => {
    // Verificamos si el clic ocurrió específicamente en (o dentro de) #panel-close
    if (e.target.closest('#panel-close')) {
        console.log("¡Clic detectado con éxito!");
        
        e.stopPropagation(); // Evita que el clic pase a elementos de Three.js
        infoPanel.classList.remove('visible');
        activeMarker = null;
    }
});

// ─── 7. CREAR MARCADORES EN DOM ───────────────────────────────────────────────
let activeMarker = null;

const domMarkers = MARKER_DATA.map((data) => {
    // Punto
    const dot = document.createElement('div');
    dot.className = 'marker';
    dot.style.background = data.color;
    dot.style.color = data.color;
    dot.style.boxShadow = `0 0 10px ${data.color}88`;
    dot.dataset.id = data.id;

    // Línea decorativa
    const line = document.createElement('div');
    line.className = 'marker-line';

    // Etiqueta
    const label = document.createElement('div');
    label.className = 'marker-label';
    //esta parte muestra en el interactivo
    //label.textContent = data.title;
    label.textContent = data.num;
    //
    label.style.color = '#FFFFFF';

    overlay.appendChild(line);
    overlay.appendChild(dot);
    overlay.appendChild(label);

    // Click → abrir panel
    /*dot.addEventListener('click', (e) => {
        e.stopPropagation();
        activeMarker = data.id;
        document.getElementById('panel-accent').style.background = data.color;
        document.getElementById('panel-title').textContent = data.title;
        document.getElementById('panel-body').textContent = data.body;
        infoPanel.classList.add('visible');
    });*/
    dot.addEventListener('click', (e) => {
        e.stopPropagation();
        activeMarker = data.id;
        document.getElementById('panel-accent').style.background = data.color;

        // Dejamos el h2 vacío (o puedes eliminarlo del HTML)
        document.getElementById('panel-title').textContent = '';

        // Inyectamos el título y el cuerpo juntos en el párrafo usando innerHTML
        document.getElementById('panel-body').innerHTML = `<strong>${data.title}</strong><br><br>${data.body}`;

        infoPanel.classList.add('visible');
    });

    return { dot, line, label, worldPos: data.position.clone() };
});

// ─── 8. CARGAR MODELO ────────────────────────────────────────────────────────
const loader = new GLTFLoader();
let modeloNeurona;

//en esta parte se cambia el modelo a mostrar.
loader.load('./src/models/neurona_moderna.glb', (gltf) => {
    modeloNeurona = gltf.scene;
    const box = new THREE.Box3().setFromObject(modeloNeurona);
    const center = box.getCenter(new THREE.Vector3());
    modeloNeurona.position.sub(center);
    scene.add(modeloNeurona);
    console.log('Modelo cargado con éxito');
}, undefined, (err) => {
    console.error('Error cargando el modelo:', err);
});

// ─── 9. HELPER: PROYECTAR PUNTO 3D → 2D PANTALLA ─────────────────────────────
const _vec = new THREE.Vector3();

function toScreenPosition(worldPos) {
    _vec.copy(worldPos);
    _vec.project(camera); // NDC [-1, 1]
    return {
        x: (_vec.x * 0.5 + 0.5) * window.innerWidth,
        y: (-_vec.y * 0.5 + 0.5) * window.innerHeight,
        // z positivo = frente a la cámara
        visible: _vec.z < 1,
    };
}

// ─── 10. BUCLE DE RENDERIZADO ─────────────────────────────────────────────────
// Offset en pantalla para la línea y etiqueta (px)
const LABEL_OFFSET_X = 16;
const LABEL_OFFSET_Y = -24;

function animate() {
    requestAnimationFrame(animate);

    /*if (modeloNeurona) {
      modeloNeurona.rotation.y += 0.001;
    }*/
    if (modeloNeurona && rotacionActiva) {
        modeloNeurona.rotation.y += 0.001;
    }

    controls.update();
    renderer.render(scene, camera);

    // Actualizar posición de cada marcador en pantalla
    domMarkers.forEach(({ dot, line, label, worldPos }) => {
        const screen = toScreenPosition(worldPos);

        if (!screen.visible) {
            dot.style.opacity = '0';
            line.style.opacity = '0';
            label.style.opacity = '0';
            return;
        }

        dot.style.opacity = '1';
        dot.style.left = `${screen.x}px`;
        dot.style.top = `${screen.y}px`;

        // Etiqueta a la derecha del punto
        label.style.opacity = '1';
        label.style.left = `${screen.x + 12}px`;
        label.style.top = `${screen.y}px`;

        // Línea decorativa corta hacia arriba-derecha
        const lx = screen.x;
        const ly = screen.y;
        const ex = screen.x + LABEL_OFFSET_X * 2.5;
        const ey = screen.y + LABEL_OFFSET_Y;
        const dx = ex - lx;
        const dy = ey - ly;
        const len = Math.sqrt(dx * dx + dy * dy);
        const angle = Math.atan2(dy, dx) * (180 / Math.PI);

        line.style.left = `${lx}px`;
        line.style.top = `${ly}px`;
        line.style.width = `${len}px`;
        line.style.transform = `rotate(${angle}deg)`;
        line.style.opacity = '0.5';
    });
}

animate();

//para las pruebitas
renderer.domElement.addEventListener('click', (e) => {
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2(
        (e.clientX / window.innerWidth) * 2 - 1,
        -(e.clientY / window.innerHeight) * 2 + 1
    );
    raycaster.setFromCamera(mouse, camera);
    const hits = raycaster.intersectObject(modeloNeurona, true);
    if (hits[0]) {
        const p = hits[0].point;
        console.log(`new THREE.Vector3(${p.x.toFixed(2)}, ${p.y.toFixed(2)}, ${p.z.toFixed(2)})`);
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