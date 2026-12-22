/* Santa vs. Grinch — escena 3D del TV (planeta-diorama).
   Módulo sin lógica de juego: tv.js la maneja por window.Escena3D
   (equipos, cámara, mover, dado y los momentos del Grinch, Santa y la meta). */
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { grad, toon, brillo, malla, Y, regalo, ojos, PERSONAJES, NOMBRES_PJ, ORDEN_PJ, trineoBase, caraDado, retrato } from './figuras3d.js';
const gsap = window.gsap;

/* ---------------- Datos fijos ---------------- */
const R = 10;                    // radio del planeta
const N = 25;                    // salida + 24 casillas
const ANG = (Math.PI * 2) / N;
const TABLERO = ['salida', 'pregunta', 'aguinaldo', 'trineo', 'penitencia', 'pregunta', 'grinch', 'reto', 'duelo',
  'pregunta', 'aguinaldo', 'tobogan', 'reto', 'penitencia', 'grinch', 'trineo', 'aguinaldo',
  'reto', 'duelo', 'pregunta', 'grinch', 'penitencia', 'tobogan', 'reto', 'meta'];
const SALTOS = { 3: 9, 15: 19, 11: 4, 22: 13 };
const TIPO = {
  salida: { c: '#f3f6ff', g: '⌂', t: '#22305a' },
  pregunta: { c: '#3d8bff', g: '?' },
  aguinaldo: { c: '#ffc94a', g: '★', t: '#5a3a00' },
  trineo: { c: '#ffc94a', g: '▲', t: '#5a3a00' },
  penitencia: { c: '#ff5d8f', g: '!' },
  grinch: { c: '#38b84a', g: '✋' },
  reto: { c: '#8c63ff', g: '◆' },
  duelo: { c: '#ff3b3b', g: 'VS' },
  tobogan: { c: '#38b84a', g: '▼' },
  meta: { c: '#ffd23f', g: '★', t: '#5a3a00' }
};
const LANES = [1.25, 0.42, -0.42, -1.25]; // carril de cada equipo (de frente hacia atrás)
/* ---------------- Renderer, escena, cámara ---------------- */
const canvas = document.getElementById('escena3d');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
let calidad = 1; // baja sola si el equipo no alcanza a dibujar a tiempo
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene();
scene.background = new THREE.Color('#000000');
scene.fog = new THREE.Fog('#05070f', 40, 140);
const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 400);
const mira = new THREE.Vector3(0, 0, 0); // a dónde mira la cámara (se anima)
camera.position.set(0, 2, 47);

function ajustar() {
  // tope de píxeles: en un TV 4K no se dibuja a 4K completo
  const tope = Math.sqrt((2560 * 1440) / (innerWidth * innerHeight));
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2, tope) * calidad);
  renderer.setSize(innerWidth, innerHeight, false);
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
}
addEventListener('resize', ajustar); ajustar();

/* Luz de noche: luna fría + farol cálido + contraluz */
const hemi = new THREE.HemisphereLight('#a9c8ff', '#2b1d52', 0.9); scene.add(hemi);
const sol = new THREE.DirectionalLight('#ffe9c7', 2.1);
sol.position.set(7, 26, 16); sol.castShadow = true;
sol.shadow.mapSize.set(2048, 2048);
Object.assign(sol.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 50 });
sol.shadow.bias = -0.0008;
scene.add(sol); sol.target.position.set(0, R, 0); scene.add(sol.target);
const contra = new THREE.DirectionalLight('#7fb0ff', 1.1); contra.position.set(-10, 8, -14); scene.add(contra);
const luzGrinch = new THREE.PointLight('#5cff6a', 0, 14, 1.6); scene.add(luzGrinch);

