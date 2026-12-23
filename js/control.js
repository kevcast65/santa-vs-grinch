/* Santa vs. Grinch — control del celular. Muestra lo que el TV le pide
   (vista) y le manda las acciones del equipo. */
(function () {
  'use strict';
  const C = window.CONTENIDO;
  const app = document.getElementById('app');
  const params = new URLSearchParams(location.search);
  const sala = (params.get('sala') || '').toUpperCase();
  const trineo = Number(params.get('t')) || 0;
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const COLORES = { 1: '#6fd3ff', 2: '#c59bff', 3: '#ff8a3d', 4: '#ffffff' };
  const FORMAS = { 1: '●', 2: '◆', 3: '▲', 4: '■' };
  const NOMBRES_COLOR = { 1: 'hielo', 2: 'lila', 3: 'mandarina', 4: 'nieve' };

  let cid = localStorage.getItem('sg24-cid');
  if (!cid) { cid = Math.random().toString(36).slice(2) + Date.now().toString(36); localStorage.setItem('sg24-cid', cid); }

  let estadoRed = 'conectando';
  let vista = null;
  let ocupado = null;
  let claveRender = '';
  let fin = null;      // fecha límite del temporizador
  let enviado = false; // ya se mandó la acción de esta pantalla
  let total = 0;       // duración completa del temporizador actual
  let rodando = null;  // el dado está rodando en esta pantalla
  const borrador = JSON.parse(sessionStorage.getItem('sg24-borrador') || 'null') || { paso: 1, nombre: '', integrantes: [], personaje: null };
  const guardarBorrador = () => sessionStorage.setItem('sg24-borrador', JSON.stringify(borrador));

  document.documentElement.style.setProperty('--c', COLORES[trineo] || '#fff');

  if (!sala || !trineo) {
    app.innerHTML = `<div class="estado-c"><h1 class="apilado"><span class="linea">Escanea</span><span class="linea">el QR</span></h1><p class="texto ceniza" style="margin-top:20px">Abre esta página escaneando el QR de tu trineo en el TV.</p></div>`;
    return;
  }

  const red = Red.crearCliente(sala, {
    saludo: () => ({ t: 'hola', eq: trineo, cid }),
    alEstado: (s) => { estadoRed = s; document.body.classList.toggle('sin-tv', !!vista && s !== 'conectado'); if (!vista) render(true); else pintarBarra(); },
    alMensaje: (m) => {
      if (m.t === 'vista') {
        ocupado = null;
        const cambio = !vista || vista.p !== m.v.p || vista.clave !== m.v.clave;
        const antes = vista;
        vista = m.v;
        if (antes && antes.p !== 'dado' && vista.p === 'dado') anunciar();
        if (rodando && vista.dado && vista.dado.eq === trineo && vista.dado.k !== rodando.previo) caerDado(vista.dado.n);
        if (antes && antes.fase === 'juego' && vista.fase === 'juego' && typeof antes.regalos === 'number' && vista.regalos !== antes.regalos) {
          const d = vista.regalos - antes.regalos;
          flotaCel((d > 0 ? '+' : '−') + Math.abs(d), d > 0 ? '#ffc94a' : '#14d07a');
          if (window.Sonido) Sonido.ef(d > 0 ? 'regalo' : 'robo');
          if (window.Fig3D) Fig3D.saltito();
        }
        if (cambio) { enviado = false; total = m.v.restante || 0; vibrar(); }
        fin = m.v.restante != null ? Date.now() + m.v.restante : null;
        reenviarPendiente();
        render();
      }
      if (m.t === 'ocupado') { ocupado = m.nombre; render(true); }
    }
  });
  const enviar = (msg) => red.enviar(msg);
  // Lo que se tocó con la conexión muerta no se pierde: si el TV sigue en la
  // misma pantalla después de reconectar, se manda otra vez.
  let pendiente = null;
  const accion = (a, valor) => {
    enviado = true; const msg = { t: 'in', accion: a, valor };
    if (a !== 'luz' && a !== 'pulsar') { msg.clave = vista && vista.clave; pendiente = { msg, intento: red.intento }; }
    if (enviar(msg)) red.verificar();
  };
  function reenviarPendiente() {
    if (!pendiente) return;
    if (vista.clave !== pendiente.msg.clave) { pendiente = null; return; }
    if (red.intento !== pendiente.intento) { pendiente.intento = red.intento; enviar(pendiente.msg); }
  }
  function vibrar() { const p = vista && vista.p; if (['dado', 'listos', 'responder', 'votar', 'penitencia', 'pulsador', 'rival', 'decidir', 'gorros'].includes(p) && navigator.vibrate) navigator.vibrate([60, 40, 60]); }

  /* ---------- Piezas ---------- */
  const apilado = (l) => `<h1 class="apilado">${l.map((x) => `<span class="linea">${x}</span>`).join('')}</h1>`;
  function barra() {
    const ok = estadoRed === 'conectado';
    const nombre = vista && vista.nombre ? ' · ' + esc(vista.nombre) : '';
    return `<div class="barra"><span class="eq"><b></b>TRINEO ${trineo}${nombre}</span><span class="hueco-sonido"></span><span id="red"><span class="punto ${ok ? 'ok' : ''}"></span>${ok ? 'TV' : 'SIN TV'}</span></div>`;
  }
  function pintarBarra() { const r = document.getElementById('red'); if (r) { const ok = estadoRed === 'conectado'; r.innerHTML = `<span class="punto ${ok ? 'ok' : ''}"></span>${ok ? 'TV' : 'SIN TV'}`; } }
  const pjNombre = (id) => (C.personajes.find((p) => p.id === id) || {}).nombre || '';
  function pjImg(id, tam = 86) {
    const n = pjNombre(id);
    if (window.Fig3D) return `<img src="${Fig3D.retrato(id, COLORES[trineo], { solo: true })}" alt="">`;
    return `<img src="assets/fuente/pj-${id}-base.png" alt="" onerror="this.outerHTML='<div class=&quot;pj-ph&quot; style=&quot;width:${tam}px;height:${tam}px&quot;>${esc(n.slice(0, 3).toUpperCase())}</div>'">`;
  }
  function figura(id, modo = 'quieto') {
    if (window.Fig3D || !window.__sin3d) return `<div class="escenario-pj"><div class="escena3d" data-pj="${id}" data-modo="${modo}"></div></div>`;
    return `<div class="figura"><div class="pj">${pjImg(id, 120)}</div><div class="trineo"><img src="assets/fuente/trineo-${NOMBRES_COLOR[trineo]}.png" alt="" onerror="this.outerHTML='<div class=&quot;caja&quot;></div><div class=&quot;patin&quot;></div>'"></div></div>`;
  }
  const tiempo = () => (fin ? '<div class="tiempo"><i id="barra-t"></i></div>' : '');

  /* ---------- Pantallas ---------- */
  function pantallaRegistro() {
    const tomados = vista.tomados || [];
    if (borrador.paso === 1) {
      return `${apilado(['Registra', 'tu equipo'])}
        <div class="campo"><label class="etiqueta" for="nombre">Nombre del equipo</label><input id="nombre" maxlength="24" autocomplete="off" placeholder="Los Tamales" value="${esc(borrador.nombre)}"></div>
        <div class="campo"><span class="etiqueta">Integrantes</span>
          <div class="chips">${borrador.integrantes.map((n, i) => `<button class="chip" data-quitar="${i}">${esc(n)} ✕</button>`).join('')}</div>
          <div class="agregar"><input id="integrante" maxlength="20" autocomplete="off" placeholder="Agregar nombre" style="height:64px;border:2px solid var(--escarcha);border-radius:2px;background:#000;padding:0 16px;font-size:18px;outline:none"><button id="mas">+</button></div>
          <p class="etiqueta" style="margin-top:10px;text-transform:none;letter-spacing:0;font-family:var(--sans);font-size:14px">Los usamos para las penitencias.</p></div>
        <div style="margin-top:28px"><button class="boton primario" id="siguiente">Siguiente: personaje</button></div>`;
    }
    if (borrador.personaje && tomados.some((x) => x.personaje === borrador.personaje)) { borrador.personaje = null; guardarBorrador(); }
    return `<p class="etiqueta">Elige su personaje</p>
      <div class="grid">${C.personajes.map((p) => {
        const t = tomados.find((x) => x.personaje === p.id);
        return `<button class="pj-card ${t ? 'tomado' : ''} ${borrador.personaje === p.id ? 'sel' : ''}" data-pj="${p.id}" ${t ? 'disabled' : ''}>
          <div class="pj-img">${pjImg(p.id)}</div><div class="nom">${esc(p.nombre)}</div>
          ${t ? `<div class="tom">${t.forma} ${esc(t.nombre)}</div>` : ''}</button>`;
      }).join('')}</div>
      <div class="pila"><button class="boton primario" id="registrar" ${!borrador.personaje || tomados.some((x) => x.personaje === borrador.personaje) ? 'disabled' : ''}>${borrador.personaje ? 'Elegir a ' + esc(pjNombre(borrador.personaje)) : 'Toca un personaje'}</button>
      <button class="boton" id="atras">← Volver</button></div>`;
  }
  function pantallaListo() {
    return `${figura(vista.personaje)}${apilado(['Listos,', esc(vista.nombre)])}
      <p class="texto ceniza" style="margin-top:20px">Mira el TV. La partida empieza cuando el anfitrión lo diga.</p>
      <div class="pila"><button class="boton" id="editar">Editar equipo</button></div>`;
  }
  function pantallaEspera() {
    const otros = vista.otros || [];
    const turno = otros.find((o) => o.id === vista.turnoId);
    const meta = vista.meta || 32;
    const estado = esc(vista.texto || (turno ? 'Turno de ' + turno.nombre : 'Mira el TV'));
    const ruta = otros.length ? `<div class="ruta"><div class="via"></div><span class="arbol">🎄</span>${otros.slice().sort((a, b) => (a.id === trineo) - (b.id === trineo)).map((o) => `<span class="ficha ${o.id === trineo ? 'yo' : ''} ${o.id === vista.turnoId ? 'turno' : ''}" style="--fc:${o.color};left:${(Math.min(o.pos, meta) / meta) * 94}%"></span>`).join('')}</div>` : '';
    const tabla = otros.length ? `<div class="tabla">${otros.map((o) => `<div class="f ${o.id === trineo ? 'yo' : ''} ${o.id === vista.turnoId ? 'turno' : ''}" style="--fc:${o.color}"><i></i><span class="n">${esc(o.nombre)}<small>${o.pos >= meta ? 'META' : 'CAS. ' + String(o.pos).padStart(2, '0')}${o.bot ? ' · MÁQUINA' : ''}</small></span><b>${o.regalos}</b></div>`).join('')}</div>` : '';
    return `${figura(vista.personaje)}
      <div class="estado-turno" style="--tc:${turno ? turno.color : 'var(--c)'}"><i></i><span>${estado}</span></div>
      <div class="stats"><div class="st"><span>Casilla</span><b>${vista.pos >= meta ? '🎄' : String(vista.pos).padStart(2, '0')}</b></div><div class="st regalos"><span>Regalos</span><b>${vista.regalos}</b></div><div class="st"><span>Puesto</span><b>${vista.puesto ? vista.puesto + '.º' : '–'}</b></div></div>
      ${ruta}${tabla}`;
  }
  const PIPS = { 1: [5], 2: [1, 9], 3: [1, 5, 9], 4: [1, 3, 7, 9], 5: [1, 3, 5, 7, 9], 6: [1, 3, 4, 6, 7, 9] };
  const cubo = () => `<div class="cubo" id="cubo">${[1, 2, 3, 4, 5, 6].map((n) => `<div class="cara c${n}">${Array.from({ length: 9 }, (_, i) => PIPS[n].includes(i + 1) ? '<i></i>' : '<span></span>').join('')}</div>`).join('')}</div>`;
  function pantallaDado() {
    return `<div class="dado-tit">${apilado(['¡Su turno!'])}<p class="etiqueta" style="margin-top:8px">${esc(vista.nombre)} · casilla ${String(vista.pos).padStart(2, '0')}</p></div>
      <button class="boton-dado" id="dado" aria-label="Tirar el dado"><div class="dado-zona">${cubo()}</div><div class="sombra-dado"></div></button>
      <p class="dado-msg" id="dado-msg">Toca el dado<small>LO VAN A VER RODAR EN EL TV</small></p>`;
  }
  function pantalla() {
    if (!vista) return `<div class="estado-c">${apilado([estadoRed === 'sin-tv' ? 'Buscando' : 'Conectando', 'el TV…'])}<p class="texto ceniza" style="margin-top:20px">${estadoRed === 'sin-tv' ? 'No encuentro el juego. Revisa que el TV esté abierto en la pantalla de trineos y que el código de sala sea ' + esc(sala) + '.' : 'Sala ' + esc(sala)}</p></div>`;
    const d = vista.datos || {};
    switch (vista.p) {
      case 'registro': return pantallaRegistro();
      case 'listo': return pantallaListo();
      case 'espera': return pantallaEspera();
      case 'pausa': return `${figura(vista.personaje, 'quieto')}${apilado(['Juego', 'en pausa'])}<p class="texto ceniza" style="margin-top:20px">El TV detuvo el juego un momento. Los relojes esperan.</p>`;
      case 'cerrado': return `<div class="estado-c">${apilado(['Partida', 'en curso'])}<p class="texto ceniza" style="margin-top:20px">Este trineo no se registró antes de empezar.</p></div>`;
      case 'fin': return `${figura(vista.personaje, vista.puesto === 1 ? 'fiesta' : 'quieto')}${apilado(vista.puesto === 1 ? ['¡Ganaron', 'la Nochebuena!'] : [`Puesto ${vista.puesto}`, `de ${vista.total}`])}<div class="stat" style="margin-top:20px"><span>REGALOS</span><b>${vista.regalos}</b></div><p class="texto ceniza" style="margin-top:20px">Gracias por jugar. Mira el TV.</p>`;
      case 'dado': return pantallaDado();
      case 'listos': return `<div class="reto-rel"><p class="etiqueta">Antes de la ronda ${d.ronda}</p>${apilado(['¿Quién es el', 'más rápido?'])}
        <p class="texto">Vienen <b>3 preguntas</b> para todos a la vez. El <b>primer equipo que acierte</b> gana +1 regalo en cada una.</p></div>
        <div class="pila"><button class="boton primario" id="listos" ${enviado ? 'disabled' : ''}>¡Estamos listos!</button></div>`;
      case 'responder': return `<p class="etiqueta">Responder</p>${tiempo()}<p class="texto">${esc(d.texto)}</p>
        <div class="pila">${(d.opciones || []).map((o, i) => `<button class="boton opc" data-r="${i}" ${enviado ? 'disabled' : ''}><span class="l">${'ABCD'[i]}</span>${esc(o)}</button>`).join('')}</div>
        ${enviado ? '<p class="etiqueta" style="margin-top:16px">Respuesta enviada al TV</p>' : ''}`;
      case 'penitencia': return `<p class="etiqueta">Penitencia · ${d.segundos} segundos</p>${apilado(['Le toca a', esc(d.persona)])}<p class="texto" style="margin-top:20px">${esc(d.texto)}</p>
        <div class="pila"><button class="boton primario" id="empezar" ${enviado ? 'disabled' : ''}>Empezar</button>${d.cambiable ? `<button class="boton" id="otro" ${enviado ? 'disabled' : ''}>Que lo haga otro</button>` : ''}</div>
        <p class="texto ceniza" style="font-size:14px;margin-top:14px">El reloj arranca cuando toquen «Empezar».</p>`;
      case 'cumplida': return `<p class="etiqueta">Penitencia</p>${tiempo()}${apilado(['Le toca a', esc(d.persona)])}<p class="texto" style="margin-top:20px">${esc(d.texto)}</p>
        <div class="pila"><button class="boton primario" id="cumplida" ${enviado ? 'disabled' : ''}>Ya la cumplimos</button></div>`;
      case 'votar': return `<p class="etiqueta">Votación</p>${tiempo()}<p class="texto" style="font-size:24px">¿${esc(d.nombre)} cumplió la penitencia?</p>
        <div class="pila"><button class="boton" data-v="1" style="min-height:130px;color:var(--dorado)">Sí, cumplió ✓</button><button class="boton" data-v="0" style="min-height:130px;color:var(--rosa)">No ✕</button></div>
        <p class="texto ceniza" style="font-size:14px;margin-top:14px">Decide la mayoría. Si no votan a tiempo, su voto no cuenta.</p>`;
      case 'luces':
        if (d.fase !== 'repetir') return `<div class="estado-c">${apilado(['¡Miren', 'el TV!'])}<p class="texto ceniza" style="margin-top:20px">Memoricen el orden de las luces.</p></div>`;
        return `<p class="etiqueta">Sigue las luces · ${d.hechos || 0} de ${d.total}</p>${tiempo()}
          <div class="bombillos">${['#ff2e4d', '#14d07a', '#ffc94a', '#ffffff'].map((c, i) => `<button class="bom" data-luz="${i}" style="--c:${c}"></button>`).join('')}</div>`;
      case 'gorros':
        if (d.fase !== 'elegir') return `<div class="estado-c">${apilado(['¡Miren', 'el TV!'])}<p class="texto ceniza" style="margin-top:20px">No le quiten el ojo al gorro del regalo.</p></div>`;
        return `<p class="etiqueta">Gorros locos · ${d.nivel} de ${d.niveles}</p>${tiempo()}${apilado(['¿Dónde está', 'el regalo?'])}
          <div class="gorros-c">${[1, 2, 3, 4].map((n) => `<button data-gorro="${n - 1}" ${enviado ? 'disabled' : ''} aria-label="Gorro ${n}"><svg viewBox="0 0 200 190"><path d="M28 150C34 70 86 14 150 30c22 6 34 26 32 48l-22-8c10 24 14 52 14 80z" fill="#e5263c"/><circle cx="176" cy="88" r="19" fill="#fff"/><rect x="12" y="142" width="176" height="42" rx="21" fill="#fff"/></svg><b>${n}</b></button>`).join('')}</div>
          <p class="texto ceniza" style="font-size:14px;margin-top:14px">En el mismo orden del TV, de izquierda a derecha.</p>`;
      case 'pulsador': return d.estado === 'ya'
        ? `<button class="grande-btn" id="pulsar" style="background:var(--dorado);margin-top:60px"><div><div class="d">★</div>¡Ya!</div></button>`
        : `<p class="etiqueta">Duelo</p>${apilado(['Espera', 'la estrella'])}<button class="grande-btn" id="pulsar" style="background:var(--carbon);color:#fff"><div>No toques<br>todavía</div></button>`;
      case 'rival': return `<p class="etiqueta">Duelo</p>${tiempo()}${apilado(['Elijan', 'a su rival'])}
        <div class="pila">${(d.opciones || []).map((o) => `<button class="boton" data-rival="${o.id}" style="color:${o.color}">${o.forma} ${esc(o.nombre)}</button>`).join('')}</div>`;
      case 'decidir': return `<p class="etiqueta">Aguinaldo · Tú decides</p>${tiempo()}
        <div class="pila">${(d.opciones || []).map((o, i) => `<button class="boton" data-dec="${i}" style="min-height:110px">${esc(o)}</button>`).join('')}</div>`;
    }
    return pantallaEspera();
  }

  function render(forzar) {
    if (rodando) return;
    let html;
    if (ocupado) {
      html = `${barra()}<div class="estado-c">${apilado(['Trineo', 'ocupado'])}<p class="texto ceniza" style="margin-top:20px">${esc(ocupado)} ya tiene un celular de control.</p><div class="pila"><button class="boton primario" id="tomar">Tomar el control</button></div></div>`;
    } else html = barra() + pantalla();
    // No redibujar mientras escriben el nombre del equipo
    const clave = vista && vista.p === 'registro' && borrador.paso === 1 ? 'registro-1' : html;
    if (!forzar && clave === claveRender) return;
    claveRender = clave;
    app.innerHTML = html;
    enlazar();
    montar3D();
  }
  function montar3D() {
    const el = app.querySelector('.escena3d'); if (!el || !window.Fig3D || !vista) return;
    Fig3D.mostrar(el, { id: el.dataset.pj, color: COLORES[trineo], regalos: vista.regalos || 0, modo: el.dataset.modo });
  }
  addEventListener('fig3d', () => render(true));
  // si Three.js no carga en 8 s, volvemos a las figuras planas
  setTimeout(() => { if (!window.Fig3D) { window.__sin3d = true; render(true); } }, 8000);

  /* ---------- Anuncio de turno ---------- */
  function anunciar() {
    const a = document.getElementById('anuncio');
    a.innerHTML = `<div class="rayos"></div><div><h2>${'¡Es su'.split('').map((c) => `<span>${c === ' ' ? '&nbsp;' : c}</span>`).join('')}<br>${'turno!'.split('').map((c) => `<span>${c}</span>`).join('')}</h2><p>${esc(vista.nombre || '').toUpperCase()}</p></div>`;
    a.classList.add('on');
    if (window.Sonido) Sonido.ef('turno');
    if (navigator.vibrate) navigator.vibrate([120, 60, 120, 60, 200]);
    if (!window.gsap) { setTimeout(() => a.classList.remove('on'), 1800); return; }
    gsap.fromTo(a, { opacity: 0 }, { opacity: 1, duration: 0.2 });
    gsap.to(a.querySelector('.rayos'), { rotation: 90, duration: 2.4, ease: 'none' });
    gsap.from(a.querySelectorAll('h2 span'), { y: 80, scale: 0.2, opacity: 0, rotation: () => gsap.utils.random(-30, 30), stagger: 0.05, duration: 0.6, ease: 'back.out(2.2)' });
    gsap.from(a.querySelector('p'), { opacity: 0, y: 10, delay: 0.6 });
    gsap.to(a, { opacity: 0, delay: 1.9, duration: 0.35, onComplete: () => a.classList.remove('on') });
  }

  /* ---------- Dado: rueda aquí mientras el TV lo tira ---------- */
  const CARAS = { 1: [0, 0], 6: [0, 180], 2: [0, -90], 5: [0, 90], 3: [-90, 0], 4: [90, 0] };
  function lanzarDado() {
    const c = document.getElementById('cubo'); if (!c || rodando) return;
    rodando = { previo: vista.dado ? vista.dado.k : null };
    if (window.Sonido) Sonido.ef('dado');
    if (navigator.vibrate) navigator.vibrate(40);
    document.getElementById('dado-msg').innerHTML = 'Rodando…<small>MIREN EL TV</small>';
    if (window.gsap) rodando.tw = gsap.to(c, { rotationX: '+=360', rotationY: '+=540', rotationZ: '+=90', duration: 0.55, repeat: -1, ease: 'none' });
    rodando.seguro = setTimeout(terminarDado, 7000);
  }
  function caerDado(n) {
    if (!rodando || rodando.n) return;
    rodando.n = n;
    const c = document.getElementById('cubo');
    if (rodando.tw) rodando.tw.kill();
    const [rx, ry] = CARAS[n];
    if (window.gsap && c) {
      gsap.set(c, { rotationX: (gsap.getProperty(c, 'rotationX') % 360), rotationY: (gsap.getProperty(c, 'rotationY') % 360), rotationZ: 0 });
      gsap.to(c, { rotationX: rx - 24 + 720, rotationY: ry + 1080, rotationZ: 0, duration: 1.3, ease: 'power3.out', onComplete: () => { if (window.Sonido) Sonido.ef('dado-golpe'); if (navigator.vibrate) navigator.vibrate(60); } });
    }
    setTimeout(() => { const m = document.getElementById('dado-msg'); if (m) m.innerHTML = `¡Salió ${n}!<small>AVANZAN ${n} CASILLA${n > 1 ? 'S' : ''}</small>`; }, 1300);
    clearTimeout(rodando.seguro); rodando.seguro = setTimeout(terminarDado, 3600);
  }
  function terminarDado() { if (!rodando) return; clearTimeout(rodando.seguro); if (rodando.tw) rodando.tw.kill(); rodando = null; render(true); }

  /* ---------- Regalos que llegan o se van ---------- */
  function flotaCel(txt, color) {
    if (!window.gsap) return;
    const el = document.createElement('div'); el.className = 'flota-cel'; el.style.color = color; el.textContent = txt; document.body.appendChild(el);
    gsap.fromTo(el, { y: 30, opacity: 0, scale: 0.6 }, { y: -40, opacity: 1, scale: 1, duration: 0.6, ease: 'back.out(2)', onComplete: () => gsap.to(el, { opacity: 0, y: -100, delay: 0.8, duration: 0.5, onComplete: () => el.remove() }) });
  }

  function enlazar() {
    const on = (sel, ev, fn) => app.querySelectorAll(sel).forEach((el) => el.addEventListener(ev, fn));
    on('#tomar', 'click', () => { enviar({ t: 'tomar', eq: trineo, cid }); ocupado = null; render(true); });
    // Registro paso 1
    const nombre = document.getElementById('nombre');
    if (nombre) nombre.addEventListener('input', () => { borrador.nombre = nombre.value; guardarBorrador(); });
    const integrante = document.getElementById('integrante');
    const agregar = () => { const v = integrante.value.trim(); if (v && borrador.integrantes.length < 8) { borrador.integrantes.push(v); guardarBorrador(); render(true); setTimeout(() => document.getElementById('integrante').focus(), 0); } };
    on('#mas', 'click', agregar);
    if (integrante) integrante.addEventListener('keydown', (e) => { if (e.key === 'Enter') agregar(); });
    on('[data-quitar]', 'click', (e) => { borrador.integrantes.splice(+e.currentTarget.dataset.quitar, 1); guardarBorrador(); render(true); });
    on('#siguiente', 'click', () => {
      if (integrante && integrante.value.trim()) agregar();
      if (!borrador.nombre.trim()) { document.getElementById('nombre').focus(); return; }
      borrador.paso = 2; guardarBorrador(); render(true); scrollTo(0, 0);
    });
    // Registro paso 2
    on('[data-pj]', 'click', (e) => { borrador.personaje = e.currentTarget.dataset.pj; guardarBorrador(); render(true); });
    on('#atras', 'click', () => { borrador.paso = 1; guardarBorrador(); render(true); });
    on('#registrar', 'click', () => { enviar({ t: 'registro', nombre: borrador.nombre, integrantes: borrador.integrantes, personaje: borrador.personaje }); });
    on('#editar', 'click', () => { borrador.paso = 1; borrador.nombre = vista.nombre; borrador.integrantes = vista.integrantes || []; borrador.personaje = vista.personaje; guardarBorrador(); enviar({ t: 'editar' }); });
    // Juego
    on('#dado', 'click', (e) => { e.currentTarget.disabled = true; lanzarDado(); accion('dado'); });
    on('[data-r]', 'click', (e) => { accion('respuesta', +e.currentTarget.dataset.r); render(true); });
    on('#listos', 'click', () => { accion('listos'); render(true); });
    on('#empezar', 'click', () => { accion('empezar'); render(true); });
    on('#otro', 'click', () => { accion('otro'); render(true); });
    on('#cumplida', 'click', () => { accion('cumplida'); render(true); });
    on('[data-v]', 'click', (e) => { accion('voto', e.currentTarget.dataset.v === '1'); });
    on('[data-luz]', 'pointerdown', (e) => { accion('luz', +e.currentTarget.dataset.luz); if (navigator.vibrate) navigator.vibrate(25); });
    on('[data-gorro]', 'click', (e) => { accion('gorro', +e.currentTarget.dataset.gorro); render(true); });
    on('#pulsar', 'pointerdown', () => { accion('pulsar'); });
    on('[data-rival]', 'click', (e) => { accion('rival', +e.currentTarget.dataset.rival); });
    on('[data-dec]', 'click', (e) => { accion('decidir', +e.currentTarget.dataset.dec); });
  }

  // Barra de tiempo
  (function tic() {
    const b = document.getElementById('barra-t');
    if (b && fin && total) {
      b.style.width = Math.max(0, Math.min(100, (fin - Date.now()) / total * 100)) + '%';
    }
    requestAnimationFrame(tic);
  })();

  (function nieve() {
    const cv = document.getElementById('nieve-cel'); if (!cv) return; const ctx = cv.getContext('2d');
    const copos = Array.from({ length: 40 }, () => ({ x: Math.random(), y: Math.random(), r: Math.random() * 1.6 + 0.5, v: Math.random() * 0.0012 + 0.0004, d: Math.random() * 6 }));
    function f(t) {
      if (cv.width !== innerWidth) { cv.width = innerWidth; cv.height = innerHeight; }
      ctx.clearRect(0, 0, cv.width, cv.height); ctx.fillStyle = 'rgba(255,255,255,.7)';
      for (const c of copos) { c.y += c.v; if (c.y > 1.02) { c.y = -0.02; c.x = Math.random(); } ctx.beginPath(); ctx.arc((c.x + Math.sin(t / 1800 + c.d) * 0.015) * cv.width, c.y * cv.height, c.r, 0, 7); ctx.fill(); }
      requestAnimationFrame(f);
    }
    requestAnimationFrame(f);
  })();

  Red.despierto();
  const avisoRed = document.createElement('div'); avisoRed.className = 'aviso-red'; avisoRed.textContent = 'Reconectando con el TV…'; document.body.appendChild(avisoRed);

  // botón de volumen fijo (no se redibuja con las pantallas)
  if (window.Sonido) {
    const caja = document.createElement('div'); caja.className = 'sonido-cel';
    caja.innerHTML = '<button id="btn-sonido" type="button" aria-label="Volumen"></button>';
    document.body.appendChild(caja);
    const b = caja.querySelector('button');
    const pintarB = (s) => { b.textContent = s ? '🔇' : '🔊'; b.classList.toggle('apagado', s); };
    Sonido.montarPanel(b, { alCambiar: pintarB });
  }

  render(true);
})();
