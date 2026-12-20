/* Santa vs. Grinch — lógica y pantallas del TV (anfitrión).
   El TV es la única fuente de verdad: guarda el estado en localStorage al
   empezar cada turno; si se recarga, retoma ese turno desde el principio. */
(function () {
  'use strict';
  gsap.registerPlugin(MotionPathPlugin, SplitText);

  const C = window.CONTENIDO;
  let S3 = null; // escena 3D (js/escena3d.js); si no carga, queda el tablero plano
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const pausa = (ms) => new Promise((r) => setTimeout(r, ms));
  const rnd = (n) => Math.floor(Math.random() * n);
  const barajar = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ---------------- Configuración del tablero ---------------- */
  const BASE = [
    { id: 1, color: '#6fd3ff', forma: '●', archivo: 'hielo' },
    { id: 2, color: '#c59bff', forma: '◆', archivo: 'lila' },
    { id: 3, color: '#ff8a3d', forma: '▲', archivo: 'mandarina' },
    { id: 4, color: '#ffffff', forma: '■', archivo: 'nieve' }
  ];
  const TABLERO = ['salida', 'pregunta', 'aguinaldo', 'trineo', 'penitencia', 'pregunta', 'grinch', 'reto', 'duelo',
    'pregunta', 'aguinaldo', 'tobogan', 'reto', 'penitencia', 'grinch', 'trineo', 'aguinaldo',
    'reto', 'duelo', 'pregunta', 'grinch', 'penitencia', 'tobogan', 'reto', 'meta'];
  const SALTOS = { 3: 9, 15: 19, 11: 4, 22: 13 };
  const META = 24;
  const PASO = 360 / TABLERO.length; // 14,4° por posición
  const RONDAS_MAX = 8;
  const BONO_LLEGADA = [5, 3, 1];
  const CENTRO = 700;
  const R_PLANETA = 420; // radio del disco en coordenadas del mundo
  const R_CAMINO = 384;  // radio del anillo de casillas
  const R_FICHA = 392;
  const NOMBRE = { salida: 'Salida', pregunta: 'Pregunta', aguinaldo: 'Aguinaldo', trineo: 'Trineo exprés', penitencia: 'Penitencia', grinch: 'Grinch', reto: 'Reto escape', duelo: 'Duelo', tobogan: 'Tobogán del Grinch', meta: 'Meta' };
  const LUCES = ['#ff2e4d', '#14d07a', '#ffc94a', '#ffffff'];

  const ICONOS = {
    pregunta: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M9 9a3 3 0 1 1 4.2 2.8c-.8.4-1.2 1-1.2 1.9V15"/><circle cx="12" cy="18.5" r=".6" fill="currentColor"/></svg>',
    penitencia: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M4 5c5-2 11-2 16 0v6c0 5-3.6 8-8 9-4.4-1-8-4-8-9z"/><path d="M8 10h2M14 10h2M9 15c2 1.5 4 1.5 6 0"/></svg>',
    reto: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/><path d="M12 15v2"/></svg>',
    grinch: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 20c0-6 1-11 3-15M11 20c0-6 .5-11 2-16M16 20c0-5 1-9 3-12"/></svg>',
    aguinaldo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M12 8l1.2 2.5 2.7.3-2 1.8.6 2.7L12 14l-2.5 1.3.6-2.7-2-1.8 2.7-.3z" fill="#ffc94a" stroke="#ffc94a" stroke-width="1"/></svg>',
    duelo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 4l12 12M20 4L8 16M14 18l4-4M6 14l4 4M5 19l2-2M19 19l-2-2"/></svg>',
    trineo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20V5M6 11l6-6 6 6"/></svg>',
    tobogan: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v15M6 13l6 6 6-6"/></svg>',
    meta: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l2.9 6.2 6.6.7-5 4.5 1.4 6.6L12 16.8 6.1 20l1.4-6.6-5-4.5 6.6-.7z"/></svg>',
    salida: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M4 11l8-7 8 7v9H4z"/><path d="M10 20v-5h4v5"/></svg>'
  };

  /* ---------------- Imágenes (se usan si existen) ---------------- */
  const IMG = { planeta: null, provisional: false, pj: {}, trineo: {} };
  const probar = (src) => new Promise((res) => { const i = new Image(); i.onload = () => res(src); i.onerror = () => res(null); i.src = src; });
  async function cargarImagenes() {
    IMG.planeta = await probar('assets/fuente/planeta.png');
    if (!IMG.planeta) { IMG.planeta = await probar('assets/fuente/planeta-v1.webp'); IMG.provisional = !!IMG.planeta; }
    await Promise.all(C.personajes.map(async (p) => { IMG.pj[p.id] = await probar(`assets/fuente/pj-${p.id}-base.png`); }));
    await Promise.all(BASE.map(async (b) => { IMG.trineo[b.id] = await probar(`assets/fuente/trineo-${b.archivo}.png`); }));
  }

  /* ---------------- Estado ---------------- */
  const CLAVE = 'sg24-partida';
  let E = null;       // estado vivo
  let SNAP = null;    // copia al empezar el turno actual
  let host = null;    // conexión PeerJS
  let dadoForzado = 0; // solo pruebas: __juego.dado(n)
  let espera = null;  // entrada que el juego está esperando
  let jugando = false;

  function generarSala() { const l = 'BCDFGHJKLMNPQRSTVWXZ'; let s = ''; for (let i = 0; i < 4; i++) s += l[rnd(l.length)]; return s; }
  function nuevoEstado(sala) {
    return {
      v: 1, modo: 'normal', sala: sala || generarSala(), fase: 'lobby', ronda: 1, turno: 0, orden: [], saco: 0, llegadas: 0, terminaRonda: 0,
      usados: { preguntas: [], relampago: [], penitencias: [] }, mazo: [], texto: '',
      equipos: BASE.map((b) => ({ ...b, registrado: false, bot: false, cid: null, nombre: '', integrantes: [], personaje: null, pos: 0, regalos: 3, llegada: 0, st: { retos: 0, retosJ: 0, preg: 0, pregJ: 0, robados: 0 } }))
    };
  }
  const clonar = (o) => JSON.parse(JSON.stringify(o));
  function guardar() { try { localStorage.setItem(CLAVE, JSON.stringify({ E, SNAP })); } catch (e) {} }
  function tomarSnap() { SNAP = clonar(E); guardar(); }
  function leerGuardado() { try { return JSON.parse(localStorage.getItem(CLAVE)); } catch (e) { return null; } }

  const equipo = (id) => E.equipos.find((q) => q.id === id);
  const registrados = () => E.equipos.filter((q) => q.registrado);
  const actual = () => equipo(E.orden[E.turno]);
  const personaje = (id) => C.personajes.find((p) => p.id === id);
  const iniciales = (n) => (n || '?').slice(0, 3).toUpperCase(); // igual que en el celular

  function sacar(tipo) {
    const lista = C[tipo];
    let libres = lista.map((_, i) => i).filter((i) => !E.usados[tipo].includes(i));
    if (!libres.length) { E.usados[tipo] = []; libres = lista.map((_, i) => i); }
    const i = libres[rnd(libres.length)];
    E.usados[tipo].push(i);
    return lista[i];
  }

  /* ---------------- Red y vistas del celular ---------------- */
  function iniciarRed() {
    if (host) return;
    host = Red.crearHost(E.sala, {
      alEstado: (s) => { const t = { conectando: 'CONECTANDO…', listo: 'SALA ABIERTA', reconectando: 'RECONECTANDO…', reintentando: 'ABRIENDO SALA…' }[s] || s; $('#red-estado').textContent = t; },
      alConectar: () => {},
      alDesconectar: (conn) => { if (conn.eq) { renderLobby(); } },
      alMensaje: recibir
    });
  }
  function conexionesDe(id) { return host ? Array.from(host.conexiones).filter((c) => c.eq === id) : []; }

  function recibir(conn, m) {
    if (!m || !m.t) return;
    const q = equipo(m.eq || conn.eq);
    if (m.t === 'hola') {
      if (!q) return;
      if (q.registrado && q.cid && q.cid !== m.cid) { conn.send({ t: 'ocupado', nombre: q.nombre }); return; }
      if (!q.registrado && E.fase !== 'lobby') { conn.send({ t: 'cerrado' }); return; }
      conn.eq = q.id; conn.cid = m.cid;
      enviarVista(conn); renderLobby();
      return;
    }
    if (m.t === 'tomar') {
      if (!q) return;
      q.cid = m.cid; conn.eq = q.id; conn.cid = m.cid;
      conexionesDe(q.id).forEach((c) => { if (c !== conn) { c.send({ t: 'ocupado', nombre: q.nombre }); c.eq = null; } });
      guardar(); enviarVista(conn); return;
    }
    if (!conn.eq) return;
    const eq = equipo(conn.eq);
    if (m.t === 'registro' && E.fase === 'lobby') {
      const tomado = E.equipos.some((o) => o.id !== eq.id && o.registrado && o.personaje === m.personaje);
      if (tomado) { sync(); return; }
      eq.registrado = true; eq.cid = conn.cid;
      eq.nombre = String(m.nombre || '').trim().slice(0, 24) || `Trineo ${eq.id}`;
      eq.integrantes = (m.integrantes || []).map((n) => String(n).trim().slice(0, 20)).filter(Boolean).slice(0, 8);
      eq.personaje = m.personaje;
      guardar(); renderLobby(); sync(); return;
    }
    if (m.t === 'editar' && E.fase === 'lobby') { eq.registrado = false; guardar(); renderLobby(); sync(); return; }
    if (m.t === 'in') entrada({ eq: eq.id, accion: m.accion, valor: m.valor });
  }

  function vistaPara(id) {
    const q = equipo(id);
    const base = { eq: id, nombre: q.nombre, color: q.color, forma: q.forma, regalos: q.regalos, pos: q.pos, personaje: q.personaje, integrantes: q.integrantes, registrado: q.registrado, sala: E.sala, fase: E.fase };
    if (E.fase === 'juego' || E.fase === 'fin') {
      const rank = ranking();
      Object.assign(base, { ronda: E.ronda, rondas: RONDAS_MAX, meta: META, puesto: rank.findIndex((o) => o.id === id) + 1, total: rank.length,
        turnoId: E.fase === 'juego' && E.orden.length ? E.orden[E.turno] : null, dado: E.dadoTel || null,
        otros: rank.map((o) => ({ id: o.id, nombre: o.nombre, color: o.color, forma: o.forma, pos: o.pos, regalos: o.regalos, bot: !!o.bot, personaje: o.personaje })) });
    }
    if (E.fase === 'lobby') {
      return { ...base, p: q.registrado ? 'listo' : 'registro', tomados: E.equipos.filter((o) => o.id !== id && o.registrado).map((o) => ({ personaje: o.personaje, nombre: o.nombre, forma: o.forma })) };
    }
    if (E.fase === 'fin') {
      const rank = ranking();
      return { ...base, p: 'fin', puesto: rank.findIndex((o) => o.id === id) + 1, total: rank.length };
    }
    if (espera && espera.tel && (!espera.equipos || espera.equipos.includes(id))) {
      const datos = typeof espera.datosTel === 'function' ? espera.datosTel(id) : (espera.datosTel || {});
      if (datos !== null) return { ...base, p: espera.tel, datos, restante: espera.fin ? Math.max(0, espera.fin - Date.now()) : null, clave: espera.clave };
    }
    return { ...base, p: 'espera', texto: E.texto || '' };
  }
  function enviarVista(conn) { if (conn.eq && conn.open) conn.send({ t: 'vista', v: vistaPara(conn.eq) }); }
  function sync() { if (host) host.conexiones.forEach(enviarVista); }

  /* ---------------- Esperar entradas (celular o teclado) ---------------- */
  let claveEspera = 0;
  function esperar(o) {
    return new Promise((res) => {
      const fin = o.ms ? Date.now() + o.ms : null;
      let intervalo = null; let tiempo = null;
      const w = { ...o, fin, clave: ++claveEspera, relojesBot: [] };
      w.terminar = (v) => { if (espera !== w) return; espera = null; clearInterval(intervalo); clearTimeout(tiempo); w.relojesBot.forEach(clearTimeout); sync(); res(v); };
      espera = w;
      // la máquina juega por los equipos bot: cada plan es { accion, valor, ms }
      if (o.bot) (o.equipos || []).forEach((id) => {
        const q = equipo(id); if (!q || !q.bot) return;
        [].concat(o.bot(id) || []).forEach((p) => w.relojesBot.push(setTimeout(() => { if (espera === w) entrada({ eq: id, accion: p.accion, valor: p.valor }); }, p.ms)));
      });
      if (o.ms) {
        tiempo = setTimeout(() => w.terminar({ timeout: true }), o.ms);
        const pintar = () => { const s = Math.max(0, Math.ceil((fin - Date.now()) / 1000)); $$('.reloj').forEach((el) => { el.textContent = s; }); };
        pintar(); intervalo = setInterval(pintar, 250);
      }
      sync();
    });
  }
  function entrada(ev) {
    const w = espera;
    if (!w || !w.acciones.includes(ev.accion)) return;
    if (!ev.host && w.equipos && !w.equipos.includes(ev.eq)) return;
    if (w.alEntrada) w.alEntrada(ev, w.terminar); else w.terminar(ev);
  }

  /* ---------------- Escalado y cielo ---------------- */
  function ajustar() {
    const s = Math.min(innerWidth / 1920, innerHeight / 1080);
    $('#escenario').style.transform = `translate(-50%, -50%) scale(${s})`;
    const cv = $('#cielo'); cv.width = innerWidth; cv.height = innerHeight;
  }
  function cielo() {
    const cv = $('#cielo'); const ctx = cv.getContext('2d');
    const estrellas = Array.from({ length: 160 }, () => ({ x: Math.random(), y: Math.random(), r: Math.random() * 1.2 + 0.3, f: Math.random() * 6 }));
    const nieve = Array.from({ length: 70 }, () => ({ x: Math.random(), y: Math.random(), r: Math.random() * 1.8 + 0.6, v: Math.random() * 0.0007 + 0.0003, d: Math.random() * 6 }));
    function frame(t) {
      ctx.clearRect(0, 0, cv.width, cv.height);
      for (const s of estrellas) { ctx.globalAlpha = 0.25 + 0.35 * (1 + Math.sin(t / 900 + s.f)) / 2; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(s.x * cv.width, s.y * cv.height, s.r, 0, 7); ctx.fill(); }
      for (const n of nieve) { n.y += n.v; if (n.y > 1.02) { n.y = -0.02; n.x = Math.random(); } ctx.globalAlpha = 0.55; ctx.beginPath(); ctx.arc((n.x + Math.sin(t / 2000 + n.d) * 0.01) * cv.width, n.y * cv.height, n.r, 0, 7); ctx.fill(); }
      ctx.globalAlpha = 1; requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  /* ---------------- Vistas ---------------- */
  function mostrarVista(id) {
    $$('.vista').forEach((v) => v.classList.toggle('activa', v.id === id));
    $('#btn-volver').hidden = id === 'v-titulo';
  }
  /* ----- Volver al inicio (sala, juego o resultados) ----- */
  function volverInicio() {
    // en plena partida se pregunta primero; la partida queda guardada
    if (E && E.fase === 'juego') { abrirConfirmar(); return; }
    location.reload();
  }
  function abrirConfirmar() { $('#confirmar-salir').hidden = false; $('#cs-no').focus(); }
  function cerrarConfirmar() { $('#confirmar-salir').hidden = true; }
  const confirmando = () => !$('#confirmar-salir').hidden;
  function apilado(lineas, clase = 'grande') {
    const largo = Math.max(...lineas.map((l) => String(l).replace(/<[^>]+>/g, '').replace(/&[a-z]+;/g, 'x').length));
    if (largo > 13) clase += largo > 19 ? ' largo2' : ' largo';
    return `<h1 class="apilado ${clase}">${lineas.map((l) => `<span class="linea">${l}</span>`).join('')}</h1>`;
  }
  function figuraHTML(q, tam = 'normal') {
    if (S3 && q.personaje) return `<div class="figura retrato ${tam}" style="--c:${q.color}"><img src="${S3.retrato(q.personaje, q.color)}" alt=""></div>`;
    const pj = personaje(q.personaje);
    const pjHTML = IMG.pj[q.personaje] ? `<img src="${IMG.pj[q.personaje]}" alt="">` : `<div class="marcador-pj">${esc(iniciales(pj ? pj.nombre : q.nombre))}</div>`;
    const trHTML = IMG.trineo[q.id] ? `<img src="${IMG.trineo[q.id]}" alt="">` : `<div class="caja"></div><div class="patin"></div><span class="forma">${q.forma}</span>`;
    return `<div class="figura ${tam}" style="--c:${q.color}"><div class="pj">${pjHTML}</div><div class="trineo">${trHTML}</div></div>`;
  }
  function planetaHTML() {
    if (IMG.planeta) return `<img src="${IMG.planeta}" alt="" style="${IMG.provisional ? 'filter:brightness(.62) saturate(1.1);-webkit-mask:radial-gradient(circle,#000 49.5%,transparent 50%);mask:radial-gradient(circle,#000 49.5%,transparent 50%)' : ''}">`;
    return `<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="34" fill="#1b2433" stroke="#fff" stroke-width=".4"/><circle cx="50" cy="50" r="31" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width="2"/></svg>`;
  }

  /* ----- Título ----- */
  let menu = []; let menuSel = 0;
  const ICONO_SONIDO = { on: '<svg viewBox="0 0 24 24" width="34" height="34" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>', off: '<svg viewBox="0 0 24 24" width="34" height="34" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/><path d="M17 9l5 6M22 9l-5 6"/></svg>' };
  function pintarBotonSonido() {
    const b = $('#btn-sonido'); if (!b || !window.Sonido) { if (b) b.hidden = true; return; }
    const s = Sonido.silencio; b.innerHTML = s ? ICONO_SONIDO.off : ICONO_SONIDO.on; b.classList.toggle('apagado', s);
    b.setAttribute('aria-label', 'Volumen' + (s ? ' (silenciado)' : ''));
  }
  let panelSonido = null;
  function alternarSonido() { Sonido.desbloquear(); const s = Sonido.alternarSilencio(); pintarBotonSonido(); if (panelSonido) panelSonido.pintar(); avisoSonido(s); }
  function avisoSonido(silencio) {
    let el = $('#aviso-sonido'); if (!el) { el = document.createElement('div'); el.id = 'aviso-sonido'; el.className = 'etiqueta'; $('#escenario').appendChild(el); }
    el.textContent = silencio ? 'SONIDO APAGADO · M' : 'SONIDO PRENDIDO · M';
    gsap.fromTo(el, { opacity: 1 }, { opacity: 0, delay: 1.6, duration: 0.6 });
  }
  function irTitulo() {
    E = null; jugando = false;
    if (window.Sonido) Sonido.ambiente(true);
    mostrarVista('v-titulo');
    if (S3) S3.camTitulo(); else $('#planeta-titulo').innerHTML = planetaHTML();
    gsap.to('#planeta-titulo', { rotation: 360, duration: 160, repeat: -1, ease: 'none' });
    const g = leerGuardado();
    menu = [{ t: 'NUEVA PARTIDA', f: () => nuevaPartida(), primario: true }, { t: 'CONTRA LA MÁQUINA', f: () => nuevaPartida('maquina') }, { t: 'PROBAR SIN CELULARES', f: partidaDemo }];
    if (g && g.E && (g.E.fase === 'juego' || g.E.fase === 'lobby')) {
      menu.push({ t: g.E.fase === 'juego' ? `CONTINUAR · RONDA ${(g.SNAP || g.E).ronda}` : `VOLVER A LA SALA ${g.E.sala}`, f: () => continuar(g) });
    }
    menuSel = 0; pintarMenu();
    gsap.from('.titulo-texto > *', { y: 30, opacity: 0, stagger: 0.08, duration: 0.8, ease: 'power3.out' });
  }
  function pintarMenu() {
    $('#menu-titulo').innerHTML = menu.map((m, i) => `<button class="boton ${m.primario ? 'primario' : ''} ${i === menuSel ? 'foco' : ''}" data-i="${i}">${m.t}</button>`).join('');
    $$('#menu-titulo button').forEach((b) => b.addEventListener('click', () => menu[+b.dataset.i].f()));
  }
  // Demo: 4 equipos de prueba y a jugar con el teclado, sin escanear QR
  function partidaDemo() { nuevaPartida(); for (let i = 0; i < 4; i++) registrarDemo(); empezarPartida(); }
  function nuevaPartida(modo = 'normal') { E = nuevoEstado(null); E.modo = modo; SNAP = null; guardar(); irLobby(); }
  const humanos = () => registrados().filter((q) => !q.bot);
  const puedeEmpezar = () => E.modo === 'maquina' ? humanos().length >= 1 : registrados().length >= 2;
  function continuar(g) {
    E = g.E.fase === 'juego' && g.SNAP ? clonar(g.SNAP) : clonar(g.E); SNAP = g.SNAP ? clonar(g.SNAP) : null;
    if (E.fase === 'juego') { iniciarRed(); empezarJuego(true); } else irLobby();
  }

  /* ----- Lobby ----- */
  function urlControl(id) { const u = new URL('control.html', location.href); u.search = `?sala=${E.sala}&t=${id}`; return u.toString(); }
  function qrSVG(texto) { const q = qrcode(0, 'M'); q.addData(texto); q.make(); return q.createSvgTag({ cellSize: 4, margin: 0, scalable: true }); }
  function irLobby() {
    E.fase = 'lobby';
    // contra la máquina: el trineo 1 es del celular, los otros los juega la máquina
    if (E.modo === 'maquina') E.equipos.forEach((q) => { if (q.id !== 1 && !q.registrado) registrarDemo(q, true); });
    guardar();
    mostrarVista('v-lobby');
    if (S3) S3.camTitulo();
    $('#sala-codigo').textContent = E.sala;
    iniciarRed(); renderLobby(); sync();
    gsap.from('#v-lobby .tarjeta-eq', { y: 40, opacity: 0, stagger: 0.08, duration: 0.7, ease: 'power3.out' });
  }
  const lobbyVistos = new Set();
  function renderLobby() {
    if (!E || E.fase !== 'lobby') return;
    $('#lobby-tarjetas').innerHTML = E.equipos.map((q) => {
      const conectado = conexionesDe(q.id).length > 0;
      const cab = `<div class="cabeza"><span>${q.forma} TRINEO ${q.id}</span><span>${conectado ? '● EN LÍNEA' : ''}</span></div>`;
      const caja = (cls, html) => `<div class="tarjeta-eq ${cls}" data-eq="${q.id}" style="--c:${q.color}"><div class="caja-regalo"><i class="cinta-v"></i><i class="cinta-h"></i><i class="nieve-top"></i></div><div class="lazo"><b></b><b></b><s></s></div>${cab}${html}</div>`;
      if (q.registrado) {
        const pj = personaje(q.personaje);
        return caja('lleno', `<div class="eq-figura">${figuraHTML(q)}</div><div class="placa"><p class="eq-nombre">${esc(q.nombre)}</p><p class="eq-meta">${esc(pj ? pj.nombre.toUpperCase() : '')}${q.bot ? '' : ` · ${q.integrantes.length} INTEGRANTES`}</p></div><p class="listo">${q.bot ? 'JUEGA LA MÁQUINA' : 'LISTO ✓'}</p>`);
      }
      return caja('vacio', `<div class="etiqueta-regalo"><i class="hilo"></i><div class="qr">${qrSVG(urlControl(q.id))}</div><p class="qr-texto">${conectado ? 'REGISTRÁNDOSE…' : 'ESCANEA PARA SUBIR'}</p></div>`);
    }).join('');
    // vida: las cajas flotan, y la que se acaba de llenar salta
    $$('#lobby-tarjetas .tarjeta-eq').forEach((el, i) => {
      const id = +el.dataset.eq; const q = equipo(id);
      gsap.to(el, { y: -10, rotationY: i % 2 ? 4 : -4, duration: 2.4 + i * 0.3, yoyo: true, repeat: -1, ease: 'sine.inOut', delay: i * 0.25 });
      if (q.registrado && !lobbyVistos.has(id)) {
        lobbyVistos.add(id);
        gsap.from(el.querySelector('.eq-figura'), { y: 160, scale: 0.3, opacity: 0, duration: 0.9, ease: 'back.out(1.8)' });
        gsap.fromTo(el, { rotationX: 0 }, { rotationX: 360, duration: 0.8, ease: 'power3.out' });
        if (!q.bot) SND('regalo');
      }
      if (!q.registrado) lobbyVistos.delete(id);
    });
    const n = registrados().length;
    const local = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
    const maquina = E.modo === 'maquina';
    $('.lobby-instruccion').textContent = maquina ? 'Contra la máquina: escanea el QR del trineo 1 con tu celular. La máquina juega con los otros tres.' : 'Un representante por equipo escanea el QR de su trineo.';
    $('#lobby-contador').textContent = local
      ? '⚠ ABRE EL TV CON LA IP DEL MAC (NO LOCALHOST) PARA QUE LOS QR FUNCIONEN EN LOS CELULARES'
      : maquina ? (humanos().length ? 'TU TRINEO ESTÁ LISTO · ENTER PARA EMPEZAR' : 'ESPERANDO TU CELULAR EN EL TRINEO 1') : `${n} DE 4 TRINEOS LISTOS · SE PUEDE EMPEZAR CON 2`;
    $('#lobby-contador').style.color = local ? 'var(--rosa)' : '';
    const b = $('#btn-empezar'); b.disabled = !puedeEmpezar(); b.classList.toggle('foco', puedeEmpezar());
    b.onclick = () => { if (puedeEmpezar()) empezarPartida(); };
  }
  function registrarDemo(cual, bot = false) {
    const libre = cual || E.equipos.find((q) => !q.registrado); if (!libre || libre.registrado) return;
    const usados = E.equipos.filter((q) => q.registrado).map((q) => q.personaje);
    const libres = C.personajes.filter((p) => !usados.includes(p.id));
    const pj = bot ? libres[rnd(libres.length)] : libres[0];
    Object.assign(libre, { registrado: true, bot, nombre: ['Los Buñuelos', 'Las Natillas', 'Los Tamales', 'Los Pandebonos'][libre.id - 1], integrantes: bot ? [] : ['Ana', 'Beto', 'Caro', 'Dani'], personaje: pj.id });
    guardar(); renderLobby(); sync();
  }

  /* ----- Empezar ----- */
  async function empezarPartida() {
    const ids = barajar(registrados().map((q) => q.id));
    E.orden = ids; E.turno = 0; E.ronda = 1; E.fase = 'juego';
    E.equipos.forEach((q) => { q.pos = 0; q.regalos = 3; q.llegada = 0; });
    sync();
    // Sorteo de orden
    mostrarVista('v-juego'); construirTablero(); renderMarcador();
    camaraGeneral(true);
    abrirCapa(`<div class="contenido">${apilado(['Orden', 'de salida'])}<div class="ranking">${ids.map((id, i) => { const q = equipo(id); return `<div class="fila" style="--c:${q.color}"><span class="pos">${i + 1}.º</span><span class="forma">${q.forma}</span><span>${esc(q.nombre)}</span><span></span></div>`; }).join('')}</div></div>`);
    gsap.from('#capa .ranking .fila', { x: -60, opacity: 0, stagger: 0.25, duration: 0.6, ease: 'power3.out' });
    await pausa(3200); cerrarCapa();
    empezarJuego(false);
  }
  function empezarJuego(reanudar) {
    mostrarVista('v-juego');
    construirTablero(); renderMarcador();
    if (reanudar) camaraGeneral(true);
    if (!jugando) bucle();
  }

  /* ---------------- Tablero (planeta) ---------------- */
  const angulo = (pos) => pos * PASO;
  function construirTablero() {
    if (S3) { S3.ponerEquipos(registrados().map((q) => ({ id: q.id, color: q.color, personaje: q.personaje, regalos: q.regalos, pos: q.pos }))); return; }
    const svg = $('#planeta-svg');
    const img = $('#planeta-img');
    if (IMG.planeta) {
      img.hidden = false; img.src = IMG.planeta;
      if (IMG.provisional) { // planeta-v1: fondo blanco → se recorta en círculo y se oscurece
        Object.assign(img.style, { left: '95px', top: '95px', width: '1210px', height: '1210px', filter: 'brightness(.62) saturate(1.1)', webkitMask: 'radial-gradient(circle,#000 49.5%,transparent 50%)', mask: 'radial-gradient(circle,#000 49.5%,transparent 50%)' });
      }
      svg.innerHTML = '';
    } else {
      img.hidden = true;
      svg.innerHTML = `<circle cx="700" cy="700" r="${R_PLANETA}" fill="#141b26" stroke="#fff" stroke-opacity=".5" stroke-width="2"/><circle cx="700" cy="700" r="${R_CAMINO}" fill="none" stroke="#fff" stroke-opacity=".18" stroke-width="56"/>`;
    }
    // Arcos de trineo exprés y toboganes
    let arcos = $('#arcos');
    if (!arcos) { arcos = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); arcos.id = 'arcos'; arcos.setAttribute('viewBox', '0 0 1400 1400'); arcos.setAttribute('width', '1400'); arcos.setAttribute('height', '1400'); arcos.style.position = 'absolute'; arcos.style.inset = '0'; arcos.style.pointerEvents = 'none'; $('#casillas').before(arcos); }
    arcos.innerHTML = Object.entries(SALTOS).map(([a, b]) => {
      a = +a; const adelante = b > a; const col = adelante ? '#ffc94a' : '#14d07a';
      const p = (pos, r) => { const t = angulo(pos) * Math.PI / 180; return [CENTRO + r * Math.sin(t), CENTRO - r * Math.cos(t)]; };
      const [x1, y1] = p(a, R_CAMINO + 40); const [x2, y2] = p(b, R_CAMINO + 40); const [cx, cy] = p((a + b) / 2, R_PLANETA * 1.62);
      return `<path d="M${x1} ${y1} Q${cx} ${cy} ${x2} ${y2}" fill="none" stroke="${col}" stroke-width="4" stroke-dasharray="${adelante ? '14 12' : '2 0'}" stroke-linecap="round" opacity=".9"/>`;
    }).join('');
    $('#casillas').innerHTML = TABLERO.map((tipo, i) => `<div class="casilla ${tipo}" data-i="${i}" style="--t:${angulo(i)};--r:${R_CAMINO}"><div class="disco"><span class="ico">${ICONOS[tipo]}</span></div><span class="numero">${String(i).padStart(2, '0')}</span></div>`).join('');
    $('#fichas').innerHTML = registrados().map((q) => `<div class="ficha" id="ficha-${q.id}" style="--t:${angulo(q.pos)};--r:${R_FICHA}"><div class="salto">${figuraHTML(q)}</div></div>`).join('');
    acomodarFichas();
  }
  function acomodarFichas(excepto) {
    if (S3) return;
    const grupos = {};
    registrados().forEach((q) => { (grupos[q.pos] = grupos[q.pos] || []).push(q); });
    Object.values(grupos).forEach((g) => g.forEach((q, i) => {
      if (q.id === excepto) return;
      const off = (i - (g.length - 1) / 2) * 7;
      gsap.to(`#ficha-${q.id}`, { '--t': angulo(q.pos) + off, '--r': R_FICHA + (i % 2) * 36, duration: 0.4 });
    }));
  }
  function rotacionHacia(pos) {
    const actualW = parseFloat(gsap.getProperty('#mundo', '--w')) || 0;
    const objetivo = -angulo(pos);
    return objetivo + 360 * Math.round((actualW - objetivo) / 360);
  }
  function camaraGeneral(inmediato) {
    const d = inmediato ? 0 : 1.1;
    if (S3) { S3.camGeneral(inmediato ? 0.01 : 1.4); return; }
    gsap.to('#camara', { x: 860 - CENTRO, y: 560 - CENTRO, scale: 0.86, duration: d, ease: 'power3.inOut' });
    gsap.to('#mundo', { '--w': rotacionHacia(0), duration: d, ease: 'power3.inOut' });
    $$('.ficha').forEach((f) => f.classList.remove('en-turno'));
  }
  function camaraTurno(q, d = 1.1) {
    $$('.ficha').forEach((f) => f.classList.toggle('en-turno', f.id === `ficha-${q.id}`));
    $$('.casilla').forEach((c) => c.classList.toggle('activa', +c.dataset.i === q.pos));
    if (S3) return S3.camTurno(q.id, d + 0.3);
    return new Promise((r) => {
      gsap.to('#camara', { x: 900 - CENTRO, y: 1210 - CENTRO, scale: 1.6, duration: d, ease: 'power3.inOut' });
      gsap.to('#mundo', { '--w': rotacionHacia(q.pos), duration: d, ease: 'power3.inOut', onComplete: r });
    });
  }
  async function moverPasos(q, hasta) {
    if (S3) { await S3.mover(q.id, hasta); q.pos = hasta; renderMarcador(); return; }
    const ficha = $(`#ficha-${q.id}`);
    const dir = hasta > q.pos ? 1 : -1;
    while (q.pos !== hasta) {
      q.pos += dir;
      gsap.to(ficha, { '--t': angulo(q.pos), duration: 0.34, ease: 'power1.inOut' });
      gsap.to('#mundo', { '--w': rotacionHacia(q.pos), duration: 0.34, ease: 'power1.inOut' });
      gsap.fromTo(ficha.querySelector('.salto'), { y: 0 }, { y: -36, duration: 0.17, yoyo: true, repeat: 1, ease: 'power2.out' });
      await pausa(360);
    }
    $$('.casilla').forEach((c) => c.classList.toggle('activa', +c.dataset.i === q.pos));
    acomodarFichas(); renderMarcador();
  }
  async function saltar(q, hasta) {
    if (S3) { await S3.saltar(q.id, hasta); q.pos = hasta; renderMarcador(); return; }
    const ficha = $(`#ficha-${q.id}`);
    const tl = gsap.timeline();
    tl.to(ficha.querySelector('.salto'), { y: -220, scale: 1.25, duration: 0.6, ease: 'power2.out' })
      .to(ficha, { '--t': angulo(hasta), duration: 1.2, ease: 'power2.inOut' }, 0.2)
      .to('#mundo', { '--w': rotacionHacia(hasta), duration: 1.2, ease: 'power2.inOut' }, 0.2)
      .to(ficha.querySelector('.salto'), { y: 0, scale: 1, duration: 0.5, ease: 'bounce.out' }, 1.1);
    await tl;
    q.pos = hasta; acomodarFichas(); renderMarcador();
    $$('.casilla').forEach((c) => c.classList.toggle('activa', +c.dataset.i === q.pos));
  }

  /* ---------------- Sonido ---------------- */
  const SND = (n, d) => { if (window.Sonido) Sonido.ef(n, d); };
  const HABLA = (q) => { if (window.Sonido) setTimeout(() => Sonido.hablar(q), q === 'grinch' ? 700 : 900); };
  const MOMENTOS = { grinch: 5, santa: 6, meta: 5 };
  function conectarSonidos() {
    if (!S3 || !S3.eventos) return;
    S3.eventos((n, d) => { if (MOMENTOS[n] && window.Sonido) Sonido.agachar(MOMENTOS[n]); SND(n, d); });
  }

  /* ---------------- HUD ---------------- */
  function renderMarcador() {
    if (!E) return;
    const turnoId = E.fase === 'juego' && E.orden.length ? E.orden[E.turno] : null;
    const filas = registrados().slice().sort((a, b) => b.regalos - a.regalos || b.pos - a.pos).map((q) =>
      `<div class="fila ${q.id === turnoId ? 'turno' : ''}" style="--c:${q.color}"><span class="forma">${q.forma}</span><span class="nom">${esc(q.nombre)}<span class="cas">${q.pos === META ? 'EN LA META' : 'CASILLA ' + String(q.pos).padStart(2, '0')}${q.bot ? ' · MÁQUINA' : ''}</span></span><span class="reg" data-eq="${q.id}">${q.regalos}</span></div>`).join('');
    $('#marcador').innerHTML = `<p class="etiqueta">Marcador · ronda ${E.ronda} de ${RONDAS_MAX}</p>${filas}<div class="saco"><span class="etiqueta">Saco del Grinch</span><span class="num">${E.saco}</span></div>`;
  }
  function hud(html, clase = '') { $('#hud-turno').className = clase; $('#hud-turno').innerHTML = html; if (html) gsap.from('#hud-turno > *', { y: 24, opacity: 0, stagger: 0.07, duration: 0.6, ease: 'power3.out' }); }

  /* ---------------- Capa (pantallas de casilla) ---------------- */
  function abrirCapa(html) { document.body.classList.add('capa-abierta'); const c = $('#capa'); c.innerHTML = html; c.classList.add('visible'); gsap.to('#hud-turno, #dado-zona', { opacity: 0, duration: 0.25 }); gsap.fromTo(c, { opacity: 0 }, { opacity: 1, duration: 0.35 }); }
  function cerrarCapa() { document.body.classList.remove('capa-abierta'); const c = $('#capa'); gsap.to('#hud-turno, #dado-zona', { opacity: 1, duration: 0.4, delay: 0.2 }); return gsap.to(c, { opacity: 0, duration: 0.3, onComplete: () => { c.classList.remove('visible'); c.innerHTML = ''; } }); }
  function cabCapa(etq, q, reloj = true) {
    return `<div class="cab"><div><p class="etiqueta">${etq} · CASILLA ${String(q.pos).padStart(2, '0')}</p><p class="etiqueta" style="color:${q.color};margin-top:6px">${q.forma} ${esc(q.nombre)}</p></div>${reloj ? '<div class="reloj">–</div>' : ''}</div>`;
  }
  function flotar(texto, color = '#ffc94a') {
    const el = document.createElement('div'); el.className = 'flota'; el.style.color = color; el.textContent = texto;
    el.style.left = '860px'; el.style.top = '420px'; $('#escenario').appendChild(el);
    return gsap.fromTo(el, { y: 40, opacity: 0, scale: 0.8 }, { y: -80, opacity: 1, scale: 1, duration: 0.7, ease: 'back.out(2)', onComplete: () => gsap.to(el, { opacity: 0, y: -160, duration: 0.6, delay: 0.7, onComplete: () => el.remove() }) });
  }
  async function ganar(q, n) {
    q.regalos += n; flotar(`+${n}`);
    if (S3) { S3.regalos(q.id, q.regalos); S3.celebrar(q.id); }
    await pausa(500); renderMarcador();
    gsap.fromTo(`#marcador .reg[data-eq="${q.id}"]`, { scale: 1.5 }, { scale: 1, duration: 0.6, ease: 'back.out(3)' });
    await pausa(900);
  }
  const latido = (sel) => gsap.fromTo(sel, { scale: 1.6 }, { scale: 1, duration: 0.6, ease: 'back.out(3)' });
  async function robar(q, n) {
    const real = Math.min(n, q.regalos);
    if (S3 && real > 0) { // el Grinch sale en 3D y se lleva los regalos de la carga
      const antes = q.regalos; const sacoAntes = E.saco;
      gsap.to('#dado-zona', { opacity: 0, duration: 0.3 });
      hud(`<p class="etiqueta">${esc(q.nombre)}</p>${apilado(['<span class="esmeralda">¡El Grinch</span>', `<span class="esmeralda">robó ${real}!</span>`])}`);
      HABLA('grinch');
      await S3.grinchRoba(q.id, real, { alRobar: () => { q.regalos--; E.saco++; renderMarcador(); latido(`#marcador .reg[data-eq="${q.id}"]`); latido('#marcador .saco .num'); } });
      q.regalos = antes - real; E.saco = sacoAntes + real; q.st.robados += real;
      renderMarcador(); hud(''); await pausa(300);
      return real;
    }
    q.regalos -= real; E.saco += real; q.st.robados += real;
    if (real > 0) flotar(`−${real}`, '#14d07a');
    await pausa(500); renderMarcador();
    gsap.fromTo('#marcador .saco .num', { scale: 1.6 }, { scale: 1, duration: 0.6, ease: 'back.out(3)' });
    await pausa(900);
    return real;
  }

  async function regaloSanta(q, n) {
    if (!S3) return ganar(q, n);
    const antes = q.regalos;
    gsap.to('#dado-zona', { opacity: 0, duration: 0.3 });
    hud(`<p class="etiqueta">${esc(q.nombre)}</p>${apilado(['<span class="dorado">¡Santa les</span>', `<span class="dorado">trae ${n}!</span>`])}`, 'abajo');
    HABLA('santa');
    await S3.santaRegala(q.id, n, { alEntregar: () => { q.regalos++; renderMarcador(); latido(`#marcador .reg[data-eq="${q.id}"]`); } });
    q.regalos = antes + n; renderMarcador(); hud(''); await pausa(300);
  }

  /* ---------------- Dado ---------------- */
  const CARA = { 1: [0, 0], 2: [0, -90], 3: [0, -180], 4: [0, 90], 5: [-90, 0], 6: [90, 0] };
  async function tirarDado(n) {
    $('#dado-texto').textContent = 'RODANDO…';
    if (!S3) SND('dado');
    if (S3) { await S3.dado(n); $('#dado-texto').innerHTML = `SALIÓ <span class="dorado">${n}</span>`; await pausa(300); return; }
    const [rx, ry] = CARA[n];
    gsap.set('#cubo', { rotationX: 0, rotationY: 0 });
    await gsap.to('#cubo', { rotationX: rx + 720, rotationY: ry + 1080, duration: 1.4, ease: 'power3.out' });
    $('#dado-texto').innerHTML = `SALIÓ <span class="dorado">${n}</span>`;
    gsap.fromTo('#dado-zona .dado-escena', { scale: 1.2 }, { scale: 1, duration: 0.5, ease: 'back.out(3)' });
    await pausa(500);
  }

  /* ---------------- Bucle de turnos ---------------- */
  async function bucle() {
    jugando = true;
    while (E && E.fase === 'juego') {
      const q = actual();
      if (q && q.pos < META) await jugarTurno(q);
      E.turno++;
      if (E.turno >= E.orden.length) {
        E.turno = 0;
        const todosLlegaron = registrados().every((o) => o.pos >= META);
        if (E.terminaRonda || E.ronda >= RONDAS_MAX || todosLlegaron) { await finPartida(); break; }
        if (E.ronda % 3 === 0) await rondaRelampago();
        E.ronda++;
        await finDeRonda();
      }
      tomarSnap();
    }
    jugando = false;
  }

  async function finDeRonda() {
    hud(`<p class="etiqueta">Ronda ${E.ronda - 1} terminada</p>${apilado(['Empieza', `la ronda ${E.ronda}`])}`);
    E.texto = `Empieza la ronda ${E.ronda}`; sync();
    camaraGeneral(); renderMarcador();
    await pausa(3200);
  }

  async function jugarTurno(q) {
    tomarSnap();
    E.texto = `Turno de ${q.nombre}`;
    renderMarcador();
    hud(`<p class="etiqueta">Ronda ${E.ronda} de ${RONDAS_MAX} · casilla ${String(q.pos).padStart(2, '0')}</p>${apilado(['Turno de', `<span style="color:${q.color}">${esc(q.nombre)}</span>`])}<p class="etiqueta sub">${q.bot ? 'La máquina va a tirar el dado…' : 'Tiren el dado desde el celular'}</p>`);
    $('#dado-texto').textContent = q.bot ? 'JUEGA LA MÁQUINA' : 'ESPERANDO EL DADO';
    gsap.to('#dado-zona', { opacity: 1, duration: 0.3 });
    SND('turno');
    if (S3) { hud(''); await S3.transicion(q.id); hud(`<p class="etiqueta">Ronda ${E.ronda} de ${RONDAS_MAX} · casilla ${String(q.pos).padStart(2, '0')}</p>${apilado(['Turno de', `<span style="color:${q.color}">${esc(q.nombre)}</span>`])}<p class="etiqueta sub">${q.bot ? 'La máquina va a tirar el dado…' : 'Tiren el dado desde el celular'}</p>`); }
    else await camaraTurno(q);
    await esperar({ acciones: ['dado'], equipos: [q.id], tel: 'dado', bot: () => ({ accion: 'dado', ms: 1300 + rnd(1200) }) });
    const n = dadoForzado || 1 + rnd(6);
    dadoForzado = 0;
    E.dadoTel = { n, k: Date.now(), eq: q.id }; sync();
    await tirarDado(n);
    hud('');
    const desde = q.pos;
    E.texto = `${q.nombre} avanza ${n}`; sync();
    await moverPasos(q, Math.min(META, q.pos + n));
    await pausa(300);
    await resolver(q, desde, true);
    await pausa(500);
  }

  async function resolver(q, desde, permitirAguinaldo) {
    const tipo = TABLERO[q.pos];
    E.texto = `${q.nombre}: ${NOMBRE[tipo]}`; sync();
    switch (tipo) {
      case 'meta': await llegarMeta(q); break;
      case 'pregunta': {
        const p = sacar('preguntas'); q.st.pregJ++;
        const ok = await flujoPregunta(q, p, 20, 'Pregunta', '+2 REGALOS SI ACIERTAN', `SI FALLAN, VUELVEN A LA CASILLA ${String(desde).padStart(2, '0')}`);
        if (ok) { q.st.preg++; await ganar(q, 2); } else await perderTurno(q, desde);
        break;
      }
      case 'penitencia': {
        const ok = await flujoPenitencia(q);
        if (ok) await ganar(q, 2); else await perderTurno(q, desde);
        break;
      }
      case 'reto': {
        q.st.retosJ++;
        const ok = await flujoLuces(q, 6, 60, 'Reto escape', '+3 REGALOS Y +2 CASILLAS', 'SI FALLAN, EL GRINCH ROBA 1');
        if (ok) { q.st.retos++; await ganar(q, 3); await moverPasos(q, Math.min(META, q.pos + 2)); if (q.pos === META) await llegarMeta(q); }
        else await robar(q, 1);
        break;
      }
      case 'grinch': await flujoGrinch(q); break;
      case 'aguinaldo': if (permitirAguinaldo) await flujoAguinaldo(q, desde); break;
      case 'duelo': await flujoDuelo(q); break;
      case 'trineo': {
        const p = sacar('relampago');
        const ok = await flujoPregunta(q, p, 10, 'Trineo exprés', `SI ACIERTAN, SUBEN A LA CASILLA ${SALTOS[q.pos]}`, 'SI FALLAN, SE QUEDAN AQUÍ');
        if (ok) await saltar(q, SALTOS[q.pos]);
        break;
      }
      case 'tobogan': {
        const ok = await flujoLuces(q, 4, 30, 'Tobogán del Grinch', 'SI LO SUPERAN, SE SALVAN', `SI FALLAN, BAJAN A LA CASILLA ${SALTOS[q.pos]}`);
        if (!ok) await saltar(q, SALTOS[q.pos]);
        break;
      }
      default: break;
    }
  }

  async function perderTurno(q, desde) {
    if (q.pos === desde) return;
    E.texto = `${q.nombre} pierde el turno`; sync();
    await camaraTurno(q, 0.6);
    await moverPasos(q, desde);
  }

  async function llegarMeta(q) {
    if (q.llegada) return;
    E.llegadas++; q.llegada = E.llegadas;
    if (!E.terminaRonda) E.terminaRonda = E.ronda;
    const bono = BONO_LLEGADA[q.llegada - 1] || 0;
    if (S3) {
      gsap.to('#dado-zona', { opacity: 0, duration: 0.3 });
      hud(`<p class="etiqueta">Meta · árbol de la plaza</p>${apilado(['¡Llegaron', `<span style="color:${q.color}">${esc(q.nombre)}!</span>`])}<p class="etiqueta sub">${q.llegada}.º en llegar${bono ? ` · <span class="dorado">+${bono} regalos</span>` : ''} · la partida termina al cerrar esta ronda</p>`);
      E.texto = `¡${q.nombre} llegó a la meta!`; sync();
      await S3.llegada(q.id);
      if (bono) await ganar(q, bono);
      hud(''); return;
    }
    abrirCapa(`<div class="contenido"><p class="etiqueta">Meta · Árbol de la plaza</p>${apilado(['¡Llegaron', `${esc(q.nombre)}!`], 'gigante')}<p class="cuerpo" style="margin-top:40px">${q.llegada}.º en llegar${bono ? ` · <span class="dorado">+${bono} regalos</span>` : ''}. La partida termina al cerrar esta ronda.</p></div>`);
    gsap.from('#capa .linea', { y: 40, opacity: 0, stagger: 0.12, duration: 0.7, ease: 'power3.out' });
    await pausa(2600);
    if (bono) await ganar(q, bono);
    await cerrarCapa();
  }

  /* ----- Pregunta ----- */
  const otra = (c) => { const o = [0, 1, 2, 3].filter((i) => i !== c); return o[rnd(o.length)]; };
  async function flujoPregunta(q, p, segundos, etq, premio, riesgo) {
    const letras = ['A', 'B', 'C', 'D'];
    abrirCapa(`${cabCapa(etq.toUpperCase(), q)}<div class="contenido">${p.categoria ? `<p class="etiqueta categoria">${esc(p.categoria)}</p>` : ''}<p class="pregunta-texto">${esc(p.texto)}</p><div class="opciones">${p.opciones.map((o, i) => `<div class="opcion" data-i="${i}"><span class="letra">${letras[i]}</span><span>${esc(o)}</span></div>`).join('')}</div></div><div class="pie"><span class="etiqueta dorado">${premio}</span><span class="etiqueta">${riesgo}</span></div>`);
    gsap.from('#capa .opcion', { y: 30, opacity: 0, stagger: 0.07, duration: 0.5, delay: 0.2 });
    const r = await esperar({ acciones: ['respuesta'], equipos: [q.id], ms: segundos * 1000, tel: 'responder', datosTel: { texto: p.texto, opciones: p.opciones }, bot: () => ({ accion: 'respuesta', valor: Math.random() < 0.65 ? p.correcta : otra(p.correcta), ms: 2500 + rnd(segundos * 350) }) });
    const elegida = r.timeout ? -1 : +r.valor;
    const ok = elegida === p.correcta;
    $$('#capa .opcion').forEach((el) => { const i = +el.dataset.i; el.classList.add(i === p.correcta ? 'correcta' : i === elegida ? 'mal' : 'apagada'); });
    SND(ok ? 'bien' : 'mal');
    const msg = ok ? apilado(['¡Correcto!'], 'grande') : `<p class="etiqueta" style="color:var(--rosa);font-size:40px">${r.timeout ? 'SE ACABÓ EL TIEMPO' : 'NO ERA ESA'}</p>`;
    const cont = $('#capa .contenido'); const div = document.createElement('div'); div.style.marginTop = '40px'; div.innerHTML = msg; cont.appendChild(div);
    gsap.from(div, { y: 30, opacity: 0, duration: 0.5 });
    E.texto = ok ? '¡Correcto!' : 'No acertaron'; sync();
    await pausa(2400); await cerrarCapa();
    return ok;
  }

  /* ----- Penitencia + votación ----- */
  async function flujoPenitencia(q) {
    const pen = sacar('penitencias');
    const persona = q.integrantes.length ? q.integrantes[rnd(q.integrantes.length)] : q.nombre;
    abrirCapa(`${cabCapa('PENITENCIA', q)}<div class="contenido"><p class="cuerpo ceniza">Le toca a</p>${apilado([esc(persona)], 'gigante')}<p class="cuerpo" style="font-size:52px;max-width:1300px;margin-top:50px">${esc(pen.texto)}</p></div><div class="pie"><span class="etiqueta">CUANDO TERMINEN, LOS OTROS EQUIPOS DECIDEN SI CUMPLIÓ</span><span class="etiqueta">ENTER = YA CUMPLIÓ</span></div>`);
    gsap.from('#capa .linea', { y: 40, opacity: 0, duration: 0.7, ease: 'power3.out' });
    await esperar({ acciones: ['cumplida', 'continuar'], equipos: [q.id], ms: pen.segundos * 1000, tel: 'cumplida', datosTel: { texto: pen.texto, persona }, bot: () => ({ accion: 'cumplida', ms: Math.min(pen.segundos * 1000 - 500, 4000 + rnd(3000)) }) });
    // Votación
    const votantes = registrados().filter((o) => o.id !== q.id).map((o) => o.id);
    const votos = {};
    const pintar = () => { $('#capa .votos').innerHTML = votantes.map((id) => { const o = equipo(id); const v = votos[id]; return `<div class="voto"><span style="color:${o.color}">${o.forma} ${esc(o.nombre.toUpperCase())}</span>${v === true ? '<span class="si">SÍ, CUMPLIÓ ✓</span>' : v === false ? '<span class="no">NO ✕</span>' : '<span class="esp">ESPERANDO…</span>'}</div>`; }).join(''); };
    abrirCapa(`${cabCapa('VOTACIÓN', q)}<div class="contenido">${apilado(['¿Cumplieron?'])}<div class="votos"></div></div><div class="pie"><span class="etiqueta">SE NECESITAN ${votantes.length} DE ${votantes.length} · <span class="dorado">+2 REGALOS</span></span><span class="etiqueta">UN "NO" = PIERDEN EL TURNO · TECLAS S / N</span></div>`);
    pintar();
    const r = await esperar({
      acciones: ['voto', 'tecla'], equipos: votantes, ms: 30000, tel: 'votar', bot: () => ({ accion: 'voto', valor: Math.random() < 0.9, ms: 1500 + rnd(2500) }),
      datosTel: (id) => ({ nombre: q.nombre, votado: votos[id] !== undefined }),
      alEntrada: (ev, fin) => {
        if (ev.accion === 'tecla') {
          if (ev.valor === 's') votantes.forEach((id) => { if (votos[id] === undefined) votos[id] = true; });
          else if (ev.valor === 'n') { const id = votantes.find((i) => votos[i] === undefined) || votantes[0]; votos[id] = false; }
          else return;
        } else votos[ev.eq] = !!ev.valor;
        pintar(); sync();
        if (Object.values(votos).includes(false)) fin({ ok: false });
        else if (votantes.every((id) => votos[id] === true)) fin({ ok: true });
      }
    });
    const ok = !!r.ok;
    votantes.forEach((id) => { if (votos[id] === undefined) votos[id] = null; }); pintar();
    const div = document.createElement('div'); div.style.marginTop = '50px';
    div.innerHTML = ok ? apilado(['¡Cumplida!'], 'grande') : `<p class="etiqueta" style="color:var(--rosa);font-size:40px">${r.timeout ? 'FALTARON VOTOS · PIERDEN EL TURNO' : 'NO LA VALIDARON · PIERDEN EL TURNO'}</p>`;
    $('#capa .contenido').appendChild(div); gsap.from(div, { y: 30, opacity: 0, duration: 0.5 });
    await pausa(2400); await cerrarCapa();
    return ok;
  }

  /* ----- Sigue las luces (reto escape y tobogán) ----- */
  async function flujoLuces(q, objetivo, segundos, etq, premio, riesgo) {
    abrirCapa(`${cabCapa(etq.toUpperCase(), q)}<div class="contenido">${apilado(['Sigue', 'las luces'])}<div class="luces">${LUCES.map((c, i) => `<div class="bombillo" data-i="${i}" style="--c:${c}"></div>`).join('')}</div><div class="puntos">${Array.from({ length: objetivo }, () => '<i></i>').join('')}</div></div><div class="pie"><span class="etiqueta dorado">${premio}</span><span class="etiqueta">${riesgo}</span></div>`);
    const prender = (i, ms = 380) => { const b = $(`#capa .bombillo[data-i="${i}"]`); if (!b) return; SND('luz', i); b.classList.add('on'); setTimeout(() => b.classList.remove('on'), ms); };
    const seq = [rnd(4), rnd(4)];
    let deadline = Date.now() + segundos * 1000;
    await pausa(900);
    while (true) {
      // Mostrar la secuencia (el tiempo se congela mientras tanto)
      const t0 = Date.now();
      E.texto = 'Miren las luces en el TV'; espera = null;
      sync(); conexionesDe(q.id).forEach((c) => c.send({ t: 'vista', v: { ...vistaPara(q.id), p: 'luces', datos: { fase: 'mirar', total: seq.length } } }));
      for (const i of seq) { prender(i, 450); await pausa(650); }
      deadline += Date.now() - t0;
      let idx = 0;
      const r = await esperar({
        acciones: ['luz', 'tecla'], equipos: [q.id], ms: Math.max(1000, deadline - Date.now()), tel: 'luces',
        bot: () => seq.map((v, i) => ({ accion: 'luz', valor: Math.random() < 0.975 ? v : (v + 1) % 4, ms: 900 + i * 650 })),
        datosTel: () => ({ fase: 'repetir', total: seq.length, hechos: idx }),
        alEntrada: (ev, fin) => {
          const v = ev.accion === 'tecla' ? +ev.valor - 1 : +ev.valor;
          if (!(v >= 0 && v < 4)) return;
          prender(v, 220);
          if (v !== seq[idx]) fin({ fallo: true }); else { idx++; if (idx === seq.length) fin({ ok: true }); else sync(); }
        }
      });
      if (!r.ok) { await finReto(false, r.timeout ? 'SE ACABÓ EL TIEMPO' : 'SE EQUIVOCARON DE LUZ'); return false; }
      $$('#capa .puntos i').forEach((el, i) => el.classList.toggle('ok', i < seq.length));
      if (seq.length >= objetivo) { await finReto(true); return true; }
      seq.push(rnd(4));
      await pausa(700);
    }
  }
  async function finReto(ok, motivo) {
    const div = document.createElement('div'); div.style.marginTop = '40px';
    div.innerHTML = ok ? apilado(['¡Lo', 'lograron!'], 'grande') : `<p class="etiqueta" style="color:var(--rosa);font-size:40px">${motivo}</p>`;
    $('#capa .contenido').appendChild(div); gsap.from(div, { y: 30, opacity: 0, duration: 0.5 });
    E.texto = ok ? '¡Reto superado!' : 'Reto fallado'; sync();
    await pausa(2200); await cerrarCapa();
  }

  /* ----- Grinch (ruleta) ----- */
  async function flujoGrinch(q) {
    const pesos = [15, 40, 30, 15];
    const total = pesos.reduce((a, b) => a + b, 0);
    let ac = 0; const segs = pesos.map((p, n) => { const s = { n, ini: (ac / total) * 360, fin: ((ac + p) / total) * 360 }; ac += p; return s; });
    const arco = (a0, a1, r) => { const p = (a) => [280 + r * Math.sin(a * Math.PI / 180), 280 - r * Math.cos(a * Math.PI / 180)]; const [x0, y0] = p(a0); const [x1, y1] = p(a1); return `M280 280 L${x0} ${y0} A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1} ${y1} Z`; };
    const rueda = `<svg viewBox="0 0 560 560" width="560" height="560" id="rueda">${segs.map((s) => { const m = (s.ini + s.fin) / 2; const tx = 280 + 180 * Math.sin(m * Math.PI / 180); const ty = 280 - 180 * Math.cos(m * Math.PI / 180); return `<path d="${arco(s.ini, s.fin, 270)}" fill="#000" stroke="#fff" stroke-width="2"/><text x="${tx}" y="${ty}" fill="${s.n ? '#14d07a' : '#fff'}" font-family="JetBrains Mono" font-size="64" text-anchor="middle" dominant-baseline="central">${s.n}</text>`; }).join('')}<circle cx="280" cy="280" r="14" fill="#14d07a"/></svg>`;
    abrirCapa(`${cabCapa('GRINCH', q, false)}<div class="contenido">${apilado(['El Grinch', 'ataca'], 'gigante')}<p class="cuerpo ceniza" style="margin-top:40px">${esc(q.nombre)} tiene <span class="dorado">${q.regalos}</span> regalos</p></div><div class="ojos"><i></i><i></i></div><div class="ruleta-zona"><div class="puntero"></div>${rueda}</div>`);
    $('#capa').style.background = 'radial-gradient(circle at 70% 50%, rgba(20,208,122,.25), rgba(0,0,0,.94) 60%)';
    gsap.from('#capa .ojos i', { scaleY: 0, duration: 0.3, repeat: 3, yoyo: true, delay: 0.4 });
    await pausa(1200);
    SND('ruleta');
    const sorteo = rnd(total); let n = 0; ac = 0; for (let i = 0; i < pesos.length; i++) { ac += pesos[i]; if (sorteo < ac) { n = i; break; } }
    const s = segs[n]; const centro = s.ini + (s.fin - s.ini) * (0.25 + Math.random() * 0.5);
    await gsap.to('#rueda', { rotation: 360 * 5 - centro, duration: 3.2, ease: 'power3.out', transformOrigin: '50% 50%' });
    const real = Math.min(n, q.regalos);
    const div = document.createElement('div'); div.style.marginTop = '30px';
    div.innerHTML = `<p class="cuerpo" style="font-size:48px">${real ? `Va por <span class="esmeralda">${real}</span> regalo${real > 1 ? 's' : ''} de ${esc(q.nombre)}` : n ? `${esc(q.nombre)} no tenía regalos que robar` : 'Se le escaparon. ¡Uf!'}</p>`;
    $('#capa .contenido').appendChild(div);
    E.texto = real ? `El Grinch robó ${real}` : 'El Grinch no robó nada'; sync();
    await pausa(2000); await cerrarCapa(); $('#capa').style.background = '';
    if (real) await robar(q, n);
  }

  /* ----- Aguinaldo ----- */
  async function flujoAguinaldo(q, desde) {
    if (!E.mazo.length) { E.mazo = barajar(C.aguinaldo.flatMap((c, i) => Array(c.cantidad).fill(i))); }
    const carta = C.aguinaldo[E.mazo.pop()];
    const bueno = carta.valor > 0 || carta.efecto === 'decidir';
    abrirCapa(`${cabCapa('AGUINALDO', q, false)}<div class="contenido">${apilado(['Carta de', 'aguinaldo'])}</div><div class="carta" id="carta"><div class="lado dorso"><span style="color:var(--dorado);width:200px;height:200px">${ICONOS.meta}</span></div><div class="lado frente" style="border-color:${bueno ? 'var(--hueso)' : 'var(--rosa)'}">${apilado(carta.titulo.split(' ').reduce((acc, w) => { const l = acc[acc.length - 1]; if (l && (l + ' ' + w).length <= 10) acc[acc.length - 1] = l + ' ' + w; else acc.push(w); return acc; }, []).map(esc), 'mediano')}<p class="etiqueta" style="margin-top:50px;font-size:34px;color:${bueno ? 'var(--dorado)' : 'var(--rosa)'}">${esc(carta.texto)}</p></div></div>`);
    $('#carta .dorso svg').style.width = '200px';
    await pausa(1000);
    await gsap.to('#carta', { rotationY: 180, duration: 1, ease: 'power2.inOut', transformPerspective: 1600 });
    E.texto = carta.titulo; sync();
    await pausa(1800);
    if (carta.efecto === 'decidir') {
      const div = document.createElement('div'); div.style.marginTop = '60px';
      div.innerHTML = '<p class="cuerpo">Elijan en el celular: <b>1</b> avanzar 2 casillas · <b>2</b> +1 regalo</p>'; $('#capa .contenido').appendChild(div);
      const r = await esperar({ acciones: ['decidir', 'tecla'], equipos: [q.id], ms: 20000, tel: 'decidir', datosTel: { opciones: ['Avanzar 2 casillas', 'Ganar 1 regalo'] }, bot: () => ({ accion: 'decidir', valor: rnd(2), ms: 2200 }), alEntrada: (ev, fin) => { const v = ev.accion === 'tecla' ? +ev.valor - 1 : +ev.valor; if (v === 0 || v === 1) fin({ v }); } });
      await cerrarCapa();
      if (r.v === 1) await ganar(q, 1); else await moverYResolver(q, 2, desde);
      return;
    }
    await cerrarCapa();
    if (carta.efecto === 'regalos') { if (carta.valor > 0) await regaloSanta(q, carta.valor); else await robar(q, -carta.valor); return; }
    if (carta.efecto === 'mover') await moverYResolver(q, carta.valor, desde);
  }
  async function moverYResolver(q, delta, desde) {
    const destino = Math.max(0, Math.min(META, q.pos + delta));
    if (destino === q.pos) return;
    await camaraTurno(q, 0.5);
    await moverPasos(q, destino);
    if (TABLERO[q.pos] !== 'aguinaldo') await resolver(q, desde, false);
  }

  /* ----- Duelo (pulsador) ----- */
  async function flujoDuelo(q) {
    const rivales = registrados().filter((o) => o.id !== q.id);
    abrirCapa(`${cabCapa('DUELO', q)}<div class="contenido">${apilado(['Elijan', 'un rival'])}<div class="ranking">${rivales.map((o) => `<div class="fila" style="--c:${o.color}"><span class="pos">${o.id}</span><span class="forma">${o.forma}</span><span>${esc(o.nombre)}</span><span class="reg">${o.regalos}</span></div>`).join('')}</div></div><div class="pie"><span class="etiqueta dorado">EL GANADOR LE QUITA 1 REGALO AL PERDEDOR</span><span class="etiqueta">TECLA = NÚMERO DEL TRINEO</span></div>`);
    const r = await esperar({ acciones: ['rival', 'tecla'], equipos: [q.id], ms: 20000, tel: 'rival', datosTel: { opciones: rivales.map((o) => ({ id: o.id, nombre: o.nombre, forma: o.forma, color: o.color })) }, bot: () => ({ accion: 'rival', valor: rivales[rnd(rivales.length)].id, ms: 2200 }), alEntrada: (ev, fin) => { const id = +ev.valor; if (rivales.some((o) => o.id === id)) fin({ id }); } });
    const b = r.id ? equipo(r.id) : rivales[rnd(rivales.length)];
    const a = q;
    let ya = false;
    abrirCapa(`${cabCapa('DUELO', q)}<div class="contenido"><p class="cuerpo ceniza">Toquen su botón cuando aparezca la estrella. Si tocan antes, pierden.</p><div class="duelo"><div class="lado-d">${figuraHTML(a)}<p class="cuerpo" style="margin-top:220px;color:${a.color}">${a.forma} ${esc(a.nombre)}</p></div><div class="vs" id="duelo-centro">VS.</div><div class="lado-d">${figuraHTML(b)}<p class="cuerpo" style="margin-top:220px;color:${b.color}">${b.forma} ${esc(b.nombre)}</p></div></div></div><div class="pie"><span class="etiqueta">TECLA 1 = GANA ${esc(a.nombre.toUpperCase())} · 2 = GANA ${esc(b.nombre.toUpperCase())}</span><span></span></div>`);
    $$('#capa .duelo .figura').forEach((f) => { f.style.position = 'relative'; f.style.left = '50%'; });
    await pausa(1500);
    const retardo = 2000 + rnd(3000);
    const timer = setTimeout(() => { ya = true; SND('estrella'); $('#duelo-centro').innerHTML = '<div class="estrella-grande">★</div>'; gsap.from('#duelo-centro .estrella-grande', { scale: 0, duration: 0.25, ease: 'back.out(3)' }); sync(); }, retardo);
    const res = await esperar({
      acciones: ['pulsar', 'tecla'], equipos: [a.id, b.id], ms: retardo + 10000, tel: 'pulsador',
      bot: () => (Math.random() < 0.08 ? { accion: 'pulsar', ms: 600 + rnd(Math.max(1, retardo - 800)) } : { accion: 'pulsar', ms: retardo + 380 + rnd(520) }),
      datosTel: () => ({ estado: ya ? 'ya' : 'espera' }),
      alEntrada: (ev, fin) => {
        if (ev.accion === 'tecla') { if (ev.valor === '1') fin({ gana: a.id }); else if (ev.valor === '2') fin({ gana: b.id }); return; }
        if (!ya) fin({ gana: ev.eq === a.id ? b.id : a.id, temprano: ev.eq }); else fin({ gana: ev.eq });
      }
    });
    clearTimeout(timer);
    let texto;
    if (res.gana) {
      const g = equipo(res.gana); const p = equipo(res.gana === a.id ? b.id : a.id);
      const quita = p.regalos > 0 ? 1 : 0;
      p.regalos -= quita; g.regalos += quita;
      if (S3) { S3.regalos(p.id, p.regalos); S3.regalos(g.id, g.regalos); S3.celebrar(g.id); }
      texto = `${res.temprano ? `${esc(equipo(res.temprano).nombre)} tocó antes. ` : ''}Gana ${esc(g.nombre)}${quita ? ` y le quita 1 regalo a ${esc(p.nombre)}` : ''}`;
    } else texto = 'Nadie tocó. Empate.';
    const div = document.createElement('div'); div.style.marginTop = '30px'; div.innerHTML = `<p class="cuerpo" style="font-size:48px">${texto}</p>`;
    $('#capa .contenido').appendChild(div); renderMarcador();
    E.texto = 'Duelo terminado'; sync();
    await pausa(2600); await cerrarCapa();
  }

  /* ----- Ronda relámpago ----- */
  async function rondaRelampago() {
    camaraGeneral();
    hud('');
    const todos = registrados().map((o) => o.id);
    for (let k = 1; k <= 3; k++) {
      const p = sacar('relampago');
      const letras = ['A', 'B', 'C', 'D'];
      const resp = {}; let ganador = null; const t0 = Date.now();
      abrirCapa(`<div class="cab"><p class="etiqueta">Ronda relámpago · pregunta ${k} de 3</p><div class="reloj">–</div></div><div class="contenido"><p class="pregunta-texto">${esc(p.texto)}</p><div class="opciones">${p.opciones.map((o, i) => `<div class="opcion" data-i="${i}"><span class="letra">${letras[i]}</span><span>${esc(o)}</span></div>`).join('')}</div><div class="votos"></div></div><div class="pie"><span class="etiqueta dorado">EL PRIMERO QUE ACIERTE GANA +1</span><span class="etiqueta">TODOS RESPONDEN EN EL CELULAR</span></div>`);
      const pintar = () => { $('#capa .votos').innerHTML = Object.entries(resp).map(([id, r]) => { const o = equipo(+id); return `<div class="voto"><span style="color:${o.color}">${o.forma} ${esc(o.nombre.toUpperCase())}</span><span class="esp">${(r.t / 1000).toFixed(1)} S</span></div>`; }).join(''); };
      await esperar({
        acciones: ['respuesta'], equipos: todos, ms: 10000, tel: 'responder', bot: () => ({ accion: 'respuesta', valor: Math.random() < 0.55 ? p.correcta : otra(p.correcta), ms: 2000 + rnd(6500) }),
        datosTel: (id) => (resp[id] ? null : { texto: p.texto, opciones: p.opciones }),
        alEntrada: (ev, fin) => { if (resp[ev.eq]) return; resp[ev.eq] = { v: +ev.valor, t: Date.now() - t0 }; if (+ev.valor === p.correcta && !ganador) ganador = ev.eq; pintar(); sync(); if (Object.keys(resp).length === todos.length) fin({}); }
      });
      $$('#capa .opcion').forEach((el) => el.classList.add(+el.dataset.i === p.correcta ? 'correcta' : 'apagada'));
      $('#capa .votos').innerHTML = Object.entries(resp).map(([id, r]) => { const o = equipo(+id); const ok = r.v === p.correcta; return `<div class="voto"><span style="color:${o.color}">${o.forma} ${esc(o.nombre.toUpperCase())}</span><span class="${ok ? 'si' : 'no'}">${(r.t / 1000).toFixed(1)} S ${ok ? '✓' : '✕'}${+id === ganador ? ' · +1' : ''}</span></div>`; }).join('');
      await pausa(2200);
      if (ganador) await ganar(equipo(ganador), 1);
      await cerrarCapa();
    }
  }

  /* ---------------- Fin ---------------- */
  function ranking() { return registrados().slice().sort((a, b) => b.regalos - a.regalos || (a.llegada || 99) - (b.llegada || 99) || b.pos - a.pos); }
  async function finPartida() {
    E.fase = 'fin'; espera = null; guardar(); sync();
    const rank = ranking(); const g = rank[0];
    const entregados = rank.reduce((a, q) => a + q.regalos, 0);
    mostrarVista('v-fin');
    $('#v-fin').innerHTML = `<div class="contenido"><p class="etiqueta">Resultados · Nochebuena</p>${apilado(['Ganan', esc(g.nombre)], 'gigante')}<div class="ranking">${rank.map((q, i) => `<div class="fila" style="--c:${q.color}"><span class="pos">${i + 1}.º</span><span class="forma">${q.forma}</span><span>${esc(q.nombre)}<span class="etiqueta" style="display:block;font-size:20px">RETOS ${q.st.retos}/${q.st.retosJ} · PREGUNTAS ${q.st.preg}/${q.st.pregJ} · ROBADOS ${q.st.robados}</span></span><span class="reg">${q.regalos}</span></div>`).join('')}</div></div>${S3 ? '' : `<div style="position:absolute;right:160px;top:260px;width:420px;height:420px">${figuraHTML(g)}</div>`}`;
    if (S3) { S3.camTurno(g.id, 1.6).then(() => S3.celebrar(g.id)); } else $('#v-fin .figura').style.transform = 'translateX(-50%) scale(2)';
    gsap.from('#v-fin .linea', { y: 50, opacity: 0, stagger: 0.15, duration: 0.8, ease: 'power3.out' });
    gsap.from('#v-fin .ranking .fila', { x: -60, opacity: 0, stagger: 0.15, duration: 0.6, delay: 0.6 });
    await pausa(7000);
    const santa = entregados > E.saco;
    const pct = Math.round((entregados / Math.max(1, entregados + E.saco)) * 100);
    $('#v-fin').innerHTML = `<div class="contenido"><p class="etiqueta">Epílogo</p>${apilado(santa ? ['Santa salvó', 'la Navidad'] : ['El Grinch se robó', 'la Navidad'], 'gigante')}<div class="balanza"><div style="display:flex;justify-content:space-between"><span class="etiqueta dorado">${entregados} REGALOS ENTREGADOS</span><span class="etiqueta esmeralda">${E.saco} EN EL SACO DEL GRINCH</span></div><div class="barra"><i style="width:${pct}%"></i></div></div><div class="botones" style="flex-direction:row"><button class="boton primario foco" id="otra">JUGAR OTRA VEZ</button><button class="boton" id="nueva">CAMBIAR EQUIPOS</button></div><p class="pista" style="margin-top:30px">ENTER = JUGAR OTRA VEZ · N = CAMBIAR EQUIPOS</p></div>`;
    if (!santa) $('#v-fin').style.background = 'radial-gradient(circle at 70% 50%, rgba(20,208,122,.25), #000 60%)';
    gsap.from('#v-fin .linea', { y: 50, opacity: 0, stagger: 0.15, duration: 0.8, ease: 'power3.out' });
    $('#otra').onclick = jugarOtraVez; $('#nueva').onclick = cambiarEquipos;
  }
  function jugarOtraVez() {
    const viejo = E; E = nuevoEstado(viejo.sala); E.modo = viejo.modo;
    E.equipos.forEach((q, i) => { const v = viejo.equipos[i]; Object.assign(q, { registrado: v.registrado, bot: v.bot, cid: v.cid, nombre: v.nombre, integrantes: v.integrantes, personaje: v.personaje }); });
    $('#v-fin').style.background = ''; empezarPartida();
  }
  function cambiarEquipos() { const sala = E.sala; const modo = E.modo; E = nuevoEstado(sala); E.modo = modo; $('#v-fin').style.background = ''; irLobby(); }

  /* ---------------- Teclado (modo anfitrión) ---------------- */
  function ayuda(mostrar) {
    const a = $('#ayuda');
    if (mostrar === undefined) mostrar = a.hidden;
    a.hidden = !mostrar;
    if (mostrar) a.innerHTML = `${apilado(['Modo', 'anfitrión'])}<table>
      <tr><td>ENTER</td><td>Continuar / empezar / "ya cumplió la penitencia"</td></tr>
      <tr><td>D</td><td>Tirar el dado por el equipo en turno</td></tr>
      <tr><td>1 – 4</td><td>Responder A–D · elegir luz · elegir rival u opción</td></tr>
      <tr><td>S / N</td><td>Votación: todos dicen sí / un equipo dice no</td></tr>
      <tr><td>R</td><td>En la sala: registrar un equipo de prueba</td></tr>
      <tr><td>G</td><td>Ver el planeta completo</td></tr>
      <tr><td>X</td><td>Salir al título (la partida queda guardada al inicio del turno)</td></tr>
      <tr><td>P</td><td>Mostrar / ocultar esta ayuda</td></tr></table>`;
  }
  $('#btn-volver').addEventListener('click', volverInicio);
  $('#cs-si').addEventListener('click', () => location.reload());
  $('#cs-no').addEventListener('click', cerrarConfirmar);
  document.addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    if (confirmando()) { // el diálogo se maneja con flechas y Enter
      if (['arrowleft', 'arrowright', 'arrowup', 'arrowdown', 'tab'].includes(k)) { e.preventDefault(); (document.activeElement === $('#cs-si') ? $('#cs-no') : $('#cs-si')).focus(); }
      else if (k === 'enter' || k === ' ') { e.preventDefault(); document.activeElement.click(); }
      else if (k === 'escape' || k === 'x' || k === 'backspace') cerrarConfirmar();
      return;
    }
    if (k === 'p') { ayuda(); return; }
    if (k === 'm' && window.Sonido) { alternarSonido(); return; }
    if (!E) { // título
      if (k === 'arrowdown' || k === 'arrowright') { menuSel = (menuSel + 1) % menu.length; pintarMenu(); }
      else if (k === 'arrowup' || k === 'arrowleft') { menuSel = (menuSel - 1 + menu.length) % menu.length; pintarMenu(); }
      else if (k === 'enter' || k === ' ') { e.preventDefault(); menu[menuSel].f(); }
      return;
    }
    if (k === 'x' || k === 'backspace') { volverInicio(); return; }
    if (E.fase === 'lobby') {
      if (k === 'r') registrarDemo();
      else if (k === 'enter' && puedeEmpezar()) empezarPartida();
      return;
    }
    if (E.fase === 'fin') { if (k === 'enter') jugarOtraVez(); else if (k === 'n') cambiarEquipos(); return; }
    if (k === 'g') { camaraGeneral(); return; }
    if (k === 'd') entrada({ accion: 'dado', host: true });
    else if (k === 'enter' || k === ' ') { e.preventDefault(); entrada({ accion: 'continuar', host: true }); entrada({ accion: 'cumplida', host: true }); }
    else if (['1', '2', '3', '4'].includes(k)) {
      entrada({ accion: 'tecla', valor: k, host: true });
      if (espera && espera.acciones.includes('respuesta')) entrada({ accion: 'respuesta', valor: +k - 1, host: true, eq: espera.equipos && espera.equipos[0] });
    } else if (k === 's' || k === 'n') entrada({ accion: 'tecla', valor: k, host: true });
  });

  /* ---------------- Arranque ---------------- */
  addEventListener('resize', ajustar);
  ajustar(); cielo();
  const listo3D = new Promise((res) => {
    if (window.Escena3D) return res(window.Escena3D);
    addEventListener('escena3d', () => res(window.Escena3D), { once: true });
    setTimeout(() => res(null), 12000);
  });
  Promise.all([cargarImagenes(), listo3D]).then(([, s]) => { S3 = s; document.body.classList.toggle('tres-d', !!S3); conectarSonidos(); pintarBotonSonido(); if (window.Sonido) panelSonido = Sonido.montarPanel($('#btn-sonido'), { alCambiar: pintarBotonSonido }); irTitulo(); });
  window.__juego = { get E() { return E; }, get S3() { return S3; }, entrada, dado: (n) => { dadoForzado = n; }, resolver, rondaRelampago, finPartida, mostrarVista, abrirCapa, cerrarCapa };
})();