/* ---------------- Cielo: estrellas y nieve ---------------- */
{
  const n = 1400; const p = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { const v = new THREE.Vector3().randomDirection().multiplyScalar(120 + Math.random() * 60); p.set([v.x, v.y, v.z], i * 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  scene.add(new THREE.Points(g, new THREE.PointsMaterial({ color: '#ffffff', size: 0.45, sizeAttenuation: true, fog: false })));
}
const nieve = (() => {
  const n = 900; const p = new Float32Array(n * 3); const vel = new Float32Array(n);
  for (let i = 0; i < n; i++) { p.set([(Math.random() - 0.5) * 50, Math.random() * 40 - 6, (Math.random() - 0.5) * 40], i * 3); vel[i] = 0.6 + Math.random() * 1.2; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  const pts = new THREE.Points(g, new THREE.PointsMaterial({ color: '#ffffff', size: 0.09, transparent: true, opacity: 0.85, depthWrite: false }));
  scene.add(pts);
  return { pts, p, vel, n };
})();

/* ---------------- Planeta ---------------- */
const mundo = new THREE.Group(); scene.add(mundo);   // gira para traer la casilla activa arriba
const planeta = new THREE.Group(); mundo.add(planeta); // gira en Y en la intro
const bulto = (n) => (Math.sin(n.x * 7.3) + Math.sin(n.y * 8.1 + 1.3) + Math.sin(n.z * 6.7 + 2.1) + Math.sin((n.x + n.z) * 11)) / 4;
const suave = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
function radioEn(n) { const z = Math.abs(n.z * R); return R + bulto(n) * 0.45 * suave(2.6, 3.8, z); }
{
  const g = new THREE.SphereGeometry(R, 160, 120);
  const pos = g.attributes.position; const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) { v.fromBufferAttribute(pos, i).normalize(); v.multiplyScalar(radioEn(v)); pos.setXYZ(i, v.x, v.y, v.z); }
  g.computeVertexNormals();
  const m = malla(g, toon('#e8eefb'), false); planeta.add(m);
}
/* Camino: una cinta de hielo con barandas de bastón de caramelo */
{
  const cinta = malla(new THREE.CylinderGeometry(R + 0.06, R + 0.06, 3.7, 200, 1, true), toon('#bcd6f2', { side: THREE.DoubleSide }), false);
  cinta.rotation.x = Math.PI / 2; planeta.add(cinta);
  const rayas = document.createElement('canvas'); rayas.width = 512; rayas.height = 8;
  const cx = rayas.getContext('2d'); for (let i = 0; i < 64; i++) { cx.fillStyle = i % 2 ? '#ffffff' : '#e23a43'; cx.fillRect(i * 8, 0, 8, 8); }
  const tex = new THREE.CanvasTexture(rayas); tex.colorSpace = THREE.SRGBColorSpace; tex.wrapS = THREE.RepeatWrapping; tex.repeat.set(6, 1);
  for (const z of [-1.95, 1.95]) {
    const baranda = malla(new THREE.TorusGeometry(R + 0.22, 0.09, 10, 260), toon('#ffffff', { map: tex }));
    baranda.position.z = z; planeta.add(baranda);
  }
}

/* Casillas: baldosas con icono pintado arriba */
function texturaCasilla(i, tipo) {
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
  const t = TIPO[tipo];
  x.fillStyle = t.c; x.beginPath(); x.roundRect(8, 8, 240, 240, 46); x.fill();
  x.fillStyle = 'rgba(255,255,255,.22)'; x.beginPath(); x.roundRect(22, 22, 212, 90, 36); x.fill();
  x.fillStyle = t.t || '#ffffff'; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.font = `${t.g.length > 1 && t.g !== '✋' ? 92 : 150}px "Changa One", system-ui`;
  x.fillText(t.g, 128, 136);
  x.font = '44px "Changa One"'; x.fillStyle = t.t ? 'rgba(90,58,0,.75)' : 'rgba(255,255,255,.8)';
  x.textAlign = 'right'; x.fillText(String(i).padStart(2, '0'), 230, 222);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; return tex;
}
const casillas = [];
function losa(ancho, largo, alto, radio) {
  const s = new THREE.Shape(); const w = ancho / 2, l = largo / 2, r = radio;
  s.moveTo(-w + r, -l); s.lineTo(w - r, -l); s.quadraticCurveTo(w, -l, w, -l + r); s.lineTo(w, l - r); s.quadraticCurveTo(w, l, w - r, l);
  s.lineTo(-w + r, l); s.quadraticCurveTo(-w, l, -w, l - r); s.lineTo(-w, -l + r); s.quadraticCurveTo(-w, -l, -w + r, -l);
  const g = new THREE.ExtrudeGeometry(s, { depth: alto, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.06, bevelSegments: 3, curveSegments: 8 });
  g.rotateX(-Math.PI / 2); return g;
}
function construirCasillas() {
  TABLERO.forEach((tipo, i) => {
    const piv = new THREE.Object3D(); piv.rotation.z = -i * ANG; piv.userData.vivo = true; planeta.add(piv);
    const especial = tipo === 'salida' || tipo === 'meta';
    const base = malla(losa(2.05, especial ? 3.5 : 3.3, 0.28, 0.35), toon(new THREE.Color(TIPO[tipo].c).multiplyScalar(0.62)));
    base.position.y = R + 0.04; piv.add(base);
    const top = malla(new THREE.PlaneGeometry(1.75, 1.75), toon('#ffffff', { map: texturaCasilla(i, tipo), transparent: true }), false);
    top.rotation.x = -Math.PI / 2; top.position.set(0, R + 0.4, 0); piv.add(top);
    casillas.push({ piv, base, top, tipo });
  });
}

/* ---------------- Utilería: árboles, casitas, bastones, regalos ---------------- */
function arbol(esc = 1, adornos = false) {
  const g = new THREE.Group();
  const tronco = malla(new THREE.CylinderGeometry(0.12, 0.16, 0.5, 8), toon('#6b4126')); tronco.position.y = 0.25; g.add(tronco);
  [[0.95, 1.0, 0.75], [0.72, 0.85, 1.3], [0.48, 0.7, 1.78]].forEach(([r, h, y], k) => {
    const cono = malla(new THREE.ConeGeometry(r, h, 9), toon(k % 2 ? '#1c7a4c' : '#23915a')); cono.position.y = y; g.add(cono);
    const capa = malla(new THREE.ConeGeometry(r * 0.55, h * 0.4, 9), toon('#f4f8ff')); capa.position.y = y + h * 0.32; g.add(capa);
  });
  if (adornos) {
    const cols = ['#ff3b3b', '#ffc94a', '#6fd3ff', '#ff8a3d', '#c59bff'];
    for (let k = 0; k < 16; k++) {
      const y = 0.6 + Math.random() * 1.4; const rr = (1 - (y - 0.4) / 1.9) * 0.95; const a = Math.random() * Math.PI * 2;
      const b = malla(new THREE.SphereGeometry(0.075, 10, 8), brillo(cols[k % cols.length], 1.2), false);
      b.position.set(Math.cos(a) * rr, y, Math.sin(a) * rr); g.add(b);
    }
    const estrella = malla(new THREE.OctahedronGeometry(0.26), brillo('#ffd23f', 2.2)); estrella.position.y = 2.32; estrella.userData.vivo = true; g.add(estrella);
    gsap.to(estrella.rotation, { y: Math.PI * 2, duration: 4, repeat: -1, ease: 'none' });
  }
  g.scale.setScalar(esc); return g;
}
function casita(pared = '#f4e2c8', esc = 1, chimenea = false) {
  const g = new THREE.Group();
  const cuerpo = malla(new THREE.BoxGeometry(1.2, 0.95, 1.05), toon(pared)); cuerpo.position.y = 0.47; g.add(cuerpo);
  const techo = malla(new THREE.ConeGeometry(1.02, 0.72, 4), toon('#d8323c')); techo.position.y = 1.3; techo.rotation.y = Math.PI / 4; techo.scale.set(1, 1, 0.9); g.add(techo);
  const nev = malla(new THREE.ConeGeometry(0.62, 0.36, 4), toon('#f4f8ff')); nev.position.y = 1.5; nev.rotation.y = Math.PI / 4; g.add(nev);
  const ventana = malla(new THREE.PlaneGeometry(0.32, 0.32), brillo('#ffcf6b', 1.8), false); ventana.position.set(0.28, 0.55, 0.53); g.add(ventana);
  const v2 = ventana.clone(); v2.position.x = -0.28; g.add(v2);
  const puerta = malla(new THREE.PlaneGeometry(0.3, 0.5), toon('#6b4126'), false); puerta.position.set(0, 0.25, 0.531); g.add(puerta);
  if (chimenea) { const ch = malla(new THREE.BoxGeometry(0.22, 0.5, 0.22), toon('#a5524a')); ch.position.set(0.32, 1.55, 0); g.add(ch); }
  g.scale.setScalar(esc); return g;
}
function baston(esc = 1) {
  const g = new THREE.Group();
  const curva = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 1.1, 0), new THREE.Vector3(0.12, 1.45, 0), new THREE.Vector3(0.38, 1.5, 0), new THREE.Vector3(0.52, 1.3, 0)]);
  const c = document.createElement('canvas'); c.width = 64; c.height = 8; const x = c.getContext('2d');
  for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? '#fff' : '#e23a43'; x.fillRect(i * 8, 0, 8, 8); }
  const t = new THREE.CanvasTexture(c); t.wrapS = THREE.RepeatWrapping; t.repeat.set(6, 1); t.colorSpace = THREE.SRGBColorSpace;
  g.add(malla(new THREE.TubeGeometry(curva, 40, 0.09, 10), toon('#fff', { map: t })));
  g.scale.setScalar(esc); return g;
}
function sobreSuperficie(obj, n, hundir = 0.05) {
  n = n.clone().normalize();
  obj.position.copy(n).multiplyScalar(radioEn(n) - hundir);
  obj.quaternion.setFromUnitVectors(Y, n);
  obj.rotateY(Math.random() * Math.PI * 2);
  planeta.add(obj);
}
function enAngulo(i, z, alto = 0) { // punto sobre el camino, en coordenadas del planeta
  const r = Math.sqrt(R * R - z * z) + alto;
  return new THREE.Vector3(Math.sin(i * ANG) * r, Math.cos(i * ANG) * r, z);
}
let metaArbol = null;
function poblar() {
  let semilla = 7; const azar = () => { semilla = (semilla * 16807) % 2147483647; return semilla / 2147483647; };
  const paredes = ['#f4e2c8', '#cfe6f5', '#f7d0cf', '#e7dcff', '#fff1c7'];
  const hitos = [enAngulo(0, -3.9).normalize(), enAngulo(24, -3.9).normalize()]; // el taller y el gran árbol necesitan aire
  for (let k = 0; k < 230; k++) {
    const n = new THREE.Vector3(azar() * 2 - 1, azar() * 2 - 1, azar() * 2 - 1); if (n.lengthSq() < 0.01) continue; n.normalize();
    const z = n.z * R;
    if (Math.abs(z) < 3.2) continue;                // deja libre el camino
    if (z > 0 && z < 5.2 && n.y > 0.55) continue;   // y la vista frontal del turno
    if (hitos.some((h) => h.distanceTo(n) < 0.3)) continue;
    const r = azar();
    if (r < 0.62) sobreSuperficie(arbol(0.55 + azar() * 0.6, azar() < 0.12), n);
    else if (r < 0.86) sobreSuperficie(casita(paredes[k % paredes.length], 0.6 + azar() * 0.35, azar() < 0.4), n);
    else if (r < 0.94) sobreSuperficie(baston(0.7 + azar() * 0.5), n);
    else { const g = new THREE.Group(); for (let j = 0; j < 3; j++) { const rg = regalo(0.3 + azar() * 0.15, j + k); rg.position.set((j - 1) * 0.38, 0.17, (j % 2) * 0.25); g.add(rg); } sobreSuperficie(g, n); }
  }
  // Hitos: el taller de Santa en la salida y el gran árbol en la meta (detrás del camino)
  const taller = casita('#f7d0cf', 1.9, true); const nT = enAngulo(0, -3.9).normalize(); sobreSuperficie(taller, nT); taller.rotation.set(0, 0, 0); taller.quaternion.setFromUnitVectors(Y, nT);
  const grande = arbol(1.9, true); const nA = enAngulo(24, -3.9).normalize(); sobreSuperficie(grande, nA);
  grande.userData.vivo = true; metaArbol = grande; // no se hornea: se ilumina en la llegada
  // Regalitos al borde de las casillas de aguinaldo
  TABLERO.forEach((t, i) => { if (t === 'aguinaldo') { const rg = regalo(0.42, i); const p = enAngulo(i, -1.4, 0.55); rg.position.copy(p); rg.quaternion.setFromUnitVectors(Y, p.clone().normalize()); planeta.add(rg); } });
}

