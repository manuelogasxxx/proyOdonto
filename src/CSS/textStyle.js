export const text = `
  * { margin: 0; padding: 0; box-sizing: border-box; }

  /*
    LAYOUT: el body se vuelve una columna flex. El navbar y el <h1> (que
    viven fuera de #scene-container, en el HTML) conservan su alto natural;
    #scene-container ocupa TODO el espacio restante. Así el canvas nunca
    se dibuja por encima del menú.
  */
  html, body { height: 100%; }
  body {
    display: flex;
    flex-direction: column;
    overflow: hidden;
    background: #050a14;
    font-family: 'Segoe UI', sans-serif;
  }

  #scene-container {
    position: relative; /* ancla para los "position: absolute" de abajo */
    flex: 1 1 auto;
    min-height: 0; /* evita que el flex item se desborde en algunos navegadores */
    overflow: hidden;
  }

  /*
    style.css define el h1 global como "position: fixed; top: 24px;
    left: 50%;" -> pensado para páginas SIN navbar, donde el título flota
    centrado sobre el modelo 3D. En esta página sí hay navbar arriba, así
    que ese h1 fijo queda flotando encima de él. Lo devolvemos al flujo
    normal (mismo look: centrado, mismo color/tipografía) para que se
    acomode debajo del navbar y arriba de #scene-container.
  */
  /*
    style.css define el h1 global como un overlay flotante
    (position: fixed; top: 24px; left: 50%; ...) sobre el modelo 3D.
    Eso está bien - el problema era que "fixed" lo ancla al VIEWPORT
    completo, montándose sobre el navbar. Lo volvemos a flotar, pero
    anclado a #scene-container (que es "position: relative") en vez
    de a la ventana. Para que esto funcione, el <h1> debe vivir DENTRO
    de #scene-container en el HTML (no como hermano antes de él),
    así el overlay queda contenido dentro del área del modelo y nunca
    toca el navbar ni genera una fila con fondo propio.
  */
  h1 {
    position: absolute;
    top: 24px;
    left: 50%;
    transform: translateX(-50%);
    z-index: 15;
  }

  /* antes: position: fixed; inset: 0;  -> quedaba anclado a toda la ventana */
  #markers-overlay { position: absolute; inset: 0; pointer-events: none; z-index: 10; }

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

  /* antes: position: fixed; bottom/right relativos a la ventana -> ahora relativos a #scene-container */
  #info-panel {
    position: absolute; bottom: 32px; right: 32px; width: 300px;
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
  /* antes: position: fixed; inset: 0; -> cubría toda la ventana, ahora solo #scene-container */
  #loading-screen {
    position: absolute;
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