/* =========================================================================
   SEGUNDA CORRIDA · BLOQUES 03 – 06
   Se carga ANTES de app.js: crea las vistas de reconocimientos y deja
   listos los espacios editables, compromisos, enlace a la plataforma y
   el modo dorado del bloque 06.
   ========================================================================= */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------------------------------------------------------------------
     CONFIGURACIÓN EDITABLE
     --------------------------------------------------------------------- */
  // PL.03 · enlace a la plataforma comercial (dejar vacío mientras no esté definido)
  var URL_PLATAFORMA = '';

  // RC.02 · un objeto por reconocimiento. Completar categoría, nombre, logro,
  // sustento y fotografía (ruta relativa, p. ej. 'img/reconocimientos/nombre.jpg').
  var RECONOCIMIENTOS = [
    { categoria: '', nombre: '', logro: '', sustento: '', foto: '' },
    { categoria: '', nombre: '', logro: '', sustento: '', foto: '' },
    { categoria: '', nombre: '', logro: '', sustento: '', foto: '' }
  ];

  /* ---------------------------------------------------------------------
     RC.02 · vistas de reconocimiento individual (plantilla reutilizable)
     --------------------------------------------------------------------- */
  var tpl = $('#rc02-tpl'), anchor = $('#rc01');
  if (tpl && anchor) {
    var after = anchor;
    RECONOCIMIENTOS.forEach(function (r, i) {
      var n = String(i + 1).padStart(2, '0');
      var sec = tpl.content.firstElementChild.cloneNode(true);
      sec.id = 'rc02-' + n;
      sec.dataset.code = 'RC.02';
      sec.dataset.title = 'Reconocimiento ' + n + (r.categoria ? ' · ' + r.categoria : '');
      $('[data-f="num"]', sec).textContent = 'Reconocimiento ' + n;
      $('[data-f="cat"]', sec).textContent = r.categoria || 'Categoría por definir';
      $('[data-f="nombre"]', sec).textContent = r.nombre || 'Nombre por definir';
      $('[data-f="logro"]', sec).textContent = r.logro || 'Logro alcanzado por incorporar';
      $('[data-f="sustento"]', sec).textContent = r.sustento || 'Breve sustento del reconocimiento por incorporar.';
      if (r.foto) {
        var ph = $('.ph', sec); ph.innerHTML = '<img src="' + r.foto + '" alt="' + (r.nombre || '') + '">';
      }
      after.insertAdjacentElement('afterend', sec);
      after = sec;
    });
  }

  /* ---------------------------------------------------------------------
     Partículas doradas
     --------------------------------------------------------------------- */
  $$('.rc-dust').forEach(function (d) {
    var h = '';
    for (var i = 0; i < 30; i++) {
      h += '<i style="left:' + (Math.random() * 100).toFixed(2) + '%;top:' + (Math.random() * 100).toFixed(2) + '%;--z:' + (2 + Math.random() * 4).toFixed(1) + 'px;--t:' + (10 + Math.random() * 14).toFixed(1) + 's;--dl:-' + (Math.random() * 20).toFixed(1) + 's"></i>';
    }
    d.innerHTML = h;
  });

  /* ---------------------------------------------------------------------
     Espacios editables con persistencia local ([data-edit="clave"])
     --------------------------------------------------------------------- */
  function get(k) { try { return localStorage.getItem('ws01-ed-' + k); } catch (e) { return null; } }
  function set(k, v) { try { localStorage.setItem('ws01-ed-' + k, v); } catch (e) { } }
  $$('[data-edit]').forEach(function (el) {
    el.classList.add('ed');
    el.setAttribute('contenteditable', 'true');
    el.setAttribute('spellcheck', 'false');
    var v = get(el.dataset.edit); if (v) el.textContent = v;
    el.addEventListener('input', function () { set(el.dataset.edit, el.textContent.trim()); });
    el.addEventListener('blur', function () { if (!el.textContent.trim()) el.textContent = ''; });
  });

  /* PL.04 · compromisos marcables */
  $$('.cm').forEach(function (c, i) {
    var k = 'pl04-' + i;
    if (get(k) === '1') c.classList.add('done');
    c.addEventListener('click', function () { c.classList.toggle('done'); set(k, c.classList.contains('done') ? '1' : '0'); });
  });

  /* PL.03 · enlace a la plataforma */
  var btn = $('#pl-link');
  if (btn) {
    if (URL_PLATAFORMA) { btn.href = URL_PLATAFORMA; var p = $('.pl-pend'); if (p) p.remove(); }
    else btn.addEventListener('click', function (e) { e.preventDefault(); });
  }

  /* Modo dorado del bloque 06 y revisión de capturas (?all) */
  var deck = $('#deck');
  $$('#slides > .slide').forEach(function (sl) {
    sl.addEventListener('enter', function () { deck.classList.toggle('deck-gold', sl.classList.contains('gold')); });
  });
  if (/[?&]all\b/.test(location.search)) document.documentElement.classList.add('show-all');
})();

/* Revisión de capturas: ?pick=clave selecciona una opción en la vista abierta */
(function () {
  var m = /[?&]pick=([\w-]+)/.exec(location.search);
  if (m) setTimeout(function () { var b = document.querySelector('.slide.active [data-pk="' + m[1] + '"]'); if (b) b.click(); }, 300);
})();