/* Hornear: une toda la utilería quieta en pocas mallas (una por color) para que el TV no sufra */
function hornear(raiz) {
  raiz.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(raiz.matrixWorld).invert();
  const grupos = new Map(); const quitar = [];
  raiz.traverse((o) => {
    if (o === raiz) return;
    let p = o; while (p && p !== raiz) { if (p.userData.vivo) return; p = p.parent; }
    if (!o.isMesh || o.material.map || o.material.transparent || o.material.side === THREE.DoubleSide) return;
    const m = o.material;
    const clave = `${m.color.getHexString()}|${m.emissive.getHexString()}|${m.emissiveIntensity}|${o.castShadow}`;
    let g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
    if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
    g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld));
    if (!grupos.has(clave)) grupos.set(clave, { mat: m, sombra: o.castShadow, geos: [] });
    grupos.get(clave).geos.push(g); quitar.push(o);
  });
  quitar.forEach((o) => o.removeFromParent());
  // borrar grupos vacíos que quedaron colgando
  const vacios = []; raiz.traverse((o) => { if (o !== raiz && !o.isMesh && !o.userData.vivo && o.children.length === 0) vacios.push(o); });
  vacios.forEach((o) => o.removeFromParent());
  for (const { mat, sombra, geos } of grupos.values()) {
    const m = new THREE.Mesh(mergeGeometries(geos, false), mat); m.castShadow = sombra; m.receiveShadow = true; raiz.add(m);
  }
}

/* Arcos: guirnalda de bombillos (trineo exprés) y tobogán verde */
function arcos() {
  for (const [a, b] of Object.entries(SALTOS)) {
    const desde = +a; const hasta = b; const adelante = hasta > desde; const z = -2.55;
    const p0 = enAngulo(desde, z, 0.5); const p2 = enAngulo(hasta, z, 0.5);
    const medio = enAngulo((desde + hasta) / 2, z, adelante ? 3.2 : 2.3);
    const curva = new THREE.CatmullRomCurve3([p0, medio, p2]);
    if (adelante) {
      const cable = malla(new THREE.TubeGeometry(curva, 60, 0.025, 6), toon('#2b2b2b'), false); planeta.add(cable);
      const cols = ['#ffd23f', '#ff3b3b', '#6fd3ff', '#4fd15a'];
      for (let k = 1; k < 18; k++) { const bomb = malla(new THREE.SphereGeometry(0.11, 10, 8), brillo(cols[k % 4], 1.8), false); bomb.position.copy(curva.getPoint(k / 18)); bomb.userData.vivo = true; planeta.add(bomb); gsap.to(bomb.material, { emissiveIntensity: 0.4, duration: 0.6, repeat: -1, yoyo: true, delay: k * 0.09 }); }
    } else {
      const tobo = malla(new THREE.TubeGeometry(curva, 80, 0.2, 12), toon('#38b84a', { transparent: true, opacity: 0.85 })); planeta.add(tobo);
    }
  }
}

