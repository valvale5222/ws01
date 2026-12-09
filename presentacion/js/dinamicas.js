/* =========================================================================
   DINÁMICAS WS01
   Lógica de las pantallas interactivas. Todos los registros alimentan el
   Cuaderno comercial (window.NB). Se carga antes de app.js.
   ========================================================================= */

/* -------------------------------------------------------------------------
   CONFIGURACIÓN EDITABLE
   ------------------------------------------------------------------------- */
var CONFIG = {
  // 27 · Enlace a la plataforma comercial (también se puede configurar desde la pantalla)
  URL_PLATAFORMA: '',
  // 11 · Enlace de Kahoot! (por defecto kahoot.it)
  URL_KAHOOT: 'https://kahoot.it',
  // 29 · Reconocimientos: un objeto por categoría. Dejar vacío lo que aún no se defina.
  //      foto: ruta relativa, p. ej. 'img/equipo/victor.jpg'
  RECONOCIMIENTOS: [
    { categoria: '', nombre: '', logro: '', sustento: '', foto: '' },
    { categoria: '', nombre: '', logro: '', sustento: '', foto: '' },
    { categoria: '', nombre: '', logro: '', sustento: '', foto: '' }
  ]
};

(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = NB.esc, ico = NB.ico, UI = NB.ui;
  var EXE = [
    { n: 'Víctor Ramírez', c: 'Víctor', z: 'Zona Norte', f: 'img/equipo/victor.jpg' },
    { n: 'Jhon Rojas', c: 'Jhon', z: 'Zona Sur', f: 'img/equipo/jhon.jpg' },
    { n: 'Hugo Escobar', c: 'Hugo', z: 'Zona Centro', f: 'img/equipo/hugo.png' }
  ];
  /* Vendedores de las dinámicas 25 y 26 (los cinco participan) */
  var EXE5 = EXE.concat([
    { n: 'Ernesto Barrera', c: 'Ernesto', z: 'México', f: 'img/equipo/ernesto.jpg' },
    { n: 'Jesús Chávez', c: 'Jesús', z: 'Jefe de Arquitectura', f: 'img/equipo/jesus.png' }
  ]);
  /* Imágenes que las dinámicas cargan por JavaScript: app.js las precarga */
  var PRE = window.WS01_PRE = window.WS01_PRE || [];
  EXE5.forEach(function (e) { PRE.push(e.f); });
  function seedTs(i) { return new Date(Date.UTC(2026, 0, 1, 0, 0, i)).toISOString(); }
  function exe(n) { return EXE5.filter(function (e) { return e.n === n; })[0]; }
  /* Estado de una experiencia (los registros antiguos «Vigente» se leen como «En curso») */
  function estado(r) { return r.resultado === 'Vigente' || !r.resultado ? 'En curso' : r.resultado; }
  /* Edición en línea de un comentario: reemplaza el texto por un campo y botones */
  function inlineEdit(card, txt, chips, cur, onSave) {
    if (card.classList.contains('editing')) return;
    card.classList.add('editing');
    var st = cur, w = document.createElement('div'); w.className = 'ie';
    w.innerHTML = (chips ? '<div class="hs-st ie-st">' + chips.map(function (c) { return '<button data-s="' + c[0] + '" class="' + c[1] + (c[0] === cur ? ' on' : '') + '">' + c[0] + '</button>'; }).join('') + '</div>' : '') +
      '<textarea></textarea><div class="ie-a"><button class="ie-no">Cancelar</button><button class="ie-ok">' + ico('check') + 'Guardar</button></div>';
    card.appendChild(w);
    var ta = w.querySelector('textarea'); ta.value = txt; ta.focus();
    w.addEventListener('click', function (e) {
      e.stopPropagation();
      var b = e.target.closest('.ie-st button'); if (b) { st = b.dataset.s; Array.prototype.forEach.call(w.querySelectorAll('.ie-st button'), function (x) { x.classList.toggle('on', x === b); }); return; }
      if (e.target.closest('.ie-no')) { card.classList.remove('editing'); w.remove(); return; }
      if (e.target.closest('.ie-ok')) { var v = ta.value.trim(); if (!v) { NB.toast('El comentario no puede quedar vacío'); return; } onSave(v, st); }
    });
    ta.addEventListener('keydown', function (e) { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); w.querySelector('.ie-ok').click(); } if (e.key === 'Escape') { e.stopPropagation(); w.querySelector('.ie-no').click(); } });
  }
  function onEnter(id, fn) { var s = document.getElementById(id); if (s) s.addEventListener('enter', fn); }

  /* Revelación por clic de tarjetas progresivas */
  document.addEventListener('click', function (e) {
    var t = e.target.closest('.dcard, .rcard, .fact, .qa-q, .qa-a, .vc01-q.step, .ai-row.step, .pq.step, .arg-s.step, .dc-final, .prc-an, .pr-msg, .eqx, .ann');
    if (!t || !t.classList.contains('step') || !t.closest('.slide.active')) return;
    t.classList.add('on'); if (window.WS) WS.refresh();
  });

  /* Elementos que acompañan a las pestañas: se ubican a continuación de ellas */
  function placeSide() {
    $$('.vt-case, .dan-case, .sm-cases').forEach(function (el) {
      var sl = el.closest('.slide'), tb = $('.hd > .tabs', sl), hd = $('.hd', sl); if (!tb) return;
      el.style.left = (hd.offsetLeft + tb.offsetLeft + tb.offsetWidth + 24) + 'px';
    });
  }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(placeSide);
  window.addEventListener('load', placeSide); placeSide();

  /* 11 · Kahoot */
  var kh = $('#kh-link'); if (kh && CONFIG.URL_KAHOOT) kh.href = CONFIG.URL_KAHOOT;

  /* =====================================================================
     07 · PRIORIDAD DE OPORTUNIDADES
     ===================================================================== */
  (function () {
    var box = $('#pr'); if (!box) return;
    var st = UI.get('prio', { cierre: [], recursos: [], estrategia: [], r: {} });
    var lbl = { cierre: 'Cierre', recursos: 'Recursos', estrategia: 'Estrategia' };
    function render() {
      $$('.crit', box).forEach(function (c) {
        var q = c.dataset.q;
        $$('.crit-v button', c).forEach(function (b) { b.classList.toggle('on', st[q].indexOf(b.dataset.v) > -1); });
        var i = $('.crit-r', c); if (document.activeElement !== i) i.value = st.r[q] || '';
      });
      $$('.prc', box).forEach(function (p) {
        var c = p.dataset.c, tags = Object.keys(lbl).filter(function (q) { return st[q].indexOf(c) > -1; });
        $('.prc-vote', p).innerHTML = tags.map(function (q) { return '<i>' + lbl[q] + '</i>'; }).join('');
        p.classList.toggle('voted', tags.length > 0);
      });
    }
    box.addEventListener('click', function (e) {
      var b = e.target.closest('.crit-v button'); if (!b) return;
      var q = b.closest('.crit').dataset.q, v = b.dataset.v, a = st[q], i = a.indexOf(v);
      if (i > -1) a.splice(i, 1); else a.push(v);
      UI.set('prio', st); render();
    });
    box.addEventListener('input', function (e) {
      var i = e.target.closest('.crit-r'); if (!i) return;
      st.r[i.closest('.crit').dataset.q] = i.value; UI.set('prio', st);
    });
    document.addEventListener('ws01:ui', function (e) { if (e.detail.k === 'prio' && e.detail.v) { st = e.detail.v; render(); } });
    render();
  })();

  /* =====================================================================
     10 · VISITA TÉCNICA: resumen del cierre
     ===================================================================== */
  (function () {
    var sl = $('#din-visita'); if (!sl) return;
    function upd() {
      var chips = $$('.vt-miss .vr', sl);
      ['c', 's', 'p'].forEach(function (s) {
        var n = chips.filter(function (x) { return x.dataset.st === s; }).length;
        if (s === 'p') n += chips.filter(function (x) { return !x.dataset.st; }).length;
        var el = $('[data-vtc="' + s + '"]', sl); if (el) el.textContent = n;
      });
    }
    sl.addEventListener('varschange', upd); sl.addEventListener('tabchange', upd); upd();
    var inp = $('#vt-next');
    inp.value = UI.get('vt-next', '');
    inp.addEventListener('input', function () { UI.set('vt-next', inp.value); });
    document.addEventListener('ws01:ui', function (e) { if (e.detail.k === 'vt-next' && document.activeElement !== inp) inp.value = e.detail.v || ''; });
  })();

  /* =====================================================================
     13 · FLUJOGRAMA: selector de ruta A / B / C
     ===================================================================== */
  (function () {
    var sl = $('#flujograma'); if (!sl) return;
    var parts = $('.fl-parts', sl);
    function sync() {
      var on = $('[data-tab].on', parts), r = on ? on.dataset.r : 'A';
      parts.dataset.route = r;
      $$('.fl-routes button', sl).forEach(function (b) { b.classList.toggle('on', b.dataset.route === r); });
    }
    $$('.fl-routes button', sl).forEach(function (b) {
      b.addEventListener('click', function () {
        var first = $('[data-tab][data-r="' + b.dataset.route + '"]', parts);
        if (first) WS.activateTab(parts, +first.dataset.tab);
      });
    });
    sl.addEventListener('tabchange', sync); sync();
  })();

  /* =====================================================================
     TABLEROS (14 · revisión del flujo · 17 · acuerdos · 28 · feedback)
     ===================================================================== */
  function cardHtml(sec, r, opt) {
    var h = '<article class="kc" data-id="' + r.id + '">', tags = [];
    if (sec === 'flujo') {
      if (r.ruta) tags.push('<span class="t-r">' + esc(r.ruta) + '</span>');
      if (r.etapa) tags.push('<span>' + esc(r.etapa) + '</span>');
      h += (tags.length ? '<div class="kc-tags">' + tags.join('') + '</div>' : '') + '<p class="kc-m">' + esc(r.situacion || '') + '</p>';
      if (r.propuesta) h += '<p class="kc-s"><small>Propuesta</small>' + esc(r.propuesta) + '</p>';
      if (r.obs) h += '<p class="kc-s"><small>Observaciones</small>' + esc(r.obs) + '</p>';
      if (r.trasladado) h += '<p class="kc-flag">' + ico('check') + 'Trasladado a ' + (r.trasladado === 'ws02' ? 'WS02' : 'acuerdos') + '</p>';
    } else if (sec === 'feedback') {
      if (r.alcance) tags.push('<span class="t-' + (r.alcance === 'Individual' ? 'i' : 'c') + '">' + esc(r.alcance) + '</span>');
      h += (tags.length ? '<div class="kc-tags">' + tags.join('') + '</div>' : '') + '<p class="kc-m">' + esc(r.aporte || '') + '</p>';
      if (r.accion || r.responsable || r.fecha) h += '<div class="kc-cm">' + (r.accion ? '<span>' + ico('flag') + esc(r.accion) + '</span>' : '') + (r.responsable ? '<span>' + ico('user') + esc(r.responsable) + '</span>' : '') + (r.fecha ? '<span>' + ico('calendar') + esc(NB.fmtDate(r.fecha)) + '</span>' : '') + '</div>';
    } else {
      if (r.tema) tags.push('<span>' + esc(r.tema) + '</span>');
      h += (tags.length ? '<div class="kc-tags">' + tags.join('') + '</div>' : '') + '<p class="kc-m">' + esc(r.texto || '') + '</p>';
      if (r.responsable || r.accion) h += '<div class="kc-cm">' + (r.responsable ? '<span>' + ico('user') + esc(r.responsable) + '</span>' : '') + (r.accion ? '<span>' + ico('arrow') + esc(r.accion) + '</span>' : '') + '</div>';
    }
    h += '<div class="kc-a">';
    if (opt.lr) h += '<button data-a="l" title="Mover a la columna anterior"' + (opt.first ? ' disabled' : '') + '>' + ico('chevl') + '</button><button data-a="r" title="Mover a la columna siguiente"' + (opt.last ? ' disabled' : '') + '>' + ico('chevr') + '</button>';
    if (opt.mv) h += '<button data-a="m" title="' + opt.mv + '">' + ico('move') + '</button>';
    h += '<button data-a="e" title="Editar">' + ico('edit') + '</button><button data-a="d" title="Eliminar">' + ico('trash') + '</button></div></article>';
    return h;
  }
  function emptyHtml(t) { return '<div class="k-empty">' + ico('plus') + '<span>' + t + '</span></div>'; }

  /* Tablero por columnas de un mismo campo */
  function fieldBoard(box) {
    var sec = box.dataset.board, field = box.dataset.field, cols = $$('.kcol', box), vals = cols.map(function (c) { return c.dataset.val; });
    var flt = box.dataset.board === 'feedback' ? $('#fb-flt') : null;
    function fv() { return flt ? (UI.get('fb-flt', '') || '') : ''; }
    function render() {
      var f = fv();
      cols.forEach(function (c, i) {
        var rs = NB.list(sec).filter(function (r) { return (r[field] || vals[0]) === c.dataset.val && (!f || r.alcance === f); });
        $('.kcount', c).textContent = rs.length;
        $('.klist', c).innerHTML = rs.length ? rs.map(function (r) { return cardHtml(sec, r, { lr: 1, first: i === 0, last: i === cols.length - 1 }); }).join('') : emptyHtml('Agregar aporte');
      });
      if (flt) $$('button', flt).forEach(function (b) { b.classList.toggle('on', b.dataset.f === f); });
    }
    box.addEventListener('click', function (e) {
      var col = e.target.closest('.kcol'); if (!col) return;
      if (e.target.closest('.kadd') || e.target.closest('.k-empty')) {
        var pre = {}; pre[field] = col.dataset.val; if (fv()) pre.alcance = fv();
        NB.edit(sec, null, pre); return;
      }
      var b = e.target.closest('[data-a]'); if (!b) return;
      var id = b.closest('.kc').dataset.id, a = b.dataset.a, i = vals.indexOf(col.dataset.val);
      if (a === 'e') NB.edit(sec, id);
      else if (a === 'd') NB.del(sec, id);
      else if (a === 'l' || a === 'r') { var p = {}; p[field] = vals[i + (a === 'l' ? -1 : 1)]; NB.update(sec, id, p); }
    });
    box.addEventListener('dblclick', function (e) { var c = e.target.closest('.kc'); if (c) NB.edit(sec, c.dataset.id); });
    if (flt) flt.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; UI.set('fb-flt', b.dataset.f); render(); });
    NB.on(function (k) { if (k === sec) render(); });
    render();
  }
  $$('.kb3[data-board]').forEach(fieldBoard);

  /* Columnas independientes (acuerdos / WS02) */
  (function () {
    var cols = $$('#din-acuerdos .kcol[data-board]'); if (!cols.length) return;
    function render() {
      cols.forEach(function (c) {
        var sec = c.dataset.board, rs = NB.list(sec);
        $('.kcount', c).textContent = rs.length;
        $('.klist', c).innerHTML = rs.length ? rs.map(function (r) { return cardHtml(sec, r, { mv: sec === 'acuerdos' ? 'Mover a pendientes WS02' : 'Mover a acuerdos WS01' }); }).join('') : emptyHtml(sec === 'acuerdos' ? 'Registrar acuerdo' : 'Registrar pendiente');
      });
    }
    cols.forEach(function (c) {
      var sec = c.dataset.board;
      c.addEventListener('click', function (e) {
        if (e.target.closest('.kadd') || e.target.closest('.k-empty')) { NB.edit(sec, null); return; }
        var b = e.target.closest('[data-a]'); if (!b) return;
        var id = b.closest('.kc').dataset.id, a = b.dataset.a;
        if (a === 'e') NB.edit(sec, id);
        else if (a === 'd') NB.del(sec, id);
        else if (a === 'm') { NB.move(sec, id, sec === 'acuerdos' ? 'ws02' : 'acuerdos'); NB.toast(sec === 'acuerdos' ? 'Movido a pendientes WS02' : 'Movido a acuerdos WS01'); }
      });
      c.addEventListener('dblclick', function (e) { var k = e.target.closest('.kc'); if (k) NB.edit(sec, k.dataset.id); });
    });
    NB.on(function (k) { if (k === 'acuerdos' || k === 'ws02') render(); });
    render();

    /* Trasladar aportes de la revisión del flujo */
    $('#ag-pull').addEventListener('click', function () {
      function listHtml() {
        var rs = NB.list('flujo');
        if (!rs.length) return '<p class="pk-empty">Aún no hay aportes en la revisión del flujo.</p>';
        return '<div class="pk-list">' + rs.map(function (r) {
          return '<div class="pk-i' + (r.trasladado ? ' done' : '') + '" data-id="' + r.id + '"><span class="pk-t t-' + (r.tipo || 'Mantener').charAt(0) + '">' + esc(r.tipo || '') + '</span><div><b>' + esc(NB.summary(r.situacion || '', 160)) + '</b>' + (r.propuesta ? '<small>' + esc(NB.summary(r.propuesta, 160)) + '</small>' : '') + '</div>' +
            '<div class="pk-b">' + (r.trasladado ? '<em>' + ico('check') + (r.trasladado === 'ws02' ? 'WS02' : 'Acuerdo') + '</em>' : '') + '<button data-to="acuerdos">' + ico('check') + 'Acuerdo</button><button data-to="ws02">' + ico('flag') + 'WS02</button></div></div>';
        }).join('') + '</div>';
      }
      NB.confirm({
        title: 'Trasladar aportes registrados', msg: 'Elige qué aportes de la revisión del flujo se consolidan como acuerdo o como pendiente WS02.', ok: 'Listo', wide: true, noIcon: true, html: listHtml(),
        onOpen: function (body) {
          body.addEventListener('click', function (e) {
            var b = e.target.closest('[data-to]'); if (!b) return;
            var id = b.closest('.pk-i').dataset.id, r = NB.get('flujo', id), to = b.dataset.to;
            NB.add(to, { tema: [r.ruta, r.etapa].filter(Boolean).join(' · ') || r.tipo || '', texto: r.propuesta || r.situacion || '' });
            NB.update('flujo', id, { trasladado: to });
            body.innerHTML = listHtml();
          });
        }
      }).then(function () { render(); });
    });
  })();

  /* 14 · Pregunta en debate */
  (function () {
    var fq = $('#fq'); if (!fq) return;
    var bs = $$('.fq-chips button', fq);
    function render() { var s = UI.get('fq', -1); bs.forEach(function (b, i) { b.classList.toggle('on', i === s); }); fq.classList.toggle('sel', s > -1); }
    bs.forEach(function (b, i) { b.addEventListener('click', function () { UI.set('fq', UI.get('fq', -1) === i ? -1 : i); render(); }); });
    render();
  })();

  /* =====================================================================
     15 · MATRIZ DE CONVERSIÓN (ALCANCES MACRO)
     ===================================================================== */
  (function () {
    var box = $('#mx'); if (!box) return;
    var G = NB.GRUPOS, CL = ['Base común', 'Según aplique', 'Después de convertir', 'Eliminar'];
    var SEED = [
      ['Datos generales', 'Cliente', ''], ['Datos generales', 'RUC', ''], ['Datos generales', 'Proyecto', ''], ['Datos generales', 'Contacto', ''],
      ['Datos generales', 'Dirección del proyecto', ''], ['Datos generales', 'Ubicación geográfica del proyecto', ''],
      ['Datos generales', 'Expectativa de fecha de aprobación', ''], ['Datos generales', 'Fecha crítica para entrega del proyecto', ''], ['Datos generales', 'Tensión de servicio', ''],
      ['Alcances de Friopacking', 'Sistema de refrigeración', 'Chiller, freón, amoníaco, glicol o CO₂'], ['Alcances de Friopacking', 'Infraestructura', 'Sí o no'],
      ['Alcances de Friopacking', 'Obras civiles', 'Sí o no'], ['Alcances de Friopacking', 'Estructura metálica', 'Sí o no'], ['Alcances de Friopacking', 'Acometida eléctrica aguas arriba', 'Sí o no'],
      ['Alcances de Friopacking', 'Racks de almacenamiento', 'Sí o no'], ['Alcances de Friopacking', 'Sistemas HVAC para oficinas', 'Sí o no'], ['Alcances de Friopacking', 'Sistemas HEPA', 'Sí o no'],
      ['Alcances de Friopacking', 'Sistema de extracción de aire', 'Sí o no'], ['Alcances de Friopacking', 'Desmontaje y reubicación de equipos existentes', 'Sí o no'], ['Alcances de Friopacking', 'Cámara de gasificado', 'Sí o no'],
      ['Expectativas de marcas', 'Procedencia de equipos', 'Europeo, Brasil, China o EE. UU.'], ['Expectativas de marcas', 'Compresores', 'Marca de preferencia'], ['Expectativas de marcas', 'Evaporadores o enfriadores', 'Marca de preferencia'],
      ['Expectativas de marcas', 'Componentes eléctricos en tableros', 'Marca de preferencia'], ['Expectativas de marcas', 'Termometría', 'Telemetría o estándar'], ['Expectativas de marcas', 'Paneles', 'Marca de preferencia'], ['Expectativas de marcas', 'Puertas frigoríficas', 'Marca de preferencia'],
      ['Producto', 'Explicación del flujo del proceso', ''], ['Producto', 'Producto(s) por campaña y porcentaje de ingreso', 'Ambiente 1: palta 30 %, uva 70 %'],
      ['Túneles de enfriamiento', 'Tiempo esperado de enfriamiento en túneles', '1, 2, 4, 6 u 8 horas'], ['Túneles de enfriamiento', 'Empaque y presentación del producto en túneles de PT', 'Bolsa, cartón, clamshell'],
      ['Carga térmica', 'Duración del turno de producción', ''], ['Carga térmica', 'Cantidad de turnos al día', '2 turnos de 12 horas'], ['Carga térmica', 'Personas en salas de proceso, picking y despacho', ''],
      ['Carga térmica', 'Montacargas y transpaletas eléctricas en cámara de PT (kW)', ''], ['Carga térmica', 'Recepción o almacenamiento diario en pico de campaña', 'TN/día por ambiente'],
      ['Carga térmica', 'Temperatura de ingreso y salida del producto por ambiente', ''], ['Carga térmica', 'Temperatura objetivo de cada ambiente', ''], ['Carga térmica', 'Número de pallets en túnel de PT', ''],
      ['Carga térmica', 'Peso del pallet de PT', '1 o 1.2 TN'], ['Carga térmica', 'Dimensiones del pallet de PT', 'Largo × ancho × alto'],
      ['Arquitectura e instalación', 'Medidas, alturas, cortes y puertas de los ambientes', 'Indicados en plano'], ['Arquitectura e instalación', 'Tipo de techo de la planta', 'Autoportante u otro'],
      ['Arquitectura e instalación', 'Ubicación de sala de máquinas según refrigerante', 'En plano'], ['Arquitectura e instalación', 'Voltaje de planta', ''], ['Arquitectura e instalación', 'Origen del suministro eléctrico', 'Red o grupo electrógeno'],
      ['Arquitectura e instalación', 'Tipo de deshielo', 'Agua, eléctrico, gas caliente o aire'], ['Arquitectura e instalación', 'Tipo de panel termoaislante', 'POL, PUR o PIR'], ['Arquitectura e instalación', 'Sistema de venteo', 'Sí o no'],
      ['Arquitectura e instalación', 'Protección contra ambientes salinos', 'Sí o no'], ['Arquitectura e instalación', 'Ambiente exterior', '¿Salino? Cercanía al mar o entorno industrial'], ['Arquitectura e instalación', 'Ambiente interior', '¿Ataque químico en los ambientes?']
    ];
    if (!NB.flags.mxSeed) {
      /* id y fecha fijos: si dos equipos siembran a la vez en la sesión compartida, se fusionan en vez de duplicarse */
      if (!NB.list('matriz').length) SEED.forEach(function (s, i) { NB.add('matriz', { id: 'seed-mx-' + i, ts: seedTs(i), grupo: s[0], campo: s[1], ejemplo: s[2], clasif: '' }, true); });
      NB.flags.mxSeed = true; NB.saveFlags();
    }
    var cur = UI.get('mx-g', G[0]);
    function render() {
      var all = NB.list('matriz');
      $('.mx-groups', box).innerHTML = G.map(function (g, i) {
        var rs = all.filter(function (r) { return r.grupo === g; }), c = rs.filter(function (r) { return r.clasif; }).length;
        return '<button class="' + (g === cur ? 'on' : '') + '" data-g="' + esc(g) + '"><span>' + String(i + 1).padStart(2, '0') + '</span><b>' + esc(g) + '</b><em>' + c + '/' + rs.length + '</em><i style="--w:' + (rs.length ? c / rs.length * 100 : 0) + '%"></i></button>';
      }).join('');
      $('.mx-gt', box).textContent = cur;
      var rs = all.filter(function (r) { return r.grupo === cur; });
      $('.mx-rows', box).innerHTML = rs.length ? rs.map(function (r) {
        var ci = CL.indexOf(r.clasif);
        return '<div class="mxr' + (ci > -1 ? ' k' + (ci + 1) : '') + '" data-id="' + r.id + '"><div class="mxr-t"><b>' + esc(r.campo) + '</b>' + (r.ejemplo ? '<small>' + esc(r.ejemplo) + '</small>' : '') + (r.obs ? '<small class="o">' + ico('chat') + esc(r.obs) + '</small>' : '') + '</div>' +
          '<div class="mxr-c">' + CL.map(function (c, i) { return '<button class="m' + (i + 1) + (r.clasif === c ? ' on' : '') + '" data-c="' + esc(c) + '" title="' + esc(c) + '">' + esc(c) + '</button>'; }).join('') + '</div>' +
          '<div class="mxr-a"><button data-a="e" title="Editar">' + ico('edit') + '</button><button data-a="d" title="Eliminar">' + ico('trash') + '</button></div></div>';
      }).join('') : '<div class="k-empty mx-e">' + ico('plus') + '<span>Agregar el primer campo de este grupo</span></div>';
      var sum = $('#mx-sum'), cnt = CL.map(function (c) { return all.filter(function (r) { return r.clasif === c; }).length; });
      sum.innerHTML = CL.map(function (c, i) { return '<span class="m' + (i + 1) + '"><b>' + cnt[i] + '</b>' + esc(c) + '</span>'; }).join('') + '<span class="m0"><b>' + all.filter(function (r) { return !r.clasif; }).length + '</b>Por revisar</span>';
    }
    box.addEventListener('click', function (e) {
      var g = e.target.closest('[data-g]'); if (g) { cur = g.dataset.g; UI.set('mx-g', cur); render(); $('.mx-rows', box).scrollTop = 0; return; }
      if (e.target.closest('.mx-add') || e.target.closest('.mx-e')) { NB.edit('matriz', null, { grupo: cur }); return; }
      var row = e.target.closest('.mxr'); if (!row) return;
      var c = e.target.closest('[data-c]');
      if (c) { var r = NB.get('matriz', row.dataset.id); NB.update('matriz', row.dataset.id, { clasif: r.clasif === c.dataset.c ? '' : c.dataset.c }); return; }
      var a = e.target.closest('[data-a]');
      if (a) { if (a.dataset.a === 'e') NB.edit('matriz', row.dataset.id); else NB.del('matriz', row.dataset.id); }
    });
    NB.on(function (k) { if (k === 'matriz') { var y = $('.mx-rows', box).scrollTop; render(); $('.mx-rows', box).scrollTop = y; } });
    render();
  })();

  /* =====================================================================
     19 · DAN: MAPA DE DECISIÓN
     ===================================================================== */
  (function () {
    var box = $('#dmap'); if (!box) return;
    if (!NB.flags.danSeed) {
      if (!NB.list('dan').length) ['Gerencia', 'Finanzas', 'Operaciones', 'Mantenimiento', 'Calidad', 'Proyectos'].forEach(function (n, i) {
        NB.add('dan', { id: 'seed-dan-' + i, ts: seedTs(i), interlocutor: n, roles: [], poder: '', interes: '', conocido: n === 'Mantenimiento' ? 'Es nuestro contacto: confía en nosotros y solicita una propuesta.' : '' }, true);
      });
      NB.flags.danSeed = true; NB.saveFlags();
    }
    var sel = UI.get('dan-sel', null);
    var QN = { 'Alto|Bajo': 'q1', 'Alto|Alto': 'q2', 'Bajo|Bajo': 'q3', 'Bajo|Alto': 'q4' };
    function rs() { return NB.list('dan'); }
    function letters(r) { return (r.roles || []).map(function (x) { return x.charAt(0); }); }
    function renderList() {
      var L = rs();
      if (!sel || !NB.get('dan', sel)) sel = L.length ? L[0].id : null;
      $('.dm-items', box).innerHTML = L.map(function (r) {
        var ls = letters(r);
        return '<button class="dmi' + (r.id === sel ? ' on' : '') + '" data-id="' + r.id + '"><b>' + esc(r.interlocutor || 'Sin nombre') + '</b><span class="dl">' + ['D', 'A', 'N'].map(function (l) { return '<i class="' + (ls.indexOf(l) > -1 ? 'on' : '') + '">' + l + '</i>'; }).join('') + '</span></button>';
      }).join('');
    }
    function renderDots() {
      var L = rs(), byQ = {}, out = '', unplaced = 0;
      L.forEach(function (r) { var q = QN[r.poder + '|' + r.interes]; if (!q) { unplaced++; return; } (byQ[q] = byQ[q] || []).push(r); });
      var base = { q1: [0, 0], q2: [50, 0], q3: [0, 50], q4: [50, 50] };
      Object.keys(byQ).forEach(function (q) {
        var a = byQ[q], cols = a.length > 3 ? 2 : 1;
        a.forEach(function (r, i) {
          var row = cols === 2 ? Math.floor(i / 2) : i, col = cols === 2 ? i % 2 : 0, rows = Math.ceil(a.length / cols);
          var x = base[q][0] + (cols === 2 ? 14 + col * 22 : 25), y = base[q][1] + 18 + (rows > 1 ? row * (30 / Math.max(rows - 1, 1)) : 16);
          out += '<button class="dmd' + (r.id === sel ? ' on' : '') + '" data-id="' + r.id + '" style="left:' + x + '%;top:' + y + '%">' + esc(r.interlocutor || '—') + '<span>' + letters(r).join('') + '</span></button>';
        });
      });
      $('.dm-dots', box).innerHTML = out + (unplaced ? '<span class="dm-un">' + unplaced + ' sin ubicar · define poder e interés</span>' : '');
    }
    function segH(f, v) { return '<div class="de-seg" data-f="' + f + '">' + ['Alto', 'Bajo'].map(function (o) { return '<button class="' + (v === o ? 'on' : '') + '">' + o + '</button>'; }).join('') + '</div>'; }
    function renderEd() {
      var r = sel && NB.get('dan', sel), ed = $('.dm-ed', box);
      if (!r) { ed.innerHTML = '<div class="de-empty">' + ico('users') + '<p>Agrega un stakeholder para construir el mapa.</p></div>'; return; }
      var ro = r.roles || [];
      ed.innerHTML = '<div class="de-h"><input class="de-name" data-f="interlocutor" value="' + esc(r.interlocutor || '') + '" placeholder="Interlocutor"><button class="de-del" title="Eliminar stakeholder">' + ico('trash') + '</button></div>' +
        '<div class="de-dan">' + [['Dinero', 'D'], ['Autoridad', 'A'], ['Necesidad', 'N']].map(function (p) { return '<button data-r="' + p[0] + '" class="' + (ro.indexOf(p[0]) > -1 ? 'on' : '') + '"><b>' + p[1] + '</b>' + p[0] + '</button>'; }).join('') + '</div>' +
        '<div class="de-pi"><div><span>Poder</span>' + segH('poder', r.poder) + '</div><div><span>Interés</span>' + segH('interes', r.interes) + '</div></div>' +
        '<div class="de-grid">' + [['motivacion', 'Motivación', '¿Qué valora y qué criterio usa?'], ['conocido', 'Información conocida', 'Hechos comprobados'], ['pendiente', 'Información pendiente', 'Preguntas abiertas'], ['accion', 'Acción comercial', 'Contacto o gestión, responsable y fecha']]
          .map(function (f) { return '<label><span>' + f[1] + '</span><textarea data-f="' + f[0] + '" placeholder="' + f[2] + '">' + esc(r[f[0]] || '') + '</textarea></label>'; }).join('') + '</div>';
    }
    function all() { renderList(); renderDots(); renderEd(); }
    function patch(p) { if (!sel) return; NB.update('dan', sel, p, true); renderList(); renderDots(); }
    box.addEventListener('click', function (e) {
      var it = e.target.closest('[data-id]');
      if (it && (it.classList.contains('dmi') || it.classList.contains('dmd'))) { sel = it.dataset.id; UI.set('dan-sel', sel); all(); return; }
      if (e.target.closest('.dm-add')) { var r = NB.add('dan', { interlocutor: '', roles: [] }); sel = r.id; UI.set('dan-sel', sel); all(); setTimeout(function () { $('.de-name', box).focus(); }, 40); return; }
      var rb = e.target.closest('.de-dan button');
      if (rb) { var cur = NB.get('dan', sel), ro = (cur.roles || []).slice(), i = ro.indexOf(rb.dataset.r); if (i > -1) ro.splice(i, 1); else ro.push(rb.dataset.r); rb.classList.toggle('on'); patch({ roles: ro }); return; }
      var sb = e.target.closest('.de-seg button');
      if (sb) { var g = sb.parentNode, was = sb.classList.contains('on'); $$('button', g).forEach(function (x) { x.classList.remove('on'); }); if (!was) sb.classList.add('on'); var p = {}; p[g.dataset.f] = was ? '' : sb.textContent; patch(p); return; }
      if (e.target.closest('.de-del')) NB.del('dan', sel).then(function (ok) { if (ok) { sel = null; all(); } });
    });
    box.addEventListener('input', function (e) {
      var f = e.target.dataset && e.target.dataset.f; if (!f || !e.target.closest('.dm-ed')) return;
      var p = {}; p[f] = e.target.value; patch(p);
    });
    box.addEventListener('focusout', function (e) { if (e.target.closest && e.target.closest('.dm-ed') && sel) NB.emit('dan'); });
    NB.on(function (k) { if (k === 'dan' && !(document.activeElement && document.activeElement.closest && document.activeElement.closest('.dm-ed'))) all(); });
    all();

    /* Banco de estrategias de acercamiento */
    var sb = $('#dstr');
    function renderS() {
      var L = NB.list('estrategias');
      $('.ds-list', sb).innerHTML = L.length ? L.map(function (r, i) {
        return '<article class="dsc" data-id="' + r.id + '"><span class="dsc-n">' + String(i + 1).padStart(2, '0') + '</span><p>' + esc(r.estrategia) + '</p><div class="dsc-m">' + (r.decisor ? '<span>' + ico('target') + esc(r.decisor) + '</span>' : '') + (r.aporte ? '<span>' + ico('user') + esc(r.aporte) + '</span>' : '') + '</div><div class="kc-a"><button data-a="e" title="Editar">' + ico('edit') + '</button><button data-a="d" title="Eliminar">' + ico('trash') + '</button></div></article>';
      }).join('') : '<div class="k-empty ds-e">' + ico('plus') + '<span>Registrar la primera estrategia del equipo</span></div>';
    }
    sb.addEventListener('click', function (e) {
      if (e.target.closest('.ds-add') || e.target.closest('.ds-e')) { NB.edit('estrategias', null); return; }
      var b = e.target.closest('[data-a]'); if (!b) return;
      var id = b.closest('.dsc').dataset.id; if (b.dataset.a === 'e') NB.edit('estrategias', id); else NB.del('estrategias', id);
    });
    NB.on(function (k) { if (k === 'estrategias') renderS(); });
    renderS();
  })();

  /* =====================================================================
     20 · SPIN
     ===================================================================== */
  (function () {
    var box = $('#sp'); if (!box) return;
    var L = {
      S: { k: 'Situación', h: 'Comprender el contexto', p: 'Conocemos su operación antes de proponer. También nos ayuda a romper el hielo.', img: 'img/fotos/planta.jpg' },
      P: { k: 'Problema', h: 'Identificar necesidades', p: 'Buscamos las necesidades no cubiertas que nuestra solución puede resolver.', img: 'img/fotos/procesos.jpg' },
      I: { k: 'Implicación', h: 'Descubrir las consecuencias', p: 'Ayudamos al cliente a dimensionar lo que le cuesta no resolver el problema.', img: 'img/fotos/camaras-pt.jpg' },
      N: { k: 'Necesidad de solución', h: 'Identificar el valor esperado', p: 'El cliente expresa, con sus palabras, el beneficio que busca. Ahí está nuestra propuesta.', img: 'img/fotos/tunel.jpg' }
    };
    var Q = {
      gen: { n: 'Refrigeración industrial', S: ['¿Cómo es hoy su proceso, desde la recepción hasta el despacho?', '¿Qué volumen manejan en el pico de campaña?', '¿Qué infraestructura de frío tienen y cuántos años tiene?', '¿Tercerizan hoy parte del servicio de frío?'],
        P: ['¿En qué etapa se forman cuellos de botella: túneles, cámaras o despacho?', '¿Tienen rechazos o reclamos por temperatura o deshidratación?', '¿Cómo se comportan sus costos de energía y mantenimiento?', '¿Qué ocurre cuando un equipo falla en plena campaña?'],
        I: ['¿Cómo afecta a la calidad de su producto un enfriamiento más lento?', '¿Cuánto le costaría seguir tercerizando frío si crece su producción?', '¿Qué arriesga comercialmente si no llega a la capacidad requerida?', '¿Cómo impacta una parada no programada en sus despachos?'],
        N: ['Si redujéramos el tiempo de enfriamiento, ¿qué ganaría en calidad y en costo?', '¿Qué valor tendría ampliar capacidad por fases, sin detener la operación?', '¿Cuánto le aportaría una solución con menor consumo energético?', '¿Qué necesitaría ver para tomar la decisión?'],
        ladder: { S: '¿Cuánto procesan hoy en el pico de campaña?', P: '¿En qué etapa se acumula producto esperando frío?', I: '¿Qué les costó tercerizar frío o perder calidad?', N: 'Si enfriaran a tiempo, ¿qué cambiaría en su campaña?' } },
      agro: { n: 'Agroexportación', ladder: { S: '¿Cuántas toneladas por día procesan en el pico de campaña y con qué productos?', P: '¿En qué momento la fruta espera frío más de lo que debería?', I: '¿Cuánta vida poscosecha o precio pierde un lote que espera?', N: '¿Qué significaría para su campaña enfriar más rápido y despachar a tiempo?' } },
      log: { n: 'Centros logísticos', ladder: { S: '¿Cuántas posiciones y qué rangos de temperatura manejan hoy?', P: '¿Tienen congestión en andenes o variaciones de temperatura al cargar?', I: '¿Qué costo tiene para ustedes un reclamo por ruptura de la cadena de frío?', N: '¿Qué valor tendría crecer en posiciones sin detener la operación?' } },
      car: { n: 'Cárnicos y avícolas', ladder: { S: '¿Cómo es su flujo de beneficio, enfriamiento y congelado?', P: '¿Cumplen hoy los tiempos de enfriamiento que exige su proceso?', I: '¿Qué riesgo sanitario o de merma implica no cumplirlos?', N: '¿Qué ganarían con un sistema que asegure temperatura y trazabilidad?' } },
      lac: { n: 'Lácteos y bebidas', ladder: { S: '¿En qué etapas requieren frío: proceso, almacenamiento o despacho?', P: '¿Hay picos de demanda que superan su capacidad de enfriamiento?', I: '¿Cómo impacta en la vida útil del producto o en las devoluciones?', N: '¿Qué valor tendría una solución más eficiente en energía y agua?' } },
      otr: { n: 'Otras industrias', ladder: { S: '¿En qué parte de su proceso la temperatura es crítica?', P: '¿Qué problemas operativos les genera hoy el control de temperatura?', I: '¿Cómo afecta a su productividad, calidad o seguridad?', N: '¿Qué resultado esperarían de una solución bien dimensionada?' } }
    };
    Object.keys(L).forEach(function (k) { PRE.unshift(L[k].img); });
    var sec = UI.get('sp-s', 'gen'), ltr = UI.get('sp-l', 'S');
    function render() {
      $$('#sp-sect button').forEach(function (b) { b.classList.toggle('on', b.dataset.s === sec); });
      $$('.sp-rail button', box).forEach(function (b) { b.classList.toggle('on', b.dataset.l === ltr); });
      var d = L[ltr], card = $('.sp-card', box);
      card.style.backgroundImage = 'url(' + d.img + ')';
      $('.lt', card).textContent = ltr; $('.sp-k', card).textContent = d.k; $('.sp-h', card).textContent = d.h; $('.sp-p', card).textContent = d.p;
      card.classList.remove('in'); void card.offsetWidth; card.classList.add('in');
      var qs = [], s = Q[sec], hid = UI.get('sp-hide', []);
      function key(t) { return sec + '|' + ltr + '|' + t; }
      if (sec !== 'gen') qs.push({ t: s.ladder[ltr], g: s.n, k: 'sec' });
      Q.gen[ltr].forEach(function (t) { qs.push({ t: t, g: 'General', k: 'gen' }); });
      qs = qs.filter(function (q) { return hid.indexOf(key(q.t)) < 0; });
      NB.list('spin').filter(function (r) { var tl = (r.tipo || '').charAt(0); return (tl === ltr || !tl) && (r.sector === s.n || (!r.sector && sec === 'gen')); })
        .forEach(function (r) { qs.push({ t: r.pregunta, g: 'Equipo', k: 'own', id: r.id }); });
      $('.sp-ql', box).innerHTML = qs.length ? qs.map(function (q, i) {
        return '<div class="spq ' + q.k + '" style="--d:' + (i * 60) + 'ms"' + (q.id ? ' data-id="' + q.id + '"' : ' data-q="' + esc(key(q.t)) + '"') + '>' +
          '<div class="spq-h"><span>' + esc(q.g) + '</span><div class="spq-a">' + (q.id ? '<button data-a="e" title="Editar">' + ico('edit') + '</button>' : '') + '<button data-a="d" title="Eliminar pregunta">' + ico('trash') + '</button></div></div>' +
          '<p>' + esc(q.t) + '</p></div>';
      }).join('') : '<p class="spq-e">Sin preguntas en esta etapa. Agreguemos una al banco SPIN.</p>';
      var ld = s.ladder;
      if ($('.sp-steps', box)) $('.sp-steps', box).innerHTML = ['S', 'P', 'I', 'N'].map(function (l) { return '<div class="sps' + (l === ltr ? ' on' : '') + '" data-l="' + l + '"><b>' + l + '</b><p>' + esc(ld[l]) + '</p></div>'; }).join('<svg class="i sps-ar"><use href="#i-chevr"/></svg>');
    }
    $('#sp-sect').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; sec = b.dataset.s; UI.set('sp-s', sec); render(); });
    box.addEventListener('click', function (e) {
      var b = e.target.closest('.sp-rail button, .sps'); if (b) { ltr = b.dataset.l; UI.set('sp-l', ltr); render(); return; }
      if (e.target.closest('.sp-add')) { NB.edit('spin', null, { sector: Q[sec].n, tipo: L[ltr].k }); return; }
      var o = e.target.closest('.spq [data-a]'); if (!o) return;
      var q = o.closest('.spq');
      if (o.dataset.a === 'e') { NB.edit('spin', q.dataset.id); return; }
      if (q.dataset.id) { NB.del('spin', q.dataset.id); return; }
      NB.confirm({ title: 'Eliminar pregunta', msg: '¿Quitamos esta pregunta del banco SPIN de este sector?', ok: 'Eliminar' }).then(function (ok) {
        if (!ok) return;
        var h = UI.get('sp-hide', []).slice(); h.push(q.dataset.q); UI.set('sp-hide', h); render();
      });
    });
    NB.on(function (k) { if (k === 'spin') render(); });
    render();
    /* Teclado: recorrer S → P → I → N antes de avanzar */
    var sl = $('#spin');
    sl._next = function () { var o = ['S', 'P', 'I', 'N'], i = o.indexOf(ltr); if (i < 3) { ltr = o[i + 1]; UI.set('sp-l', ltr); render(); return true; } return false; };
    sl._prev = function () { var o = ['S', 'P', 'I', 'N'], i = o.indexOf(ltr); if (i > 0) { ltr = o[i - 1]; UI.set('sp-l', ltr); render(); return true; } return false; };
    sl.addEventListener('enter', function (e) { ltr = e.detail < 0 ? 'N' : 'S'; render(); });
  })();

  /* Botones genéricos de registro: [data-nb-add] */
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-nb-add]'); if (!b) return;
    var pre = {}; try { pre = JSON.parse(b.dataset.preset || '{}'); } catch (x) { }
    NB.edit(b.dataset.nbAdd, null, pre);
  });

  /* =====================================================================
     23 · RULETA DE OBJECIONES
     ===================================================================== */
  (function () {
    var box = $('#rl'); if (!box) return;
    var C = [
      { k: 'Precio', i: 'dollar', q: '«Tu competencia me ofrece lo mismo por un 15 % menos.»' },
      { k: 'Inversión', i: 'trend', q: '«No tenemos CAPEX aprobado; envíame una cotización.»' },
      { k: 'Confianza', i: 'heart', q: '«Prefiero al proveedor que siempre nos ha atendido.»' },
      { k: 'Plazos', i: 'clock', q: '«Necesito que esté listo antes de la campaña.»' },
      { k: 'Descuento', i: 'target', q: '«Si mejoras el precio, cerramos esta semana.»' },
      { k: 'Información', i: 'file', q: '«Envíame el presupuesto y después coordinamos.»' }
    ];
    var svg = $('.rl-svg', box), R = 280, rot = 0, spinning = false;
    var cols = ['#0B2A5B', '#0E4DA4', '#0F7FB0', '#12B3AE', '#1F6FD6', '#123C7A'];
    var g = '<defs><radialGradient id="rl-sh"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".28"/></radialGradient></defs><g class="rl-g">';
    C.forEach(function (c, i) {
      var a0 = (i * 60 - 30 - 90) * Math.PI / 180, a1 = (i * 60 + 30 - 90) * Math.PI / 180;
      g += '<path class="rl-seg" data-i="' + i + '" fill="' + cols[i] + '" d="M0,0 L' + (R * Math.cos(a0)).toFixed(1) + ',' + (R * Math.sin(a0)).toFixed(1) + ' A' + R + ',' + R + ' 0 0 1 ' + (R * Math.cos(a1)).toFixed(1) + ',' + (R * Math.sin(a1)).toFixed(1) + ' Z"/>';
      g += '<g transform="rotate(' + (i * 60) + ')"><use href="#i-' + c.i + '" x="-24" y="-232" width="48" height="48" class="rl-ic"/><text y="-150" text-anchor="middle" class="rl-tx"' + (i >= 2 && i <= 4 ? ' transform="rotate(180 0 -158)"' : '') + '>' + c.k + '</text></g>';
    });
    g += '<circle r="' + R + '" fill="url(#rl-sh)"/><circle r="' + R + '" class="rl-rim"/>';
    for (var t = 0; t < 36; t++) { var a = t * 10 * Math.PI / 180; g += '<circle cx="' + (268 * Math.cos(a)).toFixed(1) + '" cy="' + (268 * Math.sin(a)).toFixed(1) + '" r="3.4" class="rl-bulb"/>'; }
    svg.innerHTML = g + '</g>';
    var rg = $('.rl-g', svg), cur = UI.get('rl-cur', -1), n = UI.get('rl-n', 0);
    function used() { return UI.get('rl-used', []); }
    function renderUsed() {
      var u = used();
      $('.rl-used', box).innerHTML = C.map(function (c, i) { return '<span class="' + (u.indexOf(i) > -1 ? 'u' : '') + (i === cur ? ' c' : '') + '">' + c.k + '</span>'; }).join('') + '<button class="rl-reset" title="Reiniciar ciclo">' + ico('refresh') + '</button>';
    }
    function renderObj() {
      var on = cur > -1;
      box.classList.toggle('has', on);
      if (!on) { $('.rl-roles', box).innerHTML = ''; return; }
      $('.rl-cat', box).innerHTML = ico(C[cur].i) + 'Objeción · ' + C[cur].k;
      $('.rl-q', box).textContent = C[cur].q;
      var t = team(), r = [['Responde', EXE5[t[0]]], ['Complementa', EXE5[t[1]]], ['Identifica qué evitar', EXE5[t[2]]]];
      $('.rl-roles', box).innerHTML = r.map(function (x) { return '<div><img src="' + x[1].f + '" alt=""><span><small>' + x[0] + '</small><b>' + x[1].c + '</b></span></div>'; }).join('');
      var k = NB.list('negociacion').filter(function (x) { return x.categoria === C[cur].k; }).length;
      $('.rl-n', box).textContent = k ? k + ' registro' + (k > 1 ? 's' : '') + ' de ' + C[cur].k.toLowerCase() + ' en el cuaderno' : '';
    }
    /* Roles al azar entre los cinco. Quien responde sale de los que aún no han
       respondido en la ronda (todos responden antes de que alguien repita). */
    function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
    function drawTeam() {
      var all = EXE5.map(function (e, i) { return i; }), done = UI.get('rl-resp', []);
      if (done.length >= all.length) done = [];
      var pool = all.filter(function (i) { return done.indexOf(i) < 0; });
      var last = (UI.get('rl-team', null) || [])[0];
      if (pool.length > 1) pool = pool.filter(function (i) { return i !== last; });
      var resp = pool[Math.floor(Math.random() * pool.length)];
      var rest = shuffle(all.filter(function (i) { return i !== resp; }));
      done.push(resp); UI.set('rl-resp', done);
      var t = [resp, rest[0], rest[1]]; UI.set('rl-team', t); return t;
    }
    function team() { var t = UI.get('rl-team', null); return t && t.length === 3 && t.every(function (i) { return EXE5[i]; }) ? t : drawTeam(); }
    function spin() {
      if (spinning) return;
      var u = used(); if (u.length >= C.length) u = [];
      var free = C.map(function (c, i) { return i; }).filter(function (i) { return u.indexOf(i) < 0; });
      var pick = free[Math.floor(Math.random() * free.length)];
      var target = -pick * 60, base = rot - (rot % 360);
      rot = base + 360 * 6 + ((target - base) % 360 + 360) % 360 + (Math.random() * 30 - 15);
      spinning = true; box.classList.add('spinning'); box.classList.remove('has');
      rg.style.transform = 'rotate(' + rot + 'deg)';
      setTimeout(function () {
        spinning = false; box.classList.remove('spinning');
        u.push(pick); UI.set('rl-used', u); cur = pick; UI.set('rl-cur', cur); n++; UI.set('rl-n', n); drawTeam();
        $$('.rl-form textarea', box).forEach(function (t) { t.value = ''; });
        renderUsed(); renderObj(); box.classList.add('pop'); setTimeout(function () { box.classList.remove('pop'); }, 900);
      }, 4300);
    }
    $('.rl-spin', box).addEventListener('click', spin);
    box.addEventListener('click', function (e) {
      if (e.target.closest('.rl-reset')) { UI.set('rl-used', []); renderUsed(); NB.toast('Ciclo de categorías reiniciado'); }
    });
    $('.rl-save button', box).addEventListener('click', function () {
      if (cur < 0) { NB.toast('Primero giremos la ruleta'); return; }
      var v = { tipo: 'Objeción', categoria: C[cur].k, objecion: C[cur].q.replace(/[«»]/g, '') };
      $$('.rl-form textarea', box).forEach(function (t) { v[t.dataset.f] = t.value.trim(); });
      if (!v.causa && !v.argumento && !v.estrategia && !v.evitar) { NB.toast('Registra al menos un aporte del equipo'); return; }
      NB.add('negociacion', v); NB.toast('Guardado en Argumentación y negociación');
      $$('.rl-form textarea', box).forEach(function (t) { t.value = ''; });
      renderObj();
    });
    /* Giro o sorteo hecho por otro participante (nube.js) */
    document.addEventListener('ws01:ui', function (e) {
      var k = e.detail.k; if (k.indexOf('rl-') !== 0 || spinning) return;
      cur = UI.get('rl-cur', -1); n = UI.get('rl-n', 0);
      if (k === 'rl-cur' && cur > -1) { rot = -cur * 60; rg.style.transform = 'rotate(' + rot + 'deg)'; }
      renderUsed(); renderObj();
    });
    if (cur > -1) rot = -cur * 60;
    rg.style.transition = 'none'; rg.style.transform = 'rotate(' + rot + 'deg)';
    requestAnimationFrame(function () { rg.style.transition = ''; });
    renderUsed(); renderObj();
  })();

  /* =====================================================================
     24 · CENTRO DE SIMULACIÓN COMERCIAL
     Solo información pública de las fichas del vendedor.
     ===================================================================== */
  (function () {
    var sl = $('#din-cliente'); if (!sl) return;
    var CASES = [
      { sn: 'Ampliación agroexportadora', t: 'Ampliación de un complejo agroexportador', s: 'Crecer sin detener la operación', amt: '$4.5 MM', int: 'Gerente de Operaciones', img: 'img/fotos/agro-aerea.jpg',
        ctx: 'Agroexportadora de arándanos y uvas con refrigeración industrial instalada. Proyecta aumentar su producción en 45 %, cuenta con un layout preliminar y debe iniciar campaña en ocho meses. Solicita una propuesta integral de ampliación.',
        req: '«Necesitamos una propuesta llave en mano para ampliar nuestra planta. Ya tenemos un layout y queremos conocer el costo y el plazo de ejecución.»' },
      { sn: 'Centro logístico multitemperatura', t: 'Nuevo centro logístico multitemperatura', s: 'Una inversión que depende del modelo de negocio', amt: '$8 MM', int: 'Gerente de Desarrollo de Negocios', img: 'img/fotos/centro-logistico.jpg',
        ctx: 'Operador de logística seca que evalúa ingresar al negocio de frío. Dispone de un terreno de 12,000 m² y busca una propuesta integral de arquitectura, refrigeración, panelería, obras civiles, estructuras e instalaciones complementarias.',
        req: '«Estamos evaluando una inversión importante en almacenamiento de frío. Necesitamos que nos presenten una propuesta competitiva para llevarla a nuestros inversionistas.»' },
      { sn: 'Modernización industrial', t: 'Modernización de una planta industrial en operación', s: 'El precio de mantener la operación actual', amt: '$2.8 MM', int: 'Jefe de Mantenimiento', img: 'img/fotos/industria.jpg',
        ctx: 'Industria de alimentos con una instalación de refrigeración de unos 15 años y operación 24/7. Solicita cotizar el reemplazo de equipos existentes y compararlo con la propuesta de su proveedor habitual.',
        req: '«Nuestros equipos ya tienen varios años de operación. Tenemos una propuesta de nuestro proveedor habitual y queremos conocer qué alternativa nos pueden ofrecer.»' }
    ];
    CASES.forEach(function (c) { if (c.img) PRE.push(c.img); });
    var EV = [
      { t: 'Recorte de CAPEX', d: 'El cliente informa que el presupuesto disponible se reduce. ¿Cómo sostenemos el valor sin perder la oportunidad?', i: 'dollar' },
      { t: 'Nuevo decisor', d: 'Se incorpora a la conversación alguien con poder de decisión y otras prioridades. ¿Cómo lo integramos?', i: 'users' },
      { t: 'Presión de la competencia', d: 'Un competidor presentó una oferta más baja. ¿Comparamos precio o comparamos alcance y valor?', i: 'alert' },
      { t: 'Cambio de plazo', d: 'La fecha requerida se adelanta. ¿Qué podemos validar y qué no debemos prometer?', i: 'clock' },
      { t: 'Cambio de alcance', d: 'El cliente amplía o reduce lo que necesita durante la reunión. ¿Cómo reordenamos la conversación?', i: 'layers' },
      { t: 'Cambio de modalidad de contratación', d: 'El cliente evalúa contratar por especialidades en lugar de una solución integral. ¿Cómo respondemos?', i: 'shuffle' }
    ];
    var ci = UI.get('sm-case', 0), roles = UI.get('sm-roles', {}), evs = UI.get('sm-ev', {}), s2 = UI.get('sm-s2', {});
    /* Rotación: quién ya participó como vendedor (se reinicia cuando participan los cinco) */
    var done = UI.get('sm-done', null);
    if (!done) { done = {}; Object.keys(roles).forEach(function (k) { if (roles[k] && roles[k].v) done[roles[k].v] = +k; }); }
    function R() { return roles[ci] || null; }
    function phH(name, cls) { var e = exe(name); return e ? '<img class="' + (cls || '') + '" src="' + e.f + '" alt="">' : '<svg class="i"><use href="#i-user"/></svg>'; }
    function sellers() { var o = {}; Object.keys(roles).forEach(function (k) { if (roles[k] && roles[k].v) o[roles[k].v] = +k; }); return o; }
    function render() {
      var c = CASES[ci], r = R();
      $('#sm-cases').innerHTML = CASES.map(function (x, i) { return '<button class="' + (i === ci ? 'on' : '') + '" data-c="' + i + '"><b>' + String(i + 1).padStart(2, '0') + '</b><span>' + esc(x.sn) + '</span><em>' + x.amt + '</em>' + (roles[i] && roles[i].v ? '<i>' + ico('check') + '</i>' : '') + '</button>'; }).join('');
      $$('.sm-kk', sl).forEach(function (e) { e.textContent = 'Caso ' + String(ci + 1).padStart(2, '0') + ' · ' + c.s; });
      $$('.sm-ct', sl).forEach(function (e) { e.textContent = c.t; });
      $('.sm-ph', sl).style.backgroundImage = 'linear-gradient(180deg,rgba(6,26,58,0) 30%,rgba(6,26,58,.85)),url(' + c.img + ')';
      $('.sm-ctx', sl).textContent = c.ctx;
      $('.sm-req p', sl).textContent = c.req;
      $('.sm-int', sl).innerHTML = ico('user') + 'Interlocutor: <b>' + esc(c.int) + '</b>';
      $('.sm-amt', sl).innerHTML = ico('dollar') + 'Inversión referencial: <b>' + c.amt + '</b>';
      [['v', 'v'], ['c', 'c'], ['o', 'o']].forEach(function (p) {
        var box = $('.sr[data-r="' + p[0] + '"]', sl), n = r && r[p[1]];
        $('.sr-ph', box).innerHTML = n ? phH(n) : '<span>?</span>';
        $('b', box).textContent = n ? exe(n).c : 'Por sortear';
        box.classList.toggle('set', !!n);
      });
      var sv = done;
      $('.sm-rot-l', sl).innerHTML = EXE5.map(function (e) { var k = sv[e.n]; return '<span class="' + (k !== undefined ? 'ok' : '') + '"><img src="' + e.f + '" alt="">' + e.c + '<em>' + (k !== undefined ? 'Caso ' + String(k + 1).padStart(2, '0') : 'Pendiente') + '</em></span>'; }).join('');
      /* Sala */
      $('.room-bg', sl).style.backgroundImage = 'url(' + c.img + ')';
      $('.room-quote p', sl).textContent = c.req;
      $('.rq-who', sl).textContent = c.int;
      $('.s-v .seat-ph', sl).innerHTML = r && r.v ? phH(r.v) : '<svg class="i"><use href="#i-user"/></svg>';
      $('.s-v b', sl).textContent = r && r.v ? exe(r.v).n : 'Por sortear';
      $('.s-int', sl).textContent = c.int + (r && r.c ? ' · ' + exe(r.c).c : '');
      $('.s-o b', sl).textContent = r && r.o ? exe(r.o).c : '—';
      var two = s2[ci] || '';
      $('.s2-sel', sl).value = two; $('.s-c2', sl).classList.toggle('on', !!two);
      $('.sm-room', sl).classList.toggle('two', !!two);
      /* Eventos */
      var used = evs[ci] || [];
      $('.ev-list', sl).innerHTML = EV.map(function (e, i) { return '<button class="' + (used.indexOf(i) > -1 ? 'u' : '') + '" data-e="' + i + '">' + ico(e.i) + esc(e.t) + '</button>'; }).join('');
      /* Feedback */
      $('.fb-title', sl).textContent = 'Caso ' + String(ci + 1).padStart(2, '0') + ' · ' + c.t;
      $('.fb-meta', sl).innerHTML = r && r.v ? ico('user') + 'Vendedor: <b>' + exe(r.v).n + '</b>' : 'Roles por sortear';
      renderFb();
    }
    function fbList() { return NB.list('roleplay').filter(function (x) { return x.caso === NB.CASOS[ci] && (x.comentario || x.necesidad || x.preguntas); }); }
    function fbText(x) { return x.comentario || [x.necesidad, x.stakeholders, x.complementarias, x.riesgos, x.estrategia, x.siguiente, x.preguntas].filter(Boolean).join('\n'); }
    function renderFb() {
      var L = fbList().slice().reverse(), n = L.length;
      $('.fb-n', sl).textContent = n ? n + ' comentario' + (n > 1 ? 's' : '') : '';
      $('.fb-list', sl).innerHTML = n ? L.map(function (x) {
        var e = exe(x.vendedor), t = new Date(x.ts);
        return '<article class="fbc" data-id="' + x.id + '"><p>' + esc(fbText(x)) + '</p><div class="fbc-f"><small>' + (e ? 'Ronda de ' + esc(e.c) + ' · ' : '') + String(t.getHours()).padStart(2, '0') + ':' + String(t.getMinutes()).padStart(2, '0') + '</small>' +
          '<div class="kc-a"><button data-a="e" title="Editar">' + ico('edit') + '</button><button data-a="d" title="Eliminar">' + ico('trash') + '</button></div></div></article>';
      }).join('') : '<div class="fb-empty">' + ico('chat') + '<span>Los comentarios del equipo aparecerán aquí.</span></div>';
    }
    function addFb() {
      var ta = $('.fb-txt', sl), v = ta.value.trim(); if (!v) { NB.toast('Escribe un comentario'); ta.focus(); return; }
      var r = R(); NB.add('roleplay', { caso: NB.CASOS[ci], vendedor: r && r.v || '', evento: sl.dataset.ev || '', comentario: v });
      ta.value = ''; ta.focus();
    }
    $('.fb-txt', sl).addEventListener('keydown', function (e) { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); addFb(); } });
    function shuffle() {
      var curV = R() && R().v;
      var pool = EXE5.map(function (e) { return e.n; });
      var cand = pool.filter(function (n) { return done[n] === undefined && n !== curV; });
      if (!cand.length) { done = {}; cand = pool.filter(function (n) { return n !== curV; }); }
      var v = cand[Math.floor(Math.random() * cand.length)], rest = pool.filter(function (n) { return n !== v; });
      rest.sort(function () { return Math.random() - .5; });
      var box = $('.sm-roles', sl), t = 0; box.classList.add('rolling');
      var iv = setInterval(function () {
        var tmp = pool.slice().sort(function () { return Math.random() - .5; });
        $$('.sr', box).forEach(function (s, i) { $('b', s).textContent = exe(tmp[i]).c; $('.sr-ph', s).innerHTML = phH(tmp[i]); });
        if (++t > 12) {
          clearInterval(iv); box.classList.remove('rolling');
          roles[ci] = { v: v, c: rest[0], o: rest[1] }; done[v] = ci; UI.set('sm-roles', roles); UI.set('sm-done', done); render();
          box.classList.add('settle'); setTimeout(function () { box.classList.remove('settle'); }, 900);
        }
      }, 90);
    }
    function showEvent(i) {
      var e = EV[i], u = evs[ci] || []; if (u.indexOf(i) < 0) u.push(i); evs[ci] = u; UI.set('sm-ev', evs);
      var b = $('.sm-ev', sl); b.classList.remove('show'); void b.offsetWidth; b.classList.add('show');
      $('.ev-t', sl).textContent = e.t; $('.ev-d', sl).textContent = e.d;
      $('.ev-ic', sl).innerHTML = ico(e.i);
      sl.dataset.ev = e.t; render();
    }
    function randomEvent() {
      var u = evs[ci] || [], free = EV.map(function (e, i) { return i; }).filter(function (i) { return u.indexOf(i) < 0; });
      if (!free.length) { evs[ci] = []; free = EV.map(function (e, i) { return i; }); }
      showEvent(free[Math.floor(Math.random() * free.length)]);
    }
    sl.addEventListener('click', function (e) {
      var c = e.target.closest('#sm-cases [data-c]'); if (c) { ci = +c.dataset.c; UI.set('sm-case', ci); sl.dataset.ev = ''; $('.sm-ev', sl).classList.remove('show'); render(); return; }
      if (e.target.closest('.sm-shuffle')) { shuffle(); return; }
      if (e.target.closest('.ev-btn') || e.target.closest('.ev-again')) { randomEvent(); return; }
      var ev = e.target.closest('.ev-list [data-e]'); if (ev) { showEvent(+ev.dataset.e); return; }
      if (e.target.closest('.fb-addc')) { addFb(); return; }
      var fa = e.target.closest('.fbc [data-a]'), fc = e.target.closest('.fbc');
      if (fa && fc) {
        var id = fc.dataset.id;
        if (fa.dataset.a === 'd') NB.del('roleplay', id);
        else { var x = NB.get('roleplay', id); inlineEdit(fc, fbText(x), null, null, function (v) { NB.update('roleplay', id, { comentario: v }); }); }
      }
    });
    $('.s2-sel', sl).addEventListener('change', function (e) { s2[ci] = e.target.value; UI.set('sm-s2', s2); render(); });
    sl.addEventListener('tabchange', function (e) { if (e.detail !== 2) { $('.sm-ev', sl).classList.remove('show'); } });
    NB.on(function (k) { if (k === 'roleplay') render(); });
    /* Sorteo o evento hecho por otro participante (nube.js) */
    document.addEventListener('ws01:ui', function (e) {
      var k = e.detail.k, v = e.detail.v;
      if (k === 'sm-roles') roles = v || {}; else if (k === 'sm-ev') evs = v || {}; else if (k === 'sm-s2') s2 = v || {}; else if (k === 'sm-done') done = v || {}; else return;
      if (!$('.sm-roles', sl).classList.contains('rolling')) render();
    });
    render();
  })();

  /* =====================================================================
     25 · LA HISTORIA DETRÁS DE NUESTRAS VENTAS
     ===================================================================== */
  (function () {
    var box = $('#hs'); if (!box) return;
    var sel = UI.get('hs-exe', EXE5[0].n), est = 'Ganada';
    var RES = { Ganada: 'g', Perdida: 'l', 'En curso': 'v' }, CH = [['Ganada', 'g'], ['Perdida', 'l'], ['En curso', 'v']];
    if (!exe(sel)) sel = EXE5[0].n;
    function render() {
      var all = NB.list('experiencias');
      $('.hs-ex', box).innerHTML = EXE5.map(function (e) {
        var rs = all.filter(function (r) { return r.ejecutivo === e.n; });
        return '<button class="hx' + (e.n === sel ? ' on' : '') + '" data-e="' + esc(e.n) + '"><span class="hx-ph"><img src="' + e.f + '" alt=""></span><span class="hx-t"><b>' + e.n + '</b><small>' + e.z + '</small></span><span class="hx-c">' +
          ['Ganada', 'Perdida', 'En curso'].map(function (k) { var n = rs.filter(function (r) { return estado(r) === k; }).length; return '<i class="' + RES[k] + (n ? ' on' : '') + '" title="' + k + '">' + n + '</i>'; }).join('') + '</span></button>';
      }).join('');
      $('.hs-name', box).textContent = sel;
      var rs = all.filter(function (r) { return r.ejecutivo === sel; });
      $('.hs-cards', box).innerHTML = rs.length ? rs.slice().reverse().map(function (r) {
        var s = estado(r), c = RES[s];
        var txt = r.contexto || '';
        if (r.dificultad || r.estrategia || r.resultadoTxt || r.aprendizaje) txt = [r.contexto, r.dificultad, r.estrategia, r.resultadoTxt, r.aprendizaje].filter(Boolean).join('\n');
        return '<article class="hc ' + c + '" data-id="' + r.id + '"><span class="hc-r">' + ico(c === 'g' ? 'checkc' : c === 'l' ? 'x' : 'target') + esc(s) + '</span>' +
          '<p class="hc-m">' + esc(txt) + '</p>' +
          '<div class="kc-a"><button data-a="e" title="Editar">' + ico('edit') + '</button><button data-a="d" title="Eliminar">' + ico('trash') + '</button></div></article>';
      }).join('') : '<div class="hs-empty">' + ico('chat') + '<span>Aún no hay registros de ' + esc(exe(sel).c) + '.</span></div>';
      $$('.hs-add .hs-st button', box).forEach(function (b) { b.classList.toggle('on', b.dataset.s === est); });
    }
    function addHs() {
      var ta = $('.hs-txt', box), v = ta.value.trim(); if (!v) { NB.toast('Escribe un comentario'); ta.focus(); return; }
      NB.add('experiencias', { ejecutivo: sel, resultado: est, contexto: v }); ta.value = ''; ta.focus();
    }
    box.addEventListener('click', function (e) {
      var x = e.target.closest('.hx'); if (x) { sel = x.dataset.e; UI.set('hs-exe', sel); render(); return; }
      var sb = e.target.closest('.hs-add .hs-st button'); if (sb) { est = sb.dataset.s; render(); return; }
      if (e.target.closest('.hs-go')) { addHs(); return; }
      var b = e.target.closest('[data-a]'), c = e.target.closest('.hc');
      if (b && c) {
        var id = c.dataset.id;
        if (b.dataset.a === 'd') NB.del('experiencias', id);
        else { var r = NB.get('experiencias', id); inlineEdit(c, $('.hc-m', c).textContent, CH, estado(r), function (v, s) { NB.update('experiencias', id, { resultado: s, contexto: v, dificultad: '', estrategia: '', resultadoTxt: '', aprendizaje: '' }); }); }
      }
    });
    $('.hs-txt', box).addEventListener('keydown', function (e) { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); addHs(); } });
    NB.on(function (k) { if (k === 'experiencias') render(); });
    render();
  })();

  /* =====================================================================
     27 · DEMOSTRACIÓN: enlace configurable y registro de aportes
     ===================================================================== */
  (function () {
    var a = $('#pl-link'), pend = $('#pl-pend'); if (!a) return;
    function url() { return UI.get('pl-url', '') || CONFIG.URL_PLATAFORMA || ''; }
    function sync() {
      var u = url(); a.classList.toggle('off', !u);
      if (u) { a.href = u; pend.textContent = u.replace(/^https?:\/\//, '').replace(/\/$/, ''); } else { a.href = '#'; pend.textContent = 'Enlace por configurar'; }
    }
    a.addEventListener('click', function (e) { if (!url()) { e.preventDefault(); cfg(); } });
    function cfg() {
      NB.confirm({
        title: 'Enlace de la plataforma', msg: 'Pega la dirección de la plataforma comercial. Se guarda en este equipo.', ok: 'Guardar', noIcon: true,
        html: '<input class="cf-in" type="url" placeholder="https://…" value="' + esc(url()) + '">'
      }).then(function (ok) {
        var v = ($('#cf .cf-in') || {}).value; if (!ok) return;
        v = (v || '').trim(); if (v && !/^https?:\/\//i.test(v)) v = 'https://' + v;
        UI.set('pl-url', v); sync(); NB.toast(v ? 'Enlace guardado' : 'Enlace eliminado');
      });
    }
    $('#pl-cfg').addEventListener('click', cfg);
    sync();

    var reg = $('#demo-reg'), type = 'Duda';
    if (!reg) return; /* el panel de aportes ya no forma parte de la presentación */
    function render() {
      var L = NB.list('plataforma');
      $('.dr-n', reg).textContent = L.length;
      $('.dr-list', reg).innerHTML = L.length ? L.slice().reverse().map(function (r) {
        return '<div class="dri" data-id="' + r.id + '"><span class="t ' + (r.tipo === 'Duda' ? 'd' : r.tipo === 'Sugerencia' ? 's' : 'm') + '">' + esc(r.tipo || 'Aporte') + '</span><p>' + esc(r.detalle) + (r.modulo && r.modulo !== 'General' ? '<small>' + esc(r.modulo) + '</small>' : '') + '</p><div class="kc-a"><button data-a="e" title="Editar">' + ico('edit') + '</button><button data-a="d" title="Eliminar">' + ico('trash') + '</button></div></div>';
      }).join('') : '<p class="dr-e">Registremos aquí las dudas y propuestas que surjan en la demostración.</p>';
    }
    function addIt() {
      var t = $('.dr-txt', reg), v = t.value.trim(); if (!v) { t.focus(); return; }
      NB.add('plataforma', { tipo: type, modulo: $('.dr-mod', reg).value, detalle: v }); t.value = ''; t.focus();
    }
    reg.addEventListener('click', function (e) {
      var tb = e.target.closest('.dr-type button'); if (tb) { type = tb.dataset.t; $$('.dr-type button', reg).forEach(function (x) { x.classList.toggle('on', x === tb); }); return; }
      if (e.target.closest('.dr-add')) { addIt(); return; }
      var b = e.target.closest('[data-a]'); if (!b) return;
      var id = b.closest('.dri').dataset.id; if (b.dataset.a === 'e') NB.edit('plataforma', id); else NB.del('plataforma', id);
    });
    $('.dr-txt', reg).addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); addIt(); } });
    NB.on(function (k) { if (k === 'plataforma') render(); });
    render();
  })();

  /* =====================================================================
     29 · RECONOCIMIENTOS 2026 · revelación ceremonial
     ===================================================================== */
  (function () {
    var sl = $('#reconocimientos'); if (!sl || !$('#rcx')) return; /* revelación anterior: ya no forma parte de la presentación */
    var RC = CONFIG.RECONOCIMIENTOS || [], stg = $('#rcx'), cats = $('#rcx-cats');
    var sel = -1, shown = {};
    $('.rcx-team', sl).innerHTML = EXE5.map(function (e) { return '<div><span><img src="' + e.f + '" alt=""></span><b>' + e.c + '</b></div>'; }).join('');
    function renderCats() {
      cats.innerHTML = RC.map(function (r, i) {
        return '<button class="rcm' + (i === sel ? ' on' : '') + (shown[i] ? ' done' : '') + '" data-i="' + i + '"><span class="rcm-m">' + ico('award') + '</span><span class="rcm-t"><small>Reconocimiento ' + String(i + 1).padStart(2, '0') + '</small><b>' + esc(r.categoria || 'Categoría por definir') + '</b></span></button>';
      }).join('');
    }
    function setSel(i) {
      sel = i; sl.classList.toggle('pick', i > -1); sl.classList.remove('rev');
      if (i > -1) {
        var r = RC[i];
        $('.rcx-cn', stg).textContent = 'Reconocimiento ' + String(i + 1).padStart(2, '0');
        $('.rcx-cat', stg).textContent = r.categoria || 'Categoría por definir';
        $('.rcx-name', stg).textContent = r.nombre || 'Por definir';
        $('.rcx-lg p', stg).textContent = r.logro || 'Logro por incorporar';
        $('.rcx-sus', stg).textContent = r.sustento || '';
        $('.rcx-frame .ph', stg).innerHTML = r.foto ? '<img src="' + esc(r.foto) + '" alt="">' : '<svg class="sil" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="36" r="18"/><path d="M14 100c0-22 16-36 36-36s36 14 36 36z"/></svg>';
        var rv = $('.rcx-reveal', stg); rv.classList.remove('in'); void rv.offsetWidth; rv.classList.add('in');
        if (shown[i]) sl.classList.add('rev');
      }
      renderCats();
    }
    function reveal() {
      if (sel < 0) return; shown[sel] = true; sl.classList.add('rev'); renderCats(); burst();
    }
    cats.addEventListener('click', function (e) { var b = e.target.closest('[data-i]'); if (!b) return; var i = +b.dataset.i; if (i === sel && !shown[i]) reveal(); else setSel(i); });
    $('.rcx-frame', stg).addEventListener('click', function () { if (sel > -1 && !shown[sel]) reveal(); });
    sl._next = function () {
      if (sel < 0) { var f = RC.findIndex(function (r, i) { return !shown[i]; }); if (f < 0) return false; setSel(f); return true; }
      if (!shown[sel]) { reveal(); return true; }
      var n = RC.findIndex(function (r, i) { return !shown[i]; }); if (n > -1) { setSel(n); return true; }
      return false;
    };
    sl._prev = function () { if (sel > -1) { setSel(-1); return true; } return false; };
    sl.addEventListener('enter', function () { setSel(-1); });
    renderCats();

    /* Celebración: destellos dorados */
    var cv = $('#rcx-fx'), cx = cv.getContext('2d'), parts = [], raf = null;
    function burst() {
      var t = sl.classList; t.remove('flash'); void sl.offsetWidth; t.add('flash');
      for (var i = 0; i < 170; i++) {
        var a = Math.random() * Math.PI * 2, s = 6 + Math.random() * 14;
        parts.push({ x: 360, y: 520, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 6, r: 3 + Math.random() * 6, l: 1, rot: Math.random() * 6, vr: (Math.random() - .5) * .3, c: ['#F3DDA6', '#D9B26B', '#FFF4D6', '#A8843F'][i % 4], q: Math.random() < .5 });
      }
      if (!raf) loop();
    }
    function loop() {
      cx.clearRect(0, 0, 1920, 1080);
      parts = parts.filter(function (p) { return p.l > 0; });
      parts.forEach(function (p) {
        p.x += p.vx; p.y += p.vy; p.vy += .32; p.vx *= .985; p.l -= .008; p.rot += p.vr;
        cx.save(); cx.globalAlpha = Math.max(p.l, 0); cx.translate(p.x, p.y); cx.rotate(p.rot); cx.fillStyle = p.c;
        if (p.q) cx.fillRect(-p.r, -p.r / 2, p.r * 2, p.r); else { cx.beginPath(); cx.arc(0, 0, p.r / 1.6, 0, 7); cx.fill(); }
        cx.restore();
      });
      raf = parts.length ? requestAnimationFrame(loop) : null;
      if (!raf) cx.clearRect(0, 0, 1920, 1080);
    }
  })();
})();
