// src/core/Modelo3DViewer.js
//
// Motor reutilizable para las páginas de modelos 3D.
// Toda la lógica que antes se repetía en cada archivo (escena, cámara,
// renderer, luces, overlay de marcadores, panel de info, pantalla de
// carga, resize, raycaster de depuración) vive aquí UNA sola vez.
//
// Cada modelo solo aporta su configuración: contenedor, .glb y marcadores.
// Ver membranaCelular.js como ejemplo de uso (queda en ~15 líneas).

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { text } from '../CSS/textStyle.js';

// El <style> de textStyle solo se inyecta una vez, aunque en el futuro
// hubiera más de un viewer en la misma página.
let estiloInyectado = false;
function inyectarEstiloGlobal() {
    if (estiloInyectado) return;
    const style = document.createElement('style');
    style.textContent = text;
    document.head.appendChild(style);
    estiloInyectado = true;
}

const LABEL_OFFSET_X = 16;
const LABEL_OFFSET_Y = -24;

export class Modelo3DViewer {
    /**
     * @param {Object} config
     * @param {string} config.containerId            id del <div> contenedor, ej. 'scene-container'
     * @param {string} config.modelUrl                ruta al .glb
     * @param {Array}  config.markers                 MARKER_DATA: [{ id, num, position, title, body, color }]
     * @param {string} [config.backgroundColor]       color de fondo de la escena (default '#6d6b6b')
     * @param {[number,number,number]} [config.cameraPosition]  default [0, 1, 2]
     * @param {number} [config.fov]                   default 40
     * @param {boolean} [config.debugRaycaster]        si true, loguea en consola la posición local
     *                                                  al hacer click (útil para ubicar marcadores
     *                                                  nuevos). Déjalo en false en producción.
     * @param {boolean} [config.spacebarTogglesRotation] default true
     */
    constructor(config) {
        this.config = {
            backgroundColor: '#6d6b6b',
            cameraPosition: [0, 1, 2],
            fov: 40,
            debugRaycaster: false,
            spacebarTogglesRotation: true,
            ...config,
        };

        this.container = document.getElementById(this.config.containerId);
        if (!this.container) {
            throw new Error(`Modelo3DViewer: no se encontró #${this.config.containerId} en el HTML`);
        }
        if (!this.config.modelUrl) {
            throw new Error('Modelo3DViewer: falta config.modelUrl');
        }

        this.rotacionActiva = false;
        this.modelo = null;
        this.activeMarker = null;
        this.domMarkers = [];

        this._vec = new THREE.Vector3();
        this._tempWorldVec = new THREE.Vector3();
        this._raycaster = new THREE.Raycaster();
        this._mouse = new THREE.Vector2();

        // Bind una sola vez para poder pasarlo a requestAnimationFrame
        this._animate = this._animate.bind(this);
    }

    /** Arranca el viewer: escena, DOM, marcadores, carga del modelo y loop. */
    init() {
        inyectarEstiloGlobal();
        this._setupEscena();
        this._setupDom();
        this._crearMarcadores();
        this._cargarModelo();
        this._setupEventos();
        this._animate();
        return this;
    }

    // ─── Escena base ──────────────────────────────────────────────────
    _setupEscena() {
        const { backgroundColor, cameraPosition, fov } = this.config;

        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(backgroundColor);

        this.camera = new THREE.PerspectiveCamera(
            fov,
            this.container.clientWidth / this.container.clientHeight,
            0.1,
            1000
        );
        this.camera.position.set(...cameraPosition);

        this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.container.appendChild(this.renderer.domElement);

        this.controls = new OrbitControls(this.camera, this.renderer.domElement);
        this.controls.enableDamping = true;

        this.scene.add(new THREE.AmbientLight(0xffffff, 0.6));
        const dirLight = new THREE.DirectionalLight(0xffffff, 1);
        dirLight.position.set(10, 10, 10);
        this.scene.add(dirLight);
    }

    // ─── DOM: overlay de marcadores, panel de info, pantalla de carga ──
    _setupDom() {
        this.overlay = document.createElement('div');
        this.overlay.id = 'markers-overlay';
        this.container.appendChild(this.overlay);

        this.infoPanel = document.createElement('div');
        this.infoPanel.id = 'info-panel';
        this.infoPanel.innerHTML = `
          <button id="panel-close">✕</button>
          <div class="panel-accent" id="panel-accent"></div>
          <h2 id="panel-title"></h2>
          <p id="panel-body"></p>
        `;
        this.container.appendChild(this.infoPanel);

        this.loadingScreen = document.createElement('div');
        this.loadingScreen.id = 'loading-screen';
        this.loadingScreen.innerHTML = `
          <div class="spinner"></div>
          <div id="loading-text" style="font-size:14px;font-weight:600;letter-spacing:0.05em;color:rgba(255,255,255,0.8);">Cargando modelo... 0%</div>
        `;
        this.container.appendChild(this.loadingScreen);

        this.infoPanel.addEventListener('click', (e) => {
            if (e.target.closest('#panel-close')) {
                e.stopPropagation();
                this.infoPanel.classList.remove('visible');
                this.activeMarker = null;
            }
        });
    }