/* ---------------- Trineos ---------------- */
function trineo(eq) {
  const g = new THREE.Group();
  g.add(trineoBase(eq.color));
  const carga = new THREE.Group(); carga.position.set(-0.68, 0.52, 0); g.add(carga);
  eq.obj = { g, pj: null, carga };
  ponerPj(eq, eq.pj);
  pintarCarga(eq);
  return g;
}
function ponerPj(eq, id) {
  const o = eq.obj;
  if (o.pj) { gsap.killTweensOf(o.pj.position); gsap.killTweensOf(o.pj.rotation); o.pj.removeFromParent(); }
  eq.pj = id; eq.pjNombre = NOMBRES_PJ[id];
  const pj = PERSONAJES[id](); pj.position.set(0.02, 0.5, 0); o.g.add(pj); o.pj = pj;
  gsap.to(pj.position, { y: 0.56, duration: 0.9 + Math.random() * 0.4, yoyo: true, repeat: -1, ease: 'sine.inOut' });
  gsap.to(pj.rotation, { x: 0.06, duration: 1.4 + Math.random() * 0.5, yoyo: true, repeat: -1, ease: 'sine.inOut' });
  return pj;
}
function pintarCarga(eq) {
  const c = eq.obj.carga; c.traverse((o) => { if (o.isMesh) o.geometry.dispose(); }); c.clear();
  const n = Math.min(eq.regalos, 6);
  for (let k = 0; k < n; k++) {
    const rg = regalo(0.3, k + eq.id * 3);
    const col = k % 2; const fila = Math.floor(k / 2);
    rg.position.set(col * -0.05, 0.16 + fila * 0.31, (col ? -0.17 : 0.17));
    rg.rotation.y = (k * 0.7) % 0.6 - 0.3;
    c.add(rg);
  }
}
/* ---------------- El Grinch (look clásico: verde, panzón, sonrisa torcida y traje de Santa) ---------------- */
const grinch = (() => {
  const g = new THREE.Group();
  const verde = toon('#7cab3a'); const verdeO = toon('#4f7a22'); const rojo = toon('#c8202c'); const blanco = toon('#f6f6f2');
  const torno = (pts, mat, seg = 28) => malla(new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg), mat);
  // cuerpo en forma de pera: hombros angostos, panza grande
  const cuerpo = torno([[0, 0.2], [0.62, 0.26], [0.9, 0.6], [0.94, 0.95], [0.78, 1.32], [0.52, 1.62], [0.34, 1.86], [0, 1.9]], verde);
  g.add(cuerpo);
  // abrigo de Santa encima, con ribete blanco y cinturón
  const abrigo = torno([[0.66, 0.3], [0.95, 0.62], [0.99, 0.95], [0.83, 1.32], [0.56, 1.64], [0.37, 1.84], [0.2, 1.9]], rojo);
  g.add(abrigo);
  const ribete = malla(new THREE.TorusGeometry(0.72, 0.1, 10, 32), blanco); ribete.rotation.x = Math.PI / 2; ribete.position.y = 0.36; g.add(ribete);
  const cuello = malla(new THREE.TorusGeometry(0.3, 0.09, 10, 24), blanco); cuello.rotation.x = Math.PI / 2; cuello.position.y = 1.86; g.add(cuello);
  const franja = malla(new THREE.BoxGeometry(0.2, 1.45, 0.12), blanco); franja.position.set(0, 1.08, 0.86); franja.rotation.x = -0.18; g.add(franja);
  const cinto = malla(new THREE.TorusGeometry(0.98, 0.07, 8, 32), toon('#1b1b1f')); cinto.rotation.x = Math.PI / 2; cinto.position.y = 0.9; g.add(cinto);
  const hebilla = malla(new THREE.BoxGeometry(0.3, 0.22, 0.06), toon('#ffc94a')); hebilla.position.set(0, 0.9, 1.02); g.add(hebilla);
  // patas flacas y pies largos
  for (const s of [-1, 1]) {
    const pata = malla(new THREE.CylinderGeometry(0.08, 0.1, 0.5, 8), verde); pata.position.set(s * 0.32, 0.02, 0); g.add(pata);
    const pie = malla(new THREE.CapsuleGeometry(0.1, 0.34, 4, 8), verde); pie.rotation.x = Math.PI / 2; pie.position.set(s * 0.36, -0.2, 0.2); g.add(pie);
  }
  // cabeza: ancha en la mandíbula, con la sonrisa de oreja a oreja
  const cabeza = new THREE.Group(); cabeza.position.y = 2.45; g.add(cabeza);
  const craneo = malla(new THREE.SphereGeometry(0.62, 24, 18), verde); craneo.scale.set(1.12, 0.92, 0.9); cabeza.add(craneo);
  const quijada = malla(new THREE.SphereGeometry(0.5, 20, 14), verde); quijada.scale.set(1.3, 0.6, 0.95); quijada.position.set(0, -0.22, 0.08); cabeza.add(quijada);
  for (const s of [-1, 1]) {
    // ojo amarillo, iris rojo, pupila negra y párpado verde a media asta (la mirada pícara)
    const ojo = new THREE.Group(); ojo.position.set(s * 0.24, 0.12, 0.47); cabeza.add(ojo);
    const blancoOjo = malla(new THREE.SphereGeometry(0.16, 16, 12), brillo('#f3e436', 0.35), false); blancoOjo.scale.set(1, 0.9, 0.6); ojo.add(blancoOjo);
    const iris = malla(new THREE.SphereGeometry(0.075, 12, 10), toon('#d1202b'), false); iris.position.set(-s * 0.02, -0.02, 0.08); ojo.add(iris);
    const pupila = malla(new THREE.SphereGeometry(0.035, 8, 6), toon('#0d0d0d'), false); pupila.position.set(-s * 0.025, -0.02, 0.13); ojo.add(pupila);
    const parpado = malla(new THREE.SphereGeometry(0.172, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), verde, false);
    parpado.scale.set(1, 0.9, 0.66); parpado.rotation.set(0.5, 0, s * 0.32); ojo.add(parpado);
    // cejas gruesas, fruncidas hacia el centro
    const ceja = malla(new THREE.CapsuleGeometry(0.06, 0.26, 4, 8), verdeO); ceja.rotation.z = Math.PI / 2 + s * 0.42; ceja.position.set(s * 0.25, 0.33, 0.5); cabeza.add(ceja);
    // mechones de pelo en los cachetes
    for (let k = 0; k < 3; k++) { const m = malla(new THREE.ConeGeometry(0.07, 0.26, 6), verde); m.position.set(s * (0.68 + k * 0.02), -0.12 - k * 0.1, 0.05); m.rotation.z = s * (-1.6 - k * 0.25); cabeza.add(m); }
  }
  const nariz = malla(new THREE.SphereGeometry(0.075, 10, 8), verdeO); nariz.scale.set(1.3, 0.8, 1); nariz.position.set(0, -0.02, 0.6); cabeza.add(nariz);
  // la sonrisa: ancha y con las puntas enroscadas hacia arriba
  const curva = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.5, 0.06, 0.4), new THREE.Vector3(-0.57, 0.0, 0.42), new THREE.Vector3(-0.5, -0.14, 0.5), new THREE.Vector3(-0.28, -0.27, 0.6), new THREE.Vector3(0, -0.31, 0.64),
    new THREE.Vector3(0.28, -0.27, 0.6), new THREE.Vector3(0.5, -0.14, 0.5), new THREE.Vector3(0.6, 0.04, 0.42), new THREE.Vector3(0.54, 0.16, 0.42)
  ]);
  const boca = malla(new THREE.TubeGeometry(curva, 64, 0.034, 6), toon('#23330f'), false); cabeza.add(boca);
  for (const s of [-1, 1]) { const cachete = malla(new THREE.SphereGeometry(0.12, 12, 10), verde); cachete.position.set(s * 0.52, -0.06, 0.4); cabeza.add(cachete); }
  // gorro de Santa caído hacia un lado
  const gorro = new THREE.Group(); gorro.position.set(0, 0.42, -0.04); gorro.rotation.z = 0.15; cabeza.add(gorro);
  const g1 = malla(new THREE.ConeGeometry(0.56, 0.7, 20, 1, true), rojo); g1.position.y = 0.3; gorro.add(g1);
  const g2 = new THREE.Group(); g2.position.set(-0.08, 0.62, 0); g2.rotation.z = 1.0; gorro.add(g2);
  const punta = malla(new THREE.ConeGeometry(0.24, 0.72, 16), rojo); punta.position.y = 0.3; g2.add(punta);
  const pom = malla(new THREE.SphereGeometry(0.13, 12, 10), blanco); pom.position.y = 0.68; g2.add(pom);
  const borde = malla(new THREE.TorusGeometry(0.56, 0.12, 10, 28), blanco); borde.rotation.x = Math.PI / 2; gorro.add(borde);
  gsap.to(g2.rotation, { z: 1.15, duration: 0.6, yoyo: true, repeat: -1, ease: 'sine.inOut' });
  // brazo izquierdo sujeta el saco
  const brazoQ = malla(new THREE.CapsuleGeometry(0.13, 0.7, 4, 8), rojo); brazoQ.position.set(-0.95, 1.25, 0.15); brazoQ.rotation.z = -0.75; g.add(brazoQ);
  const manoQ = malla(new THREE.SphereGeometry(0.14, 10, 8), verde); manoQ.position.set(-1.25, 0.95, 0.2); g.add(manoQ);
  const saco = new THREE.Group();
  const bolsa = malla(new THREE.SphereGeometry(0.66, 16, 12), toon('#cfc6b0')); bolsa.scale.set(1, 1.12, 1); saco.add(bolsa);
  const nudo = malla(new THREE.CylinderGeometry(0.15, 0.24, 0.3, 10), toon('#a99f86')); nudo.position.y = 0.74; saco.add(nudo);
  saco.position.set(-1.65, 0.55, 0.3); g.add(saco);
  // el perrito con un solo cuerno amarrado, a sus pies
  const perro = new THREE.Group(); perro.position.set(1.05, 0.12, 0.95); perro.rotation.y = -0.5; g.add(perro);
  const cafe = toon('#8a5a32');
  const lomo = malla(new THREE.CapsuleGeometry(0.2, 0.42, 4, 10), cafe); lomo.rotation.z = Math.PI / 2; lomo.position.y = 0.28; perro.add(lomo);
  const cab = malla(new THREE.SphereGeometry(0.2, 14, 10), cafe); cab.position.set(0.36, 0.52, 0); perro.add(cab);
  const hocico = malla(new THREE.SphereGeometry(0.1, 10, 8), toon('#c79a6a')); hocico.position.set(0.53, 0.47, 0); perro.add(hocico);
  const trufa = malla(new THREE.SphereGeometry(0.045, 8, 6), toon('#111')); trufa.position.set(0.63, 0.5, 0); perro.add(trufa);
  ojos(perro, 0.58, 0.5, 0.08, 0.03);
  for (const s of [-1, 1]) { const oreja = malla(new THREE.CapsuleGeometry(0.06, 0.16, 4, 6), toon('#6b4224')); oreja.position.set(0.3, 0.5, s * 0.19); oreja.rotation.x = s * 0.4; perro.add(oreja); }
  const cuerno = malla(new THREE.CylinderGeometry(0.025, 0.04, 0.42, 6), toon('#c9a27a')); cuerno.position.set(0.33, 0.85, 0); cuerno.rotation.z = 0.2; perro.add(cuerno);
  const rama = malla(new THREE.CylinderGeometry(0.018, 0.02, 0.16, 6), toon('#c9a27a')); rama.position.set(0.4, 0.92, 0); rama.rotation.z = -0.7; perro.add(rama);
  const cuerda = malla(new THREE.TorusGeometry(0.2, 0.015, 6, 16), toon('#d9d2bd')); cuerda.rotation.y = Math.PI / 2; cuerda.position.set(0.35, 0.55, 0); perro.add(cuerda);
  for (let k = 0; k < 4; k++) { const p = malla(new THREE.CylinderGeometry(0.04, 0.04, 0.22, 6), cafe); p.position.set(k < 2 ? 0.2 : -0.2, 0.08, k % 2 ? 0.1 : -0.1); perro.add(p); }
  const cola = malla(new THREE.CylinderGeometry(0.02, 0.035, 0.24, 6), cafe); cola.position.set(-0.43, 0.42, 0); cola.rotation.z = 0.8; perro.add(cola);
  gsap.to(cola.rotation, { z: 1.3, duration: 0.15, yoyo: true, repeat: -1 });
  // el brazo derecho se estira para robar
  const hombro = new THREE.Object3D(); hombro.position.set(0.72, 1.5, 0.2); g.add(hombro);
  const brazo = malla(new THREE.CylinderGeometry(0.12, 0.14, 1, 10), rojo); scene.add(brazo); brazo.visible = false;
  const mano = new THREE.Group();
  const puno = malla(new THREE.TorusGeometry(0.15, 0.06, 8, 16), blanco); puno.rotation.y = Math.PI / 2; puno.position.x = -0.12; mano.add(puno);
  mano.add(malla(new THREE.SphereGeometry(0.15, 12, 10), verde));
  // dedos largos y flacos
  for (let k = -1; k <= 1; k++) { const d = malla(new THREE.CapsuleGeometry(0.03, 0.34, 4, 6), verde); d.position.set(0.24, -0.06, k * 0.08); d.rotation.z = -1.25 + Math.abs(k) * 0.15; d.rotation.x = k * 0.25; mano.add(d); }
  scene.add(mano); mano.visible = false;
  g.scale.setScalar(0.95); g.visible = false; scene.add(g);
  return { g, hombro, brazo, mano, saco, boca, cabeza };
})();
function actualizarBrazo() {
  if (!grinch.brazo.visible) return;
  const a = new THREE.Vector3(); grinch.hombro.getWorldPosition(a);
  const b = grinch.mano.position.clone();
  const d = b.clone().sub(a); const largo = d.length();
  grinch.brazo.position.copy(a).add(b).multiplyScalar(0.5);
  grinch.brazo.scale.set(1, largo, 1);
  grinch.brazo.quaternion.setFromUnitVectors(Y, d.normalize());
}

/* ---------------- Dado 3D ---------------- */
const texDado = [1, 2, 3, 4, 5, 6].map(caraDado);
const dado = (() => {
  const mats = [3, 4, 5, 2, 1, 6].map((n) => toon('#ffffff', { map: texDado[n - 1] }));
  const m = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1, 1, 1, 1), mats); m.castShadow = true;
  m.visible = false; scene.add(m); return m;
})();

