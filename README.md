# Modelos 3D — Laboratorio Multidisciplinario (Facultad de Estomatología, BUAP)

A static website that shows interactive 3D models (molecules, neuroanatomy, physiology, cells, medical equipment) for teaching. Each model page loads a `.glb` file with [Three.js](https://threejs.org/), lets the user orbit and zoom, and shows numbered **markers** on the model that open an information panel when clicked.

There is no backend and no database. The site is plain HTML, CSS and JavaScript (ES modules), so it can be hosted on any static hosting service.

> **Note on language:** the user-facing content and most code comments are in Spanish. This document is in English for developers.

---

## Table of contents

1. [Quick start](#1-quick-start)
2. [Project structure](#2-project-structure)
3. [What each file does](#3-what-each-file-does)
4. [How the 3D viewer works](#4-how-the-3d-viewer-works)
5. [How to add a new model page](#5-how-to-add-a-new-model-page)
6. [How to add or place markers](#6-how-to-add-or-place-markers)
7. [Styling conventions](#7-styling-conventions)
8. [Dependencies](#8-dependencies)
9. [Running locally](#9-running-locally)
10. [Deployment](#10-deployment)
11. [Known issues and to-do list](#11-known-issues-and-to-do-list)

---

## 1. Quick start

```bash
# from the project root (the folder that contains the .html files)
python3 -m http.server 8000
# then open http://localhost:8000/Footer.html
```

You **must** use a local web server. Opening the `.html` files directly (`file://...`) will not work, because browsers block ES modules and `.glb` loading from `file://`.

---

## 2. Project structure

The HTML and JS files reference each other with the paths below. This is the layout the code expects (folders are inferred from the `src=`/`href=`/`import` paths inside the files):

```
/                               ← site root (deploy this folder)
├── Footer.html                 ← home page (welcome + logo + footer)
├── purkinje.html               ← one HTML page per 3D model
├── agua.html, glucosa.html, …  ← other model pages linked from the navbar
│
├── css/
│   └── bootstrap.min.css       ← local copy of Bootstrap 5 CSS (used by Footer.html)
├── js/
│   └── bootstrap.bundle.min.js ← local copy of Bootstrap 5 JS (navbar dropdowns)
│
└── src/
    ├── core/
    │   ├── Modelo3DViewer.js   ← reusable 3D viewer engine (shared by every model page)
    │   └── nav.js              ← <site-nav> navbar web component
    ├── CSS/
    │   ├── style.css           ← global site styles
    │   ├── textStyle.js        ← viewer CSS, injected at runtime by Modelo3DViewer
    │   └── viewer-styles.css   ← older viewer stylesheet (see §7)
    ├── pages/
    │   └── fisiologia/
    │       └── purkinje.js     ← per-model config (model URL, markers, camera)
    ├── models/
    │   └── purkinje_cel_v01.glb← 3D model files
    └── img/
        └── logo2.webp          ← lab logo
```

Convention: **one HTML page + one small JS config file per model**. The config file lives in `src/pages/<category>/`, where `<category>` matches the navbar section (e.g. `fisiologia`, `moleculas`, `neuroanatomia`, `material-medico`).

---

## 3. What each file does

| File | Role |
|---|---|
| `Footer.html` | Home page. Shows the navbar, a welcome message, the lab logo, and a footer with social links (Facebook, Instagram, email) and copyright. The navbar "Home" link points here. |
| `purkinje.html` | Example model page. Contains the navbar, a `#scene-container` div with the page title (`<h1>`), and loads `purkinje.js` as an ES module. All other model pages follow the same template. |
| `src/core/Modelo3DViewer.js` | **The heart of the project.** A reusable class that builds the Three.js scene, camera, renderer, lights, orbit controls, loading screen, markers overlay, info panel, resize handling, and an optional debug raycaster. Each model page only passes configuration to it. |
| `src/core/nav.js` | Defines the `<site-nav>` custom element (web component). It renders the Bootstrap navbar with all menu links. **Edit this file to add/remove pages from the menu**; every page updates automatically. |
| `src/pages/fisiologia/purkinje.js` | Per-model configuration: model path, marker list, camera position. Creates a `Modelo3DViewer` and calls `.init()`. |
| `src/CSS/textStyle.js` | Exports a string (`text`) with the CSS for the viewer (layout, markers, info panel, loading screen). `Modelo3DViewer` injects it into `<head>` once per page. |
| `src/CSS/style.css` | Global styles: CSS variables (colors), a grid "workspace" layout, side panel/menu styles, and a default floating `<h1>` title. |
| `viewer-styles.css` | An earlier, standalone stylesheet for the viewer (markers, info panel, the `pulse` animation). Most of its rules are now duplicated in `textStyle.js`. See §7 and §11. |

---

## 4. How the 3D viewer works

`Modelo3DViewer` is used like this:

```js
import { Modelo3DViewer } from '../../core/Modelo3DViewer.js';
new Modelo3DViewer({ containerId: 'scene-container', modelUrl: '...', markers: [...] }).init();
```

### 4.1 Configuration options

| Option | Type | Default | Description |
|---|---|---|---|
| `containerId` | `string` | **required** | `id` of the `<div>` that will hold the 3D canvas. Usually `'scene-container'`. |
| `modelUrl` | `string` | **required** | Path to the `.glb` model, relative to the **HTML page** (not to the JS file), e.g. `'./src/models/purkinje_cel_v01.glb'`. |
| `markers` | `Array` | **required** (can be `[]`) | List of marker objects (see §6). |
| `backgroundColor` | `string` | `'#6d6b6b'` | Scene background color. |
| `cameraPosition` | `[x, y, z]` | `[0, 1, 2]` | Initial camera position. Use larger values for bigger models. |
| `fov` | `number` | `40` | Camera field of view, in degrees. |
| `debugRaycaster` | `boolean` | `false` | When `true`, clicking the model logs the clicked point to the browser console as `new THREE.Vector3(x, y, z)`. Use it to place markers; turn it off before publishing. |
| `spacebarTogglesRotation` | `boolean` | `true` | Pressing **Space** starts/stops slow automatic rotation of the model. |

### 4.2 What `init()` does, step by step

1. **Injects the viewer CSS** from `textStyle.js` into `<head>` (only once per page).
2. **Builds the scene** (`_setupEscena`): `Scene`, `PerspectiveCamera`, `WebGLRenderer` (antialias, pixel ratio capped at 2), `OrbitControls` with damping, one ambient light and one directional light.
3. **Builds the DOM overlays** (`_setupDom`) inside the container: `#markers-overlay`, `#info-panel` (with close button), and `#loading-screen` (spinner + percentage). Do **not** add these elements to the HTML by hand, or their ids will be duplicated.
4. **Creates the markers** (`_crearMarcadores`): for each marker, a colored dot, a connector line and a number label. Clicking a dot opens the info panel with that marker's title and body.
5. **Loads the model** (`_cargarModelo`) with `GLTFLoader`, **re-centers it** on the origin using its bounding box, updates the loading percentage while downloading, and fades out the loading screen. On error it shows "Error al cargar el modelo ❌" and logs to the console.
6. **Wires events** (`_setupEventos`): a `ResizeObserver` keeps the camera and renderer sized to the container; optional debug click handler; optional Space-key rotation toggle.
7. **Starts the render loop** (`_animate`): every frame it updates controls, renders, rotates the model if enabled, and projects each marker's 3D position to 2D screen coordinates so the HTML markers follow the model. Markers behind the camera are hidden.

Marker positions are in the model's **local** coordinates, so they stay attached to the model when it is re-centered or rotated.

### 4.3 `dispose()`

Disconnects the resize observer and disposes of the renderer. Not needed for normal multi-page use; it exists in case the site ever becomes a single-page app.

---

## 5. How to add a new model page

Example: adding a "Nefrón" page under *Fisiología*.

**1. Add the model file**

Export the model as **`.glb`** (binary glTF) and put it in `src/models/`, e.g. `src/models/nefron_v01.glb`.
Keep files small (ideally under 20 MB; see the hosting limits in §10). Use lowercase names without spaces or accents.

**2. Create the config script** `src/pages/fisiologia/nefron.js`:

```js
import * as THREE from 'three';
import { Modelo3DViewer } from '../../core/Modelo3DViewer.js';

const MARKER_DATA = [
  // fill in later, see §6
];

new Modelo3DViewer({
  containerId: 'scene-container',
  modelUrl: './src/models/nefron_v01.glb',
  markers: MARKER_DATA,
  cameraPosition: [0, 1, 3],
  // debugRaycaster: true,   // uncomment while placing markers
}).init();
```

**3. Create the HTML page** `nefron.html` in the site root (copy `purkinje.html`):

```html
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css">
  <link rel="stylesheet" href="src/CSS/style.css">
  <title>Nefrón</title>

  <!-- Tells the browser where "three" and "three/addons/" come from (see §8) -->
  <script type="importmap">
  {
    "imports": {
      "three": "https://cdn.jsdelivr.net/npm/three@0.183.2/build/three.module.js",
      "three/addons/": "https://cdn.jsdelivr.net/npm/three@0.183.2/examples/jsm/"
    }
  }
  </script>
</head>
<body>
  <site-nav></site-nav>
  <script src="src/core/nav.js"></script>

  <div id="scene-container">
    <h1>Nefrón</h1>   <!-- keep the <h1> INSIDE #scene-container -->
  </div>

  <script type="module" src="src/pages/fisiologia/nefron.js"></script>
  <script src="js/bootstrap.bundle.min.js"></script>
</body>
</html>
```

**4. Link it from the navbar** in `src/core/nav.js`, replacing the placeholder `href="#"`:

```html
<li><a class="dropdown-item" href="nefron.html">Nefrón</a></li>
```

**5. Test locally** (§9): the loading screen should reach 100 %, the model should appear centered, and dragging should orbit it. If the model looks too small or too large, adjust `cameraPosition`.

---

## 6. How to add or place markers

Each marker is an object in `MARKER_DATA`:

```js
const MARKER_DATA = [
  {
    id: 'dendritas',                          // unique string
    num: '1',                                 // label shown next to the dot
    position: new THREE.Vector3(0.12, 0.45, -0.03), // local model coordinates
    title: 'Dendritas',                       // bold heading in the info panel
    body: 'Reciben señales de otras neuronas…', // panel text (HTML allowed)
    color: '#ff6b9d',                         // dot color + panel accent bar
  },
];
```

- `position` **must** be a `THREE.Vector3` (the viewer calls `.clone()` on it), so the config script needs `import * as THREE from 'three';`.
- `title` and `body` are inserted as HTML, so you can use `<em>`, `<br>`, etc. Only put trusted content here.

**Finding coordinates:**

1. Set `debugRaycaster: true` in the page's config.
2. Open the page, open the browser DevTools console (F12).
3. Click the exact spot on the model. The console prints e.g. `new THREE.Vector3(0.12, 0.45, -0.03)`.
4. Copy that into `position`, then set `debugRaycaster` back to `false`.

---

## 7. Styling conventions

- **UI framework:** Bootstrap 5.3 for the navbar, footer, buttons and utility classes (`container`, `mt-5`, `text-center`, …). Bootstrap Icons for the footer icons.
- **Viewer styles live in `textStyle.js`**, not in a `.css` file, so the viewer is self-contained: any page that uses `Modelo3DViewer` gets the right styles automatically. To change marker size, the info panel, or the loading spinner, edit `textStyle.js`.
- **Layout of a model page:** `body` is a vertical flex column. The navbar keeps its natural height and `#scene-container` fills the rest (`flex: 1`). The container is `position: relative`, and all overlays (markers, panel, loading screen, `<h1>`) are `position: absolute` **inside** it, so they never cover the navbar. Keep the `<h1>` inside `#scene-container`.
- **Global colors** are CSS variables in `style.css` (`--bg-base`, `--bg-panel`, `--borde`, `--acento`, `--texto`, `--texto-dim`). Reuse them instead of hard-coding colors.
- **Load order matters:** `textStyle.js` is injected last (at runtime), so its rules override `style.css` where they overlap (for example, it turns the global `position: fixed` `<h1>` into `position: absolute`).
- **Naming:** code identifiers and comments are mostly in Spanish (`modelo`, `rotacionActiva`, `_cargarModelo`). Keep that style for consistency. Private methods start with `_`.
- **Performance:** markers are moved with `transform: translate3d(...)` and `will-change: transform` instead of `top/left`, to avoid layout recalculation every frame. Keep that approach if you change marker rendering.

---

## 8. Dependencies

No `npm install` is needed; everything comes from a CDN or local files.

| Dependency | How it is loaded | Used for |
|---|---|---|
| **Three.js** (`three`, `three/addons/controls/OrbitControls.js`, `three/addons/loaders/GLTFLoader.js`) | ES module, bare imports resolved by an **import map** | 3D rendering, camera controls, `.glb` loading |
| **Bootstrap 5.3.3** CSS | CDN (`cdn.jsdelivr.net`) on model pages; local `css/bootstrap.min.css` on `Footer.html` | Navbar, footer, utilities |
| **Bootstrap JS bundle** | Local `js/bootstrap.bundle.min.js` | Navbar collapse and dropdowns |
| **Bootstrap Icons 1.11.1** | CDN | Footer social icons |

**About the import map:** `Modelo3DViewer.js` uses *bare* imports (`import * as THREE from 'three'`). Browsers cannot resolve these on their own, so every page that loads a 3D model needs a `<script type="importmap">` **before** its module script (see the template in §5). Pin a specific Three.js version and use the same version in `three` and `three/addons/`. If you upgrade Three.js, update the version in every HTML page (or switch to a bundler such as Vite, which resolves the imports for you from `node_modules`).

Browser requirements: a modern browser with WebGL, ES modules, import maps, custom elements and `ResizeObserver` (any current Chrome, Edge, Firefox or Safari).

---

## 9. Running locally

Any static server works. Run it from the **site root** (the folder that contains `Footer.html` and `src/`).

```bash
# Python 3
python3 -m http.server 8000

# or Node.js
npx serve .

# or VS Code: install the "Live Server" extension → right-click an .html file → "Open with Live Server"
```

Then open `http://localhost:8000/Footer.html`.

Troubleshooting:

- **Blank page, console says "Failed to resolve module specifier 'three'"** → the page is missing the import map (§8).
- **Loading screen shows "Error al cargar el modelo ❌"** → wrong `modelUrl`. Remember the path is relative to the HTML page. Check the Network tab in DevTools for a 404.
- **Works on Windows but 404 online** → file name case mismatch (see §10).

---

## 10. Deployment

The site is 100 % static, so it can be deployed for free on any of these. There is **no build step**: the "publish directory" is the project root.

| Service | Free tier highlights | Notes for this project |
|---|---|---|
| **GitHub Pages** | Free for public repos; site up to 1 GB | Simplest if the code is already on GitHub. Git rejects files over 100 MB, and Pages does not serve Git LFS files, so keep each `.glb` small. |
| **Netlify** | Free plan, drag-and-drop deploy | You can deploy by dragging the folder onto [app.netlify.com/drop](https://app.netlify.com/drop), no Git needed. |
| **Cloudflare Pages** | Free, unlimited bandwidth | Max **25 MiB per file** and 20,000 files on the free plan ([limits](https://developers.cloudflare.com/pages/platform/limits)). Compress large `.glb` models. |
| **Vercel** | Free "Hobby" plan | Import the repo, framework preset "Other", no build command. Hobby is for non-commercial use. |

### Recommended: GitHub Pages

1. Create a GitHub repository and push the project (site root at the top of the repo).
2. Rename `Footer.html` to **`index.html`** (or add an `index.html` that redirects to it), because hosts serve `index.html` at the root URL. Update the "Home" link in `nav.js` accordingly.
3. In the repo go to **Settings → Pages → Build and deployment → Source: "Deploy from a branch"**, choose `main` and `/ (root)`, and save.
4. After a minute the site is live at `https://<user>.github.io/<repo>/`.

### Before deploying, check

- **File-name case.** Online servers are case-sensitive. `nav.js` links to `footer.html` but the file is `Footer.html`; this works on Windows/macOS but gives 404 online. Use lowercase file names everywhere and make links match exactly.
- **All paths are relative** (no leading `/`), so the site works under a sub-path such as `/<repo>/` on GitHub Pages. Keep it that way.
- **Model size.** Large `.glb` files load slowly on phones. Compress them with [gltf-transform](https://gltf-transform.dev/) (e.g. `npx @gltf-transform/cli optimize in.glb out.glb --compress draco --texture-compress webp`). Note: Draco-compressed models need `DRACOLoader` configured in `Modelo3DViewer.js`; `meshopt` compression needs `MeshoptDecoder`.
- Set `debugRaycaster` to `false` on every page.

---

## 11. Known issues and to-do list

Things found while documenting the code. None of them break the build, but they are worth fixing:

1. **Missing import map.** `purkinje.html` has no `<script type="importmap">`, so `import 'three'` cannot resolve when served as plain static files. Add the import map from §5 to every model page (unless the project is served through a bundler like Vite).
2. **Case mismatch:** navbar "Home" links to `footer.html`, file is `Footer.html` (§10).
3. **No `index.html`** at the root; hosts show a 404 or a file listing at the bare URL.
4. **Marker pulse animation:** `textStyle.js` uses `animation: pulse` but the `@keyframes pulse` rule only exists in `viewer-styles.css`, which no page loads. Copy the `@keyframes pulse` block into `textStyle.js`.
5. **`purkinje.html`:** the `<title>` says "Agua" and a comment mentions `membranaCelular.js` (copy-paste leftovers). `purkinje.js` passes `debugCamera: true`, which the viewer does not use; remove it.
6. **Mixed Bootstrap sources:** model pages use Bootstrap CSS from the CDN while `Footer.html` uses a local copy. Pick one source (and one version) for all pages.
7. **Footer email button** has `aria-label="WhatsApp"` but is a `mailto:` link; change the label to "Correo".
8. **Navbar placeholders:** several items still have `href="#"` (Cerebro, Tractos, Columna Dorsal, Nefrón, Jeringa) and "Alzhimer" is misspelled.
9. **Duplicate styles:** `viewer-styles.css` and `textStyle.js` overlap, and `style.css` contains two `body` rules and unused classes (`.workspace`, `.prueba`, `#contenedor-3d`). Consider deleting `viewer-styles.css` after moving `@keyframes pulse`, and cleaning `style.css`.
10. **Space-key rotation** also fires when typing in a form field and scrolls the page; ignore the key when `e.target` is an input, and call `e.preventDefault()`.
