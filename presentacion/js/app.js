/* =========================================================
   MOTOR DE PRESENTACIÓN — WS01 Friopacking · 33 pantallas
   Navegación, bloques, teclado, pantalla completa, pestañas,
   revelaciones, índice, visor de flujogramas, cuaderno y
   componentes interactivos compartidos.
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
    { id: 6, num: '06', name: 'Reconocimiento y cierre', icon: 'award' }
  ];

  var deck = document.getElementById('deck');
  var slides = Array.prototype.slice.call(document.querySelectorAll('#slides > .slide'));
  var cur = -1;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var UI = window.NB ? NB.ui : { get: function (k, d) { return d; }, set: function () { } };
  function ico(n) { return '<svg class="i"><use href="#i-' + n + '"/></svg>'; }
  function blockOf(sl) { return +sl.dataset.block || 0; }
  function num(i) { return String(i + 1).padStart(2, '0'); }

  /* ---------- Numeración automática ---------- */
  slides.forEach(function (sl, i) {
    sl.dataset.n = num(i);
    $$('.kicker .code', sl).forEach(function (c) { c.textContent = num(i); });
  });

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
    $$('.rv', sl).forEach(function (el) { if (!el.style.getPropertyValue('--i')) el.style.setProperty('--i', Math.min(k++, 14)); });
  });

  /* ---------- Pestañas (una barra por pantalla) ---------- */
  function tabsOf(sl) { return $('.tabs[data-steps]', sl); }
  function tabBtns(tb) { return $$('[data-tab]', tb); }
  function tabIdx(tb) { return tabBtns(tb).findIndex(function (b) { return b.classList.contains('on'); }); }
  function activateTab(tabs, idx) {
    var sl = tabs.closest('.slide');
    tabBtns(tabs).forEach(function (b, i) { b.classList.toggle('on', i === idx); });
    $$('.tab-panel', sl).forEach(function (p) { p.classList.toggle('on', +p.dataset.panel === idx); });
    sl.dispatchEvent(new CustomEvent('tabchange', { detail: idx }));
    if (slides[cur] === sl) dotsChrome();
  }
  $$('.tabs[data-steps]').forEach(function (tabs) {
    tabBtns(tabs).forEach(function (b) {
      b.addEventListener('click', function () { activateTab(tabs, +b.dataset.tab); });
    });
  });

  /* ---------- Revelaciones visibles en el estado actual ---------- */
  function visSteps(sl) {
    return $$('.step', sl).filter(function (e) { return !e.closest('.tab-panel:not(.on)') && !e.closest('[data-swp]:not(.on)'); });
  }

  /* ---------- Precarga y decodificación de imágenes (evita el retraso al entrar) ---------- */
  var warmed = {}, keep = [];
  function warmImg(src) {
    if (!src || warmed[src]) return;
    warmed[src] = 1;
    var im = new Image(); im.decoding = 'async'; im.src = src;
    keep.push(im);   // se conserva la referencia para que la imagen siga decodificada
    if (im.decode) im.decode().catch(function () { });
  }
  function bgUrls(el) {
    var st = el.getAttribute('style') || '', out = [], m, re = /url\((['"]?)([^'")]+)\1\)/g;
    while ((m = re.exec(st))) out.push(m[2].replace(/^\.\.\//, ''));
    return out;
  }
  function warmSlide(k) {
    var s = slides[k]; if (!s || s._warm) return; s._warm = 1;
    $$('img', s).forEach(function (im) { warmImg(im.currentSrc || im.src); });
    $$('[style*="url("]', s).forEach(function (el) { bgUrls(el).forEach(warmImg); });
  }
  function warmAround(i) { warmSlide(i + 1); warmSlide(i - 1); warmSlide(i + 2); }
  function warmAll() {
    (window.WS01_PRE || []).forEach(warmImg);
    var k = 0, idle = window.requestIdleCallback || function (f) { return setTimeout(f, 120); };
    (function step() { if (k >= slides.length) return; warmSlide(k++); idle(step); })();
  }

  /* ---------- Navegación ---------- */
  var wipeT;
  function go(i, dir) {
    i = Math.max(0, Math.min(slides.length - 1, i));
    if (i === cur) return;
    dir = dir || (i > cur ? 1 : -1);
    var prevSl = slides[cur];
    slides.forEach(function (s, k) {
      s.classList.toggle('active', k === i);
      s.classList.toggle('past', k < i);
    });
    var sl = slides[i];
    $$('.step', sl).forEach(function (e) { e.classList.toggle('on', dir < 0); });
    var tb = tabsOf(sl);
    if (tb) activateTab(tb, dir < 0 ? tabBtns(tb).length - 1 : 0);
    if (prevSl && sl.hasAttribute('data-din') !== prevSl.hasAttribute('data-din') && sl.classList.contains('dark')) {
      deck.classList.remove('wipe'); void deck.offsetWidth; deck.classList.add('wipe');
      clearTimeout(wipeT); wipeT = setTimeout(function () { deck.classList.remove('wipe'); }, 1100);
    }
    cur = i;
    updateChrome();
    try { history.replaceState(null, '', '#' + sl.id); } catch (e) { }
    warmSlide(i); warmAround(i);
    sl.dispatchEvent(new CustomEvent('enter', { detail: dir }));
    if (prevSl) prevSl.dispatchEvent(new CustomEvent('leave'));
  }
  function next() {
    var sl = slides[cur];
    if (sl._next && sl._next()) { dotsChrome(); return; }
    var hidden = visSteps(sl).filter(function (e) { return !e.classList.contains('on'); });
    if (hidden.length) { hidden[0].classList.add('on'); hidden[0].dispatchEvent(new CustomEvent('reveal', { bubbles: true })); dotsChrome(); return; }
    var tb = tabsOf(sl);
    if (tb) { var a = tabIdx(tb), n = tabBtns(tb).length; if (a < n - 1) { activateTab(tb, a + 1); return; } }
    go(cur + 1, 1);
  }
  function prev() {
    var sl = slides[cur];
    if (sl._prev && sl._prev()) { dotsChrome(); return; }
    var shown = visSteps(sl).filter(function (e) { return e.classList.contains('on'); });
    if (shown.length) { shown[shown.length - 1].classList.remove('on'); dotsChrome(); return; }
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
  function dotsChrome() {
    var box = $('#ch-dots'), sl = slides[cur]; if (!box || !sl) return;
    var tb = tabsOf(sl), h = '';
    if (tb) {
      var a = tabIdx(tb);
      h += tabBtns(tb).map(function (b, i) { return '<button class="' + (i === a ? 'on' : '') + '" data-d="' + i + '" title="' + (b.textContent || '').trim() + '"></button>'; }).join('');
    }
    var pend = visSteps(sl).filter(function (e) { return !e.classList.contains('on'); }).length;
    if (pend) h += '<span class="stp" title="Revelaciones pendientes">+' + pend + '</span>';
    box.innerHTML = h;
  }
  $('#ch-dots').addEventListener('click', function (e) {
    var d = e.target.closest('[data-d]'); if (!d) return;
    var tb = tabsOf(slides[cur]); if (tb) activateTab(tb, +d.dataset.d);
  });
  function updateChrome() {
    var sl = slides[cur], b = BLOCKS[blockOf(sl)];
    deck.classList.toggle('deck-dark', sl.classList.contains('dark'));
    deck.classList.toggle('deck-gold', sl.classList.contains('gold'));
    deck.classList.toggle('on-cover', sl.id === 'portada');
    deck.classList.toggle('on-din', sl.hasAttribute('data-din'));
    $('#ch-num').textContent = b.num ? b.num : '';
    $('#ch-name').textContent = b.num ? b.name : (sl.dataset.title || '');
    $('#ch-ctr').innerHTML = '<b>' + num(cur) + '</b> / ' + String(slides.length).padStart(2, '0');
    $$('.seg', prog).forEach(function (seg) {
      var bid = +seg.dataset.block;
      var idxs = slides.map(function (s, k) { return blockOf(s) === bid ? k : -1; }).filter(function (k) { return k > -1; });
      var done = idxs.filter(function (x) { return x <= cur; }).length;
      seg.firstChild.style.width = (idxs.length ? done / idxs.length * 100 : 0) + '%';
      seg.classList.toggle('cur', bid === b.id);
    });
    $$('#mn-slides .ms').forEach(function (a) { a.classList.toggle('on', +a.dataset.i === cur); });
    dotsChrome();
  }
  $('#bt-prev').addEventListener('click', prev);
  $('#bt-next').addEventListener('click', next);
  $('#bt-fs').addEventListener('click', toggleFs);
  $('#bt-menu').addEventListener('click', function () { toggleMenu(); });
  $('#bt-nb').addEventListener('click', function () { if (window.NB) NB.isOpen() ? NB.close() : NB.open(); });

  function toggleFs() {
    if (!document.fullscreenElement) { (document.documentElement.requestFullscreen || function () { }).call(document.documentElement); }
    else if (document.exitFullscreen) document.exitFullscreen();
  }

  /* ---------- Índice ---------- */
  var menu = $('#menu'), mnBlocks = $('#mn-blocks'), mnSlides = $('#mn-slides');
  function renderMenuSlides(b) {
    $$('.mb', mnBlocks).forEach(function (x) { x.classList.toggle('on', +x.dataset.b === b); });
    var html = '<p class="mn-h">' + (BLOCKS[b].num ? 'Bloque ' + BLOCKS[b].num + ' · ' : '') + BLOCKS[b].name + '</p><div class="mn-list">';
    slides.forEach(function (s, i) {
      if (blockOf(s) !== b) return;
      html += '<button class="ms' + (i === cur ? ' on' : '') + (s.hasAttribute('data-din') ? ' din' : '') + '" data-i="' + i + '"><span>' + num(i) + '</span><b>' + (s.dataset.title || s.id) + '</b>' + (s.hasAttribute('data-din') ? '<em>Dinámica</em>' : '') + '</button>';
    });
    mnSlides.innerHTML = html + '</div>';
  }
  BLOCKS.forEach(function (b) {
    var ss = slides.filter(function (s) { return blockOf(s) === b.id; });
    var first = slides.indexOf(ss[0]), last = slides.indexOf(ss[ss.length - 1]);
    var el = document.createElement('button');
    el.className = 'mb'; el.dataset.b = b.id;
    el.innerHTML = '<span class="mb-i">' + ico(b.icon) + '</span><span class="mb-n">' + (b.num || '—') + '</span><b>' + b.name + '</b><small>' + (ss.length > 1 ? num(first) + '–' + num(last) : num(first)) + '</small>';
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
    var gb = e.target.closest('[data-goblock]');
    if (gb) { goBlock(+gb.dataset.goblock); }
    var b = e.target.closest('button');
    if (b && !b.closest('[contenteditable]') && !b.closest('#ed') && !b.closest('#cf')) b.blur();
  });

  /* ---------- Teclado ---------- */
  document.addEventListener('keydown', function (e) {
    if (window.NB && NB.handleKey(e)) return;
    var typing = e.target.closest && e.target.closest('[contenteditable="true"],input,textarea,select');
    if (typing) { if (e.key === 'Escape') e.target.blur(); return; }
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (zoom.classList.contains('open')) {
      if (e.key === 'Escape') closeZoom();
      else if (e.key === '+' || e.key === '=') zoomBy(1.25);
      else if (e.key === '-' || e.key === '_') zoomBy(0.8);
      else if (e.key === '0') zoomFit();
      e.preventDefault(); return;
    }
    if (menu.classList.contains('open')) { if (e.key === 'Escape' || e.key === 'm' || e.key === 'M') toggleMenu(false); return; }
    var k = e.key;
    if (k === 'ArrowRight' || k === 'PageDown' || k === ' ' || k === 'ArrowDown') { e.preventDefault(); next(); }
    else if (k === 'ArrowLeft' || k === 'PageUp' || k === 'ArrowUp' || k === 'Backspace') { e.preventDefault(); prev(); }
    else if (k === 'Home') { e.preventDefault(); go(0, -1); }
    else if (k === 'End') { e.preventDefault(); go(slides.length - 1, 1); }
    else if (k === 'f' || k === 'F') { toggleFs(); }
    else if (k === 'm' || k === 'M') { toggleMenu(); }
    else if ((k === 'c' || k === 'C') && window.NB) { NB.open(); }
    else if (k === '0') { goId('recorrido'); }
    else if (/^[1-6]$/.test(k)) { goBlock(+k); }
    else if (k === 'z' || k === 'Z') { var zb = $('[data-zoom]', slides[cur]); if (zb) zb.click(); }
  });

  /* ---------- Gestos táctiles ---------- */
  var tx = null;
  deck.addEventListener('touchstart', function (e) { tx = e.touches[0].clientX; }, { passive: true });
  deck.addEventListener('touchend', function (e) {
    if (tx === null || zoom.classList.contains('open') || (window.NB && NB.isOpen())) return;
    if (e.target.closest('input,textarea,select,.klist,.nb-panel,.mx-rows')) { tx = null; return; }
    var dx = e.changedTouches[0].clientX - tx; tx = null;
    if (Math.abs(dx) > 70) { dx < 0 ? next() : prev(); }
  });

  /* =====================================================
     COMPONENTES COMPARTIDOS
     ===================================================== */
  function pos(el, root) {
    var x = 0, y = 0;
    while (el && el !== root) { x += el.offsetLeft; y += el.offsetTop; el = el.offsetParent; }
    return { x: x, y: y };
  }

  /* Órbita de especialidades */
  function layoutOrbit(o) {
    var nodes = $$('.orbit-node', o).filter(function (n) { return n.offsetParent !== null; }), W = o.offsetWidth, H = o.offsetHeight;
    if (!W || !H) return;
    var cx = W / 2, cy = H / 2, rx = W / 2 - 130, ry = H / 2 - 52;
    var svg = $('.orbit-svg', o), lines = '';
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    lines += '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '" class="orb-ring"/>';
    nodes.forEach(function (n, i) {
      var a = -Math.PI / 2 + i * 2 * Math.PI / nodes.length;
      var x = cx + rx * Math.cos(a), y = cy + ry * Math.sin(a);
      n.style.left = x + 'px'; n.style.top = y + 'px';
      lines += '<line x1="' + cx + '" y1="' + cy + '" x2="' + x + '" y2="' + y + '" class="orb-l"/>';
    });
    svg.innerHTML = lines;
  }
  $$('.orbit').forEach(function (o) {
    $$('.orbit-node', o).forEach(function (n) {
      n.addEventListener('click', function () {
        var on = !n.classList.contains('on');
        $$('.orbit-node', o).forEach(function (x) { x.classList.remove('on'); });
        o.classList.toggle('sel', on);
        if (on) {
          n.classList.add('on');
          $('.oc-sel b', o).textContent = n.textContent.trim();
          $('.oc-sel span', o).textContent = n.dataset.desc || '';
        }
      });
    });
  });
  $$('.mode').forEach(function (m) {
    var target = $(m.dataset.mode);
    $$('button', m).forEach(function (b) {
      b.addEventListener('click', function () {
        $$('button', m).forEach(function (x) { x.classList.toggle('on', x === b); });
        target.classList.toggle('ind', b.dataset.m === 'ind');
        target.classList.remove('sel');
        $$('.orbit-node', target).forEach(function (x) { x.classList.remove('on'); });
        layoutOrbit(target);
      });
    });
  });

  /* Abanico de oportunidades */
  function drawFan(c) {
    var from = $('[data-fan-from]', c), svg = $('.fan-svg', c);
    var W = c.offsetWidth, H = c.offsetHeight; if (!W) return;
    var p = pos(from, c), sx = p.x + from.offsetWidth, sy = p.y + from.offsetHeight / 2, d = '';
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    $$('[data-fan-to]', c).forEach(function (li) {
      var q = pos(li, c), ex = q.x, ey = q.y + li.offsetHeight / 2, mx = (sx + ex) / 2;
      d += '<path d="M' + sx + ',' + sy + ' C' + mx + ',' + sy + ' ' + mx + ',' + ey + ' ' + (ex - 6) + ',' + ey + '"/>';
      d += '<circle cx="' + (ex - 6) + '" cy="' + ey + '" r="5"/>';
    });
    svg.innerHTML = d;
  }
  /* Enlaces error → consecuencia */
  function drawLinks(c) {
    var svg = $('.links-svg', c), W = c.offsetWidth, H = c.offsetHeight, d = ''; if (!W) return;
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

  /* Títulos: ajuste automático para evitar desbordes */
  function fitHeads() {
    $$('.h2').forEach(function (h) {
      h.style.fontSize = '';
      var fs = parseFloat(getComputedStyle(h).fontSize), g = 0;
      if (!h.offsetHeight) return;
      while (h.offsetHeight > fs * 1.6 && fs > 40 && g++ < 20) { fs -= 2; h.style.fontSize = fs + 'px'; }
    });
  }

  function redraw(sl) {
    $$('.orbit', sl).forEach(layoutOrbit);
    $$('[data-fan]', sl).forEach(drawFan);
    $$('[data-links]', sl).forEach(drawLinks);
  }
  slides.forEach(function (sl) {
    sl.addEventListener('enter', function () { requestAnimationFrame(function () { redraw(sl); }); });
    sl.addEventListener('tabchange', function () { requestAnimationFrame(function () { redraw(sl); }); });
  });
  window.addEventListener('resize', function () { if (slides[cur]) redraw(slides[cur]); });
  function settle() { fitHeads(); slides.forEach(redraw); }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(settle);
  window.addEventListener('load', settle);

  /* Selectores genéricos: [data-picker] + [data-pk] → resalta [data-k] */
  $$('[data-picker]').forEach(function (p) {
    function pick(key) {
      p.classList.toggle('picked', !!key);
      p.dataset.sel = key || '';
      $$('[data-k]', p).forEach(function (el) {
        if (el.closest('[data-picker]') !== p) return;
        var ks = (el.getAttribute('data-k') || '').split(' ');
        el.classList.toggle('on', !!key && ks.indexOf(key) > -1);
      });
      if (p.hasAttribute('data-links')) drawLinks(p);
    }
    p.addEventListener('click', function (e) {
      var t = e.target.closest('[data-pk]'); if (!t || !p.contains(t) || t.closest('[data-picker]') !== p) return;
      var k = t.getAttribute('data-pk');
      pick(p.dataset.sel === k && !p.dataset.default ? '' : k);
    });
    pick(p.dataset.default || '');
  });

  /* Conmutadores internos: [data-sw] + [data-swb] → [data-swp] */
  $$('[data-sw]').forEach(function (w) {
    w.addEventListener('click', function (e) {
      var b = e.target.closest('[data-swb]'); if (!b || b.closest('[data-sw]') !== w) return;
      var k = b.dataset.swb, on = !b.classList.contains('on');
      $$('[data-swb]', w).forEach(function (x) { if (x.closest('[data-sw]') === w) x.classList.toggle('on', on && x === b); });
      $$('[data-swp]', w).forEach(function (x) { if (x.closest('[data-sw]') === w) x.classList.toggle('on', on && x.dataset.swp === k); });
      w.classList.toggle('sw-on', on);
    });
  });

  /* Lista de preparación de visita (persistente) */
  $$('[data-checklist]').forEach(function (c, ci) {
    var items = $$('.ck', c), ring = $('.rg-fg', c), cnt = $('.ck-count', c), fill = $('.road-fill', c);
    var L = 2 * Math.PI * 52, key = 'ck-' + ci, saved = UI.get(key, []);
    ring.style.strokeDasharray = L;
    items.forEach(function (it, i) { if (saved.indexOf(i) > -1) it.classList.add('done'); });
    function upd(store) {
      var on = items.map(function (it, i) { return it.classList.contains('done') ? i : -1; }).filter(function (i) { return i > -1; });
      ring.style.strokeDashoffset = L * (1 - on.length / items.length);
      cnt.textContent = on.length + '/' + items.length;
      fill.style.strokeDashoffset = 1680 * (1 - on.length / items.length);
      c.classList.toggle('ready', on.length === items.length);
      if (store) UI.set(key, on);
    }
    items.forEach(function (i) { i.addEventListener('click', function () { i.classList.toggle('done'); upd(true); }); });
    document.addEventListener('ws01:ui', function (e) {
      if (e.detail.k !== key) return;
      var s = e.detail.v || []; items.forEach(function (it, i) { it.classList.toggle('done', s.indexOf(i) > -1); }); upd(false);
    });
    upd(false);
  });

  /* Variables: confirmado / supuesto / pendiente (persistente) */
  $$('[data-vars]').forEach(function (v, vi) {
    var order = ['', 'c', 's', 'p'], chips = $$('.vr', v), key = 'vars-' + (v.closest('.slide').id) + '-' + vi, saved = UI.get(key, {});
    function upd(store) {
      ['c', 's', 'p'].forEach(function (s) {
        var el = $('[data-count="' + s + '"]', v);
        if (el) el.textContent = chips.filter(function (x) { return x.dataset.st === s; }).length;
      });
      if (store) { var o = {}; chips.forEach(function (c, i) { if (c.dataset.st) o[i] = c.dataset.st; }); UI.set(key, o); }
      v.dispatchEvent(new CustomEvent('varschange', { bubbles: true }));
    }
    chips.forEach(function (ch, i) {
      ch.dataset.st = saved[i] || '';
      ch.addEventListener('click', function () {
        ch.dataset.st = order[(order.indexOf(ch.dataset.st) + 1) % order.length]; upd(true);
      });
    });
    document.addEventListener('ws01:ui', function (e) {
      if (e.detail.k !== key) return;
      var s = e.detail.v || {}; chips.forEach(function (c, i) { c.dataset.st = s[i] || ''; }); upd(false);
    });
    var rs = $('.lg-reset', v);
    if (rs) rs.addEventListener('click', function () { chips.forEach(function (c) { c.dataset.st = ''; }); upd(true); });
    upd(false);
  });

  /* Espacios editables persistentes ([data-edit]) */
  $$('[data-edit]').forEach(function (el) {
    var k = 'ed-' + el.dataset.edit;
    el.classList.add('ed');
    el.setAttribute('contenteditable', 'true');
    el.setAttribute('spellcheck', 'false');
    var v = UI.get(k, '') || (function () { try { return localStorage.getItem('ws01-ed-' + el.dataset.edit) || ''; } catch (e) { return ''; } })();
    if (v) el.textContent = v;
    el.addEventListener('input', function () { UI.set(k, el.textContent.trim()); });
    el.addEventListener('blur', function () { if (!el.textContent.trim()) el.textContent = ''; });
    /* Cambio recibido de otro participante (nube.js) */
    document.addEventListener('ws01:ui', function (e) {
      if (e.detail.k === k && document.activeElement !== el) el.textContent = e.detail.v || '';
    });
  });

  /* ---------- Flujogramas oficiales ---------- */
  $$('.flow[data-flow]').forEach(function (f) { f.innerHTML = window.FLUJOS.render(f.dataset.flow); });
  $$('.flow[data-flow-all]').forEach(function (f) { f.innerHTML = window.FLUJOS.renderAll(); });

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
    $('.zm-title', zoom).innerHTML = 'Flujograma oficial &nbsp;·&nbsp; <em>' + (panel.dataset.zt || '') + '</em>';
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

  /* ---------- 14 · Dinámica del flujo: vista Dinámica / Flujograma completo ---------- */
  $$('.cfx').forEach(function (sl) {
    var vp = $('.cfx-vp', sl), cv = $('.cfx-cv', sl), st = { k: 1, x: 0, y: 0 }, dg = null;
    function ap() { cv.style.transform = 'translate(' + st.x + 'px,' + st.y + 'px) scale(' + st.k + ')'; }
    function fit() { st = { k: 1, x: 0, y: 0 }; ap(); }
    function by(f, cx, cy) {
      var W = vp.clientWidth, H = vp.clientHeight;
      cx = cx == null ? W / 2 : cx; cy = cy == null ? H / 2 : cy;
      var nk = Math.max(1, Math.min(8, st.k * f)); f = nk / st.k;
      st.x = cx - (cx - st.x) * f; st.y = cy - (cy - st.y) * f; st.k = nk;
      if (nk === 1) { st.x = 0; st.y = 0; }
      ap();
    }
    function loc(e) { var r = vp.getBoundingClientRect(); return { x: (e.clientX - r.left) / scale, y: (e.clientY - r.top) / scale }; }
    function view(map) { sl.classList.toggle('map', map); if (map) fit(); }
    $('.cfx-open', sl).addEventListener('click', function () { view(true); });
    $('.cfx-back', sl).addEventListener('click', function () { view(false); });
    $$('[data-pz]', sl).forEach(function (b) {
      b.addEventListener('click', function () { var z = b.dataset.pz; if (z === 'in') by(1.3); else if (z === 'out') by(0.77); else fit(); });
    });
    vp.addEventListener('wheel', function (e) { e.preventDefault(); var p = loc(e); by(e.deltaY < 0 ? 1.15 : 0.87, p.x, p.y); }, { passive: false });
    vp.addEventListener('mousedown', function (e) { e.preventDefault(); var p = loc(e); dg = { x: p.x - st.x, y: p.y - st.y }; vp.classList.add('drag'); });
    window.addEventListener('mousemove', function (e) { if (!dg) return; var p = loc(e); st.x = p.x - dg.x; st.y = p.y - dg.y; ap(); });
    window.addEventListener('mouseup', function () { dg = null; vp.classList.remove('drag'); });
    sl.addEventListener('enter', function () { view(false); });
  });

  /* ---------- Partículas ---------- */
  function particles(el, n, gold) {
    var h = '';
    for (var i = 0; i < n; i++) {
      h += '<i style="left:' + (Math.random() * 100).toFixed(2) + '%;top:' + (Math.random() * 100).toFixed(2) + '%;--z:' + (2 + Math.random() * (gold ? 4 : 5)).toFixed(1) + 'px;--t:' + (9 + Math.random() * 14).toFixed(1) + 's;--dl:-' + (Math.random() * 20).toFixed(1) + 's"></i>';
    }
    el.innerHTML = h;
  }
  $$('.cv-frost').forEach(function (f) { particles(f, 34); });
  $$('.rc-dust').forEach(function (d) { particles(d, 30, true); });

  /* ---------- Final: galería infinita ----------
     Cada fila se duplica una vez: la pista avanza exactamente la mitad de su
     ancho y vuelve a empezar sin salto visible. La secuencia (fotos → velo →
     mensaje) se reinicia en cada ingreso al slide. */
  $$('.finale').forEach(function (fin) {
    $$('.fx-track', fin).forEach(function (tr, r) {
      var tiles = $$('.fx-t', tr);
      tiles.forEach(function (t, i) { t.style.setProperty('--d', (((i * 7 + r * 4) % 11) * 0.15).toFixed(2) + 's'); });
      tiles.forEach(function (t) { var c = t.cloneNode(true); c.setAttribute('aria-hidden', 'true'); tr.appendChild(c); });
    });
    fin.addEventListener('enter', function () { fin.classList.remove('play'); void fin.offsetWidth; fin.classList.add('play'); });
    fin.addEventListener('leave', function () { fin.classList.remove('play'); });
  });

  /* ---------- Inicio ---------- */
  if (/[?&]all\b/.test(location.search)) document.documentElement.classList.add('show-all');
  var start = slides.findIndex(function (s) { return '#' + s.id === location.hash; });
  go(start > -1 ? start : 0, 1);
  setTimeout(warmAll, 600);
  requestAnimationFrame(function () { deck.classList.add('ready'); });

  /* ---------- Insignia del hosting (p. ej. «Powered by Netlify») ----------
     Algunos hostings insertan un recuadro fijo abajo a la derecha que tapa los
     botones de navegación: se corre la barra inferior lo justo para dejarlos libres. */
  var chromeBar = $('#chrome'), chBtns = $('.ch-btns', chromeBar);
  function avoidBadge() {
    if (!chromeBar || !chBtns) return;
    chromeBar.style.paddingRight = '';
    var f = document.getElementById('nl-badge-frame'); if (!f) return;
    var fr = f.getBoundingClientRect(), br = chBtns.getBoundingClientRect();
    if (!fr.width || getComputedStyle(f).display === 'none' || getComputedStyle(f).visibility === 'hidden') return;
    if (br.right > fr.left - 12 && br.bottom > fr.top) {
      var k = chromeBar.getBoundingClientRect().width / chromeBar.offsetWidth || 1;
      chromeBar.style.paddingRight = (36 + (br.right - fr.left + 16) / k) + 'px';
    }
  }
  if (window.MutationObserver) new MutationObserver(avoidBadge).observe(document.body, { childList: true });
  window.addEventListener('resize', function () { setTimeout(avoidBadge, 60); });
  document.addEventListener('fullscreenchange', function () { setTimeout(avoidBadge, 120); });
  avoidBadge(); setTimeout(avoidBadge, 1500);

  window.WS = { go: go, goId: goId, goBlock: goBlock, next: next, prev: prev, slides: slides, cur: function () { return slides[cur]; }, activateTab: activateTab, refresh: dotsChrome, redraw: redraw };
})();