/* ---------------- Santa en su trineo (cruza el cielo y suelta regalos) ---------------- */
const santa = (() => {
  const g = new THREE.Group();
  const t = trineoBase('#d42c3a'); g.add(t);
  const p = new THREE.Group(); p.position.set(0.05, 0.5, 0); g.add(p);
  const rojo = toon('#d42c3a');
  const cuerpo = malla(new THREE.SphereGeometry(0.42, 18, 14), rojo); cuerpo.scale.set(1, 1.05, 1); cuerpo.position.y = 0.4; p.add(cuerpo);
  const cinto = malla(new THREE.TorusGeometry(0.4, 0.06, 8, 24), toon('#1d2436')); cinto.rotation.x = Math.PI / 2; cinto.position.y = 0.34; p.add(cinto);
  const hebilla = malla(new THREE.BoxGeometry(0.06, 0.14, 0.18), toon('#ffc94a')); hebilla.position.set(0.42, 0.34, 0); p.add(hebilla);
  const cara = malla(new THREE.SphereGeometry(0.24, 16, 12), toon('#f6cdb0')); cara.position.set(0.06, 0.92, 0); p.add(cara);
  const barba = malla(new THREE.SphereGeometry(0.28, 16, 12), toon('#ffffff')); barba.scale.set(0.75, 1.05, 1.05); barba.position.set(0.16, 0.74, 0); p.add(barba);
  const nariz = malla(new THREE.SphereGeometry(0.07, 10, 8), toon('#ff8f8f')); nariz.position.set(0.3, 0.92, 0); p.add(nariz);
  ojos(p, 1.0, 0.24, 0.09, 0.04);
  const gorro = malla(new THREE.ConeGeometry(0.25, 0.55, 16), rojo); gorro.position.set(-0.05, 1.3, 0); gorro.rotation.z = 0.5; p.add(gorro);
  const borde = malla(new THREE.TorusGeometry(0.24, 0.07, 8, 20), toon('#fff')); borde.rotation.x = Math.PI / 2; borde.position.set(0, 1.08, 0); p.add(borde);
  const pom = malla(new THREE.SphereGeometry(0.09, 10, 8), toon('#fff')); pom.position.set(-0.3, 1.5, 0); p.add(pom);
  const brazo = malla(new THREE.CapsuleGeometry(0.09, 0.4, 4, 8), rojo); brazo.position.set(0.1, 0.75, 0.42); brazo.rotation.x = -0.9; p.add(brazo);
  // saco de regalos detrás
  const saco = malla(new THREE.SphereGeometry(0.42, 14, 10), toon('#8b6a3e')); saco.position.set(-0.62, 0.78, 0); g.add(saco);
  for (let k = 0; k < 3; k++) { const rg = regalo(0.24, k); rg.position.set(-0.62 + (k - 1) * 0.16, 1.18, (k % 2) * 0.1); rg.rotation.z = (k - 1) * 0.3; g.add(rg); }
  // dos renos delante, unidos con riendas doradas
  const renos = [];
  for (let k = 0; k < 2; k++) { const r = PERSONAJES.reno(); r.scale.setScalar(0.8); r.position.set(1.9 + k * 1.15, 0.15, (k ? -0.3 : 0.3)); g.add(r); renos.push(r); }
  const rienda = malla(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0.95, 0.6, 0), new THREE.Vector3(2.0, 0.75, 0.2), new THREE.Vector3(3.1, 0.85, -0.2)]), 20, 0.02, 5), toon('#ffc94a'), false);
  g.add(rienda);
  renos.forEach((r, k) => gsap.to(r.position, { y: 0.35, duration: 0.32, yoyo: true, repeat: -1, ease: 'sine.inOut', delay: k * 0.16 }));
  g.scale.setScalar(0.9); g.visible = false; scene.add(g);
  return { g };
})();
const luzSanta = new THREE.PointLight('#ffd27a', 0, 18, 1.4); scene.add(luzSanta);
// estela de chispas: un grupo fijo de estrellitas que se recicla
const chispas = Array.from({ length: 60 }, (_, k) => {
  const m = malla(new THREE.OctahedronGeometry(0.09), brillo(k % 3 ? '#ffd23f' : '#ffffff', 2.5), false);
  m.visible = false; scene.add(m); return m;
});
let chispaI = 0;
function soltarChispa(p) {
  const c = chispas[chispaI++ % chispas.length];
  c.visible = true; c.position.copy(p).add(new THREE.Vector3((Math.random() - 0.5) * 0.4, (Math.random() - 0.5) * 0.4, (Math.random() - 0.5) * 0.4));
  c.scale.setScalar(1 + Math.random());
  gsap.killTweensOf(c.scale); gsap.killTweensOf(c.position);
  gsap.to(c.position, { y: '-=0.8', duration: 0.9, ease: 'power1.in' });
  gsap.to(c.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.9, ease: 'power2.in', onComplete: () => { c.visible = false; } });
}

/* ---------------- Confeti (la llegada a la meta) ---------------- */
const confeti = (() => {
  const cols = ['#ffd23f', '#ff3b3b', '#6fd3ff', '#4fd15a', '#c59bff', '#ffffff', '#ff8a3d'];
  const geo = new THREE.PlaneGeometry(0.16, 0.26);
  return Array.from({ length: 140 }, (_, k) => {
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: cols[k % cols.length], side: THREE.DoubleSide }));
    m.visible = false; scene.add(m); return m;
  });
})();
function estallarConfeti(centro) {
  confeti.forEach((m, k) => {
    m.visible = true; m.position.copy(centro); m.scale.setScalar(1);
    const a = Math.random() * Math.PI * 2; const v = 2 + Math.random() * 4.5;
    const dx = Math.cos(a) * v, dz = Math.sin(a) * v, alto = 3 + Math.random() * 4;
    const d = 2.6 + Math.random() * 1.4; const ret = Math.random() * 0.35;
    gsap.killTweensOf([m.position, m.rotation, m.scale]);
    gsap.to(m.position, { x: centro.x + dx, z: centro.z + dz, duration: d, delay: ret, ease: 'power2.out' });
    gsap.to(m.position, { y: centro.y + alto, duration: d * 0.35, delay: ret, ease: 'power2.out' });
    gsap.to(m.position, { y: centro.y - 2.5, duration: d * 0.65, delay: ret + d * 0.35, ease: 'sine.in' });
    gsap.to(m.rotation, { x: Math.random() * 20, y: Math.random() * 20, z: Math.random() * 10, duration: d, delay: ret, ease: 'none' });
    gsap.to(m.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.5, delay: ret + d - 0.5, onComplete: () => { m.visible = false; } });
  });
}


/* ======================= API para el juego ======================= */
const equipos = new Map();
let oyente = null; // tv.js escucha los eventos para los sonidos
const ev = (nombre, dato) => { try { if (oyente) oyente(nombre, dato); } catch (e) {} };
const espera = (s) => new Promise((r) => setTimeout(r, s * 1000));
const v3 = () => new THREE.Vector3();
let giroTitulo = null;

function ponerEquipos(lista) {
  for (const eq of equipos.values()) eq.piv.removeFromParent();
  equipos.clear();
  lista.forEach((d, k) => {
    const eq = { id: d.id, color: d.color, pj: PERSONAJES[d.personaje] ? d.personaje : 'gnomo', regalos: d.regalos, pos: d.pos, lane: LANES[k % LANES.length] };
    const piv = new THREE.Object3D(); piv.rotation.z = -eq.pos * ANG; planeta.add(piv);
    const t = trineo(eq); t.scale.setScalar(0.62); t.position.set(0, R + 0.38, eq.lane); piv.add(t);
    eq.piv = piv; equipos.set(eq.id, eq);
  });
}
function actualizarEquipo(d) { // posición y regalos sin animar (al reanudar)
  const eq = equipos.get(d.id); if (!eq) return;
  eq.pos = d.pos; eq.piv.rotation.z = -eq.pos * ANG;
  if (eq.regalos !== d.regalos) { eq.regalos = d.regalos; pintarCarga(eq); }
}

