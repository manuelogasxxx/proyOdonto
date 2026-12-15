// This file contains the code for the navigation bar component of the Neurona 3D website.

// URL base: en localhost el sitio vive en la raíz ("/"),
// en GitHub Pages vive dentro de "/proyOdonto/".
const IS_LOCAL = ['localhost', '127.0.0.1'].includes(location.hostname);
const BASE = IS_LOCAL ? '/' : '/proyOdonto/';

class SiteNav extends HTMLElement {
    connectedCallback() {
        this.innerHTML = `
      <nav class="navbar navbar-expand-lg navbar-light bg-light">
        <div class="container-fluid">
            <a class="navbar-brand" href="${BASE}index.html">Modelos 3D</a>
            <button class="navbar-toggler" type="button" data-bs-toggle="collapse"
                data-bs-target="#navbarSupportedContent" aria-controls="navbarSupportedContent" aria-expanded="false"
                aria-label="Toggle navigation">
                <span class="navbar-toggler-icon"></span>
            </button>

            <div class="collapse navbar-collapse" id="navbarSupportedContent">
                <ul class="navbar-nav me-auto mb-2 mb-lg-0">
                    <li class="nav-item">
                        <a class="nav-link active" aria-current="page" href="${BASE}Footer.html">
                            Home
                            <span class="visually-hidden">(current)</span>
                        </a>
                    </li>

                    <li class="nav-item dropdown">
                        <a class="nav-link dropdown-toggle" href="#" id="navbarDropdown1" role="button"
                            data-bs-toggle="dropdown" aria-expanded="false">
                            Moléculas
                        </a>
                        <ul class="dropdown-menu" aria-labelledby="navbarDropdown1">
                            <li><a class="dropdown-item" href="${BASE}pages/moleculas/agua.html">Agua</a></li>
                            <li><a class="dropdown-item" href="${BASE}pages/moleculas/adreNoradrenalina.html">Adrenalina-Noradrenalina</a></li>
                            <li><a class="dropdown-item" href="${BASE}pages/moleculas/glucosa.html">Glucosa</a></li>
                            <li><a class="dropdown-item" href="${BASE}pages/moleculas/morfina.html">Morfina</a></li>
                            <li><a class="dropdown-item" href="${BASE}pages/moleculas/serotonina.html">Serotonina</a></li>
                        </ul>
                    </li>

                    <li class="nav-item dropdown">
                        <a class="nav-link dropdown-toggle" href="#" id="navbarDropdown2" role="button"
                            data-bs-toggle="dropdown" aria-expanded="false">
                            Neuro Anatomía
                        </a>
                        <ul class="dropdown-menu" aria-labelledby="navbarDropdown2">
                            <li><a class="dropdown-item" href="#">Cerebro</a></li>
                            <li><a class="dropdown-item" href="#">Tracto Corticospinal</a></li>
                            <li><a class="dropdown-item" href="#">Tracto Espinotalámico</a></li>
                            <li><a class="dropdown-item" href="#">Columna Dorsal</a></li>
                            <!-- TODO: confirma la carpeta real de alzheimer.html -->
                            <li><a class="dropdown-item" href="${BASE}pages/neuroanatomia/alzheimer.html">Inicio de Alzhimer</a></li>
                        </ul>
                    </li>

                    <li class="nav-item dropdown">
                        <a class="nav-link dropdown-toggle" href="#" id="navbarDropdown3" role="button"
                            data-bs-toggle="dropdown" aria-expanded="false">
                            Fisiología
                        </a>
                        <ul class="dropdown-menu" aria-labelledby="navbarDropdown3">
                            <li><a class="dropdown-item" href="#">Nefrón</a></li>
                            <li><a class="dropdown-item" href="${BASE}pages/fisiologia/purkinje.html">Purkinje</a></li>
                            <li><hr class="dropdown-divider"></li>
                            <li><h6 class="dropdown-header">Células</h6></li>
                            <li><a class="dropdown-item" href="${BASE}pages/fisiologia/celulaHumana.html">Humana</a></li>
                            <li><a class="dropdown-item" href="${BASE}pages/fisiologia/procariota.html">Procariota</a></li>
                            <li><a class="dropdown-item" href="${BASE}pages/fisiologia/membranaCelular.html">Membrana Celular</a></li>
                            <li><a class="dropdown-item" href="${BASE}pages/fisiologia/aminoacido.html">Aminoácido</a></li>
                            <li><hr class="dropdown-divider"></li>
                            <li><h6 class="dropdown-header">Neuronas</h6></li>
                            <li><a class="dropdown-item" href="${BASE}pages/fisiologia/neuronaModerna.html">Neurona Moderna</a></li>
                        </ul>
                    </li>

                    <li class="nav-item dropdown">
                        <a class="nav-link dropdown-toggle" href="#" id="navbarDropdown4" role="button"
                            data-bs-toggle="dropdown" aria-expanded="false">
                            Material Médico
                        </a>
                        <ul class="dropdown-menu" aria-labelledby="navbarDropdown4">
                            <li><a class="dropdown-item" href="${BASE}pages/materialMedico/jeringa.html">Jeringa</a></li>
                        </ul>
                    </li>
                </ul>
            </div>
        </div>
    </nav>
    `;
    }
}
customElements.define("site-nav", SiteNav);
