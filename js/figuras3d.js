/* Santa vs. Grinch — figuras 3D compartidas (TV, sala de trineos y celular).
   Personajes de juguete, trineo, regalos y caras del dado, hechos con primitivas. */
import * as THREE from 'three';
const gsap = window.gsap;

/* Material tipo juguete (toon de 3 pasos) */
const grad = (() => { const d = new Uint8Array([70, 165, 255]); const t = new THREE.DataTexture(d, 3, 1, THREE.RedFormat); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
const toon = (color, extra = {}) => new THREE.MeshToonMaterial({ color, gradientMap: grad, ...extra });
const brillo = (color, i = 1.4) => new THREE.MeshToonMaterial({ color, gradientMap: grad, emissive: color, emissiveIntensity: i });
function malla(geo, mat, sombra = true) { const m = new THREE.Mesh(geo, mat); m.castShadow = sombra; m.receiveShadow = true; return m; }
const Y = new THREE.Vector3(0, 1, 0);

const COLS_REGALO = [['#e23a43', '#ffd23f'], ['#2f9e57', '#ffffff'], ['#ffc94a', '#e23a43'], ['#3d8bff', '#ffffff'], ['#c59bff', '#ffd23f']];
function regalo(t = 0.34, k = Math.floor(Math.random() * 5)) {
  const [c1, c2] = COLS_REGALO[k % COLS_REGALO.length];
  const g = new THREE.Group();
  g.add(malla(new THREE.BoxGeometry(t, t, t), toon(c1)));
  const cinta = toon(c2);
  g.add(malla(new THREE.BoxGeometry(t * 1.02, t * 1.02, t * 0.22), cinta));
  g.add(malla(new THREE.BoxGeometry(t * 0.22, t * 1.02, t * 1.02), cinta));
  const lazo = malla(new THREE.TorusGeometry(t * 0.2, t * 0.07, 6, 14), cinta); lazo.position.y = t * 0.56; g.add(lazo);
  const lazo2 = lazo.clone(); lazo2.rotation.y = Math.PI / 2; g.add(lazo2);
  return g;
}

/* ---------------- Personajes (juguetes de vinilo hechos con primitivas) ---------------- */
function ojos(g, y, x, sep, tam = 0.055) {
  const ojo = new THREE.Group();
  for (const s of [-1, 1]) { const o = malla(new THREE.SphereGeometry(tam, 12, 10), toon('#11131a'), false); o.position.set(x, y, s * sep); ojo.add(o); const b = malla(new THREE.SphereGeometry(tam * 0.35, 8, 6), toon('#ffffff'), false); b.position.set(x + tam * 0.7, y + tam * 0.35, s * sep - tam * 0.2); ojo.add(b); }
  g.add(ojo);
  const parpadeo = () => { gsap.to(ojo.scale, { y: 0.1, duration: 0.07, yoyo: true, repeat: 1, onComplete: () => gsap.delayedCall(1.8 + Math.random() * 3, parpadeo) }); };
  gsap.delayedCall(Math.random() * 3, parpadeo);
  ojo.children.forEach((c) => { c.position.y -= y; }); ojo.position.y = y;
  return ojo;
}
const PERSONAJES = {
  gnomo() {
    const g = new THREE.Group();
    const cuerpo = malla(new THREE.ConeGeometry(0.36, 0.62, 14), toon('#2f5fd0')); cuerpo.position.y = 0.31; g.add(cuerpo);
    const cara = malla(new THREE.SphereGeometry(0.22, 16, 12), toon('#f3c3a1')); cara.position.set(0.05, 0.72, 0); g.add(cara);
    const barba = malla(new THREE.SphereGeometry(0.26, 16, 12), toon('#f7f7f7')); barba.scale.set(0.8, 1.15, 1); barba.position.set(0.14, 0.56, 0); g.add(barba);
    const nariz = malla(new THREE.SphereGeometry(0.085, 12, 10), toon('#ff9a8a')); nariz.position.set(0.27, 0.72, 0); g.add(nariz);
    ojos(g, 0.8, 0.22, 0.09, 0.04);
    const gorro = malla(new THREE.ConeGeometry(0.27, 0.78, 16), toon('#e23a43')); gorro.position.set(-0.04, 1.18, 0); gorro.rotation.z = 0.28; g.add(gorro);
    const pompon = malla(new THREE.SphereGeometry(0.07, 10, 8), toon('#fff')); pompon.position.set(-0.24, 1.55, 0); g.add(pompon);
    return g;
  },
  reno() {
    const g = new THREE.Group();
    const cafe = toon('#8a5a3b');
    const cuerpo = malla(new THREE.CapsuleGeometry(0.26, 0.32, 6, 14), cafe); cuerpo.position.y = 0.42; g.add(cuerpo);
    const panza = malla(new THREE.SphereGeometry(0.2, 12, 10), toon('#d9b38c')); panza.scale.set(0.5, 1, 1); panza.position.set(0.17, 0.4, 0); g.add(panza);
    const cabeza = malla(new THREE.SphereGeometry(0.27, 16, 12), cafe); cabeza.position.set(0.06, 0.95, 0); g.add(cabeza);
    const hocico = malla(new THREE.SphereGeometry(0.17, 14, 10), toon('#d9b38c')); hocico.scale.set(1.2, 0.8, 0.9); hocico.position.set(0.27, 0.88, 0); g.add(hocico);
    const nariz = malla(new THREE.SphereGeometry(0.085, 12, 10), brillo('#ff2430', 2.2)); nariz.position.set(0.47, 0.92, 0); g.add(nariz);
    gsap.to(nariz.material, { emissiveIntensity: 0.8, duration: 0.7, yoyo: true, repeat: -1 });
    ojos(g, 1.03, 0.25, 0.11, 0.045);
    const cuerno = toon('#c9a27a');
    for (const s of [-1, 1]) {
      const a = malla(new THREE.CylinderGeometry(0.03, 0.04, 0.42, 6), cuerno); a.position.set(-0.02, 1.33, s * 0.12); a.rotation.x = s * -0.35; g.add(a);
      const b = malla(new THREE.CylinderGeometry(0.025, 0.03, 0.2, 6), cuerno); b.position.set(0.06, 1.42, s * 0.2); b.rotation.set(s * -0.9, 0, -0.5); g.add(b);
      const o = malla(new THREE.ConeGeometry(0.07, 0.2, 8), cafe); o.position.set(-0.05, 1.12, s * 0.26); o.rotation.x = s * -1.2; g.add(o);
    }
    return g;
  },
  pinguino() {
    const g = new THREE.Group();
    const cuerpo = malla(new THREE.CapsuleGeometry(0.3, 0.42, 6, 16), toon('#1d2436')); cuerpo.position.y = 0.52; g.add(cuerpo);
    const panza = malla(new THREE.SphereGeometry(0.27, 16, 12), toon('#f7f7f7')); panza.scale.set(0.55, 1.2, 0.95); panza.position.set(0.15, 0.48, 0); g.add(panza);
    const cara = malla(new THREE.SphereGeometry(0.2, 14, 10), toon('#f7f7f7')); cara.scale.set(0.5, 0.8, 1); cara.position.set(0.2, 0.92, 0); g.add(cara);
    const pico = malla(new THREE.ConeGeometry(0.07, 0.2, 10), toon('#ff9a1f')); pico.rotation.z = -Math.PI / 2; pico.position.set(0.38, 0.86, 0); g.add(pico);
    ojos(g, 0.97, 0.3, 0.09, 0.04);
    const gorro = malla(new THREE.SphereGeometry(0.29, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), toon('#e23a43')); gorro.position.y = 1.07; g.add(gorro);
    const borde = malla(new THREE.TorusGeometry(0.28, 0.05, 8, 20), toon('#fff')); borde.rotation.x = Math.PI / 2; borde.position.y = 1.08; g.add(borde);
    const pom = malla(new THREE.SphereGeometry(0.08, 10, 8), toon('#fff')); pom.position.y = 1.38; g.add(pom);
    for (const s of [-1, 1]) { const ala = malla(new THREE.CapsuleGeometry(0.06, 0.32, 4, 8), toon('#1d2436')); ala.position.set(0, 0.55, s * 0.31); ala.rotation.x = s * 0.35; g.add(ala); }
    return g;
  },
  muneco() {
    const g = new THREE.Group();
    const blanco = toon('#f7f9ff');
    const b1 = malla(new THREE.SphereGeometry(0.34, 18, 14), blanco); b1.position.y = 0.3; g.add(b1);
    const b2 = malla(new THREE.SphereGeometry(0.26, 18, 14), blanco); b2.position.y = 0.76; g.add(b2);
    const b3 = malla(new THREE.SphereGeometry(0.2, 18, 14), blanco); b3.position.y = 1.12; g.add(b3);
    const zanahoria = malla(new THREE.ConeGeometry(0.05, 0.28, 10), toon('#ff8a1f')); zanahoria.rotation.z = -Math.PI / 2; zanahoria.position.set(0.3, 1.11, 0); g.add(zanahoria);
    ojos(g, 1.18, 0.17, 0.07, 0.035);
    const bufanda = malla(new THREE.TorusGeometry(0.2, 0.06, 8, 20), toon('#2f9e57')); bufanda.rotation.x = Math.PI / 2; bufanda.position.y = 0.96; g.add(bufanda);
    const cola = malla(new THREE.BoxGeometry(0.08, 0.28, 0.12), toon('#2f9e57')); cola.position.set(-0.08, 0.84, 0.17); cola.rotation.x = 0.3; g.add(cola);
    const ala = malla(new THREE.CylinderGeometry(0.26, 0.26, 0.04, 20), toon('#1d2436')); ala.position.y = 1.29; g.add(ala);
    const copa = malla(new THREE.CylinderGeometry(0.15, 0.17, 0.3, 20), toon('#1d2436')); copa.position.y = 1.45; g.add(copa);
    const banda = malla(new THREE.CylinderGeometry(0.172, 0.172, 0.07, 20), toon('#e23a43')); banda.position.y = 1.34; g.add(banda);
    for (let k = 0; k < 3; k++) { const bt = malla(new THREE.SphereGeometry(0.035, 8, 6), toon('#1d2436')); bt.position.set(0.25, 0.7 - k * 0.14 + 0.08, 0); g.add(bt); }
    return g;
  },
  duende() {
    const g = new THREE.Group();
    const verde = toon('#2f9e57');
    const cuerpo = malla(new THREE.CylinderGeometry(0.2, 0.3, 0.5, 14), verde); cuerpo.position.y = 0.3; g.add(cuerpo);
    const cinto = malla(new THREE.CylinderGeometry(0.255, 0.265, 0.08, 14), toon('#1d2436')); cinto.position.y = 0.3; g.add(cinto);
    const hebilla = malla(new THREE.BoxGeometry(0.04, 0.1, 0.12), toon('#ffc94a')); hebilla.position.set(0.26, 0.3, 0); g.add(hebilla);
    const cuello = malla(new THREE.ConeGeometry(0.28, 0.14, 8), toon('#e23a43')); cuello.position.y = 0.6; g.add(cuello);
    const cara = malla(new THREE.SphereGeometry(0.24, 16, 12), toon('#f3c3a1')); cara.position.set(0.03, 0.84, 0); g.add(cara);
    for (const s of [-1, 1]) { const o = malla(new THREE.ConeGeometry(0.07, 0.3, 8), toon('#f3c3a1')); o.position.set(-0.02, 0.9, s * 0.28); o.rotation.x = s * 1.25; o.rotation.z = 0.3; g.add(o); }
    const nariz = malla(new THREE.SphereGeometry(0.05, 10, 8), toon('#ff9a8a')); nariz.position.set(0.27, 0.82, 0); g.add(nariz);
    ojos(g, 0.9, 0.22, 0.09, 0.04);
    const sonrisa = malla(new THREE.TorusGeometry(0.07, 0.015, 6, 12, Math.PI), toon('#7a2a2a')); sonrisa.rotation.set(0, Math.PI / 2, Math.PI); sonrisa.position.set(0.25, 0.76, 0); g.add(sonrisa);
    // gorro doblado con cascabel
    const gorro = new THREE.Group(); gorro.position.set(-0.02, 1.0, 0); g.add(gorro);
    const c1 = malla(new THREE.ConeGeometry(0.25, 0.5, 14), verde); c1.position.y = 0.2; gorro.add(c1);
    const c2 = malla(new THREE.ConeGeometry(0.11, 0.36, 10), verde); c2.position.set(-0.16, 0.42, 0); c2.rotation.z = 1.1; gorro.add(c2);
    const cas = malla(new THREE.SphereGeometry(0.06, 10, 8), brillo('#ffc94a', 0.5)); cas.position.set(-0.36, 0.38, 0); gorro.add(cas);
    const borde = malla(new THREE.TorusGeometry(0.24, 0.045, 8, 20), toon('#e23a43')); borde.rotation.x = Math.PI / 2; gorro.add(borde);
    gsap.to(c2.rotation, { z: 1.35, duration: 0.5, yoyo: true, repeat: -1, ease: 'sine.inOut' });
    return g;
  },
  'senora-claus'() {
    const g = new THREE.Group();
    const rojo = toon('#c8232f');
    const falda = malla(new THREE.ConeGeometry(0.4, 0.6, 18), rojo); falda.position.y = 0.3; g.add(falda);
    const ribete = malla(new THREE.TorusGeometry(0.38, 0.05, 8, 24), toon('#fff')); ribete.rotation.x = Math.PI / 2; ribete.position.y = 0.04; g.add(ribete);
    const delantal = malla(new THREE.BoxGeometry(0.025, 0.4, 0.26), toon('#fff4e0')); delantal.position.set(0.205, 0.27, 0); delantal.rotation.z = 0.59; g.add(delantal);
    const torso = malla(new THREE.SphereGeometry(0.24, 16, 12), rojo); torso.scale.set(1, 0.9, 1); torso.position.y = 0.62; g.add(torso);
    const cara = malla(new THREE.SphereGeometry(0.21, 16, 12), toon('#f6cdb0')); cara.position.set(0.03, 0.93, 0); g.add(cara);
    for (const s of [-1, 1]) { const m = malla(new THREE.SphereGeometry(0.05, 10, 8), toon('#ff9fa6')); m.position.set(0.18, 0.88, s * 0.11); g.add(m); }
    ojos(g, 0.98, 0.19, 0.08, 0.035);
    // gafas redondas
    for (const s of [-1, 1]) { const l = malla(new THREE.TorusGeometry(0.06, 0.012, 6, 16), toon('#ffc94a'), false); l.rotation.y = Math.PI / 2; l.position.set(0.215, 0.98, s * 0.08); g.add(l); }
    const pelo = malla(new THREE.SphereGeometry(0.23, 16, 12, 0, Math.PI * 2, 0, Math.PI / 1.8), toon('#f2f2f2')); pelo.position.set(-0.02, 0.95, 0); pelo.rotation.z = 0.35; g.add(pelo);
    const mono = malla(new THREE.SphereGeometry(0.12, 12, 10), toon('#f2f2f2')); mono.position.set(-0.14, 1.18, 0); g.add(mono);
    return g;
  },
  esfera() {
    const g = new THREE.Group();
    const bola = malla(new THREE.SphereGeometry(0.42, 24, 18), new THREE.MeshToonMaterial({ color: '#d42c3a', gradientMap: grad, emissive: '#3a0008', emissiveIntensity: 0.4 }));
    bola.position.y = 0.48; g.add(bola);
    for (const y of [0.36, 0.6]) { const f = malla(new THREE.TorusGeometry(Math.sqrt(0.42 ** 2 - (y - 0.48) ** 2) + 0.005, 0.03, 6, 32), toon('#ffc94a')); f.rotation.x = Math.PI / 2; f.position.y = y; g.add(f); }
    const brillito = malla(new THREE.SphereGeometry(0.08, 10, 8), toon('#ffffff', { transparent: true, opacity: 0.85 }), false); brillito.scale.set(1, 1.5, 0.5); brillito.position.set(0.24, 0.66, -0.2); g.add(brillito);
    ojos(g, 0.54, 0.4, 0.12, 0.055);
    const sonrisa = malla(new THREE.TorusGeometry(0.09, 0.018, 6, 12, Math.PI), toon('#2a0a0e')); sonrisa.rotation.set(0, Math.PI / 2, Math.PI); sonrisa.position.set(0.41, 0.42, 0); g.add(sonrisa);
    const tapa = malla(new THREE.CylinderGeometry(0.1, 0.12, 0.12, 12), toon('#ffc94a')); tapa.position.y = 0.94; g.add(tapa);
    const gancho = malla(new THREE.TorusGeometry(0.06, 0.015, 6, 14), toon('#ffc94a')); gancho.position.y = 1.05; g.add(gancho);
    gsap.to(g.rotation, { y: 0.25, duration: 1.1, yoyo: true, repeat: -1, ease: 'sine.inOut' });
    return g;
  },
  jengibre() {
    const g = new THREE.Group();
    const masa = toon('#b86b34'); const glaseado = toon('#ffffff');
    // galleta plana con contorno de glaseado
    const s = new THREE.Shape();
    s.moveTo(-0.24, 0); s.lineTo(-0.1, 0); s.lineTo(0, 0.18); s.lineTo(0.1, 0); s.lineTo(0.24, 0); s.lineTo(0.14, 0.42);
    s.lineTo(0.38, 0.55); s.quadraticCurveTo(0.44, 0.66, 0.34, 0.7); s.lineTo(0.12, 0.64); s.lineTo(0.12, 0.72);
    s.absarc(0, 0.92, 0.22, -Math.PI / 2 + 0.6, Math.PI * 1.5 - 0.6, false);
    s.lineTo(-0.12, 0.64); s.lineTo(-0.34, 0.7); s.quadraticCurveTo(-0.44, 0.66, -0.38, 0.55); s.lineTo(-0.14, 0.42); s.lineTo(-0.24, 0);
    const geo = new THREE.ExtrudeGeometry(s, { depth: 0.12, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.03, bevelSegments: 3, curveSegments: 16 });
    geo.translate(0, 0, -0.06);
    const cuerpo = malla(geo, masa); cuerpo.rotation.y = Math.PI / 2; g.add(cuerpo);
    const frente = 0.12;
    for (const y of [0.32, 0.46]) { const b = malla(new THREE.SphereGeometry(0.04, 8, 6), toon('#e23a43')); b.position.set(frente, y, 0); g.add(b); }
    const lazo = malla(new THREE.TorusGeometry(0.05, 0.02, 6, 12), toon('#2f9e57')); lazo.rotation.y = Math.PI / 2; lazo.position.set(frente, 0.6, 0); g.add(lazo);
    ojos(g, 0.97, frente, 0.07, 0.035);
    const sonrisa = malla(new THREE.TorusGeometry(0.08, 0.015, 6, 12, Math.PI), glaseado); sonrisa.rotation.set(0, Math.PI / 2, Math.PI); sonrisa.position.set(frente, 0.88, 0); g.add(sonrisa);
    for (const [y, z] of [[0.06, 0.17], [0.06, -0.17], [0.6, 0.3], [0.6, -0.3]]) { const z1 = malla(new THREE.BoxGeometry(0.02, 0.025, 0.12), glaseado); z1.position.set(frente, y, z); g.add(z1); }
    return g;
  }
};
const NOMBRES_PJ = { reno: 'Rodolfo', 'senora-claus': 'Señora Claus', duende: 'Duende', gnomo: 'Gnomo', esfera: 'Esfera', muneco: 'Muñeco de nieve', jengibre: 'Jengibre', pinguino: 'Pingüino' };
const ORDEN_PJ = Object.keys(NOMBRES_PJ);

/* ---------------- Trineo ---------------- */
function trineoBase(color) {
  const g = new THREE.Group();
  const s = new THREE.Shape();
  s.moveTo(-0.95, 0.12); s.lineTo(0.45, 0.12); s.quadraticCurveTo(1.0, 0.12, 1.0, 0.62); s.quadraticCurveTo(1.0, 0.9, 0.74, 0.82);
  s.lineTo(0.58, 0.52); s.lineTo(-0.35, 0.52); s.lineTo(-0.52, 1.0); s.quadraticCurveTo(-0.95, 1.05, -0.95, 0.7); s.lineTo(-0.95, 0.12);
  const geo = new THREE.ExtrudeGeometry(s, { depth: 0.86, bevelEnabled: true, bevelThickness: 0.07, bevelSize: 0.06, bevelSegments: 3, curveSegments: 12 });
  geo.translate(0, 0, -0.43);
  g.add(malla(geo, toon(color)));
  const filo = malla(new THREE.BoxGeometry(1.5, 0.06, 0.98), toon('#ffc94a')); filo.position.set(0.05, 0.5, 0); g.add(filo);
  const oro = toon('#ffc94a');
  for (const z of [-0.36, 0.36]) {
    const curva = new THREE.CatmullRomCurve3([new THREE.Vector3(-1.05, 0, z), new THREE.Vector3(0.65, 0, z), new THREE.Vector3(1.15, 0.18, z), new THREE.Vector3(1.12, 0.48, z), new THREE.Vector3(0.95, 0.5, z)]);
    g.add(malla(new THREE.TubeGeometry(curva, 40, 0.05, 8), oro));
    for (const x of [-0.6, 0.35]) { const p = malla(new THREE.CylinderGeometry(0.035, 0.035, 0.14, 6), oro); p.position.set(x, 0.07, z); g.add(p); }
  }
  return g;
}
/* ---------------- Dado ---------------- */
const caraDado = (n) => {
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
  x.fillStyle = '#fbfbfb'; x.fillRect(0, 0, 256, 256);
  const P = { 1: [[1, 1]], 2: [[0, 0], [2, 2]], 3: [[0, 0], [1, 1], [2, 2]], 4: [[0, 0], [2, 0], [0, 2], [2, 2]], 5: [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]], 6: [[0, 0], [2, 0], [0, 1], [2, 1], [0, 2], [2, 2]] }[n];
  x.fillStyle = n === 1 ? '#e23a43' : '#1d2436';
  for (const [i, j] of P) { x.beginPath(); x.arc(58 + i * 70, 58 + j * 70, n === 1 ? 34 : 24, 0, 7); x.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
};

/* ---------------- Retratos: el trineo con su personaje, como imagen ----------------
   Un solo renderizador fuera de pantalla para todos los retratos. */
let rr = null;
function renderRetratos() {
  if (rr) return rr;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1); renderer.setSize(360, 360, false);
  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight('#cfe0ff', '#3a2a5a', 1.4));
  const sol = new THREE.DirectionalLight('#fff1d8', 2.4); sol.position.set(4, 7, 6); scene.add(sol);
  const contra = new THREE.DirectionalLight('#8fb8ff', 1.2); contra.position.set(-5, 3, -6); scene.add(contra);
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 50);
  rr = { renderer, scene, camera };
  return rr;
}
export function figuraCompleta(id, color, { regalos = 2 } = {}) {
  const g = new THREE.Group();
  g.add(trineoBase(color));
  const pj = (PERSONAJES[id] || PERSONAJES.gnomo)(); pj.position.set(0.02, 0.5, 0); g.add(pj);
  for (let k = 0; k < regalos; k++) { const rg = regalo(0.3, k + 2); rg.position.set(-0.68 + (k % 2) * -0.05, 0.68 + Math.floor(k / 2) * 0.31, k % 2 ? -0.17 : 0.17); g.add(rg); }
  g.userData.pj = pj;
  return g;
}
const cacheRetratos = new Map();
export function retrato(id, color, { solo = false } = {}) {
  const clave = `${id}|${color}|${solo}`;
  if (cacheRetratos.has(clave)) return cacheRetratos.get(clave);
  const { renderer, scene, camera } = renderRetratos();
  const g = solo ? (PERSONAJES[id] || PERSONAJES.gnomo)() : figuraCompleta(id, color);
  g.rotation.y = -0.55;
  scene.add(g);
  if (solo) { camera.position.set(0.2, 0.95, 3.4); camera.lookAt(0, 0.62, 0); }
  else { camera.position.set(0.4, 1.7, 4.6); camera.lookAt(0, 0.72, 0); }
  renderer.render(scene, camera);
  const url = renderer.domElement.toDataURL('image/png');
  scene.remove(g);
  cacheRetratos.set(clave, url);
  return url;
}

export { THREE, grad, toon, brillo, malla, Y, COLS_REGALO, regalo, ojos, PERSONAJES, NOMBRES_PJ, ORDEN_PJ, trineoBase, caraDado };