/* --- cámara --- */
function quietoTitulo(dur) {
  if (giroTitulo) { giroTitulo.kill(); giroTitulo = null; }
  const vuelta = Math.PI * 2; const y = planeta.rotation.y;
  gsap.to(planeta.rotation, { y: Math.round(y / vuelta) * vuelta, duration: dur, ease: 'power3.inOut' });
}
function camTitulo(dur = 1.6) {
  if (!giroTitulo) giroTitulo = gsap.to(planeta.rotation, { y: '+=' + Math.PI * 2, duration: 70, repeat: -1, ease: 'none' });
  // el planeta queda a la derecha; el título vive a la izquierda
  return Promise.all([
    gsap.to(camera.position, { x: -8.5, y: 3, z: 40, duration: dur, ease: 'power3.inOut' }),
    gsap.to(mira, { x: -9.5, y: 0.5, z: 0, duration: dur, ease: 'power3.inOut' })
  ]);
}
function camGeneral(dur = 1.4, alInicio = false) {
  quietoTitulo(dur);
  if (alInicio) { normalizarGiro(); girarA(0, dur); }
  return Promise.all([
    gsap.to(camera.position, { x: -3, y: 3, z: 44, duration: dur, ease: 'power3.inOut' }),
    gsap.to(mira, { x: -4.2, y: 0.5, z: 0, duration: dur, ease: 'power3.inOut' })
  ]);
}
// deja el giro del mundo entre la salida y la meta (sin vueltas enteras de más)
function normalizarGiro() {
  gsap.killTweensOf(mundo.rotation);
  const vuelta = Math.PI * 2; const z = mundo.rotation.z;
  mundo.rotation.z = z - Math.floor((z + ANG / 2) / vuelta) * vuelta;
}
const girarA = (pos, dur = 1.2) => gsap.to(mundo.rotation, { z: pos * ANG, duration: dur, ease: 'power2.inOut' });
function vistaDe(eq, dur) {
  return Promise.all([
    gsap.to(camera.position, { x: 1.4, y: R + 6.6, z: 14 + eq.lane * 0.4, duration: dur, ease: 'power3.inOut' }),
    gsap.to(mira, { x: 1.4, y: R + 0.6, z: eq.lane * 0.5, duration: dur, ease: 'power3.inOut' })
  ]);
}
function camTurno(id, dur = 1.4) {
  const eq = equipos.get(id); if (!eq) return Promise.resolve();
  quietoTitulo(dur);
  normalizarGiro();
  return Promise.all([girarA(eq.pos, dur), vistaDe(eq, dur)]);
}

async function transicion(id) {
  const eq = equipos.get(id); if (!eq) return;
  quietoTitulo(1);
  normalizarGiro(); gsap.killTweensOf(camera.position); gsap.killTweensOf(mira);
  // Un solo movimiento continuo: el planeta gira por el camino mientras la
  // cámara sube (más, si el trineo está lejos) y vuelve a bajar.
  const z0 = mundo.rotation.z; const z1 = eq.pos * ANG; const dist = Math.abs(z1 - z0);
  const p0 = camera.position.clone(); const m0 = mira.clone();
  const p1 = new THREE.Vector3(1.4, R + 6.6, 14 + eq.lane * 0.4); const m1 = new THREE.Vector3(1.4, R + 0.6, eq.lane * 0.5);
  const alza = 1.6 + Math.min(1, dist / 3.5) * 9;
  ev('transicion');
  const e = { u: 0 };
  await gsap.to(e, { u: 1, duration: 1.7 + Math.min(dist, 6) * 0.45, ease: 'sine.inOut', onUpdate: () => {
    const lomo = Math.sin(e.u * Math.PI) ** 2;
    mundo.rotation.z = z0 + (z1 - z0) * e.u;
    camera.position.lerpVectors(p0, p1, e.u); camera.position.y += lomo * alza * 0.35; camera.position.z += lomo * alza;
    mira.lerpVectors(m0, m1, e.u); mira.y -= lomo * alza * 0.2;
  } });
  // el trineo saluda
  const t = eq.obj.g;
  gsap.fromTo(t.position, { y: R + 0.38 }, { y: R + 0.95, duration: 0.22, yoyo: true, repeat: 1, ease: 'power2.out' });
  celebrar(id);
}

/* --- movimiento --- */
async function mover(id, hasta) {
  const eq = equipos.get(id); if (!eq) return;
  const t = eq.obj.g; const dir = hasta > eq.pos ? 1 : -1;
  while (eq.pos !== hasta) {
    eq.pos += dir; ev('salto', dir);
    const tl = gsap.timeline();
    tl.to(eq.piv.rotation, { z: -eq.pos * ANG, duration: 0.44, ease: 'power1.inOut' }, 0)
      .to(mundo.rotation, { z: eq.pos * ANG, duration: 0.44, ease: 'power1.inOut' }, 0)
      .to(t.position, { y: R + 1.35, duration: 0.22, ease: 'power2.out' }, 0)
      .to(t.position, { y: R + 0.38, duration: 0.22, ease: 'power2.in' }, 0.22)
      .to(t.scale, { y: 0.5, x: 0.7, duration: 0.08, yoyo: true, repeat: 1 }, 0.42)
      .to(t.rotation, { z: -0.25 * dir, duration: 0.2, yoyo: true, repeat: 1, ease: 'sine.inOut' }, 0);
    tl.to(casillas[eq.pos].base.position, { y: R - 0.06, duration: 0.08, yoyo: true, repeat: 1 }, 0.42);
    await tl;
  }
  destello(eq.pos);
}
function destello(pos) {
  const top = casillas[pos].top;
  gsap.fromTo(top.scale, { x: 1, y: 1 }, { x: 1.25, y: 1.25, duration: 0.25, yoyo: true, repeat: 1, ease: 'power2.out' });
}
async function saltar(id, hasta) {
  const eq = equipos.get(id); if (!eq) return;
  const t = eq.obj.g; const sube = hasta > eq.pos;
  eq.pos = hasta; ev(sube ? 'vuelo' : 'tobogan');
  const tl = gsap.timeline();
  tl.to(eq.piv.rotation, { z: -hasta * ANG, duration: 1.8, ease: 'power2.inOut' }, 0)
    .to(mundo.rotation, { z: hasta * ANG, duration: 1.8, ease: 'power2.inOut' }, 0)
    .to(t.position, { y: R + (sube ? 3.4 : 2.2), duration: 0.9, ease: 'power2.out' }, 0)
    .to(t.position, { y: R + 0.38, duration: 0.9, ease: 'bounce.out' }, 0.9)
    .to(t.rotation, { z: (sube ? -1 : 1) * Math.PI * 2, duration: 1.3, ease: 'power2.inOut' }, 0.25)
    .set(t.rotation, { z: 0 });
  if (sube) tl.add(() => { for (let k = 0; k < 30; k++) gsap.delayedCall(k * 0.04, () => { const w = v3(); t.getWorldPosition(w); soltarChispa(w); }); }, 0);
  await tl;
  destello(hasta);
}

/* --- regalos en la carga --- */
function regalos(id, n) {
  const eq = equipos.get(id); if (!eq || eq.regalos === n) return;
  const gano = n > eq.regalos; eq.regalos = n; pintarCarga(eq); if (gano) ev('regalo');
  if (gano) gsap.fromTo(eq.obj.g.scale, { y: 0.62 * 0.8 }, { y: 0.62, duration: 0.45, ease: 'elastic.out(1.2, 0.4)' });
}
function celebrar(id) {
  const eq = equipos.get(id); if (!eq) return;
  const pj = eq.obj.pj;
  gsap.to(pj.rotation, { y: '+=' + Math.PI * 2, duration: 0.7, ease: 'power2.inOut' });
  gsap.fromTo(pj.scale, { x: 1, y: 1, z: 1 }, { x: 1.15, y: 1.25, z: 1.15, duration: 0.18, yoyo: true, repeat: 3, ease: 'sine.inOut' });
}

