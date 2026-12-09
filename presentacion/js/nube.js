/* =========================================================================
   NUBE WS01 · sesión compartida en vivo con Supabase
   - Antes de iniciar la presentación trae el estado compartido de la sesión
     y lo combina con el guardado local (localStorage).
   - Cada cambio (registros del cuaderno, votaciones, textos editables…) se
     envía a Supabase y llega en vivo a todos los que tienen la página abierta.
   - Sin configuración o sin conexión, la presentación funciona como antes
     (solo en este equipo).
   Sesión: ?sesion=nombre en la URL (por defecto CONFIG_NUBE.SESION).
   ========================================================================= */
var CONFIG_NUBE = {
  SUPABASE_URL: 'https://iqbiwuzzrbwjrqzavwkk.supabase.co',      // https://xxxx.supabase.co  (Project Settings → API)
  SUPABASE_ANON_KEY: 'sb_publishable_9fM4mO0vtoRiHzdGtEswbQ_WqrjBwFe',   // clave pública «anon» (nunca la service_role)
  SESION: 'ws01',          // sesión por defecto
  TABLA: 'ws01_datos',
  LIB: 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.min.js'
};

(function () {
  'use strict';
  var C = CONFIG_NUBE;
  var KEY = 'ws01-cuaderno-v2', UIKEY = 'ws01-ui-v2', SESKEY = 'ws01-nube-sesion';
  /* Preferencias de navegación de cada persona: no se comparten */
  var LOCAL_UI = ['nb-sec', 'fb-flt', 'mx-g', 'dan-sel', 'sp-s', 'sp-l', 'hs-exe', 'sm-case'];
  /* Marcas internas que no se comparten */
  var LOCAL_FLAGS = ['migrated'];

  var ses = (new URLSearchParams(location.search).get('sesion') || C.SESION || 'ws01').trim().slice(0, 60);
  var me = 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  var db = null, online = false, ready = false;
  var shadow = {};   // clave → JSON estable de lo último sincronizado
  var stamp = {};    // clave → updated_at más reciente visto
  var buffer = [];   // eventos en vivo recibidos antes de terminar el arranque

  /* ---------- utilidades ---------- */
  function stable(v) {
    if (v === undefined) return undefined;
    if (v === null || typeof v !== 'object') return JSON.stringify(v);
    if (Array.isArray(v)) return '[' + v.map(function (x) { return stable(x) === undefined ? 'null' : stable(x); }).join(',') + ']';
    return '{' + Object.keys(v).sort().filter(function (k) { return v[k] !== undefined; })
      .map(function (k) { return JSON.stringify(k) + ':' + stable(v[k]); }).join(',') + '}';
  }
  function load(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function store(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }
  function shared(k) {
    var p = k.split('/');
    if (p[0] === 'ui') return LOCAL_UI.indexOf(p.slice(1).join('/')) < 0;
    if (p[0] === 'flag') return LOCAL_FLAGS.indexOf(p[1]) < 0;
    return p[0] === 'rec';
  }
  function byTs(a, b) { return String(a.ts || '').localeCompare(String(b.ts || '')); }
  function toast(m) { if (window.NB && NB.toast) NB.toast(m); }

  /* ---------- indicador de conexión ---------- */
  var dot = document.createElement('div');
  dot.id = 'nube-dot';
  dot.style.cssText = 'position:fixed;left:10px;bottom:10px;width:9px;height:9px;border-radius:50%;z-index:9999;opacity:.75;pointer-events:auto;transition:background .3s;background:#9aa7b8';
  function status(s) {
    online = s === 'on';
    dot.style.background = s === 'on' ? '#2fb36d' : s === 'off' ? '#e0a020' : '#9aa7b8';
    dot.title = s === 'on' ? 'En vivo · sesión «' + ses + '»' : s === 'off' ? 'Sin conexión · se guarda solo en este equipo' : 'Conectando…';
  }

  /* ---------- estado actual como mapa clave → valor ---------- */
  function collect() {
    var out = {}, st = NB._st, ui = NB._ui;
    Object.keys(st.sec).forEach(function (s) {
      (st.sec[s] || []).forEach(function (r) { if (r && r.id) out['rec/' + s + '/' + r.id] = r; });
    });
    Object.keys(st.flags || {}).forEach(function (f) { out['flag/' + f] = st.flags[f]; });
    Object.keys(ui).forEach(function (k) { out['ui/' + k] = ui[k]; });
    Object.keys(out).forEach(function (k) { if (!shared(k)) delete out[k]; });
    return out;
  }

  /* ---------- envío de cambios (con espera corta para agrupar) ---------- */
  var tPush = null, tRetry = null;
  function changed() { if (!ready || !db) return; clearTimeout(tPush); tPush = setTimeout(push, 350); }
  function push() {
    var cur = collect(), rows = [], prev = {};
    Object.keys(cur).forEach(function (k) {
      var j = stable(cur[k]);
      if (shadow[k] !== j) { prev[k] = shadow[k]; shadow[k] = j; rows.push({ sesion: ses, clave: k, valor: cur[k], origen: me }); }
    });
    Object.keys(shadow).forEach(function (k) {
      if (shadow[k] !== 'null' && !(k in cur)) { prev[k] = shadow[k]; shadow[k] = 'null'; rows.push({ sesion: ses, clave: k, valor: null, origen: me }); }
    });
    if (!rows.length) return;
    db.from(C.TABLA).upsert(rows, { onConflict: 'sesion,clave' }).then(function (res) {
      if (res.error) throw res.error;
      if (!online) status('on');
    }).catch(function (e) {
      console.warn('[nube] no se pudo guardar', e);
      Object.keys(prev).forEach(function (k) { if (prev[k] === undefined) delete shadow[k]; else shadow[k] = prev[k]; });
      status('off');
      clearTimeout(tRetry); tRetry = setTimeout(push, 8000);
    });
  }

  /* ---------- aplicar un cambio recibido ---------- */
  function apply(row) {
    if (!row || row.sesion !== ses || !shared(row.clave)) return;
    if (row.updated_at && stamp[row.clave] && row.updated_at < stamp[row.clave]) return;
    if (row.updated_at) stamp[row.clave] = row.updated_at;
    var k = row.clave, v = row.valor, j = stable(v === undefined ? null : v);
    if (shadow[k] === j) return;
    shadow[k] = j;
    var p = k.split('/'), st = NB._st, ui = NB._ui;
    if (p[0] === 'rec') {
      var s = p[1], id = p.slice(2).join('/');
      if (!NB.SK[s]) return;
      var a = st.sec[s] || (st.sec[s] = []), i = a.findIndex(function (r) { return r.id === id; });
      if (v == null) { if (i > -1) a.splice(i, 1); }
      else if (i > -1) a[i] = v;
      else { a.push(v); a.sort(byTs); }
      store(KEY, st);
      NB.emit(s);
    } else if (p[0] === 'flag') {
      if (v == null) delete st.flags[p[1]]; else st.flags[p[1]] = v;
      store(KEY, st);
    } else if (p[0] === 'ui') {
      var uk = p.slice(1).join('/');
      if (v == null) delete ui[uk]; else ui[uk] = v;
      store(UIKEY, ui);
      document.dispatchEvent(new CustomEvent('ws01:ui', { detail: { k: uk, v: v } }));
    }
  }

  /* ---------- combinar el estado remoto con el local antes de arrancar ---------- */
  function mergeBoot(rows) {
    var st = load(KEY, null) || { v: 2, sec: {}, flags: {} };
    st.sec = st.sec || {}; st.flags = st.flags || {};
    var ui = load(UIKEY, {}) || {};
    rows.forEach(function (r) {
      if (!shared(r.clave)) return;
      stamp[r.clave] = r.updated_at;
      shadow[r.clave] = stable(r.valor == null ? null : r.valor);
      var p = r.clave.split('/'), v = r.valor;
      if (p[0] === 'rec') {
        var s = p[1], id = p.slice(2).join('/'), a = st.sec[s] || (st.sec[s] = []);
        var i = a.findIndex(function (x) { return x.id === id; });
        if (v == null) { if (i > -1) a.splice(i, 1); } else if (i > -1) a[i] = v; else a.push(v);
      } else if (p[0] === 'flag') {
        if (v == null) delete st.flags[p[1]]; else st.flags[p[1]] = v;
      } else if (p[0] === 'ui') {
        var uk = p.slice(1).join('/');
        if (v == null) delete ui[uk]; else ui[uk] = v;
      }
    });
    Object.keys(st.sec).forEach(function (s) { if (Array.isArray(st.sec[s])) st.sec[s].sort(byTs); });
    store(KEY, st); store(UIKEY, ui);
  }

  /* Al cambiar de sesión, lo local de la sesión anterior se guarda aparte y no se mezcla */
  function switchSession() {
    var prev = localStorage.getItem(SESKEY);
    if (prev && prev !== ses) {
      try {
        localStorage.setItem('ws01-respaldo-' + prev, JSON.stringify({ cuaderno: load(KEY, null), ui: load(UIKEY, null) }));
        localStorage.removeItem(KEY); localStorage.removeItem(UIKEY);
      } catch (e) { }
    }
    try { localStorage.setItem(SESKEY, ses); } catch (e) { }
  }

  /* ---------- arranque de los scripts de la presentación ---------- */
  var booted = false;
  function bootApp() {
    if (booted) return; booted = true;
    var list = Array.prototype.slice.call(document.querySelectorAll('script[type="text/ws01"]'));
    (function next(i) {
      if (i >= list.length) return afterBoot();
      var o = list[i], s = document.createElement('script');
      if (o.src) { s.src = o.getAttribute('src'); s.async = false; s.onload = s.onerror = function () { next(i + 1); }; document.body.appendChild(s); }
      else { s.textContent = o.textContent; document.body.appendChild(s); next(i + 1); }
    })(0);
  }
  function afterBoot() {
    document.body.appendChild(dot);
    if (document.readyState === 'complete') window.dispatchEvent(new Event('load'));
    if (!window.NB || !NB._st) return;
    NB._onSave = changed;
    if (!db) { status(C.SUPABASE_URL ? 'off' : 'local'); if (!C.SUPABASE_URL) dot.style.display = 'none'; return; }
    ready = true;
    buffer.splice(0).forEach(apply);
    changed();   // sube lo que exista solo en este equipo (p. ej. siembras iniciales)
  }

  /* ---------- conexión ---------- */
  function fetchAll() {
    var rows = [], size = 1000;
    function page(from) {
      return db.from(C.TABLA).select('clave,valor,updated_at,sesion').eq('sesion', ses).order('clave').range(from, from + size - 1)
        .then(function (res) {
          if (res.error) throw res.error;
          rows = rows.concat(res.data || []);
          return (res.data || []).length === size ? page(from + size) : rows;
        });
    }
    return page(0);
  }
  function loadLib() {
    return new Promise(function (ok, ko) {
      if (window.supabase && window.supabase.createClient) return ok();
      var s = document.createElement('script'); s.src = C.LIB; s.onload = ok; s.onerror = ko; document.head.appendChild(s);
    });
  }
  function timeout(p, ms) { return Promise.race([p, new Promise(function (_, ko) { setTimeout(function () { ko(new Error('tiempo de espera agotado')); }, ms); })]); }

  /* Escala 16:9 desde el primer cuadro: sin esto el deck se ve a 1920×1080 (como
     maximizado) hasta que app.js arranca, que espera a la sesión compartida */
  (function () {
    var dk = document.getElementById('deck'); if (!dk) return;
    function fit0() { dk.style.setProperty('--s', Math.min(window.innerWidth / 1920, window.innerHeight / 1080)); }
    fit0(); window.addEventListener('resize', fit0);
  })();

  /* Mientras llega la sesión compartida, la portada ya se ve (sin pantalla en blanco) */
  if (!location.hash || location.hash === '#portada') { var pt = document.getElementById('portada'); if (pt) pt.classList.add('active'); }

  switchSession();
  if (!C.SUPABASE_URL || !C.SUPABASE_ANON_KEY) { bootApp(); return; }
  status('wait');

  timeout(loadLib().then(function () {
    db = window.supabase.createClient(C.SUPABASE_URL, C.SUPABASE_ANON_KEY, { auth: { persistSession: false } });
    db.channel('ws01-' + ses)
      .on('postgres_changes', { event: '*', schema: 'public', table: C.TABLA, filter: 'sesion=eq.' + ses }, function (p) {
        var r = p.new; if (!r || !r.clave || r.origen === me) return;
        if (ready) apply(r); else buffer.push(r);
      })
      .subscribe(function (s) {
        if (s === 'SUBSCRIBED') status('on');
        else if (s === 'CHANNEL_ERROR' || s === 'TIMED_OUT' || s === 'CLOSED') status('off');
      });
    return fetchAll();
  }), 8000).then(function (rows) {
    mergeBoot(rows);
    bootApp();
    setTimeout(function () { toast(online ? 'Sesión en vivo «' + ses + '» conectada' : 'Sesión «' + ses + '» cargada'); }, 900);
  }).catch(function (e) {
    console.warn('[nube] sin conexión, modo local', e);
    db = null; bootApp();
    setTimeout(function () { toast('Sin conexión: los aportes se guardan solo en este equipo'); }, 900);
  });
})();
