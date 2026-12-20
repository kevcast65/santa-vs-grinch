/* Santa vs. Grinch — el trineo 3D del celular.
   Un solo lienzo que control.js va moviendo a la pantalla que esté mostrando. */
import * as THREE from 'three';
import { figuraCompleta, retrato } from './figuras3d.js';

const gsap = window.gsap;
const canvas = document.createElement('canvas');
canvas.className = 'lienzo3d';
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1));
renderer.shadowMap.enabled = true;
const scene = new THREE.Scene();
scene.add(new THREE.HemisphereLight('#cfe0ff', '#3a2a5a', 1.3));
const sol = new THREE.DirectionalLight('#fff1d8', 2.4); sol.position.set(3, 7, 5); sol.castShadow = true; sol.shadow.mapSize.set(512, 512); scene.add(sol);
const contra = new THREE.DirectionalLight('#8fb8ff', 1.3); contra.position.set(-5, 3, -6); scene.add(contra);
const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 50);
camera.position.set(0.3, 2.1, 7.4); camera.lookAt(0, 0.8, 0);

// piso de nieve con sombra
const piso = new THREE.Mesh(new THREE.CircleGeometry(1.35, 40), new THREE.MeshToonMaterial({ color: '#eef4ff' }));
piso.rotation.x = -Math.PI / 2; piso.receiveShadow = true; scene.add(piso);

const raiz = new THREE.Group(); scene.add(raiz);
let fig = null; let clave = ''; let modo = 'quieto';

function construir(id, color, regalos) {
  const k = `${id}|${color}|${Math.min(regalos, 6)}`;
  if (k === clave) return;
  clave = k;
  if (fig) raiz.remove(fig);
  fig = figuraCompleta(id, color, { regalos: Math.min(regalos, 6) });
  fig.traverse((o) => { if (o.isMesh) { o.castShadow = true; } });
  fig.rotation.y = -0.5;
  raiz.add(fig);
}
function ajustar() {
  const p = canvas.parentElement; if (!p) return;
  const w = p.clientWidth || 300; const h = p.clientHeight || 260;
  renderer.setSize(w, h, false); camera.aspect = w / h;
  camera.position.z = w / h < 1 ? 9 : 7.4;
  camera.updateProjectionMatrix();
}
addEventListener('resize', ajustar);

const reloj = new THREE.Clock();
function cuadro() {
  requestAnimationFrame(cuadro);
  if (!canvas.isConnected || !fig) return;
  const t = reloj.getElapsedTime();
  if (modo === 'turno') { // salta de emoción
    raiz.position.y = Math.abs(Math.sin(t * 5)) * 0.35;
    raiz.rotation.y = Math.sin(t * 2.2) * 0.5;
    if (fig.userData.pj) fig.userData.pj.rotation.z = Math.sin(t * 10) * 0.12;
  } else if (modo === 'fiesta') {
    raiz.position.y = Math.abs(Math.sin(t * 4)) * 0.25;
    raiz.rotation.y += 0.03;
  } else { // se mece como en la nieve
    raiz.position.y = Math.sin(t * 1.6) * 0.04;
    raiz.rotation.y = Math.sin(t * 0.6) * 0.55;
    raiz.rotation.z = Math.sin(t * 1.3) * 0.03;
    if (fig.userData.pj) fig.userData.pj.rotation.z = Math.sin(t * 1.9) * 0.05;
  }
  renderer.render(scene, camera);
}
requestAnimationFrame(cuadro);

window.Fig3D = {
  mostrar(cont, { id, color, regalos = 0, modo: m = 'quieto' }) {
    if (!cont || !id) return;
    construir(id, color, regalos);
    modo = m;
    if (canvas.parentElement !== cont) cont.appendChild(canvas);
    ajustar();
  },
  saltito() { if (raiz) gsap.fromTo(raiz.position, { y: 0 }, { y: 0.7, duration: 0.25, yoyo: true, repeat: 1, ease: 'power2.out' }); },
  retrato
};
dispatchEvent(new Event('fig3d'));