/* --- dado 3D --- */
async function tirarDado(n) {
  const cam = camera.position.clone();
  const lado = new THREE.Vector3().subVectors(mira, cam).normalize().cross(Y).normalize(); // derecha de la cámara
  const frente = new THREE.Vector3().subVectors(mira, cam).normalize();
  const caras = { 1: 4, 2: 0, 3: 1, 4: 2, 5: 3, 6: 5 };
  dado.visible = true; ev('dado');
  dado.material[4].map = texDado[n - 1]; dado.material[4].needsUpdate = true;
  // cae a la izquierda del trineo, sin taparlo
  const base = cam.clone().add(frente.clone().multiplyScalar(10));
  const inicio = base.clone().add(lado.clone().multiplyScalar(-4.2)).add(new THREE.Vector3(0, 3.5, 0));
  const fin = base.clone().add(lado.clone().multiplyScalar(-2.9)).add(new THREE.Vector3(0, -0.9, 0));
  dado.position.copy(inicio); dado.scale.setScalar(0.01);
  dado.rotation.set(Math.random() * 6, Math.random() * 6, Math.random() * 6);
  gsap.to(dado.scale, { x: 0.85, y: 0.85, z: 0.85, duration: 0.3, ease: 'back.out(3)' });
  gsap.to(dado.position, { x: fin.x, y: fin.y, z: fin.z, duration: 1.1, ease: 'bounce.out' });
  await gsap.to(dado.rotation, { x: Math.PI * 4 - 0.35, y: Math.PI * 4 + 0.25, z: Math.PI * 2, duration: 1.1, ease: 'power2.out' });
  dado.lookAt(camera.position); dado.rotateX(-0.25); dado.rotateY(0.2); ev('dado-golpe');
  gsap.fromTo(dado.scale, { x: 1.1, y: 1.1, z: 1.1 }, { x: 0.85, y: 0.85, z: 0.85, duration: 0.4, ease: 'back.out(3)' });
  await espera(0.9);
  gsap.to(dado.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.3, onComplete: () => { dado.visible = false; } });
  void caras;
}

/* --- momento: el Grinch roba --- */
async function grinchRoba(id, n = 1, { alRobar } = {}) {
  const eq = equipos.get(id); if (!eq || n <= 0) return;
  const pT = v3(); eq.obj.g.getWorldPosition(pT);
  gsap.to(hemi, { intensity: 0.3, duration: 0.8 });
  gsap.to(sol, { intensity: 0.6, duration: 0.8 });
  gsap.to(camera.position, { x: pT.x + 5.2, y: pT.y + 2.4, z: pT.z + 6.2, duration: 1.2, ease: 'power3.inOut' });
  await gsap.to(mira, { x: pT.x - 1.2, y: pT.y + 1.2, z: pT.z - 2, duration: 1.2, ease: 'power3.inOut' });
  const g = grinch.g;
  const base = new THREE.Vector3(pT.x - 2.2, pT.y - 4.2, pT.z - 3.4);
  g.position.copy(base); g.rotation.set(0, 0.5, 0); g.visible = true;
  luzGrinch.position.set(pT.x - 1.5, pT.y + 2.5, pT.z - 1.2);
  gsap.to(luzGrinch, { intensity: 7, duration: 0.6 });
  ev('grinch');
  await gsap.to(g.position, { y: pT.y - 0.6, duration: 0.9, ease: 'back.out(1.6)' });
  gsap.fromTo(grinch.cabeza.rotation, { z: 0 }, { z: -0.22, duration: 0.5, ease: 'power2.out' });
  for (let k = 0; k < n; k++) {
    const carga = eq.obj.carga; const botin = carga.children[carga.children.length - 1];
    if (!botin) break;
    const pB = v3(); botin.getWorldPosition(pB);
    const pH = v3(); grinch.hombro.getWorldPosition(pH);
    grinch.mano.position.copy(pH); grinch.mano.visible = true; grinch.brazo.visible = true;
    await gsap.to(grinch.mano.position, { x: pB.x, y: pB.y + 0.1, z: pB.z, duration: 0.6, ease: 'power3.out' });
    grinch.mano.attach(botin); ev('robo');
    gsap.to(eq.obj.g.rotation, { x: 0.25, duration: 0.1, yoyo: true, repeat: 3 });
    if (alRobar) alRobar(k);
    const pS = v3(); grinch.saco.getWorldPosition(pS);
    await gsap.to(grinch.mano.position, { x: pS.x + 0.2, y: pS.y + 1.3, z: pS.z, duration: 0.6, ease: 'power2.inOut' });
    grinch.saco.attach(botin);
    await gsap.to(botin.position, { y: 0.2, duration: 0.22, ease: 'power2.in' });
    botin.removeFromParent();
    gsap.to(grinch.saco.scale, { x: 1.18, y: 0.86, duration: 0.12, yoyo: true, repeat: 1 });
    grinch.mano.visible = false; grinch.brazo.visible = false;
  }
  eq.regalos = Math.max(0, eq.regalos - n);
  gsap.to(grinch.cabeza.rotation, { z: 0.18, duration: 0.13, yoyo: true, repeat: 5, ease: 'sine.inOut' });
  await gsap.to(g.position, { y: '+=0.35', duration: 0.13, yoyo: true, repeat: 5, ease: 'sine.inOut' });
  gsap.to(grinch.cabeza.rotation, { z: 0, duration: 0.3 });
  ev('grinch-sale');
  await gsap.to(g.position, { y: base.y, duration: 0.7, ease: 'back.in(1.4)' });
  g.visible = false;
  pintarCarga(eq);
  gsap.to(luzGrinch, { intensity: 0, duration: 0.5 });
  gsap.to(hemi, { intensity: 0.9, duration: 0.8 }); gsap.to(sol, { intensity: 2.1, duration: 0.8 });
  await vistaDe(eq, 1.1);
}

/* --- momento: Santa pasa volando y deja regalos --- */
async function santaRegala(id, n = 2, { alEntregar } = {}) {
  const eq = equipos.get(id); if (!eq) return;
  const pT = v3(); eq.obj.g.getWorldPosition(pT);
  gsap.to(camera.position, { x: pT.x + 3.5, y: pT.y + 2.2, z: pT.z + 8.5, duration: 1.2, ease: 'power3.inOut' });
  await gsap.to(mira, { x: pT.x - 0.5, y: pT.y + 2.6, z: pT.z - 1.5, duration: 1.2, ease: 'power3.inOut' });
  const ruta = new THREE.CatmullRomCurve3([
    new THREE.Vector3(pT.x - 16, pT.y + 8, pT.z - 9), new THREE.Vector3(pT.x - 6, pT.y + 5.5, pT.z - 4),
    new THREE.Vector3(pT.x, pT.y + 4.2, pT.z - 1.5), new THREE.Vector3(pT.x + 6, pT.y + 4.6, pT.z - 4),
    new THREE.Vector3(pT.x + 15, pT.y + 5.2, pT.z - 14)
  ]);
  const sg = santa.g; sg.visible = true; ev('santa');
  gsap.to(luzSanta, { intensity: 9, duration: 0.6 });
  const estado = { u: 0 }; let ultima = 0; let solto = false;
  const p = v3(); const tg = v3();
  let entregados = 0; let listo; const todos = new Promise((r) => { listo = r; });
  const soltar = () => {
    solto = true;
    const desde = sg.position.clone();
    for (let k = 0; k < n; k++) {
      const rg = regalo(0.3, eq.regalos + k + eq.id); rg.scale.setScalar(0.62);
      rg.position.copy(desde); scene.add(rg);
      const destino = v3(); eq.obj.carga.getWorldPosition(destino);
      destino.x += (k - (n - 1) / 2) * 0.35; destino.y += 0.25 + k * 0.2;
      const d = 1.0 + k * 0.18;
      gsap.to(rg.position, { x: destino.x, z: destino.z, duration: d, ease: 'none' });
      gsap.to(rg.position, { y: destino.y, duration: d, ease: 'bounce.out' });
      gsap.to(rg.rotation, { x: Math.random() * 4, y: Math.random() * 6, duration: d, ease: 'power2.out' });
      gsap.delayedCall(d, () => {
        rg.removeFromParent(); eq.regalos++; pintarCarga(eq); ev('regalo-cae', k);
        gsap.fromTo(eq.obj.g.scale, { y: 0.62 * 0.8 }, { y: 0.62, duration: 0.4, ease: 'elastic.out(1.2, 0.4)' });
        if (alEntregar) alEntregar(k);
        if (++entregados === n) { celebrar(id); listo(); }
      });
    }
  };
  await gsap.to(estado, {
    u: 1, duration: 4.2, ease: 'sine.inOut',
    onUpdate: () => {
      ruta.getPointAt(estado.u, p); ruta.getPointAt(Math.min(estado.u + 0.01, 1), tg);
      sg.position.copy(p); sg.lookAt(tg); sg.rotateY(-Math.PI / 2);
      sg.rotateX(Math.sin(estado.u * Math.PI * 2) * 0.15);
      luzSanta.position.copy(p).add(new THREE.Vector3(0, 1, 1));
      if (estado.u - ultima > 0.006) { ultima = estado.u; soltarChispa(p.clone().add(tg.clone().sub(p).normalize().multiplyScalar(-1.2))); }
      if (!solto && estado.u > 0.48) soltar();
    }
  });
  sg.visible = false;
  gsap.to(luzSanta, { intensity: 0, duration: 0.5 });
  await todos; await espera(0.6);
  await vistaDe(eq, 1.1);
}

