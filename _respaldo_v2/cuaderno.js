/* =========================================================================
   CUADERNO COMERCIAL WS01
   Registro transversal de aportes: secciones, editor de registros,
   guardado automático (localStorage), exportación a Excel (.xlsx con
   pestañas), respaldo / importación JSON y migración de tableros previos.
   API pública: window.NB
   ========================================================================= */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function ico(n) { return '<svg class="i"><use href="#i-' + n + '"/></svg>'; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  var KEY = 'ws01-cuaderno-v2', UIKEY = 'ws01-ui-v2';
  var EXE = ['Víctor Ramírez', 'Jhon Rojas', 'Hugo Escobar'];
  var SECTORES = ['Refrigeración industrial', 'Agroexportación', 'Centros logísticos', 'Cárnicos y avícolas', 'Lácteos y bebidas', 'Otras industrias'];
  var GRUPOS = ['Datos generales', 'Alcances de Friopacking', 'Expectativas de marcas', 'Producto', 'Túneles de enfriamiento', 'Carga térmica', 'Arquitectura e instalación'];
  var CASOS = ['Caso 01 · Ampliación agroexportadora', 'Caso 02 · Centro logístico multitemperatura', 'Caso 03 · Modernización industrial'];
  var MODULOS = ['General', 'Inicio', 'Mi gestión', 'Leads y visitas', 'Oportunidades', 'Revisión semanal', 'Carga laboral'];

  /* ---------------------------------------------------------------------
     SECCIONES Y CAMPOS
     t: text · area · select · seg (opción única) · multi · date
     --------------------------------------------------------------------- */
  var S = [
    { k: 'flujo', t: 'Revisión del flujo comercial', d: 'Aportes del tablero: mantener, modificar y aclarar.', f: [
      { k: 'tipo', l: 'Tipo de aporte', t: 'seg', o: ['Mantener', 'Modificar', 'Aclarar'], req: 1 },
      { k: 'ruta', l: 'Ruta', t: 'seg', o: ['Ruta A', 'Ruta B', 'Ruta C', 'General'] },
      { k: 'etapa', l: 'Etapa del flujo', t: 'text', ph: 'Ej.: admisión de Arquitectura' },
      { k: 'situacion', l: 'Situación identificada', t: 'area', main: 1, req: 1 },
      { k: 'propuesta', l: 'Propuesta del equipo', t: 'area' },
      { k: 'obs', l: 'Observaciones', t: 'area' }] },
    { k: 'matriz', t: 'Matriz de conversión', d: 'Información comercial para solicitar la conversión del lead a oportunidad.', f: [
      { k: 'grupo', l: 'Grupo', t: 'select', o: GRUPOS, req: 1 },
      { k: 'campo', l: 'Campo', t: 'text', main: 1, req: 1 },
      { k: 'ejemplo', l: 'Referencia / ejemplo', t: 'text' },
      { k: 'clasif', l: 'Clasificación', t: 'seg', o: ['Base común', 'Según aplique', 'Después de convertir', 'Eliminar'] },
      { k: 'obs', l: 'Observaciones', t: 'area' }] },
    { k: 'acuerdos', t: 'Acuerdos WS01', d: 'Acuerdos internos de Comercial que aplicamos desde ya.', f: [
      { k: 'tema', l: 'Tema', t: 'text', ph: 'Ruta, etapa o asunto' },
      { k: 'texto', l: 'Acuerdo', t: 'area', main: 1, req: 1 },
      { k: 'responsable', l: 'Responsable', t: 'text' },
      { k: 'accion', l: 'Siguiente acción', t: 'text' }] },
    { k: 'ws02', t: 'Pendientes WS02', d: 'Puntos de integración interáreas para el WS02.', f: [
      { k: 'tema', l: 'Tema', t: 'text', ph: 'Ruta, etapa o asunto' },
      { k: 'texto', l: 'Pendiente', t: 'area', main: 1, req: 1 },
      { k: 'responsable', l: 'Responsable', t: 'text' },
      { k: 'accion', l: 'Siguiente acción', t: 'text' }] },
    { k: 'dan', t: 'DAN: mapa de decisión', d: 'Stakeholders, roles de decisión, poder e interés.', f: [
      { k: 'interlocutor', l: 'Interlocutor', t: 'text', main: 1, req: 1 },
      { k: 'roles', l: 'Roles DAN', t: 'multi', o: ['Dinero', 'Autoridad', 'Necesidad'] },
      { k: 'poder', l: 'Poder', t: 'seg', o: ['Alto', 'Bajo'] },
      { k: 'interes', l: 'Interés', t: 'seg', o: ['Alto', 'Bajo'] },
      { k: 'motivacion', l: 'Motivación', t: 'area' },
      { k: 'conocido', l: 'Información conocida', t: 'area' },
      { k: 'pendiente', l: 'Información pendiente', t: 'area' },
      { k: 'accion', l: 'Acción comercial', t: 'area' }] },
    { k: 'estrategias', t: 'Estrategias de acercamiento', d: 'Lo que nos ha funcionado para llegar al verdadero decisor.', f: [
      { k: 'estrategia', l: 'Estrategia', t: 'area', main: 1, req: 1 },
      { k: 'decisor', l: 'Decisor al que nos acerca', t: 'text' },
      { k: 'aporte', l: 'Aporta', t: 'select', o: EXE.concat(['Misael Estrada', 'Valeria Rodríguez', 'Equipo']) }] },
    { k: 'spin', t: 'SPIN: banco de preguntas', d: 'Preguntas del equipo por sector y tipo.', f: [
      { k: 'sector', l: 'Sector', t: 'select', o: SECTORES },
      { k: 'tipo', l: 'Tipo', t: 'seg', o: ['Situación', 'Problema', 'Implicación', 'Necesidad de solución'] },
      { k: 'pregunta', l: 'Pregunta', t: 'area', main: 1, req: 1 },
      { k: 'proposito', l: 'Propósito', t: 'text' }] },
    { k: 'negociacion', t: 'Argumentación y negociación', d: 'Objeciones, argumentos y estrategias del equipo.', f: [
      { k: 'tipo', l: 'Tipo', t: 'seg', o: ['Objeción', 'Argumento'] },
      { k: 'categoria', l: 'Categoría', t: 'select', o: ['Precio', 'Inversión', 'Confianza', 'Plazos', 'Descuento', 'Información', 'Otra'] },
      { k: 'objecion', l: 'Objeción o situación', t: 'area', main: 1, req: 1 },
      { k: 'causa', l: 'Posible causa', t: 'area' },
      { k: 'argumento', l: 'Argumento comercial', t: 'area' },
      { k: 'estrategia', l: 'Estrategia de negociación', t: 'area' },
      { k: 'evitar', l: 'Qué debemos evitar', t: 'area' }] },
    { k: 'roleplay', t: 'Aprendizajes del role play', d: 'Feedback de cada ronda de la simulación frente al cliente.', f: [
      { k: 'caso', l: 'Caso', t: 'select', o: CASOS },
      { k: 'vendedor', l: 'Vendedor', t: 'select', o: EXE },
      { k: 'evento', l: 'Evento inesperado', t: 'text' },
      { k: 'necesidad', l: 'Necesidad real descubierta', t: 'area', main: 1 },
      { k: 'stakeholders', l: 'Stakeholders y decisores', t: 'area' },
      { k: 'complementarias', l: 'Oportunidades complementarias', t: 'area' },
      { k: 'riesgos', l: 'Riesgos y barreras', t: 'area' },
      { k: 'estrategia', l: 'Estrategia comercial', t: 'area' },
      { k: 'siguiente', l: 'Siguiente acción', t: 'area' },
      { k: 'preguntas', l: 'Preguntas efectivas y buenas prácticas', t: 'area' }] },
    { k: 'experiencias', t: 'Experiencias comerciales', d: 'Ventas ganadas, perdidas o vigentes y sus aprendizajes.', f: [
      { k: 'ejecutivo', l: 'Ejecutivo', t: 'select', o: EXE, req: 1 },
      { k: 'resultado', l: 'Experiencia', t: 'seg', o: ['Ganada', 'Perdida', 'Vigente'], req: 1 },
      { k: 'contexto', l: 'Contexto de la oportunidad', t: 'area', main: 1, req: 1 },
      { k: 'dificultad', l: 'Dificultad comercial', t: 'area' },
      { k: 'estrategia', l: 'Estrategia utilizada', t: 'area' },
      { k: 'resultadoTxt', l: 'Resultado', t: 'area' },
      { k: 'aprendizaje', l: 'Aprendizaje aplicable al equipo', t: 'area' }] },
    { k: 'plataforma', t: 'Sugerencias de plataforma', d: 'Dudas, sugerencias y oportunidades de mejora de la demostración.', f: [
      { k: 'tipo', l: 'Tipo', t: 'seg', o: ['Duda', 'Sugerencia', 'Oportunidad de mejora'] },
      { k: 'modulo', l: 'Módulo', t: 'select', o: MODULOS },
      { k: 'detalle', l: 'Detalle', t: 'area', main: 1, req: 1 },
      { k: 'responsable', l: 'Responsable de seguimiento', t: 'text' }] },
    { k: 'feedback', t: 'Feedback y compromisos', d: 'Mantener, mejorar y comprometernos: individual y colectivo.', f: [
      { k: 'eje', l: 'Eje', t: 'seg', o: ['Mantener', 'Mejorar', 'Comprometernos'], req: 1 },
      { k: 'alcance', l: 'Alcance', t: 'seg', o: ['Individual', 'Colectivo'] },
      { k: 'aporte', l: 'Aporte', t: 'area', main: 1, req: 1 },
      { k: 'accion', l: 'Acción', t: 'text' },
      { k: 'responsable', l: 'Responsable', t: 'text' },
      { k: 'fecha', l: 'Fecha objetivo', t: 'date' }] }
  ];
  var SK = {}; S.forEach(function (s, i) { s.n = i + 1; SK[s.k] = s; });

  /* ---------------------------------------------------------------------
     ALMACENAMIENTO
     --------------------------------------------------------------------- */
  function load(k, def) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? def : v; } catch (e) { return def; } }
  function persist(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { toast('No se pudo guardar localmente: exporta un respaldo.'); return false; } }
  var st = load(KEY, null) || { v: 2, sec: {}, flags: {} };
  st.sec = st.sec || {}; st.flags = st.flags || {};
  S.forEach(function (s) { if (!Array.isArray(st.sec[s.k])) st.sec[s.k] = []; });
  var ui = load(UIKEY, {}) || {};
  function save() { st.updated = new Date().toISOString(); persist(KEY, st); }
  function uid() { return 'r' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }

  var subs = [];
  function emit(k) { subs.forEach(function (fn) { try { fn(k); } catch (e) { console.error(e); } }); badge(); if (isOpen()) renderPanel(); }
  function list(k) { return st.sec[k] || []; }
  function get(k, id) { return list(k).filter(function (r) { return r.id === id; })[0] || null; }
  function add(k, rec, silent) {
    var r = Object.assign({ id: uid(), ts: new Date().toISOString() }, rec || {});
    st.sec[k].push(r); save(); if (!silent) emit(k); return r;
  }
  function update(k, id, patch, silent) {
    var r = get(k, id); if (!r) return null;
    Object.assign(r, patch, { mod: new Date().toISOString() }); save(); if (!silent) emit(k); return r;
  }
  function remove(k, id) { st.sec[k] = list(k).filter(function (r) { return r.id !== id; }); save(); emit(k); }
  function move(k, id, toK, map) {
    var r = get(k, id); if (!r) return null;
    var n = Object.assign({}, map ? map(r) : r); delete n.id; delete n.ts;
    st.sec[k] = list(k).filter(function (x) { return x.id !== id; });
    var out = add(toK, n, true); save(); emit(k); emit(toK); return out;
  }
  function total() { return S.reduce(function (a, s) { return a + list(s.k).length; }, 0); }

  /* UI: selecciones y estados de las dinámicas */
  var UI = {
    get: function (k, d) { return ui[k] === undefined ? d : ui[k]; },
    set: function (k, v) { ui[k] = v; persist(UIKEY, ui); }
  };

  /* ---------------------------------------------------------------------
     MIGRACIÓN DE TABLEROS DE LA VERSIÓN ANTERIOR (una sola vez)
     --------------------------------------------------------------------- */
  (function migrate() {
    if (st.flags.migrated) return;
    var n = 0;
    function txt(a) { return (a || []).filter(function (t) { return t && String(t).trim(); }); }
    var fc09 = load('ws01-fc09', null);
    if (fc09) [['mantener', 'Mantener'], ['modificar', 'Modificar'], ['aclarar', 'Aclarar']].forEach(function (p) {
      txt(fc09[p[0]]).forEach(function (t) { add('flujo', { tipo: p[1], situacion: t }, true); n++; });
    });
    var fc10 = load('ws01-fc10', null);
    if (fc10) {
      txt(fc10.acuerdos).forEach(function (t) { add('acuerdos', { texto: t }, true); n++; });
      txt(fc10.ws02).forEach(function (t) { add('ws02', { texto: t }, true); n++; });
    }
    var fb = load('ws01-feedback', null);
    if (fb) [['mantener', 'Mantener'], ['mejorar', 'Mejorar'], ['comprometemos', 'Comprometernos']].forEach(function (p) {
      txt(fb[p[0]]).forEach(function (t) { add('feedback', { eje: p[1], aporte: t }, true); n++; });
    });
    var vc14 = load('ws01-vc14', null);
    if (vc14) txt(vc14.practicas).forEach(function (t) { add('roleplay', { preguntas: t }, true); n++; });
    var sec = { agro: 'Agroexportación', log: 'Centros logísticos', car: 'Cárnicos y avícolas', lac: 'Lácteos y bebidas', otr: 'Otras industrias' };
    Object.keys(sec).forEach(function (k) {
      var v = localStorage.getItem('ws01-ed-vc06-' + k);
      if (v && v.trim()) { add('spin', { sector: sec[k], pregunta: v.trim() }, true); n++; }
    });
    var ex = { vr: 'Víctor Ramírez', jr: 'Jhon Rojas', he: 'Hugo Escobar' }, rs = { g: 'Ganada', p: 'Perdida', v: 'Vigente' };
    Object.keys(ex).forEach(function (e) {
      Object.keys(rs).forEach(function (r) {
        var v = localStorage.getItem('ws01-ed-vc12-' + e + '-' + r);
        if (v && v.trim()) { add('experiencias', { ejecutivo: ex[e], resultado: rs[r], contexto: v.trim() }, true); n++; }
      });
    });
    st.flags.migrated = true; save();
    if (n) setTimeout(function () { toast(n + ' aportes previos se incorporaron al cuaderno.'); }, 1200);
  })();

  /* ---------------------------------------------------------------------
     AVISOS
     --------------------------------------------------------------------- */
  var tt;
  function toast(m) {
    var t = $('#toast'); if (!t) return;
    t.textContent = m; t.classList.add('on');
    clearTimeout(tt); tt = setTimeout(function () { t.classList.remove('on'); }, 2600);
  }

  /* ---------------------------------------------------------------------
     CONFIRMACIÓN
     --------------------------------------------------------------------- */
  var cf = $('#cf'), cfRes = null;
  function confirmDlg(o) {
    return new Promise(function (res) {
      cfRes = res;
      $('.cf-t', cf).textContent = o.title || '¿Confirmar?';
      $('.cf-m', cf).textContent = o.msg || '';
      $('.cf-body', cf).innerHTML = o.html || '';
      $('.cf-yes', cf).textContent = o.ok || 'Confirmar';
      $('.cf-no', cf).style.display = o.noCancel ? 'none' : '';
      cf.classList.toggle('danger', !!o.danger);
      cf.classList.toggle('wide', !!o.wide);
      cf.classList.toggle('noico', !!o.noIcon);
      cf.classList.add('open');
      if (o.onOpen) o.onOpen($('.cf-body', cf), closeCf);
      setTimeout(function () { var i = $('.cf-body input', cf); (i || $('.cf-yes', cf)).focus(); }, 60);
    });
  }
  function closeCf(v) { cf.classList.remove('open'); var r = cfRes; cfRes = null; if (r) r(v); }
  $('.cf-yes', cf).addEventListener('click', function () { closeCf(true); });
  $('.cf-no', cf).addEventListener('click', function () { closeCf(false); });
  cf.addEventListener('mousedown', function (e) { if (e.target === cf) closeCf(false); });

  /* ---------------------------------------------------------------------
     EDITOR DE REGISTROS
     --------------------------------------------------------------------- */
  var ed = $('#ed'), edF = $('.ed-f', ed), edCtx = null;
  function fieldHtml(f, v) {
    var id = 'f-' + f.k, h = '<div class="fld ' + f.t + (f.t === 'area' ? ' w' : '') + '" data-k="' + f.k + '"><label for="' + id + '">' + esc(f.l) + (f.req ? ' <i>*</i>' : '') + '</label>';
    v = v == null ? '' : v;
    if (f.t === 'text') h += '<input id="' + id + '" value="' + esc(v) + '" placeholder="' + esc(f.ph || '') + '">';
    else if (f.t === 'date') h += '<input id="' + id + '" type="date" value="' + esc(v) + '">';
    else if (f.t === 'area') h += '<textarea id="' + id + '" rows="' + (f.main ? 3 : 2) + '" placeholder="' + esc(f.ph || '') + '">' + esc(v) + '</textarea>';
    else if (f.t === 'select') {
      var opts = f.o.slice(); if (v && opts.indexOf(v) < 0) opts.push(v);
      h += '<select id="' + id + '"><option value="">—</option>' + opts.map(function (o) { return '<option' + (o === v ? ' selected' : '') + '>' + esc(o) + '</option>'; }).join('') + '</select>';
    } else if (f.t === 'seg' || f.t === 'multi') {
      var vs = f.t === 'multi' ? (Array.isArray(v) ? v : (v ? [v] : [])) : [v];
      h += '<div class="segs" data-multi="' + (f.t === 'multi' ? 1 : 0) + '">' + f.o.map(function (o) { return '<button type="button" class="' + (vs.indexOf(o) > -1 ? 'on' : '') + '" data-v="' + esc(o) + '">' + esc(o) + '</button>'; }).join('') + '</div>';
    }
    return h + '</div>';
  }
  function readForm() {
    var out = {};
    SK[edCtx.k].f.forEach(function (f) {
      var box = $('.fld[data-k="' + f.k + '"]', edF); if (!box) return;
      if (f.t === 'seg') { var b = $('.segs button.on', box); out[f.k] = b ? b.dataset.v : ''; }
      else if (f.t === 'multi') out[f.k] = $$('.segs button.on', box).map(function (b) { return b.dataset.v; });
      else out[f.k] = ($('input,textarea,select', box).value || '').trim();
    });
    return out;
  }
  function openEditor(k, id, preset, opt) {
    opt = opt || {};
    var s = SK[k], rec = id ? get(k, id) : null, data = Object.assign({}, preset || {}, rec || {});
    edCtx = { k: k, id: id, opt: opt };
    $('.ed-sec', ed).textContent = String(s.n).padStart(2, '0') + ' · ' + s.t;
    $('.ed-t', ed).textContent = opt.title || (rec ? 'Editar registro' : 'Nuevo registro');
    var hide = opt.hide || [];
    edF.innerHTML = s.f.filter(function (f) { return hide.indexOf(f.k) < 0; }).map(function (f) { return fieldHtml(f, data[f.k]); }).join('');
    if (hide.length) edF.dataset.hidden = JSON.stringify(hide.reduce(function (a, h) { a[h] = data[h]; return a; }, {})); else delete edF.dataset.hidden;
    ed.classList.add('open');
    setTimeout(function () {
      var first = $('.fld[data-k="' + (opt.focus || (s.f.filter(function (f) { return f.main; })[0] || s.f[0]).k) + '"] input, .fld[data-k="' + (opt.focus || (s.f.filter(function (f) { return f.main; })[0] || s.f[0]).k) + '"] textarea', edF) || $('input,textarea', edF);
      if (first) first.focus();
    }, 80);
  }
  edF.addEventListener('click', function (e) {
    var b = e.target.closest('.segs button'); if (!b) return;
    var g = b.parentNode;
    if (g.dataset.multi === '1') b.classList.toggle('on');
    else { var was = b.classList.contains('on'); $$('button', g).forEach(function (x) { x.classList.remove('on'); }); if (!was) b.classList.add('on'); }
  });
  function closeEditor() { ed.classList.remove('open'); edCtx = null; }
  function saveEditor() {
    if (!edCtx) return;
    var s = SK[edCtx.k], v = readForm(), miss = [];
    if (edF.dataset.hidden) Object.assign(v, JSON.parse(edF.dataset.hidden));
    s.f.forEach(function (f) {
      var box = $('.fld[data-k="' + f.k + '"]', edF);
      var empty = Array.isArray(v[f.k]) ? !v[f.k].length : !v[f.k];
      if (f.req && empty && box) { miss.push(f.l); box.classList.add('err'); } else if (box) box.classList.remove('err');
    });
    if (miss.length) { toast('Completa: ' + miss.join(', ')); return; }
    var ctx = edCtx, r;
    if (ctx.id) r = update(ctx.k, ctx.id, v); else r = add(ctx.k, v);
    closeEditor();
    toast(ctx.id ? 'Registro actualizado' : 'Registrado en el cuaderno · ' + s.t);
    if (ctx.opt.onSave) ctx.opt.onSave(r);
  }
  $('.ed-s', ed).addEventListener('click', saveEditor);
  $('.ed-c', ed).addEventListener('click', closeEditor);
  $('.ed-x', ed).addEventListener('click', closeEditor);
  ed.addEventListener('mousedown', function (e) { if (e.target === ed) closeEditor(); });

  function askDelete(k, id) {
    var r = get(k, id), s = SK[k]; if (!r) return Promise.resolve(false);
    var main = s.f.filter(function (f) { return f.main; })[0] || s.f[0];
    return confirmDlg({ title: '¿Eliminar este registro?', msg: '«' + summary(r[main.k] || '', 120) + '» se eliminará del cuaderno. Esta acción no se puede deshacer.', ok: 'Eliminar', danger: true })
      .then(function (ok) { if (ok) { remove(k, id); toast('Registro eliminado'); } return ok; });
  }
  function summary(t, n) { t = Array.isArray(t) ? t.join(', ') : String(t || ''); return t.length > n ? t.slice(0, n - 1) + '…' : t; }

  /* ---------------------------------------------------------------------
     PANEL DEL CUADERNO
     --------------------------------------------------------------------- */
  var nb = $('#nb'), cur = UI.get('nb-sec', 'flujo');
  function isOpen() { return nb.classList.contains('open'); }
  function badge() {
    var b = $('#nb-badge'); if (!b) return;
    var t = total(); b.textContent = t; b.classList.toggle('z', !t);
  }
  function recHtml(s, r, i) {
    var main = s.f.filter(function (f) { return f.main; })[0] || s.f[0];
    var tags = s.f.filter(function (f) { return (f.t === 'seg' || f.t === 'multi' || f.t === 'select') && r[f.k] && (!Array.isArray(r[f.k]) || r[f.k].length); })
      .map(function (f) { return '<span class="tg">' + esc(Array.isArray(r[f.k]) ? r[f.k].join(' · ') : r[f.k]) + '</span>'; }).join('');
    var rest = s.f.filter(function (f) { return f !== main && (f.t === 'text' || f.t === 'area' || f.t === 'date') && r[f.k]; })
      .map(function (f) { return '<p><small>' + esc(f.l) + '</small>' + esc(f.t === 'date' ? fmtDate(r[f.k]) : r[f.k]) + '</p>'; }).join('');
    return '<article class="nr" data-id="' + r.id + '"><span class="nr-n">' + String(i + 1).padStart(2, '0') + '</span><div class="nr-b">' +
      (tags ? '<div class="nr-tags">' + tags + '</div>' : '') + '<h5>' + esc(summary(r[main.k] || '(sin texto)', 400)) + '</h5>' + rest + '</div>' +
      '<div class="nr-a"><button data-a="edit" title="Editar">' + ico('edit') + '</button><button data-a="del" title="Eliminar">' + ico('trash') + '</button></div></article>';
  }
  function renderPanel() {
    var nav = $('.nb-nav', nb);
    nav.innerHTML = S.map(function (s) {
      var c = list(s.k).length;
      return '<button class="' + (s.k === cur ? 'on' : '') + '" data-s="' + s.k + '"><span>' + String(s.n).padStart(2, '0') + '</span><b>' + esc(s.t) + '</b><em class="' + (c ? '' : 'z') + '">' + c + '</em></button>';
    }).join('');
    var s = SK[cur], rs = list(cur);
    $('.nb-st', nb).textContent = s.t;
    $('.nb-sd', nb).textContent = s.d;
    $('.nb-total', nb).textContent = total() + ' aportes';
    $('.nb-list', nb).innerHTML = rs.length ? rs.map(function (r, i) { return recHtml(s, r, i); }).join('') :
      '<div class="nb-empty">' + ico('book') + '<b>Sin registros todavía</b><span>Los aportes de las dinámicas llegan aquí automáticamente. También puedes agregarlos manualmente.</span></div>';
  }
  function openPanel(k) {
    if (k && SK[k]) cur = k;
    renderPanel(); nb.classList.add('open');
  }
  function closePanel() { nb.classList.remove('open'); }
  $('.nb-nav', nb).addEventListener('click', function (e) {
    var b = e.target.closest('[data-s]'); if (!b) return;
    cur = b.dataset.s; UI.set('nb-sec', cur); renderPanel();
  });
  $('.nb-list', nb).addEventListener('click', function (e) {
    var b = e.target.closest('[data-a]'); if (!b) return;
    var id = b.closest('.nr').dataset.id;
    if (b.dataset.a === 'edit') openEditor(cur, id); else askDelete(cur, id);
  });
  $('.nb-scrim', nb).addEventListener('click', closePanel);
  nb.addEventListener('click', function (e) {
    var b = e.target.closest('[data-nb]'); if (!b) return;
    var a = b.dataset.nb;
    if (a === 'close') closePanel();
    else if (a === 'add') openEditor(cur, null);
    else if (a === 'xlsx') exportXlsx();
    else if (a === 'xsec') exportXlsx(cur);
    else if (a === 'json') exportJson();
    else if (a === 'import') $('#nb-file').click();
  });

  /* ---------------------------------------------------------------------
     EXPORTACIÓN EXCEL (.xlsx real, sin librerías)
     --------------------------------------------------------------------- */
  var CRC = (function () { var t = [], c; for (var n = 0; n < 256; n++) { c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  function crc32(b) { var c = 0xFFFFFFFF; for (var i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 0xFF] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
  function zip(files) {
    var enc = new TextEncoder(), parts = [], cd = [], off = 0, d = new Date();
    var time = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1), date = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate();
    files.forEach(function (f) {
      var name = enc.encode(f.name), data = enc.encode(f.data), crc = crc32(data);
      var h = new DataView(new ArrayBuffer(30));
      h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(8, 0, true);
      h.setUint16(10, time, true); h.setUint16(12, date, true); h.setUint32(14, crc, true); h.setUint32(18, data.length, true); h.setUint32(22, data.length, true);
      h.setUint16(26, name.length, true); h.setUint16(28, 0, true);
      parts.push(new Uint8Array(h.buffer), name, data);
      var c = new DataView(new ArrayBuffer(46));
      c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true); c.setUint16(10, 0, true);
      c.setUint16(12, time, true); c.setUint16(14, date, true); c.setUint32(16, crc, true); c.setUint32(20, data.length, true); c.setUint32(24, data.length, true);
      c.setUint16(28, name.length, true); c.setUint16(30, 0, true); c.setUint16(32, 0, true); c.setUint16(34, 0, true); c.setUint16(36, 0, true); c.setUint32(38, 0, true); c.setUint32(42, off, true);
      cd.push(new Uint8Array(c.buffer), name);
      off += 30 + name.length + data.length;
    });
    var cdSize = cd.reduce(function (a, p) { return a + p.length; }, 0);
    var e = new DataView(new ArrayBuffer(22));
    e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, cdSize, true); e.setUint32(16, off, true);
    return new Blob(parts.concat(cd, [new Uint8Array(e.buffer)]), { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  }
  function xe(s) { return String(s == null ? '' : s).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function colL(i) { var s = ''; i++; while (i > 0) { var m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = Math.floor((i - 1) / 26); } return s; }
  function sheetXml(rows, widths) {
    var x = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>';
    widths.forEach(function (w, i) { x += '<col min="' + (i + 1) + '" max="' + (i + 1) + '" width="' + w + '" customWidth="1"/>'; });
    x += '</cols><sheetData>';
    rows.forEach(function (r, ri) {
      x += '<row r="' + (ri + 1) + '">';
      r.forEach(function (v, ci) {
        var ref = colL(ci) + (ri + 1), s = ri === 0 ? 1 : 2;
        if (typeof v === 'number') x += '<c r="' + ref + '" s="' + s + '"><v>' + v + '</v></c>';
        else x += '<c r="' + ref + '" t="inlineStr" s="' + s + '"><is><t xml:space="preserve">' + xe(v) + '</t></is></c>';
      });
      x += '</row>';
    });
    return x + '</sheetData></worksheet>';
  }
  function fmtDate(iso) { if (!iso) return ''; var d = new Date(iso.length === 10 ? iso + 'T12:00:00' : iso); if (isNaN(d)) return iso; return d.toLocaleDateString('es-PE', { day: '2-digit', month: '2-digit', year: 'numeric' }) + (iso.length > 10 ? ' ' + d.toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' }) : ''); }
  function sectionRows(s) {
    var head = ['N°'].concat(s.f.map(function (f) { return f.l; }), ['Registrado']);
    var rows = [head];
    list(s.k).forEach(function (r, i) {
      rows.push([i + 1].concat(s.f.map(function (f) { var v = r[f.k]; return Array.isArray(v) ? v.join(', ') : (f.t === 'date' ? fmtDate(v) : (v || '')); }), [fmtDate(r.ts)]));
    });
    return { rows: rows, widths: [6].concat(s.f.map(function (f) { return f.t === 'area' ? 46 : 22; }), [18]) };
  }
  function sheetName(s) { return (String(s.n).padStart(2, '0') + ' ' + s.t).replace(/[\[\]:*?\/\\]/g, ' ').slice(0, 31); }
  function stamp() { var d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function download(blob, name) {
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
  }
  function exportXlsx(only) {
    var secs = only ? [SK[only]] : S, sheets = [];
    if (!only) {
      var res = [['Sección', 'Aportes']];
      S.forEach(function (s) { res.push([sheetName(s), list(s.k).length]); });
      res.push(['Total', total()]); res.push(['Exportado', fmtDate(new Date().toISOString())]);
      sheets.push({ name: 'Resumen', rows: res, widths: [40, 14] });
    }
    secs.forEach(function (s) { var r = sectionRows(s); sheets.push({ name: sheetName(s), rows: r.rows, widths: r.widths }); });
    var files = [
      { name: '[Content_Types].xml', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>' + sheets.map(function (s, i) { return '<Override PartName="/xl/worksheets/sheet' + (i + 1) + '.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>'; }).join('') + '</Types>' },
      { name: '_rels/.rels', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>' },
      { name: 'xl/workbook.xml', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>' + sheets.map(function (s, i) { return '<sheet name="' + xe(s.name) + '" sheetId="' + (i + 1) + '" r:id="rId' + (i + 1) + '"/>'; }).join('') + '</sheets></workbook>' },
      { name: 'xl/_rels/workbook.xml.rels', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' + sheets.map(function (s, i) { return '<Relationship Id="rId' + (i + 1) + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet' + (i + 1) + '.xml"/>'; }).join('') + '<Relationship Id="rId' + (sheets.length + 1) + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>' },
      { name: 'xl/styles.xml', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF0E4DA4"/><bgColor indexed="64"/></patternFill></fill></fills><borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border><border><left/><right/><top/><bottom style="thin"><color rgb="FFDCE5F0"/></bottom><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="3"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf><xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>' }
    ];
    sheets.forEach(function (s, i) { files.push({ name: 'xl/worksheets/sheet' + (i + 1) + '.xml', data: sheetXml(s.rows, s.widths) }); });
    var name = only ? 'WS01_' + SK[only].t.replace(/[^\wáéíóúñÁÉÍÓÚÑ]+/g, '_') + '_' + stamp() + '.xlsx' : 'WS01_Cuaderno_Comercial_' + stamp() + '.xlsx';
    download(zip(files), name);
    toast('Excel generado · ' + name);
  }

  /* ---------------------------------------------------------------------
     RESPALDO E IMPORTACIÓN JSON
     --------------------------------------------------------------------- */
  function exportJson() {
    var data = { app: 'WS01-Cuaderno', v: 2, exported: new Date().toISOString(), cuaderno: st, ui: ui };
    download(new Blob([JSON.stringify(data, null, 1)], { type: 'application/json' }), 'WS01_Cuaderno_Respaldo_' + stamp() + '.json');
    toast('Respaldo JSON descargado');
  }
  $('#nb-file').addEventListener('change', function (e) {
    var f = e.target.files[0]; e.target.value = ''; if (!f) return;
    var rd = new FileReader();
    rd.onload = function () {
      var d; try { d = JSON.parse(rd.result); } catch (x) { toast('El archivo no es un respaldo válido'); return; }
      var src = d && d.cuaderno && d.cuaderno.sec; if (!src) { toast('El archivo no contiene un cuaderno WS01'); return; }
      var n = 0; Object.keys(src).forEach(function (k) { if (SK[k] && Array.isArray(src[k])) n += src[k].length; });
      confirmDlg({ title: 'Importar respaldo', msg: n + ' registros se combinarán con los existentes. Los registros con el mismo identificador se actualizarán.', ok: 'Importar' }).then(function (ok) {
        if (!ok) return;
        Object.keys(src).forEach(function (k) {
          if (!SK[k] || !Array.isArray(src[k])) return;
          src[k].forEach(function (r) {
            if (!r || typeof r !== 'object') return;
            if (!r.id) r.id = uid();
            var i = st.sec[k].findIndex(function (x) { return x.id === r.id; });
            if (i > -1) st.sec[k][i] = r; else st.sec[k].push(r);
          });
        });
        if (d.cuaderno.flags) Object.assign(st.flags, d.cuaderno.flags);
        if (d.ui && typeof d.ui === 'object') { Object.assign(ui, d.ui); persist(UIKEY, ui); }
        save(); S.forEach(function (s) { emit(s.k); }); toast(n + ' registros importados');
      });
    };
    rd.readAsText(f);
  });

  /* ---------------------------------------------------------------------
     TECLADO (lo consulta app.js antes de navegar)
     --------------------------------------------------------------------- */
  function handleKey(e) {
    if (cf.classList.contains('open')) {
      if (e.key === 'Escape') { closeCf(false); e.preventDefault(); }
      else if (e.key === 'Enter' && !e.target.closest('textarea')) { closeCf(true); e.preventDefault(); }
      return true;
    }
    if (ed.classList.contains('open')) {
      if (e.key === 'Escape') { closeEditor(); e.preventDefault(); }
      else if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { saveEditor(); e.preventDefault(); }
      return true;
    }
    if (isOpen()) {
      if (e.key === 'Escape') { closePanel(); e.preventDefault(); return true; }
      var typing = e.target.closest && e.target.closest('input,textarea,select,[contenteditable="true"]');
      if (!typing && (e.key === 'c' || e.key === 'C')) { closePanel(); return true; }
      return true;
    }
    return false;
  }

  badge();
  window.NB = {
    S: S, SK: SK, EXE: EXE, GRUPOS: GRUPOS, CASOS: CASOS,
    list: list, get: get, add: add, update: update, remove: remove, move: move, total: total,
    on: function (fn) { subs.push(fn); }, emit: emit,
    edit: openEditor, del: askDelete, confirm: confirmDlg, toast: toast,
    open: openPanel, close: closePanel, isOpen: isOpen, handleKey: handleKey,
    ui: UI, flags: st.flags, saveFlags: save, esc: esc, ico: ico, summary: summary, fmtDate: fmtDate,
    exportXlsx: exportXlsx, exportJson: exportJson
  };
})();