    // ─── Marcadores ─────────────────────────────────────────────────────
    _crearMarcadores() {
        this.domMarkers = this.config.markers.map((data) => {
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

            this.overlay.appendChild(line);
            this.overlay.appendChild(dot);
            this.overlay.appendChild(label);

            dot.addEventListener('click', (e) => {
                e.stopPropagation();
                this.activeMarker = data.id;
                this.infoPanel.querySelector('#panel-accent').style.background = data.color;
                this.infoPanel.querySelector('#panel-title').textContent = '';
                this.infoPanel.querySelector('#panel-body').innerHTML =
                    `<strong>${data.title}</strong><br><br>${data.body}`;
                this.infoPanel.classList.add('visible');
            });

            return { dot, line, label, localPos: data.position.clone() };
        });
    }

    // ─── Carga del modelo ───────────────────────────────────────────────
    _cargarModelo() {
        const loader = new GLTFLoader();
        const loadingText = this.loadingScreen.querySelector('#loading-text');

        loader.load(
            this.config.modelUrl,
            (gltf) => {
                this.modelo = gltf.scene;
                const box = new THREE.Box3().setFromObject(this.modelo);
                const center = box.getCenter(new THREE.Vector3());
                this.modelo.position.sub(center);
                this.scene.add(this.modelo);

                this.loadingScreen.classList.add('hidden');
                setTimeout(() => {
                    if (this.loadingScreen.parentNode) {
                        this.loadingScreen.parentNode.removeChild(this.loadingScreen);
                    }
                }, 500);
            },
            (xhr) => {
                if (xhr.total > 0) {
                    loadingText.textContent = `Cargando modelo... ${Math.round((xhr.loaded / xhr.total) * 100)}%`;
                } else {
                    loadingText.textContent = `Cargando modelo... ${(xhr.loaded / 1024 / 1024).toFixed(2)} MB`;
                }
            },
            (err) => {
                console.error('Error cargando el modelo:', err);
                loadingText.textContent = 'Error al cargar el modelo ❌';
                const spinner = this.loadingScreen.querySelector('.spinner');
                if (spinner) spinner.style.display = 'none';
            }
        );
    }

    // ─── Proyección 3D → 2D dentro del contenedor ───────────────────────
    _toScreenPosition(worldPos) {
        this._vec.copy(worldPos);
        this._vec.project(this.camera);
        return {
            x: (this._vec.x * 0.5 + 0.5) * this.container.clientWidth,
            y: (-this._vec.y * 0.5 + 0.5) * this.container.clientHeight,
            visible: this._vec.z < 1,
        };
    }

    // ─── Loop de renderizado ─────────────────────────────────────────────
    _animate() {
        requestAnimationFrame(this._animate);

        if (this.modelo && this.rotacionActiva) {
            this.modelo.rotation.y += 0.001;
        }

        this.controls.update();
        this.renderer.render(this.scene, this.camera);

        this.domMarkers.forEach(({ dot, line, label, localPos }) => {
            this._tempWorldVec.copy(localPos);
            if (this.modelo) this.modelo.localToWorld(this._tempWorldVec);

            const screen = this._toScreenPosition(this._tempWorldVec);

            if (!screen.visible) {
                const hideStyle = 'scale(0)';
                if (dot.style.transform !== hideStyle) {
                    dot.style.transform = hideStyle;
                    line.style.transform = hideStyle;
                    label.style.transform = hideStyle;
                }
                return;
            }

            dot.style.transform = `translate3d(${screen.x}px, ${screen.y}px, 0) translate(-50%, -50%)`;
            label.style.transform = `translate3d(${screen.x + 12}px, ${screen.y}px, 0) translateY(-50%)`;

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

    // ─── Resize + raycaster de depuración + atajo de teclado ────────────
    _setupEventos() {
        this._resizeObserver = new ResizeObserver(() => {
            const w = this.container.clientWidth;
            const h = this.container.clientHeight;
            if (w === 0 || h === 0) return;
            this.camera.aspect = w / h;
            this.camera.updateProjectionMatrix();
            this.renderer.setSize(w, h);
        });
        this._resizeObserver.observe(this.container);

        if (this.config.debugRaycaster) {
            this.renderer.domElement.addEventListener('click', (e) => {
                if (!this.modelo) return;
                const rect = this.renderer.domElement.getBoundingClientRect();
                this._mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
                this._mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

                this._raycaster.setFromCamera(this._mouse, this.camera);
                const hits = this._raycaster.intersectObject(this.modelo, true);
                if (hits[0]) {
                    const puntoMundo = hits[0].point.clone();
                    this.modelo.worldToLocal(puntoMundo);
                    console.log(`new THREE.Vector3(${puntoMundo.x.toFixed(2)}, ${puntoMundo.y.toFixed(2)}, ${puntoMundo.z.toFixed(2)})`);
                }
            });
        }

        if (this.config.spacebarTogglesRotation) {
            window.addEventListener('keydown', (e) => {
                if (e.code === 'Space') {
                    this.rotacionActiva = !this.rotacionActiva;
                }
            });
        }
    }

    /** Por si algún día se necesita destruir el viewer (ej. una SPA). */
    dispose() {
        this._resizeObserver?.disconnect();
        this.renderer?.dispose();
    }
}