/* =========================================================
   MOTOR DE PRESENTACIÓN — WS01 Friopacking
   Navegación por vistas, bloques, teclado, pantalla completa,
   pasos internos, pestañas, índice, visor de flujogramas
   y componentes interactivos.
   Para añadir vistas: insertar <section class="slide" data-block="N">
   después del divisor del bloque. Todo se recalcula solo.
   ========================================================= */
(function () {
  'use strict';

  var BLOCKS = [
    { id: 0, num: '', name: 'Inicio', icon: 'home' },
    { id: 1, num: '01', name: 'Universidad del Frío', icon: 'snow' },
    { id: 2, num: '02', name: 'Flujo comercial', icon: 'route' },
    { id: 3, num: '03', name: 'Conversación estratégica de ventas', icon: 'chat' },
    { id: 4, num: '04', name: 'Plataforma comercial', icon: 'monitor' },
    { id: 5, num: '05', name: 'Feedback', icon: 'msg' },
    { id: 6, num: '06', name: 'Reconocimientos y cierre', icon: 'award' }
  ];

  var deck = document.getElementById('deck');
  var slides = Array.prototype.slice.call(document.querySelectorAll('#slides > .slide'));
  var cur = -1;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var store = {
    get: function (k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }
  };
  function ico(n) { return '<svg class="i"><use href="#i-' + n + '"/></svg>'; }
  function blockOf(sl) { return +sl.dataset.block || 0; }

  /* ---------- Escala 16:9 ---------- */
  var scale = 1;
  function fit() {
    scale = Math.min(window.innerWidth / 1920, window.innerHeight / 1080);
    deck.style.setProperty('--s', scale);
  }
  window.addEventListener('resize', fit); fit();

  /* ---------- Revelado escalonado ---------- */
  slides.forEach(function (sl) {
    var k = 0;
    $$('.rv', sl).forEach(function (el) { if (!el.style.getPropertyValue('--i')) el.style.setProperty('--i', k++); });
  });

  /* ---------- Pestañas ---------- */
  function activateTab(tabs, idx) {
    var sl = tabs.closest('.slide');
    $$('[data-tab]', tabs).forEach(function (b, i) { b.classList.toggle('on', i === idx); });
    $$('.tab-panel', sl).forEach(function (p) { p.classList.toggle('on', +p.dataset.panel === idx); });
    sl.dispatchEvent(new CustomEvent('tabchange'));
  }
  $$('.tabs').forEach(function (tabs) {
    $$('[data-tab]', tabs).forEach(function (b) {
      b.addEventListener('click', function () { activateTab(tabs, +b.dataset.tab); });
    });
  });
  function tabsOf(sl) { return $('.tabs[data-steps]', sl); }
  function tabIdx(tb) { return $$('[data-tab]', tb).findIndex(function (b) { return b.classList.contains('on'); }); }

  /* ---------- Navegación ---------- */
  function go(i, dir) {
    i = Math.max(0, Math.min(slides.length - 1, i));
    if (i === cur) return;
    dir = dir || (i > cur ? 1 : -1);
    slides.forEach(function (s, k) {
      s.classList.toggle('active', k === i);
      s.classList.toggle('past', k < i);
    });
    var sl = slides[i];
    $$('.step', sl).forEach(function (e) { e.classList.toggle('on', dir < 0); });
    var tb = tabsOf(sl);
    if (tb) activateTab(tb, dir < 0 ? $$('[data-tab]', tb).length - 1 : 0);
    cur = i;
    updateChrome();
    try { history.replaceState(null, '', '#' + sl.id); } catch (e) { }
    sl.dispatchEvent(new CustomEvent('enter'));
  }
  function next() {
    var sl = slides[cur];
    var hidden = $$('.step', sl).filter(function (e) { return !e.classList.contains('on'); });
    if (hidden.length) { hidden[0].classList.add('on'); return; }
    var tb = tabsOf(sl);
    if (tb) { var a = tabIdx(tb), n = $$('[data-tab]', tb).length; if (a < n - 1) { activateTab(tb, a + 1); return; } }
    go(cur + 1, 1);
  }
  function prev() {
    var sl = slides[cur];
    var shown = $$('.step', sl).filter(function (e) { return e.classList.contains('on'); });
    if (shown.length) { shown[shown.length - 1].classList.remove('on'); return; }
    var tb = tabsOf(sl);
    if (tb) { var a = tabIdx(tb); if (a > 0) { activateTab(tb, a - 1); return; } }
    go(cur - 1, -1);
  }
  function goId(id) {
    var k = slides.findIndex(function (s) { return s.id === id; });
    if (k > -1) go(k, k > cur ? 1 : -1);
  }
  function goBlock(b) {
    var k = slides.findIndex(function (s) { return blockOf(s) === b; });
    if (k > -1) go(k, 1);
  }

  /* ---------- Barra de control ---------- */
  var prog = $('#progress');
  BLOCKS.slice(1).forEach(function (b) {
    var n = slides.filter(function (s) { return blockOf(s) === b.id; }).length;
    var seg = document.createElement('button');
    seg.className = 'seg'; seg.style.flex = Math.max(n, 2);
    seg.title = b.num + ' · ' + b.name;
    seg.innerHTML = '<i></i>';
    seg.addEventListener('click', function () { goBlock(b.id); });
    seg.dataset.block = b.id;
    prog.appendChild(seg);
  });
  function updateChrome() {
    var sl = slides[cur], b = BLOCKS[blockOf(sl)];
    deck.classList.toggle('deck-dark', sl.classList.contains('dark'));
    deck.classList.toggle('on-cover', sl.id === 'portada');
    $('#ch-num').textContent = b.num ? b.num : '';
    $('#ch-name').textContent = b.num ? b.name : (sl.dataset.title || '');
    $('#ch-ctr').textContent = String(cur + 1).padStart(2, '0') + ' / ' + String(slides.length).padStart(2, '0');
    $$('.seg', prog).forEach(function (seg) {
      var bid = +seg.dataset.block;
      var list = slides.filter(function (s) { return blockOf(s) === bid; });
      var idxs = list.map(function (s) { return slides.indexOf(s); });
      var done = idxs.filter(function (x) { return x <= cur; }).length;
      seg.firstChild.style.width = (list.length ? done / list.length * 100 : 0) + '%';
      seg.classList.toggle('cur', bid === b.id);
    });
    $$('#mn-slides .ms').forEach(function (a) { a.classList.toggle('on', +a.dataset.i === cur); });
  }
  $('#bt-prev').addEventListener('click', prev);
  $('#bt-next').addEventListener('click', next);
  $('#bt-fs').addEventListener('click', toggleFs);
  $('#bt-menu').addEventListener('click', function () { toggleMenu(); });

  function toggleFs() {
    if (!document.fullscreenElement) { (document.documentElement.requestFullscreen || function () { }).call(document.documentElement); }
    else if (document.exitFullscreen) document.exitFullscreen();
  }

  /* ---------- Índice ---------- */
  var menu = $('#menu'), mnBlocks = $('#mn-blocks'), mnSlides = $('#mn-slides');
  var menuSel = 0;
  function renderMenuSlides(b) {
    menuSel = b;
    $$('.mb', mnBlocks).forEach(function (x) { x.classList.toggle('on', +x.dataset.b === b); });
    var html = '<p class="mn-h">' + (BLOCKS[b].num ? 'Bloque ' + BLOCKS[b].num + ' · ' : '') + BLOCKS[b].name + '</p><div class="mn-list">';
    slides.forEach(function (s, i) {
      if (blockOf(s) !== b) return;
      html += '<button class="ms' + (i === cur ? ' on' : '') + '" data-i="' + i + '"><span>' + (s.dataset.code || '') + '</span>' + (s.dataset.title || s.id) + '</button>';
    });
    mnSlides.innerHTML = html + '</div>';
  }
  BLOCKS.forEach(function (b) {
    var n = slides.filter(function (s) { return blockOf(s) === b.id; }).length;
    var el = document.createElement('button');
    el.className = 'mb'; el.dataset.b = b.id;
    el.innerHTML = '<span class="mb-i">' + ico(b.icon) + '</span><span class="mb-n">' + (b.num || '—') + '</span><b>' + b.name + '</b><small>' + n + (n === 1 ? ' vista' : ' vistas') + '</small>';
    el.addEventListener('mouseenter', function () { renderMenuSlides(b.id); });
    el.addEventListener('click', function () { goBlock(b.id); toggleMenu(false); });
    mnBlocks.appendChild(el);
  });
  mnSlides.addEventListener('click', function (e) {
    var t = e.target.closest('.ms'); if (!t) return;
    go(+t.dataset.i); toggleMenu(false);
  });
  function toggleMenu(force) {
    var open = typeof force === 'boolean' ? force : !menu.classList.contains('open');
    if (open) renderMenuSlides(blockOf(slides[cur]));
    menu.classList.toggle('open', open);
  }
  $('#mn-close').addEventListener('click', function () { toggleMenu(false); });

  /* ---------- Enlaces internos ---------- */
  document.addEventListener('click', function (e) {
    var g = e.target.closest('[data-goto]');
    if (g) { goId(g.dataset.goto); }
    var b = e.target.closest('button');
    if (b && !b.closest('[contenteditable]')) b.blur();
  });

  /* ---------- Teclado ---------- */
  document.addEventListener('keydown', function (e) {
    var ed = e.target.closest && e.target.closest('[contenteditable="true"],input,textarea');
    if (ed) { if (e.key === 'Escape') e.target.blur(); return; }
    if (zoom.classList.contains('open')) {
      if (e.key === 'Escape') closeZoom();
      else if (e.key === '+' || e.key === '=') zoomBy(1.25);
      else if (e.key === '-' || e.key === '_') zoomBy(0.8);
      else if (e.key === '0') zoomFit();
      e.preventDefault(); return;
    }
    if (menu.classList.contains('open') && e.key === 'Escape') { toggleMenu(false); return; }
    var k = e.key;
    if (k === 'ArrowRight' || k === 'PageDown' || k === ' ' || k === 'ArrowDown') { e.preventDefault(); next(); }
    else if (k === 'ArrowLeft' || k === 'PageUp' || k === 'ArrowUp' || k === 'Backspace') { e.preventDefault(); prev(); }
    else if (k === 'Home') { e.preventDefault(); go(0, -1); }
    else if (k === 'End') { e.preventDefault(); go(slides.length - 1, 1); }
    else if (k === 'f' || k === 'F') { toggleFs(); }
    else if (k === 'm' || k === 'M') { toggleMenu(); }
    else if (k === '0') { goId('agenda'); }
    else if (/^[1-6]$/.test(k)) { goBlock(+k); }
    else if (k === 'z' || k === 'Z') { var zb = $('[data-zoom]', slides[cur]); if (zb) zb.click(); }
  });

  /* ---------- Gestos táctiles ---------- */
  var tx = null;
  deck.addEventListener('touchstart', function (e) { tx = e.touches[0].clientX; }, { passive: true });
  deck.addEventListener('touchend', function (e) {
    if (tx === null || zoom.classList.contains('open')) return;
    var dx = e.changedTouches[0].clientX - tx; tx = null;
    if (Math.abs(dx) > 70) { dx < 0 ? next() : prev(); }
  });

  /* =====================================================
     COMPONENTES
     ===================================================== */

  /* Posición sin transformaciones, relativa a un contenedor */
  function pos(el, root) {
    var x = 0, y = 0;
    while (el && el !== root) { x += el.offsetLeft; y += el.offsetTop; el = el.offsetParent; }
    return { x: x, y: y };
  }

  /* Órbita de especialidades (M1.01) */
  function layoutOrbit(o) {
    var nodes = $$('.orbit-node', o), W = o.offsetWidth, H = o.offsetHeight;
    var cx = W / 2, cy = H / 2, rx = W / 2 - 120, ry = H / 2 - 48;
    var svg = $('.orbit-svg', o), lines = '';
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    lines += '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '" class="orb-ring"/>';
    nodes.forEach(function (n, i) {
      var a = -Math.PI / 2 + i * 2 * Math.PI / nodes.length;
      var x = cx + rx * Math.cos(a), y = cy + ry * Math.sin(a);
      n.style.left = x + 'px'; n.style.top = y + 'px';
      n.style.setProperty('--d', (i * 80 + 300) + 'ms');
      lines += '<line x1="' + cx + '" y1="' + cy + '" x2="' + x + '" y2="' + y + '" class="orb-l"/>';
    });
    svg.innerHTML = lines;
  }
  $$('.orbit').forEach(layoutOrbit);
  $$('.mode').forEach(function (m) {
    var target = $(m.dataset.mode);
    $$('button', m).forEach(function (b) {
      b.addEventListener('click', function () {
        $$('button', m).forEach(function (x) { x.classList.toggle('on', x === b); });
        target.classList.toggle('ind', b.dataset.m === 'ind');
      });
    });
  });

  /* Abanico de oportunidades (M1.04) */
  function drawFan(c) {
    var from = $('[data-fan-from]', c), svg = $('.fan-svg', c);
    var W = c.offsetWidth, H = c.offsetHeight, p = pos(from, c);
    var sx = p.x + from.offsetWidth, sy = p.y + from.offsetHeight / 2, d = '';
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    $$('[data-fan-to]', c).forEach(function (li) {
      var q = pos(li, c), ex = q.x, ey = q.y + li.offsetHeight / 2, mx = (sx + ex) / 2;
      d += '<path d="M' + sx + ',' + sy + ' C' + mx + ',' + sy + ' ' + mx + ',' + ey + ' ' + (ex - 6) + ',' + ey + '"/>';
      d += '<circle cx="' + (ex - 6) + '" cy="' + ey + '" r="5"/>';
    });
    svg.innerHTML = d;
  }

  /* Enlaces error → impacto (M3.10) */
  function drawLinks(c) {
    var svg = $('.links-svg', c), W = c.offsetWidth, H = c.offsetHeight, d = '';
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    $$('[data-link]', c).forEach(function (er) {
      var p = pos(er, c), sx = p.x + er.offsetWidth, sy = p.y + er.offsetHeight / 2;
      er.dataset.link.split(' ').forEach(function (id) {
        var im = $('[data-id="' + id + '"]', c); if (!im) return;
        var q = pos(im, c), ex = q.x, ey = q.y + im.offsetHeight / 2, mx = (sx + ex) / 2;
        d += '<path data-k="' + er.dataset.k + '" d="M' + sx + ',' + sy + ' C' + mx + ',' + sy + ' ' + mx + ',' + ey + ' ' + ex + ',' + ey + '"/>';
      });
    });
    svg.innerHTML = d;
    var sel = c.dataset.sel;
    if (sel) $$('path', svg).forEach(function (p) { p.classList.toggle('on', p.dataset.k === sel); });
  }

  /* Títulos de una sola línea: ajuste automático */
  function fitHeads() {
    $$('.h2').forEach(function (h) {
      h.style.fontSize = '';
      var fs = parseFloat(getComputedStyle(h).fontSize), g = 0;
      while (h.offsetHeight > fs * 1.6 && fs > 40 && g++ < 20) { fs -= 2; h.style.fontSize = fs + 'px'; }
    });
  }
  fitHeads();

  function redraw(sl) {
    $$('[data-fan]', sl).forEach(drawFan);
    $$('[data-links]', sl).forEach(drawLinks);
  }
  slides.forEach(function (sl) { sl.addEventListener('enter', function () { redraw(sl); }); redraw(sl); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () {
    fitHeads(); $$('.orbit').forEach(layoutOrbit); slides.forEach(redraw);
  });

  /* Selectores genéricos: [data-picker] + [data-pk] → resalta [data-k] */
  $$('[data-picker]').forEach(function (p) {
    function pick(key) {
      p.classList.toggle('picked', !!key);
      p.dataset.sel = key || '';
      $$('[data-k]', p).forEach(function (el) {
        var ks = (el.dataset.k || '').split(' ');
        el.classList.toggle('on', !!key && ks.indexOf(key) > -1);
      });
    }
    p.addEventListener('click', function (e) {
      var t = e.target.closest('[data-pk]'); if (!t || !p.contains(t)) return;
      var k = t.dataset.pk;
      pick(p.dataset.sel === k && !p.dataset.default ? '' : k);
    });
    pick(p.dataset.default || '');
  });

  /* Lista de preparación de visita (M3.05) */
  $$('[data-checklist]').forEach(function (c) {
    var items = $$('.ck', c), ring = $('.rg-fg', c), cnt = $('.ck-count', c), fill = $('.road-fill', c);
    var L = 2 * Math.PI * 52;
    ring.style.strokeDasharray = L;
    function upd() {
      var n = items.filter(function (i) { return i.classList.contains('done'); }).length;
      ring.style.strokeDashoffset = L * (1 - n / items.length);
      cnt.textContent = n + '/' + items.length;
      fill.style.strokeDashoffset = 1680 * (1 - n / items.length);
      c.classList.toggle('ready', n === items.length);
    }
    items.forEach(function (i) { i.addEventListener('click', function () { i.classList.toggle('done'); upd(); }); });
    upd();
  });

  /* Variables: confirmado / supuesto / pendiente (M3.06) */
  $$('[data-vars]').forEach(function (v) {
    var order = ['', 'c', 's', 'p'], chips = $$('.vr', v);
    function upd() {
      ['c', 's', 'p'].forEach(function (s) {
        $('[data-count="' + s + '"]', v).textContent = chips.filter(function (x) { return x.dataset.st === s; }).length;
      });
    }
    chips.forEach(function (ch) {
      ch.dataset.st = '';
      ch.addEventListener('click', function () {
        var n = order[(order.indexOf(ch.dataset.st) + 1) % order.length];
        ch.dataset.st = n; upd();
      });
    });
    $('.lg-reset', v).addEventListener('click', function () { chips.forEach(function (c) { c.dataset.st = ''; }); upd(); });
    upd();
  });

  /* Tableros editables (FC.09 / FC.10) con persistencia local */
  function boardInit(b) {
    var key = b.dataset.store, data = store.get(key) || {};
    function save() {
      var out = {};
      $$('.bcol', b).forEach(function (col) {
        out[col.dataset.col] = $$('.note-t', col).map(function (n) { return n.textContent.trim(); }).filter(Boolean);
      });
      store.set(key, out);
    }
    function addNote(col, text, focus) {
      var wrap = $('.notes', col), n = document.createElement('div');
      n.className = 'note';
      n.innerHTML = '<div class="note-t" contenteditable="true" spellcheck="false"></div><button class="note-x" title="Eliminar">' + ico('x') + '</button>';
      $('.note-t', n).textContent = text || '';
      wrap.appendChild(n);
      $('.note-t', n).addEventListener('input', save);
      $('.note-t', n).addEventListener('blur', function () { if (!this.textContent.trim()) { n.remove(); } save(); });
      $('.note-x', n).addEventListener('click', function () { n.remove(); save(); });
      if (focus) setTimeout(function () { $('.note-t', n).focus(); }, 30);
      wrap.scrollTop = wrap.scrollHeight;
    }
    $$('.bcol', b).forEach(function (col) {
      (data[col.dataset.col] || []).forEach(function (t) { addNote(col, t); });
      $('.add', col).addEventListener('click', function () { addNote(col, '', true); });
      var pull = $('.pull', col);
      if (pull) pull.addEventListener('click', function () {
        var src = store.get(pull.dataset.from) || {}, have = $$('.note-t', col).map(function (n) { return n.textContent.trim(); });
        pull.dataset.cols.split(' ').forEach(function (c) {
          (src[c] || []).forEach(function (t) { if (have.indexOf(t) < 0) { addNote(col, t); have.push(t); } });
        });
        save();
      });
    });
    b.addEventListener('refresh', function () { });
  }
  $$('.board[data-store]').forEach(boardInit);

  /* ---------- Flujogramas oficiales ---------- */
  $$('.flow[data-flow]').forEach(function (f) { f.innerHTML = window.FLUJOS.render(f.dataset.flow); });

  var zoom = $('#zoom'), zc = $('.zm-canvas', zoom), zs = $('.zm-stage', zoom);
  var zst = { k: 1, x: 0, y: 0 }, drag = null;
  function zApply() { zc.style.transform = 'translate(' + zst.x + 'px,' + zst.y + 'px) scale(' + zst.k + ')'; }
  function zoomFit() { zst = { k: 1, x: 0, y: 0 }; zApply(); }
  function zoomBy(f, cx, cy) {
    var W = zs.clientWidth, H = zs.clientHeight;
    cx = cx == null ? W / 2 : cx; cy = cy == null ? H / 2 : cy;
    var nk = Math.max(1, Math.min(5, zst.k * f)); f = nk / zst.k;
    zst.x = cx - (cx - zst.x) * f; zst.y = cy - (cy - zst.y) * f; zst.k = nk;
    if (nk === 1) { zst.x = 0; zst.y = 0; }
    zApply();
  }
  function openZoom(sl) {
    var panel = $('.tab-panel.on', sl) || sl, fl = $('.flow', panel); if (!fl) return;
    var sub = $('.flow-sub', panel);
    $('.zm-title', zoom).innerHTML = $('.h3', sl).innerHTML + (sub && $('b', sub) ? ' &nbsp;·&nbsp; <span>' + $('b', sub).textContent.replace(/\.$/, '') + '</span>' : '');
    zc.innerHTML = fl.innerHTML;
    zoomFit();
    zoom.classList.add('open');
  }
  function closeZoom() { zoom.classList.remove('open'); }
  $$('[data-zoom]').forEach(function (b) { b.addEventListener('click', function () { openZoom(b.closest('.slide')); }); });
  $$('.flow').forEach(function (f) { f.addEventListener('dblclick', function () { openZoom(f.closest('.slide')); }); });
  $$('[data-z]', zoom).forEach(function (b) {
    b.addEventListener('click', function () {
      var z = b.dataset.z;
      if (z === 'in') zoomBy(1.25); else if (z === 'out') zoomBy(0.8); else if (z === 'fit') zoomFit(); else closeZoom();
    });
  });
  function local(e) { var r = zs.getBoundingClientRect(); return { x: (e.clientX - r.left) / scale, y: (e.clientY - r.top) / scale }; }
  zs.addEventListener('wheel', function (e) { e.preventDefault(); var p = local(e); zoomBy(e.deltaY < 0 ? 1.15 : 0.87, p.x, p.y); }, { passive: false });
  zs.addEventListener('mousedown', function (e) { var p = local(e); drag = { x: p.x - zst.x, y: p.y - zst.y }; zs.classList.add('drag'); });
  window.addEventListener('mousemove', function (e) { if (!drag) return; var p = local(e); zst.x = p.x - drag.x; zst.y = p.y - drag.y; zApply(); });
  window.addEventListener('mouseup', function () { drag = null; zs.classList.remove('drag'); });

  /* ---------- Portada: partículas ---------- */
  var frost = $('.cv-frost');
  if (frost) {
    var h = '';
    for (var i = 0; i < 34; i++) {
      h += '<i style="left:' + (Math.random() * 100).toFixed(2) + '%;top:' + (Math.random() * 100).toFixed(2) + '%;--z:' + (2 + Math.random() * 5).toFixed(1) + 'px;--t:' + (9 + Math.random() * 14).toFixed(1) + 's;--dl:-' + (Math.random() * 20).toFixed(1) + 's"></i>';
    }
    frost.innerHTML = h;
  }

  /* ---------- Inicio ---------- */
  var start = slides.findIndex(function (s) { return '#' + s.id === location.hash; });
  go(start > -1 ? start : 0, 1);
  requestAnimationFrame(function () { deck.classList.add('ready'); });

  window.WS = { go: go, goId: goId, goBlock: goBlock, next: next, prev: prev };
})();
