export const styleText  = `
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

