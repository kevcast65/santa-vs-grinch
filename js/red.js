/* Conexión TV ↔ celulares con PeerJS (WebRTC). Sin base de datos:
   el servidor público de PeerJS solo presenta a los dispositivos; los
   mensajes van directo entre el TV y cada celular. */
(function () {
  const PREFIJO = 'sg24-';
  const idTV = (sala) => (PREFIJO + sala + '-tv').toLowerCase();

  /* ---------- TV (anfitrión) ---------- */
  function crearHost(sala, { alMensaje, alConectar, alDesconectar, alEstado }) {
    let peer = null;
    let intentos = 0;
    const conexiones = new Set();

    function iniciar() {
      alEstado && alEstado('conectando');
      peer = new Peer(idTV(sala), { debug: 1 });
      peer.on('open', () => { intentos = 0; alEstado && alEstado('listo'); });
      peer.on('connection', (conn) => {
        const fuera = () => { if (conexiones.delete(conn)) alDesconectar && alDesconectar(conn); };
        conn.on('open', () => { conexiones.add(conn); alConectar && alConectar(conn); });
        conn.on('data', (msg) => {
          conn.visto = Date.now();
          if (msg && msg.t === 'ping') { conn.late = true; try { conn.send({ t: 'pong' }); } catch (e) {} return; }
          alMensaje && alMensaje(conn, msg);
        });
        conn.on('close', fuera);
        conn.on('error', fuera);
        conn.fuera = fuera;
      });
      peer.on('disconnected', () => { alEstado && alEstado('reconectando'); reconectar(1000); });
      peer.on('error', (err) => {
        if (!['unavailable-id', 'network', 'server-error', 'socket-error', 'socket-closed'].includes(err.type)) { console.warn('PeerJS', err.type, err); return; }
        alEstado && alEstado('reintentando');
        // con celulares conectados no se destruye nada: los mensajes van
        // directo y solo hay que recuperar el servidor que presenta
        if (conexiones.size && !peer.destroyed) { reconectar(3000); return; }
        // Si recargamos la página, el servidor puede tardar en soltar el ID.
        try { peer.destroy(); } catch (e) {}
        intentos++;
        clearTimeout(relojRec); relojRec = setTimeout(iniciar, Math.min(2000 + intentos * 1000, 8000));
      });
    }
    let relojRec = null;
    function reconectar(ms) {
      clearTimeout(relojRec);
      relojRec = setTimeout(() => {
        if (peer.destroyed) { iniciar(); return; }
        if (!peer.disconnected) return;
        try { peer.reconnect(); } catch (e) {}
        reconectar(4000);
      }, ms);
    }
    // conexiones muertas (celular dormido): se sueltan si dejaron de latir
    setInterval(() => conexiones.forEach((c) => { if (c.late && Date.now() - c.visto > 12000) { c.fuera(); try { c.close(); } catch (e) {} } }), 3000);
    setTimeout(iniciar, 0);

    return {
      enviar(conn, msg) { if (conn && conn.open) conn.send(msg); },
      cerrar() { try { peer.destroy(); } catch (e) {} },
      get conexiones() { return conexiones; }
    };
  }

  /* ---------- Celular (control) ----------
     Un celular que se duerme deja la conexión muerta pero "abierta" durante
     muchos segundos. Por eso se late cada 2,5 s y, al despertar, se comprueba
     enseguida: si el TV no contesta en menos de un segundo, se conecta de nuevo. */
  function crearCliente(sala, { alMensaje, alEstado, saludo }) {
    let peer = null; let conn = null; let vivo = true;
    let gen = 0;          // cada intento de conexión; lo viejo se ignora
    let oido = 0;         // último mensaje recibido del TV
    let vigia = null; let prueba = null;
    const lista = () => !!(conn && conn.open);
    const decir = (s) => { if (alEstado) alEstado(s); };

    function nuevo(espera = 0) {
      if (!vivo) return;
      const g = ++gen; clearTimeout(vigia); if (prueba) clearTimeout(prueba.reloj); prueba = null;
      const viejo = peer; peer = null; conn = null;
      if (viejo) { try { viejo.destroy(); } catch (e) {} }
      vigia = setTimeout(() => { if (g === gen) abrir(g); }, espera);
    }
    function abrir(g) {
      const p = peer = new Peer({ debug: 1 });
      // si en 6 s no hay conexión con el TV, se empieza de cero
      vigia = setTimeout(() => { if (g === gen && !lista()) nuevo(); }, 6000);
      p.on('open', () => {
        if (g !== gen || conn) return;
        const c = conn = p.connect(idTV(sala), { reliable: true });
        c.on('open', () => { if (g !== gen) return; clearTimeout(vigia); oido = Date.now(); c.send(saludo()); decir('conectado'); });
        c.on('data', (m) => { if (g !== gen) return; oido = Date.now(); if (m && m.t === 'pong') return; alMensaje && alMensaje(m); });
        const cayo = () => { if (g !== gen) return; decir('reconectando'); nuevo(400); };
        c.on('close', cayo); c.on('error', cayo);
      });
      p.on('error', (err) => {
        if (g !== gen || lista()) return; // sin servidor pero con TV: sigue jugando
        decir(err.type === 'peer-unavailable' ? 'sin-tv' : 'error'); nuevo(1500);
      });
    }
    // ¿sigue ahí el TV? si no contesta rápido, conexión nueva
    function verificar(ms = 900) {
      if (!lista()) return;
      const ahora = Date.now();
      try { conn.send({ t: 'ping' }); } catch (e) {}
      // si ya hay una prueba en curso, solo se cambia por una más corta
      if (prueba && prueba.fin <= ahora + ms) return;
      if (prueba) clearTimeout(prueba.reloj);
      const p = prueba = { t: prueba ? prueba.t : ahora, fin: ahora + ms }; const g = gen;
      p.reloj = setTimeout(() => { prueba = null; if (g === gen && oido < p.t) { decir('reconectando'); nuevo(); } }, ms);
    }
    function despertar() {
      if (document.visibilityState !== 'visible') return;
      if (lista()) verificar(); else { decir('reconectando'); nuevo(); }
    }
    document.addEventListener('visibilitychange', despertar);
    addEventListener('pageshow', (e) => { if (e.persisted) despertar(); });
    addEventListener('online', despertar);
    let antes = Date.now();
    setInterval(() => {
      const t = Date.now(); const dormido = t - antes > 6000; antes = t;
      if (document.visibilityState !== 'visible') return;
      if (lista()) verificar(dormido ? 900 : 2200);
    }, 2500);
    setTimeout(() => { decir('conectando'); nuevo(); }, 0);

    return {
      verificar,
      get intento() { return gen; },
      enviar(msg) { if (lista()) { conn.send(msg); return true; } return false; },
      cerrar() { vivo = false; gen++; try { peer.destroy(); } catch (e) {} }
    };
  }

  /* ---------- Pantalla siempre encendida ---------- */
  function despierto() {
    if (!navigator.wakeLock) return;
    let candado = null; let pidiendo = false;
    const pedir = async () => {
      if (candado || pidiendo || document.visibilityState !== 'visible') return;
      pidiendo = true;
      try { candado = await navigator.wakeLock.request('screen'); candado.addEventListener('release', () => { candado = null; }); } catch (e) {}
      pidiendo = false;
    };
    ['visibilitychange', 'pointerdown', 'keydown'].forEach((n) => document.addEventListener(n, pedir));
    pedir();
  }

  window.Red = { crearHost, crearCliente, despierto };
})();