/* --- versión corta: Santa cruza rápido por arriba y caen los regalos ---
   Para cada vez que un equipo gana regalos (pregunta, reto, bonos), sin mover
   la cámara: dura poco más de un segundo y medio. */
async function santaRapido(id, n = 1) {
  const eq = equipos.get(id); if (!eq || n <= 0) return;
  const pT = v3(); eq.obj.g.getWorldPosition(pT);
  // de izquierda a derecha de la cámara, por encima del trineo
  const frente = new THREE.Vector3().subVectors(mira, camera.position).normalize();
  const lado = frente.clone().cross(Y).normalize();
  const arriba = Y.clone();
  const a = pT.clone().add(lado.clone().multiplyScalar(-11)).add(arriba.clone().multiplyScalar(4.8)).add(frente.clone().multiplyScalar(1.5));
  const m = pT.clone().add(arriba.clone().multiplyScalar(3.6));
  const b = pT.clone().add(lado.clone().multiplyScalar(11)).add(arriba.clone().multiplyScalar(5.4)).add(frente.clone().multiplyScalar(2));
  const ruta = new THREE.CatmullRomCurve3([a, m, b]);
  const sg = santa.g; const escala = sg.scale.x; sg.scale.setScalar(escala * 0.7); sg.visible = true; ev('santa-rapido');
  gsap.to(luzSanta, { intensity: 6, duration: 0.3 });
  const estado = { u: 0 }; let ultima = 0; let solto = false; const p = v3(); const tg = v3();
  let listo; const todos = new Promise((r) => { listo = r; }); let entregados = 0;
  const soltar = () => {
    solto = true; const desde = sg.position.clone();
    for (let k = 0; k < n; k++) {
      const rg = regalo(0.3, eq.regalos + k + eq.id); rg.scale.setScalar(0.62);
      rg.position.copy(desde); scene.add(rg);
      const destino = v3(); eq.obj.carga.getWorldPosition(destino);
      destino.x += (k - (n - 1) / 2) * 0.3; destino.y += 0.25 + k * 0.15;
      const d = 0.75 + k * 0.12;
      gsap.to(rg.position, { x: destino.x, z: destino.z, duration: d, ease: 'none' });
      gsap.to(rg.position, { y: destino.y, duration: d, ease: 'bounce.out' });
      gsap.to(rg.rotation, { x: Math.random() * 4, y: Math.random() * 6, duration: d });
      gsap.delayedCall(d, () => {
        rg.removeFromParent(); eq.regalos++; pintarCarga(eq); ev('regalo-cae', k);
        gsap.fromTo(eq.obj.g.scale, { y: 0.62 * 0.8 }, { y: 0.62, duration: 0.4, ease: 'elastic.out(1.2, 0.4)' });
        if (++entregados === n) listo();
      });
    }
  };
  await gsap.to(estado, {
    u: 1, duration: 1.5, ease: 'sine.inOut',
    onUpdate: () => {
      ruta.getPointAt(estado.u, p); ruta.getPointAt(Math.min(estado.u + 0.01, 1), tg);
      sg.position.copy(p); sg.lookAt(tg); sg.rotateY(-Math.PI / 2);
      luzSanta.position.copy(p).add(new THREE.Vector3(0, 1, 1));
      if (estado.u - ultima > 0.012) { ultima = estado.u; soltarChispa(p.clone().add(tg.clone().sub(p).normalize().multiplyScalar(-1))); }
      if (!solto && estado.u > 0.42) soltar();
    }
  });
  sg.visible = false; sg.scale.setScalar(escala);
  gsap.to(luzSanta, { intensity: 0, duration: 0.3 });
  await todos;
  celebrar(id);
}

/* --- momento: llegada a la meta (el árbol se enciende, confeti) --- */
async function llegada(id, dur = 4.5) {
  const eq = equipos.get(id); if (!eq) return;
  const t = eq.obj.g;
  const pA = v3(); metaArbol.getWorldPosition(pA);
  const pT = v3(); t.getWorldPosition(pT);
  const foco = pA.clone().lerp(pT, 0.45).add(new THREE.Vector3(0, 1.4, 0));
  gsap.to(hemi, { intensity: 0.5, duration: 0.8 }); gsap.to(sol, { intensity: 1.2, duration: 0.8 });
  const camFin = foco.clone().add(new THREE.Vector3(7.4, 2.6, 7.4));
  const derecha = foco.clone().sub(camFin).normalize().cross(foco.clone().normalize()).normalize();
  const miraFin = foco.clone().add(derecha.multiplyScalar(-1.5));
  gsap.to(mira, { x: miraFin.x, y: miraFin.y, z: miraFin.z, duration: 1.4, ease: 'power3.inOut' });
  await gsap.to(camera.position, { x: camFin.x, y: camFin.y, z: camFin.z, duration: 1.4, ease: 'power3.inOut' });
  const luces = [];
  metaArbol.traverse((o) => { if (o.isMesh && o.material.emissiveIntensity > 0) luces.push(o); });
  luces.sort((a, b) => a.position.y - b.position.y);
  luces.forEach((o, k) => {
    gsap.fromTo(o.material, { emissiveIntensity: 0 }, { emissiveIntensity: 3, duration: 0.25, delay: k * 0.05 });
    gsap.to(o.material, { emissiveIntensity: 1.2, duration: 0.5, delay: 1.6 + k * 0.02, repeat: 5, yoyo: true });
  });
  await espera(luces.length * 0.05 + 0.1);
  ev('meta');
  estallarConfeti(pA.clone().add(pA.clone().normalize().multiplyScalar(4.6)));
  estallarConfeti(pT.clone().add(pT.clone().normalize().multiplyScalar(1.5)));
  celebrar(id);
  const giro = { a: 0 }; const rel = camera.position.clone().sub(foco);
  await gsap.to(giro, { a: -0.9, duration: dur, ease: 'sine.inOut', onUpdate: () => { camera.position.copy(foco).add(rel.clone().applyAxisAngle(foco.clone().normalize(), giro.a)); } });
  gsap.to(hemi, { intensity: 0.9, duration: 0.8 }); gsap.to(sol, { intensity: 2.1, duration: 0.8 });
  await vistaDe(eq, 1.4);
}

/* ---------------- Bucle ---------------- */
const reloj = new THREE.Clock();
let sumaDt = 0; let cuadros = 0; let par = false;
function cuidarFluidez(dt) { // promedio de ~1,5 s; ignora pestaña dormida
  if (dt > 0.25) return;
  sumaDt += dt; if (++cuadros < 90) return;
  const medio = sumaDt / cuadros; sumaDt = 0; cuadros = 0;
  if (medio > 0.024 && calidad > 0.5) { calidad *= 0.8; ajustar(); }
}
function frame() {
  // detrás de una pantalla de casilla basta la mitad de los cuadros
  const tapada = document.body.classList.contains('capa-abierta');
  if (tapada && (par = !par)) { requestAnimationFrame(frame); return; }
  const crudo = reloj.getDelta(); if (!tapada) cuidarFluidez(crudo);
  const dt = Math.min(crudo, 0.05); const t = reloj.elapsedTime;
  const { p, vel, n } = nieve;
  for (let i = 0; i < n; i++) { p[i * 3 + 1] -= vel[i] * dt; p[i * 3] += Math.sin(t * 0.6 + i) * dt * 0.15; if (p[i * 3 + 1] < -8) p[i * 3 + 1] = 32; }
  nieve.pts.geometry.attributes.position.needsUpdate = true;
  camera.lookAt(mira.x + Math.sin(t * 0.3) * 0.12, mira.y + Math.sin(t * 0.23) * 0.08, mira.z);
  actualizarBrazo();
  renderer.render(scene, camera);
  requestAnimationFrame(frame);
}

/* ---------------- Arranque ---------------- */
await document.fonts.load('100px "Changa One"').catch(() => {});
construirCasillas(); poblar(); arcos(); hornear(planeta);
camera.position.set(-8.5, 3, 40); mira.set(-9.5, 0.5, 0);
frame();
window.Escena3D = { eventos: (f) => { oyente = f; }, transicion, retrato, ponerEquipos, actualizarEquipo, camTitulo, camGeneral, camTurno, mover, saltar, regalos, celebrar, dado: tirarDado, grinchRoba, santaRegala, santaRapido, llegada, destello, _: { THREE, scene, camera, mira, equipos } };
dispatchEvent(new Event('escena3d'));
