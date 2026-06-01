//este archivo recibe un objeto de tipo configuración y lo muestra
//es un motor de visualización genérico


// js/InteractiveViewer.js
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

export class InteractiveViewer {
    constructor(config) {
        this.config = config;
        this.rotacionActiva = false;
        this.activeMarkerId = null;
        this.domMarkers = [];
        this.model = null;

        this._vec = new THREE.Vector3(); // Helper reutilizable para evitar GC garbage collection

        this.initBase();
        this.initDOMContainers();
        this.loadModel();
        this.createMarkers();
        this.initEvents();
        this.animate();
    }

    initBase() {
        this.scene = new THREE.Scene();
        this.camera = new THREE.PerspectiveCamera(40, window.innerWidth / window.innerHeight, 0.1, 1000);
        this.camera.position.copy(this.config.cameraInitPos || new THREE.Vector3(0, 2, 5));

        this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(window.devicePixelRatio);
        document.body.appendChild(this.renderer.domElement);

        this.controls = new OrbitControls(this.camera, this.renderer.domElement);
        this.controls.enableDamping = true;

        // Luces configurables
        this.scene.add(new THREE.AmbientLight(0xffffff, this.config.ambientLightIntensity || 0.6));
        this.dirLight = new THREE.DirectionalLight(0xffffff, this.config.dirLightIntensity || 1);
        this.dirLight.position.set(10, 10, 10);
        this.scene.add(this.dirLight);
    }

    initDOMContainers() {
        // Contenedor de Marcadores
        this.overlay = document.createElement('div');
        this.overlay.id = 'markers-overlay';
        document.body.appendChild(this.overlay);

        // Panel Informativo
        this.infoPanel = document.createElement('div');
        this.infoPanel.id = 'info-panel';
        this.infoPanel.innerHTML = `
            <button id="panel-close">✕</button>
            <div class="panel-accent" id="panel-accent"></div>
            <p id="panel-body"></p>
        `;
        document.body.appendChild(this.infoPanel);
    }

    loadModel() {
        const loader = new GLTFLoader();
        loader.load(this.config.modelPath, (gltf) => {
            this.model = gltf.scene;
            const box = new THREE.Box3().setFromObject(this.model);
            const center = box.getCenter(new THREE.Vector3());
            this.model.position.sub(center); // Centrar geometría
            this.scene.add(this.model);
            console.log('Modelo cargado exitosamente.');
        }, undefined, (err) => console.error('Error cargando el modelo:', err));
    }

    createMarkers() {
        //es necessario validar si existen los marcadores
        if (!this.config.markers) return;

        this.domMarkers = this.config.markers.map((data) => {
            //verificar esta parte 
            const markerPos = data.localPosition || data.position;

            // Validación extra por si acaso un marcador viene vacío
            if (!markerPos) {
                console.warn(`El marcador con ID "${data.id}" no tiene una posición válida asignada.`);
                return null;
            }
            const dot = document.createElement('div');
            dot.className = 'marker';
            dot.style.backgroundColor = data.color;
            dot.style.color = data.color;
            dot.style.boxShadow = `0 0 10px ${data.color}88`;

            const line = document.createElement('div');
            line.className = 'marker-line';

            const label = document.createElement('div');
            label.className = 'marker-label';
            label.textContent = data.num;
            label.style.color = '#FFFFFF';

            this.overlay.appendChild(line);
            this.overlay.appendChild(dot);
            this.overlay.appendChild(label);

            // Evento Click
            dot.addEventListener('click', (e) => {
                e.stopPropagation();
                this.activeMarkerId = data.id;
                document.getElementById('panel-accent').style.background = data.color;
                document.getElementById('panel-body').innerHTML = `<strong>${data.title}</strong><br><br>${data.body}`;
                this.infoPanel.classList.add('visible');
            });

            //return { dot, line, label, localPos: data.localPosition.clone() };
            return { dot, line, label, localPos: markerPos.clone() };
        }).filter(marker => marker !== null);
    }

    toScreenPosition(worldPos) {
        this._vec.copy(worldPos);
        this._vec.project(this.camera);
        return {
            x: (this._vec.x * 0.5 + 0.5) * window.innerWidth,
            y: (-this._vec.y * 0.5 + 0.5) * window.innerHeight,
            visible: this._vec.z < 1
        };
    }

    initEvents() {
        // Cierre del panel
        this.infoPanel.addEventListener('click', (e) => {
            if (e.target.closest('#panel-close')) {
                e.stopPropagation();
                this.infoPanel.classList.remove('visible');
                this.activeMarkerId = null;
            }
        });

        // Redimensionamiento de pantalla
        window.addEventListener('resize', () => {
            this.camera.aspect = window.innerWidth / window.innerHeight;
            this.camera.updateProjectionMatrix();
            this.renderer.setSize(window.innerWidth, window.innerHeight);
        });

        // Control de rotación con espacio
        window.addEventListener('keydown', (e) => {
            if (e.code === 'Space') {
                this.rotacionActiva = !this.rotacionActiva;
            }
        });

        // Modo debug: Raycaster para capturar coordenadas locales
        this.renderer.domElement.addEventListener('click', (e) => {
            if (!this.model) return;
            const raycaster = new THREE.Raycaster();
            const mouse = new THREE.Vector2(
                (e.clientX / window.innerWidth) * 2 - 1,
                -(e.clientY / window.innerHeight) * 2 + 1
            );
            raycaster.setFromCamera(mouse, this.camera);
            const hits = raycaster.intersectObject(this.model, true);
            if (hits[0]) {
                // Convertir punto de impacto global a coordenadas locales del modelo
                const localPoint = this.model.worldToLocal(hits[0].point.clone());
                console.log(`localPosition: new THREE.Vector3(${localPoint.x.toFixed(2)}, ${localPoint.y.toFixed(2)}, ${localPoint.z.toFixed(2)})`);
            }
        });
    }

    animate() {
        requestAnimationFrame(() => this.animate());

        if (this.model && this.rotacionActiva) {
            this.model.rotation.y += 0.001;
        }

        this.controls.update();
        this.renderer.render(this.scene, this.camera);

        // Renderizado dinámico de marcadores 2D
        const LABEL_OFFSET_X = 16;
        const LABEL_OFFSET_Y = -24;
        const currentWorldPos = new THREE.Vector3();

        this.domMarkers.forEach(({ dot, line, label, localPos }) => {
            if (this.model) {
                // Calcula la posición global en tiempo real considerando la rotación del modelo
                currentWorldPos.copy(localPos).applyMatrix4(this.model.matrixWorld);
            } else {
                currentWorldPos.copy(localPos);
            }

            const screen = this.toScreenPosition(currentWorldPos);

            if (!screen.visible) {
                dot.style.opacity = '0';
                line.style.opacity = '0';
                label.style.opacity = '0';
                return;
            }

            dot.style.opacity = '1';
            dot.style.left = `${screen.x}px`;
            dot.style.top = `${screen.y}px`;

            label.style.opacity = '1';
            label.style.left = `${screen.x + 12}px`;
            label.style.top = `${screen.y}px`;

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
}