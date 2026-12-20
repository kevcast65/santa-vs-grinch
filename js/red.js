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
        conn.on('open', () => { conexiones.add(conn); alConectar && alConectar(conn); });
        conn.on('data', (msg) => alMensaje && alMensaje(conn, msg));
        conn.on('close', () => { conexiones.delete(conn); alDesconectar && alDesconectar(conn); });
        conn.on('error', () => { conexiones.delete(conn); alDesconectar && alDesconectar(conn); });
      });
      peer.on('disconnected', () => { alEstado && alEstado('reconectando'); try { peer.reconnect(); } catch (e) {} });
      peer.on('error', (err) => {
        // Si recargamos la página, el servidor puede tardar en soltar el ID.
        if (err.type === 'unavailable-id' || err.type === 'network' || err.type === 'server-error' || err.type === 'socket-error') {
          alEstado && alEstado('reintentando');
          try { peer.destroy(); } catch (e) {}
          intentos++;
          setTimeout(iniciar, Math.min(2000 + intentos * 1000, 8000));
        } else {
          console.warn('PeerJS', err.type, err);
        }
      });
    }
    setTimeout(iniciar, 0);

    return {
      enviar(conn, msg) { if (conn && conn.open) conn.send(msg); },
      cerrar() { try { peer.destroy(); } catch (e) {} },
      get conexiones() { return conexiones; }
    };
  }

  /* ---------- Celular (control) ---------- */
  function crearCliente(sala, { alMensaje, alEstado, saludo }) {
    let peer = null;
    let conn = null;
    let vivo = true;
    let timer = null;

    function reintentar(ms) {
      clearTimeout(timer);
      if (vivo) timer = setTimeout(conectar, ms || 2500);
    }
    function conectar() {
      alEstado && alEstado('conectando');
      if (!peer || peer.destroyed) {
        peer = new Peer({ debug: 1 });
        peer.on('error', (err) => {
          alEstado && alEstado(err.type === 'peer-unavailable' ? 'sin-tv' : 'error');
          if (err.type === 'network' || err.type === 'server-error' || err.type === 'socket-error') {
            try { peer.destroy(); } catch (e) {}
          }
          reintentar();
        });
        peer.on('disconnected', () => { try { peer.reconnect(); } catch (e) {} });
        peer.on('open', abrirConexion);
      } else if (peer.open) {
        abrirConexion();
      }
    }
    function abrirConexion() {
      conn = peer.connect(idTV(sala), { reliable: true });
      conn.on('open', () => { alEstado && alEstado('conectado'); conn.send(saludo()); });
      conn.on('data', (msg) => alMensaje && alMensaje(msg));
      conn.on('close', () => { alEstado && alEstado('reconectando'); reintentar(); });
      conn.on('error', () => { alEstado && alEstado('reconectando'); reintentar(); });
    }
    setTimeout(conectar, 0);
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible' && (!conn || !conn.open)) reintentar(100);
    });

    return {
      enviar(msg) { if (conn && conn.open) { conn.send(msg); return true; } return false; },
      cerrar() { vivo = false; try { peer.destroy(); } catch (e) {} }
    };
  }

  window.Red = { crearHost, crearCliente };
})();
