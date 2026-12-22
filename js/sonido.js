/* Santa vs. Grinch — sonidos.
   Todo se sintetiza en el navegador (Web Audio): cascabeles, dado, saltos,
   la música de cajita y los golpes de los momentos. Santa y el Grinch hablan
   con la voz en español del sistema (speechSynthesis), con frases que rotan.
   Si existe assets/sonidos/sonidos.json, sus archivos reemplazan a los
   sintetizados (ver el formato al final). */
(function () {
  'use strict';
  let ctx = null, maestro = null, musica = null, efectos = null;
  let silencio = localStorage.getItem('sg24-silencio') === '1';
  let ambienteOn = false, relojMusica = null;
  // volúmenes 0..1 que elige la gente (se guardan en el aparato)
  const VOL = Object.assign({ general: 0.9, musica: 0.6, efectos: 0.85 }, JSON.parse(localStorage.getItem('sg24-volumen') || '{}'));
  const BASE = { musica: 0.27, efectos: 0.95 };
  const archivos = {}; // nombre → [url]
  const bufs = new Map();

  function iniciar() {
    if (ctx) return true;
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false;
    ctx = new AC();
    maestro = ctx.createGain(); maestro.gain.value = silencio ? 0 : VOL.general; maestro.connect(ctx.destination);
    const comp = ctx.createDynamicsCompressor(); comp.connect(maestro);
    musica = ctx.createGain(); musica.gain.value = BASE.musica * VOL.musica; musica.connect(comp);
    efectos = ctx.createGain(); efectos.gain.value = BASE.efectos * VOL.efectos; efectos.connect(comp);
    cargarManifiesto();
    return true;
  }
  function desbloquear() { if (!iniciar()) return; if (ctx.state === 'suspended') ctx.resume(); }
  ['pointerdown', 'keydown', 'touchstart'].forEach((e) => addEventListener(e, desbloquear, { passive: true }));

  /* ---------- piezas de síntesis ---------- */
  const ahora = () => ctx.currentTime;
  function env(g, t, a, d, pico = 1) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(pico, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); }
  function osc(tipo, f, t, dur, vol, destino = efectos, f2) {
    const o = ctx.createOscillator(); const g = ctx.createGain();
    o.type = tipo; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    env(g, t, 0.008, dur, vol); o.connect(g).connect(destino); o.start(t); o.stop(t + dur + 0.05);
  }
  let ruidoBuf = null;
  function ruido(t, dur, vol, filtro = 'highpass', f = 6000, q = 0.8, destino = efectos) {
    if (!ruidoBuf) { ruidoBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = ruidoBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const s = ctx.createBufferSource(); s.buffer = ruidoBuf; s.loop = true;
    const fl = ctx.createBiquadFilter(); fl.type = filtro; fl.frequency.value = f; fl.Q.value = q;
    const g = ctx.createGain(); env(g, t, 0.004, dur, vol);
    s.connect(fl).connect(g).connect(destino); s.start(t, Math.random()); s.stop(t + dur + 0.05);
    return fl;
  }
  // campana: parciales inarmónicos con caída exponencial (cajita de música / campanita)
  function campana(f, t, dur = 1.2, vol = 0.25, destino = efectos) {
    [[1, 1], [2.76, 0.45], [5.4, 0.25], [8.93, 0.12]].forEach(([m, a]) => osc('sine', f * m, t, dur / Math.sqrt(m), vol * a, destino));
  }
  // cascabeles: ráfagas cortas de ruido agudo
  function cascabeles(t, n = 8, vol = 0.22, sep = 0.07) {
    for (let k = 0; k < n; k++) { const tt = t + k * sep + Math.random() * 0.03; ruido(tt, 0.09, vol * (0.6 + Math.random() * 0.4), 'bandpass', 7000 + Math.random() * 2500, 6); }
  }
  const NOTA = (n) => 440 * Math.pow(2, (n - 69) / 12); // midi → Hz

  /* ---------- efectos ---------- */
  const SFX = {
    dado() { const t = ahora(); for (let k = 0; k < 9; k++) ruido(t + k * 0.075 + Math.random() * 0.02, 0.04, 0.5 - k * 0.04, 'bandpass', 2200 + Math.random() * 1500, 3); },
    'dado-golpe'() { const t = ahora(); osc('sine', 150, t, 0.25, 0.7, efectos, 55); ruido(t, 0.08, 0.35, 'lowpass', 900); campana(NOTA(84), t + 0.05, 0.6, 0.12); },
    salto(dir) { const t = ahora(); osc('sine', dir < 0 ? 620 : 330, t, 0.16, 0.28, efectos, dir < 0 ? 300 : 720); campana(NOTA([76, 79, 81, 84][Math.floor(Math.random() * 4)]), t + 0.12, 0.4, 0.06); },
    vuelo() { const t = ahora(); const f = ruido(t, 1.4, 0.25, 'bandpass', 400, 1.5); f.frequency.exponentialRampToValueAtTime(3500, t + 1.2); cascabeles(t + 0.2, 14, 0.18, 0.08); [72, 76, 79, 84].forEach((n, i) => campana(NOTA(n), t + 0.3 + i * 0.12, 0.9, 0.12)); },
    tobogan() { const t = ahora(); osc('sawtooth', 700, t, 1.1, 0.12, efectos, 90); const f = ruido(t, 1.1, 0.2, 'bandpass', 3000, 1.2); f.frequency.exponentialRampToValueAtTime(300, t + 1); },
    regalo() { const t = ahora(); campana(NOTA(88), t, 0.8, 0.16); campana(NOTA(93), t + 0.09, 0.9, 0.14); cascabeles(t, 5, 0.14); },
    'regalo-cae'(k = 0) { const t = ahora(); osc('sine', 220, t, 0.12, 0.35, efectos, 90); campana(NOTA([84, 88, 91, 96][k % 4]), t + 0.03, 1, 0.2); cascabeles(t + 0.02, 6, 0.2); },
    grinch() { // golpe de bronces disonante y pizzicatos que se escabullen
      const t = ahora();
      [33, 34, 40].forEach((n) => { const o = ctx.createOscillator(); const g = ctx.createGain(); const fl = ctx.createBiquadFilter(); o.type = 'sawtooth'; o.frequency.value = NOTA(n); fl.type = 'lowpass'; fl.frequency.setValueAtTime(200, t); fl.frequency.exponentialRampToValueAtTime(1800, t + 0.5); env(g, t, 0.05, 1.6, 0.16); o.connect(fl).connect(g).connect(efectos); o.start(t); o.stop(t + 1.8); });
      [64, 63, 60, 59, 56].forEach((n, i) => osc('triangle', NOTA(n), t + 0.9 + i * 0.16, 0.12, 0.22));
    },
    robo() { const t = ahora(); const f = ruido(t, 0.35, 0.3, 'bandpass', 900, 2); f.frequency.exponentialRampToValueAtTime(4000, t + 0.3); osc('square', 520, t + 0.15, 0.25, 0.08, efectos, 160); },
    'grinch-sale'() { const t = ahora(); [60, 57, 53, 48].forEach((n, i) => osc('triangle', NOTA(n), t + i * 0.12, 0.14, 0.2)); },
    santa() { const t = ahora(); cascabeles(t, 40, 0.2, 0.1); [72, 76, 79, 84, 88].forEach((n, i) => campana(NOTA(n), t + 0.4 + i * 0.14, 1.2, 0.13)); },
    'santa-rapido'() { const t = ahora(); cascabeles(t, 14, 0.2, 0.08); [79, 84, 88].forEach((m, i) => campana(NOTA(m), t + 0.2 + i * 0.08, 0.7, 0.12)); },
    meta() { const t = ahora(); [60, 64, 67, 72, 76, 79, 84].forEach((n, i) => { osc('triangle', NOTA(n), t + i * 0.09, 0.5, 0.18); campana(NOTA(n + 12), t + i * 0.09, 0.9, 0.08); }); osc('triangle', NOTA(72), t + 0.75, 1.4, 0.22); osc('triangle', NOTA(76), t + 0.75, 1.4, 0.18); osc('triangle', NOTA(79), t + 0.75, 1.4, 0.16); cascabeles(t + 0.6, 24, 0.2, 0.06); },
    bien() { const t = ahora(); campana(NOTA(88), t, 0.9, 0.24); campana(NOTA(93), t + 0.12, 1.3, 0.24); },
    mal() { const t = ahora(); osc('sawtooth', 220, t, 0.28, 0.14, efectos, 150); osc('sawtooth', 165, t + 0.25, 0.45, 0.14, efectos, 100); },
    turno() { const t = ahora(); const f = ruido(t, 0.6, 0.18, 'bandpass', 600, 1.2); f.frequency.exponentialRampToValueAtTime(5000, t + 0.5); [79, 84, 88].forEach((n, i) => campana(NOTA(n), t + 0.35 + i * 0.1, 1, 0.16)); cascabeles(t + 0.3, 6, 0.14); },
    transicion() { const t = ahora(); const f = ruido(t, 1.2, 0.12, 'bandpass', 300, 1); f.frequency.exponentialRampToValueAtTime(2500, t + 0.6); f.frequency.exponentialRampToValueAtTime(400, t + 1.2); },
    tic() { const t = ahora(); osc('square', 1400, t, 0.03, 0.08); },
    ruleta() { const t = ahora(); for (let k = 0; k < 26; k++) { const tt = t + Math.pow(k / 26, 1.8) * 3.1; osc('square', 1800, tt, 0.015, 0.06); } },
    luz(i = 0) { const t = ahora(); campana(NOTA([72, 76, 79, 84][i % 4]), t, 0.5, 0.2); },
    estrella() { const t = ahora(); [84, 88, 91, 96].forEach((n, i) => campana(NOTA(n), t + i * 0.04, 0.8, 0.16)); }
  };

  /* ---------- voces: Santa y el Grinch ---------- */
  const FRASES = {
    santa: ['¡Jo, jo, jo!', '¡Jo, jo, jo! ¡Feliz Navidad!', '¡Jo, jo, jo! Se han portado muy bien.', '¡Jo jo jo! ¡Regalos para todos!', '¡Jo, jo, jo! ¡Aquí les dejo algo!'],
    grinch: ['¡Ja, ja, ja! ¡Estos regalos son míos!', 'Ji, ji, ji… nadie se va a dar cuenta.', '¡Muajajajá!', '¡Ja, ja! ¡Qué rico, otro regalito!', 'Je, je, je… ¡a mi saco!'],
    meta: ['¡Llegaron a la meta!', '¡Bravo! ¡Llegaron al árbol!'],
    turno: []
  };
  const ultima = {};
  let vozES = null;
  function elegirVoz() {
    if (!('speechSynthesis' in window)) return null;
    const vs = speechSynthesis.getVoices();
    vozES = vs.find((v) => /es[-_](CO|MX|US|419)/i.test(v.lang)) || vs.find((v) => /^es/i.test(v.lang)) || null;
    return vozES;
  }
  if ('speechSynthesis' in window) { elegirVoz(); speechSynthesis.onvoiceschanged = elegirVoz; }
  function hablar(quien) {
    if (silencio) return;
    if (archivos[quien] && archivos[quien].length) return tocarArchivo(quien);
    if (!('speechSynthesis' in window)) return;
    const lista = FRASES[quien]; if (!lista || !lista.length) return;
    let i; do { i = Math.floor(Math.random() * lista.length); } while (lista.length > 1 && i === ultima[quien]);
    ultima[quien] = i;
    const u = new SpeechSynthesisUtterance(lista[i]);
    u.lang = 'es-CO'; if (vozES || elegirVoz()) u.voice = vozES;
    const vv = Math.min(1, VOL.general * VOL.efectos * 1.15);
    if (vv <= 0.01) return;
    if (quien === 'santa') { u.pitch = 0.35 + Math.random() * 0.15; u.rate = 0.82; u.volume = vv; }
    else if (quien === 'grinch') { u.pitch = 0.1 + Math.random() * 0.2; u.rate = 0.78 + Math.random() * 0.12; u.volume = vv; }
    else { u.pitch = 1.1; u.rate = 1; }
    speechSynthesis.cancel(); speechSynthesis.speak(u);
  }

  /* ---------- música de cajita (melodías de dominio público) ---------- */
  // [midi, tiempos]; 0 = silencio
  const MELODIAS = [
    // Jingle Bells (J. Pierpont, 1857)
    [[76, 1], [76, 1], [76, 2], [76, 1], [76, 1], [76, 2], [76, 1], [79, 1], [72, 1.5], [74, .5], [76, 4],
      [77, 1], [77, 1], [77, 1.5], [77, .5], [77, 1], [76, 1], [76, 1], [76, .5], [76, .5], [76, 1], [74, 1], [74, 1], [76, 1], [74, 2], [79, 2],
      [76, 1], [76, 1], [76, 2], [76, 1], [76, 1], [76, 2], [76, 1], [79, 1], [72, 1.5], [74, .5], [76, 4],
      [77, 1], [77, 1], [77, 1.5], [77, .5], [77, 1], [76, 1], [76, 1], [76, .5], [76, .5], [79, 1], [79, 1], [77, 1], [74, 1], [72, 4], [0, 4]],
    // We Wish You a Merry Christmas (tradicional)
    [[67, 1], [72, 1], [72, .5], [74, .5], [72, .5], [71, .5], [69, 1], [69, 1], [69, 1], [74, 1], [74, .5], [76, .5], [74, .5], [72, .5], [71, 1], [67, 1], [67, 1],
      [76, 1], [76, .5], [77, .5], [76, .5], [74, .5], [72, 1], [69, 1], [67, .5], [67, .5], [69, 1], [74, 1], [71, 1], [72, 3], [0, 4]]
  ];
  // Cada vuelta de melodía va por su propia pista: al cortar o reiniciar, la
  // pista vieja se apaga y no se encima con la nueva. Solo se programa con el
  // audio corriendo (antes del primer toque el navegador lo tiene en pausa y
  // las vueltas se apilaban para sonar todas juntas al desbloquear).
  let melodiaI = 0; let pista = null;
  function cortarPista() {
    if (!pista) return; const vieja = pista; pista = null;
    const t = ahora(); vieja.gain.cancelScheduledValues(t); vieja.gain.setTargetAtTime(0, t, 0.08);
    setTimeout(() => { try { vieja.disconnect(); } catch (e) {} }, 600);
  }
  function tocarMelodia() {
    clearTimeout(relojMusica); relojMusica = null;
    if (!ambienteOn || !ctx) return;
    if (ctx.state !== 'running') { relojMusica = setTimeout(tocarMelodia, 500); return; }
    if (archivos.ambiente && archivos.ambiente.length) { if (!fuenteAmbiente) tocarArchivo('ambiente', musica, true); return; }
    cortarPista();
    pista = ctx.createGain(); pista.gain.value = 1; pista.connect(musica);
    const mel = MELODIAS[melodiaI++ % MELODIAS.length];
    const negra = 0.42; let t = ahora() + 0.1;
    const bajos = [48, 53, 55, 48];
    mel.forEach(([n, d], i) => {
      if (n) { campana(NOTA(n + 12), t, 1.6, 0.22, pista); if (i % 4 === 0) osc('triangle', NOTA(bajos[(i / 4) % 4 | 0]), t, negra * 2, 0.12, pista); }
      t += d * negra;
    });
    const dur = mel.reduce((a, [, d]) => a + d, 0) * negra;
    relojMusica = setTimeout(tocarMelodia, (dur + 2) * 1000);
  }
  function ambiente(on = true) {
    if (!iniciar()) { ambienteOn = on; return; }
    if (on && ambienteOn && (pista || fuenteAmbiente || relojMusica)) return; // ya suena: no se arranca otra
    ambienteOn = on;
    clearTimeout(relojMusica); relojMusica = null;
    if (on) tocarMelodia(); else { cortarPista(); if (fuenteAmbiente) { try { fuenteAmbiente.stop(); } catch (e) {} fuenteAmbiente = null; } }
  }
  function agachar(seg = 3) { // baja la música mientras pasa un momento
    if (!ctx) return; const t = ahora();
    const v = BASE.musica * VOL.musica;
    musica.gain.cancelScheduledValues(t); musica.gain.setTargetAtTime(v * 0.25, t, 0.1); musica.gain.setTargetAtTime(v, t + seg, 0.6);
  }

  /* ---------- archivos opcionales ---------- */
  let fuenteAmbiente = null;
  async function cargarManifiesto() {
    try {
      const r = await fetch('assets/sonidos/sonidos.json', { cache: 'no-store' }); if (!r.ok) return;
      const m = await r.json();
      for (const [k, v] of Object.entries(m)) archivos[k] = [].concat(v).map((f) => 'assets/sonidos/' + f);
    } catch (e) { /* sin archivos: todo sintetizado */ }
  }
  async function tocarArchivo(nombre, destino = efectos, bucle = false) {
    const lista = archivos[nombre]; if (!lista || !lista.length || !ctx) return false;
    let i; do { i = Math.floor(Math.random() * lista.length); } while (lista.length > 1 && i === ultima['f' + nombre]);
    ultima['f' + nombre] = i;
    const url = lista[i];
    try {
      if (!bufs.has(url)) bufs.set(url, await fetch(url).then((r) => r.arrayBuffer()).then((b) => ctx.decodeAudioData(b)));
      const s = ctx.createBufferSource(); s.buffer = bufs.get(url); s.loop = bucle; s.connect(destino); s.start();
      if (bucle) fuenteAmbiente = s;
      return true;
    } catch (e) { return false; }
  }

  function ef(nombre, dato) {
    if (silencio || !iniciar() || ctx.state !== 'running') return;
    if (archivos[nombre] && archivos[nombre].length) { tocarArchivo(nombre); return; }
    const f = SFX[nombre]; if (f) f(dato);
  }
  function alternarSilencio() {
    silencio = !silencio; localStorage.setItem('sg24-silencio', silencio ? '1' : '0');
    if (iniciar()) maestro.gain.setTargetAtTime(silencio ? 0 : VOL.general, ahora(), 0.05);
    if (silencio && 'speechSynthesis' in window) speechSynthesis.cancel();
    return silencio;
  }

  function volumen(tipo, v) {
    if (v === undefined) return VOL[tipo];
    VOL[tipo] = Math.max(0, Math.min(1, +v)); localStorage.setItem('sg24-volumen', JSON.stringify(VOL));
    if (!iniciar()) return VOL[tipo];
    const t = ahora();
    if (tipo === 'general' && !silencio) maestro.gain.setTargetAtTime(VOL.general, t, 0.03);
    if (tipo === 'musica') musica.gain.setTargetAtTime(BASE.musica * VOL.musica, t, 0.03);
    if (tipo === 'efectos') efectos.gain.setTargetAtTime(BASE.efectos * VOL.efectos, t, 0.03);
    return VOL[tipo];
  }
  /* ---------- Panel de volumen (lo usan el TV y el celular) ---------- */
  function montarPanel(boton, { alCambiar } = {}) {
    const p = document.createElement('div');
    p.className = 'panel-sonido'; p.hidden = true; p.setAttribute('role', 'dialog'); p.setAttribute('aria-label', 'Volumen');
    const fila = (k, nombre) => `<label class="ps-fila"><span class="ps-nom">${nombre}</span><input type="range" min="0" max="100" step="5" data-vol="${k}" value="${Math.round(VOL[k] * 100)}" aria-label="Volumen ${nombre.toLowerCase()}"><span class="ps-val" data-val="${k}">${Math.round(VOL[k] * 100)}%</span></label>`;
    p.innerHTML = `<div class="ps-cab"><b>Sonido</b><button type="button" class="ps-silencio"></button></div>${fila('general', 'General')}${fila('musica', 'Música')}${fila('efectos', 'Efectos')}`;
    boton.parentElement.appendChild(p);
    const pintar = () => {
      const b = p.querySelector('.ps-silencio'); b.textContent = silencio ? 'Prender' : 'Silenciar'; b.classList.toggle('on', silencio);
      p.classList.toggle('apagado', silencio);
      if (alCambiar) alCambiar(silencio);
    };
    p.querySelectorAll('[data-vol]').forEach((r) => {
      r.addEventListener('input', () => { volumen(r.dataset.vol, r.value / 100); p.querySelector(`[data-val="${r.dataset.vol}"]`).textContent = r.value + '%'; });
      r.addEventListener('change', () => { desbloquear(); if (silencio) alternarSilencio(), pintar(); if (r.dataset.vol === 'musica') { if (!ambienteOn) return; agachar(0); } else ef('regalo'); });
      r.addEventListener('keydown', (e) => e.stopPropagation()); // que las flechas no muevan el menú del juego
    });
    p.querySelector('.ps-silencio').addEventListener('click', () => { desbloquear(); alternarSilencio(); pintar(); });
    const abrir = (v) => { p.hidden = !v; boton.setAttribute('aria-expanded', String(v)); };
    boton.setAttribute('aria-haspopup', 'dialog'); boton.setAttribute('aria-expanded', 'false');
    boton.addEventListener('click', (e) => { e.stopPropagation(); desbloquear(); abrir(p.hidden); });
    p.addEventListener('click', (e) => e.stopPropagation());
    document.addEventListener('click', () => abrir(false));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') abrir(false); });
    pintar();
    return { pintar, abrir, panel: p };
  }
  window.Sonido = { montarPanel, volumen, desbloquear, ef, hablar, ambiente, agachar, alternarSilencio, get silencio() { return silencio; } };
})();
/* Formato de assets/sonidos/sonidos.json (opcional): cada clave es un efecto o
   una voz, con uno o varios archivos dentro de assets/sonidos/. Ej.:
   { "santa": ["jojojo-1.mp3", "jojojo-2.mp3"], "grinch": ["risa-1.mp3"],
     "ambiente": "musica.mp3", "dado": "dado.mp3", "regalo-cae": ["cascabel.mp3"] } */
