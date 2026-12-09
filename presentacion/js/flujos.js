/* =========================================================
   FLUJOGRAMAS OFICIALES — FLUJO COMERCIAL 2026
   Transcripción fiel de "FLUJO COMERCIAL 2026.pptm":
   carriles, responsables, decisiones, bucles, notas e I/O.
   Coordenadas en px sobre lienzo 1600 x 900 (EMU / 9144).
   ========================================================= */
(function () {
  'use strict';
  var L3 = { top: 158, h: 185.33, n: 3 };
  var L4 = { top: 158, h: 139, n: 4 };

  var F = {
    /* ---------- FLUJO A ---------- */
    A: {
      title: 'Flujo A · Calificación y conversión',
      sub: 'Se conserva la lógica aprobada: el rechazo retorna a seguimiento; la aprobación crea una oportunidad con ID.',
      L: L3, lanes: ['COMERCIAL / ORIGEN', 'PLANNER / GERENCIA', 'PLATAFORMA'],
      nodes: [
        ['p', 229, 179, 225, 72, 'Registrar primer contacto y lead'],
        ['p', 523, 179, 225, 72, 'Completar datos y seguimiento'],
        ['p', 817, 179, 217, 72, 'Solicitar conversión'],
        ['p', 799, 362, 261, 83, 'Planner / Gerencia revisan la calificación'],
        ['d', 1146, 348, 158, 118, '¿Se aprueba?'],
        ['p', 1348, 373, 206, 63, 'Autorizar conversión'],
        ['p', 648, 537, 332, 64, 'Lead permanece en seguimiento / Comercial subsana'],
        ['e', 1137, 545, 378, 70, 'OPORTUNIDAD CREADA CON ID']
      ],
      edges: [
        ['M454,215 H523'], ['M749,215 H817'], ['M925,251 V362'], ['M1060,404 H1146'],
        ['M1304,404 H1348'], ['M1225,466 V502 H869 V537'], ['M692,537 V251', 'loop'],
        ['M1451,436 V545']
      ],
      labels: [['SÍ', 1331, 377, 'y'], ['NO', 907, 489, 'n']],
      note: 'Planner controla el estado del lead y su trazabilidad; ninguna solicitud técnica inicia sin autorización.',
      input: 'Primer contacto, necesidad preliminar, seguimiento y solicitud',
      output: 'Oportunidad con ID + historial y aprobaciones en plataforma'
    },

    /* ---------- FLUJO B ---------- */
    B1: {
      title: 'Flujo B · Preparación y reunión técnica',
      sub: 'La decisión de apoyo ocurre antes de la reunión con el cliente.',
      L: L3, lanes: ['COMERCIAL', 'PLANNER / ARQUITECTURA', 'COMERCIAL / CLIENTE'],
      nodes: [
        ['d', 228, 181, 192, 128, '¿Requiere apoyo técnico?'],
        ['p', 525, 194, 310, 90, 'Reunión técnica con cliente; acordar fecha límite'],
        ['p', 254, 373, 325, 85, 'Planner coordina con jefe de Arquitectura quién asistirá'],
        ['p', 885, 548, 305, 86, 'Comercial completa plantilla de Arquitectura con lo pendiente'],
        ['p', 1214, 548, 311, 86, 'Comercial solicita datos faltantes y anexos al cliente']
      ],
      edges: [
        ['M420,240 H525'], ['M324,309 V373'], ['M681,284 V592 H885'],
        ['M579,417 H681', 'join', [681, 417]], ['M1190,592 H1214']
      ],
      labels: [['NO', 470, 223, 'n'], ['SÍ', 368, 333, 'y']],
      note: 'La plantilla complementa lo registrado al crear el lead. La fecha comprometida se negocia en la reunión.',
      input: 'Oportunidad con ID + información preliminar del lead + preguntas técnicas',
      output: 'Plantilla de Arquitectura completada + anexos + fecha cliente comprometida'
    },
    B2: {
      title: 'Flujo B · Admisión de Arquitectura',
      sub: 'El requerimiento incompleto se devuelve a Comercial; Planner controla la subsanación.',
      L: L3, lanes: ['COMERCIAL', 'PLANNER / GERENCIA', 'ARQUITECTURA'],
      nodes: [
        ['p', 235, 188, 307, 86, 'Enviar plantilla + anexos + correo de solicitud'],
        ['p', 613, 362, 313, 82, 'Planner o Gerencia revisa y aprueba solicitud'],
        ['d', 975, 346, 172, 120, '¿Solicitud aprobada?'],
        ['p', 1218, 542, 298, 71, 'Arquitectura valida requisitos mínimos'],
        ['d', 998, 529, 165, 118, '¿Completo?'],
        ['p', 602, 192, 314, 70, 'Comercial subsana y reenvía plantilla / correo'],
        ['e', 1231, 628, 276, 52, 'Admitido → coordinar responsable y tarea']
      ],
      edges: [
        ['M388,274 V404 H613'], ['M926,404 H975'], ['M1147,406 H1367 V542'],
        ['M1218,588 H1163'], ['M1081,647 V667 H1231'],
        ['M1061,346 V247 H916', 'loop'], ['M998,588 H850 V262', 'loop'], ['M602,226 H542', 'loop']
      ],
      labels: [['SÍ', 1231, 386, 'y'], ['NO', 1074, 307, 'n'], ['SÍ', 1153, 644, 'y'], ['NO', 968, 593, 'n']],
      note: null,
      input: 'Solicitud aprobada + plantilla técnica + documentos anexos',
      output: 'Requerimiento admitido, o correo con observaciones y reenvío'
    },
    B3: {
      title: 'Flujo B · Desarrollo, control y respuesta del cliente',
      sub: 'Tres bucles: requisitos de entrada, validación interna/comercial y observaciones del cliente.',
      L: L4, lanes: ['PLANNER / JEFE', 'ARQUITECTURA', 'COMERCIAL', 'CLIENTE'],
      nodes: [
        ['p', 221, 180, 311, 70, 'Planner coordina; jefe asigna responsable y plazo interno'],
        ['p', 223, 316, 285, 70, 'Elaborar o validar plano existente'],
        ['d', 562, 272, 189, 115, '¿Jefe / coordinador conforme?'],
        ['p', 804, 288, 277, 72, 'Arquitectura carga datos / plano y envía correo'],
        ['d', 1120, 406, 175, 113, '¿Comercial conforme?'],
        ['p', 1317, 425, 220, 71, 'Comercial envía plano al cliente'],
        ['d', 1277, 572, 157, 110, '¿Respuesta?'],
        ['sg', 1450, 522, 104, 43, 'PROSIGUE → C'],
        ['sn', 1450, 576, 104, 43, 'CANCELADO'],
        ['sa', 1450, 631, 104, 43, 'POSTERGADO']
      ],
      edges: [
        ['M369,250 V316'], ['M508,330 H562'], ['M751,330 H804'], ['M942,360 V462 H1120'],
        ['M1295,462 H1317'], ['M1355,496 V572'],
        ['M1434,627 H1442', 'plain'], ['M1442,544 V652', 'plain'],
        ['M1442,544 H1450'], ['M1442,598 H1450'], ['M1442,652 H1450'],
        ['M657,387 V428 H366 V386', 'loop'], ['M1207,519 V552 H366 V386', 'loop'],
        ['M1277,627 H1262 V662 H366 V386', 'loop']
      ],
      labels: [['NO', 547, 411, 'n'], ['SÍ', 779, 307, 'y'], ['NO', 979, 535, 'n'], ['SÍ', 1306, 440, 'y'], ['CORREGIR', 1040, 643, 'n']],
      note: 'Arquitectura registra el plano y correo; Comercial registra conformidad por correo o estado del proyecto.',
      input: 'Solicitud admitida, responsable, plantilla y planos existentes',
      output: 'Plano + datos técnicos cargados + correo + respuesta: continúa, corregir, cancelar o postergar'
    },

    /* ---------- FLUJO C ---------- */
    C1: {
      title: 'Flujo C · Solicitud, aprobación y admisión',
      sub: 'La solicitud incorpora información acumulada: plano conforme y datos pendientes de Presupuestos.',
      L: L3, lanes: ['COMERCIAL', 'PLANNER / GERENCIA', 'INGENIERÍA Y PRESUPUESTOS'],
      nodes: [
        ['p', 225, 182, 413, 88, 'Plano conforme + completar plantilla de Presupuestos + proponer tipo y fecha + correo'],
        ['p', 241, 364, 361, 83, 'Planner o Gerencia revisa y aprueba solicitud'],
        ['d', 655, 351, 152, 113, '¿Aprobada?'],
        ['p', 909, 538, 318, 76, 'Presupuestos revisa los requisitos mínimos'],
        ['d', 1290, 524, 174, 116, '¿Completo?'],
        ['p', 243, 541, 361, 80, 'Comercial subsana con plantilla observada y correo'],
        ['e', 1336, 641, 217, 48, 'REQUERIMIENTO ADMITIDO']
      ],
      edges: [
        ['M424,270 V364'], ['M602,406 H655'], ['M807,406 H1067 V538'], ['M1227,582 H1290'],
        ['M731,464 V503 H424 V541', 'loop'], ['M1325,605 V661 H424 V621', 'loop'],
        ['M243,581 H211 V226 H225', 'loop'], ['M1464,582 H1507 V641']
      ],
      labels: [['SÍ', 853, 394, 'y'], ['NO', 651, 482, 'n'], ['NO', 1109, 633, 'n'], ['SÍ', 1497, 630, 'y']],
      note: null,
      input: 'Plano aprobado + plantilla completada + modalidad solicitada + correo',
      output: 'Solicitud aprobada y admitida, o devolución documentada y subsanación'
    },
    C2: {
      title: 'Flujo C · Asignación, metrados y partidas',
      sub: 'La asignación la coordina Planner; las jefaturas designan personal. El avance paralelo converge antes de consolidar.',
      L: L3, lanes: ['PLANNER / GERENCIA', 'INGENIERÍA Y PRESUP.', 'ARQUITECTURA'],
      nodes: [
        ['p', 229, 183, 366, 89, 'Planner coordina con gerente de Ingeniería: designar presupuestador'],
        ['d', 651, 176, 193, 127, '¿Requiere metrados?'],
        ['p', 920, 372, 324, 83, 'Presupuestos avanza partidas disponibles'],
        ['p', 948, 533, 335, 86, 'Planner coordina con jefe de Arquitectura; este designa responsable'],
        ['p', 1302, 533, 256, 86, 'Arquitectura desarrolla metrados y carga datos / correo'],
        ['e', 570, 549, 323, 69, 'PRESUPUESTO CONSOLIDADO']
      ],
      edges: [
        ['M596,240 H651'], ['M748,303 V414 H920'], ['M844,240 H1272 V533'], ['M1283,576 H1302'],
        ['M1081,455 V500 H731 V549'], ['M1430,619 V650 H731 V618']
      ],
      labels: [['SÍ', 951, 218, 'y'], ['NO: solo Presupuestos', 757, 334, 'n']],
      note: 'Presupuestos solo consolida cuando dispone de los metrados requeridos y versiones compatibles.',
      input: 'Requerimiento completo y admitido; modalidad presupuestal y fecha',
      output: 'Responsables asignados; partidas + metrados, si aplican; presupuesto consolidado'
    },
    C3: {
      title: 'Flujo C · Entrega del presupuesto y presentación',
      sub: 'Comercial debe dar conformidad al presupuesto antes de que Arquitectura prepare la presentación final.',
      L: L3, lanes: ['INGENIERÍA Y PRESUP.', 'COMERCIAL', 'ARQUITECTURA'],
      nodes: [
        ['p', 226, 186, 355, 88, 'Presupuestos completa datos, carga presupuesto y envía correo'],
        ['d', 643, 346, 214, 129, '¿Comercial aprueba presupuesto?'],
        ['p', 920, 372, 263, 79, 'Autoriza elaboración de presentación'],
        ['p', 1185, 535, 346, 90, 'Arquitectura prepara presentación final y registra entregable'],
        ['p', 230, 550, 450, 87, 'Comercial valida presentación; si observa, devuelve a Arquitectura']
      ],
      edges: [
        ['M404,274 V410 H643'], ['M857,410 H920'], ['M1051,451 V580 H1185'],
        ['M1358,625 V656 H456 V637'], ['M750,475 V511 H319 V274', 'loop']
      ],
      labels: [['NO → devolver a Presupuestos', 577, 490, 'n'], ['SÍ', 889, 392, 'y']],
      note: 'Bucle 2: Presupuestos corrige. Bucle 3: Arquitectura ajusta presentación hasta conformidad comercial.',
      input: 'Presupuesto consolidado y archivo cargado; correo de entrega',
      output: 'Presupuesto validado por Comercial + presentación final lista para envío'
    },
    C4: {
      title: 'Flujo C · Oferta al cliente y resultado',
      sub: 'Comercial envía la propuesta y mantiene el seguimiento; las modificaciones activan un nuevo ciclo.',
      L: L3, lanes: ['COMERCIAL', 'CLIENTE', 'PLATAFORMA / CONTROL'],
      nodes: [
        ['p', 248, 184, 404, 86, 'Comercial envía presentación y presupuesto + correo formal'],
        ['p', 723, 370, 281, 78, 'Cliente revisa la propuesta'],
        ['d', 1075, 352, 170, 116, '¿Resultado?'],
        ['sg', 1278, 231, 264, 64, 'GANADA'],
        ['sr', 1278, 310, 264, 64, 'PERDIDA'],
        ['sn', 1278, 390, 264, 64, 'CANCELADA'],
        ['sa', 1263, 490, 295, 81, 'AJUSTES → rutas de modificación'],
        ['p', 488, 564, 502, 84, 'Registrar estado, motivo y próxima acción en plataforma']
      ],
      edges: [
        ['M451,270 V408 H723'], ['M1004,408 H1075'], ['M1160,352 V262 H1278'],
        ['M1245,408 H1261 V342 H1278'], ['M1245,410 H1261 V422 H1278'],
        ['M1202,439 V530 H1263'], ['M1160,468 V606 H990']
      ],
      labels: [],
      note: 'Planner verifica el seguimiento, la fecha de respuesta y el registro de cada resultado.',
      input: 'Presentación validada, presupuesto y correo formal de oferta',
      output: 'Resultado documentado: ganado, perdido, cancelado o nueva ronda de modificaciones'
    },
    C5: {
      title: 'Flujo C · Tres rutas de modificación del cliente',
      sub: 'Las rutas se separan en una sola decisión; tras cada ajuste se revalida y se vuelve a presentar.',
      L: L4, lanes: ['COMERCIAL / CLIENTE', 'PRESUPUESTOS', 'ARQUITECTURA', 'VALIDACIÓN Y REENVÍO'],
      nodes: [
        ['p', 228, 180, 235, 66, 'Cliente solicita ajustes'],
        ['d', 503, 170, 163, 107, '¿Qué cambia?'],
        ['p', 701, 181, 246, 65, '1 · Solo presupuesto'],
        ['p', 993, 181, 230, 65, '2 · Cambia plano'],
        ['p', 1269, 181, 255, 65, '3 · Ambos, ajuste menor'],
        ['p', 701, 320, 246, 80, 'Presupuestos actualiza partidas / marcas'],
        ['p', 993, 472, 230, 88, 'Arquitectura corrige plano y repite validaciones'],
        ['p', 993, 320, 230, 79, 'Presupuestos actualiza el impacto económico'],
        ['p', 1267, 472, 130, 90, 'Arquitectura: ajuste menor'],
        ['p', 1410, 320, 126, 80, 'Presupuestos: ajuste menor'],
        ['p', 1321, 592, 212, 60, 'Conciliar versiones'],
        ['p', 632, 599, 312, 62, 'Comercial valida propuesta actualizada'],
        ['e', 231, 596, 322, 69, 'Reenvío al cliente y nueva decisión']
      ],
      edges: [
        ['M463,223 H503'], ['M666,223 H701'], ['M599,180 V158 H1108 V181'], ['M569,180 V149 H1397 V181'],
        ['M824,246 V320'], ['M824,400 V599'], ['M1223,213 H1247 V516 H1223'], ['M1108,472 V399'],
        ['M993,359 H903 V599'], ['M1332,246 V472'], ['M1473,246 V320'], ['M1332,562 V592'],
        ['M1473,400 V592'], ['M1321,622 H944'], ['M632,630 H553']
      ],
      labels: [],
      note: 'Planner controla responsables y versiones; el retorno se repite hasta cierre o nueva decisión.',
      input: 'Observaciones del cliente y versiones previas del plano y presupuesto',
      output: 'Nueva versión validada por Comercial y formalmente reenviada al cliente'
    }
  };

  function fo(x, y, w, h, html) {
    return '<foreignObject x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '">' +
      '<div xmlns="http://www.w3.org/1999/xhtml" class="fo">' + html + '</div></foreignObject>';
  }

  function render(key) {
    var f = F[key]; if (!f) return '';
    var L = f.L, s = '';
    s += '<svg class="flow-svg" viewBox="30 136 1540 706" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg">';
    // carriles
    for (var i = 0; i < L.n; i++) {
      var y = L.top + i * L.h;
      s += '<rect class="fl-ln ' + (i % 2 ? 'b' : 'a') + '" x="40" y="' + y + '" width="1520" height="' + L.h + '"/>';
      s += '<rect class="fl-lh" x="40" y="' + y + '" width="162" height="' + L.h + '"/>';
      s += fo(48, y, 146, L.h, '<span class="fl-lane">' + f.lanes[i] + '</span>');
    }
    // nota
    if (f.note) {
      s += '<rect class="fl-note" x="218" y="686" width="1315" height="28" rx="14"/>';
      s += fo(230, 686, 1291, 28, '<span class="fl-notet">' + f.note + '</span>');
    }
    // conectores
    f.edges.forEach(function (e) {
      var kind = e[1] || '';
      var cls = kind === 'loop' ? 'fl-e loop' : 'fl-e';
      var mk = (kind === 'plain' || kind === 'join') ? '' : (kind === 'loop' ? ' marker-end="url(#fl-arrow-loop)"' : ' marker-end="url(#fl-arrow)"');
      s += '<path class="' + cls + '" d="' + e[0] + '"' + mk + '/>';
      if (kind === 'join' && e[2]) s += '<circle class="fl-dot" cx="' + e[2][0] + '" cy="' + e[2][1] + '" r="5"/>';
    });
    // nodos
    f.nodes.forEach(function (n) {
      var t = n[0], x = n[1], y = n[2], w = n[3], h = n[4], tx = n[5];
      if (t === 'd') {
        s += '<polygon class="fl-d" points="' + (x + w / 2) + ',' + y + ' ' + (x + w) + ',' + (y + h / 2) + ' ' + (x + w / 2) + ',' + (y + h) + ' ' + x + ',' + (y + h / 2) + '"/>';
        s += fo(x + w * 0.17, y + h * 0.16, w * 0.66, h * 0.68, '<span class="fl-tx d">' + tx + '</span>');
      } else {
        var c = t === 'p' ? 'fl-p' : (t === 'e' ? 'fl-end' : 'fl-st ' + t);
        s += '<rect class="' + c + '" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (t === 'p' ? 12 : 14) + '"/>';
        s += fo(x + 8, y + 4, w - 16, h - 8, '<span class="fl-tx ' + t + '">' + tx + '</span>');
      }
    });
    // etiquetas de decisión
    f.labels.forEach(function (l) {
      var w = Math.max(42, l[0].length * 9.4 + 22);
      s += '<g class="fl-lb ' + l[3] + '"><rect x="' + (l[1] - w / 2) + '" y="' + (l[2] - 13) + '" width="' + w + '" height="26" rx="13"/>' +
        '<text x="' + l[1] + '" y="' + (l[2] + 5) + '" text-anchor="middle">' + l[0] + '</text></g>';
    });
    // input / output
    s += '<rect class="fl-io" x="47" y="740" width="740" height="92" rx="16"/>';
    s += '<rect class="fl-io o" x="802" y="740" width="750" height="92" rx="16"/>';
    s += fo(64, 744, 710, 84, '<div class="fl-iot"><b>INPUT</b><span>' + f.input + '</span></div>');
    s += fo(819, 744, 720, 84, '<div class="fl-iot o"><b>OUTPUT</b><span>' + f.output + '</span></div>');
    s += '</svg>';
    return s;
  }

  /* Vista panorámica: las nueve partes oficiales (A → B1-B3 → C1-C5) en una
     sola lámina, unidas en orden y diferenciadas por sección. */
  var SEC = {
    A: { c: '#1F6FD6', n: 'A · Calificación y conversión' },
    B: { c: '#12B3AE', n: 'B · Desarrollo de la solución' },
    C: { c: '#E59A1A', n: 'C · Presupuesto, propuesta y cierre' }
  };
  var ORDER = [
    ['A', 'A', 'Calificación y conversión'], ['B1', 'B', 'Preparación y reunión'], ['B2', 'B', 'Admisión de Arquitectura'],
    ['B3', 'B', 'Desarrollo y respuesta'], ['C1', 'C', 'Solicitud'], ['C2', 'C', 'Asignación'],
    ['C3', 'C', 'Presupuesto'], ['C4', 'C', 'Oferta'], ['C5', 'C', 'Modificaciones']
  ];
  function renderAll() {
    var W = 1540, H = 706, HB = 76, GX = 150, GY = 150, M = 90, P = 16;
    var TW = 2 * M + 3 * W + 2 * GX, TH = 2 * M + 3 * (HB + H) + 2 * GY;
    var s = '<svg class="flow-all-svg" viewBox="0 0 ' + TW + ' ' + TH + '" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg"><defs>';
    Object.keys(SEC).forEach(function (k) {
      s += '<marker id="fa-m' + k + '" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="4.5" markerHeight="4.5" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="' + SEC[k].c + '"/></marker>';
    });
    s += '</defs>';
    function pos(i) { var c = i % 3, r = Math.floor(i / 3); return { x: M + c * (W + GX), y: M + r * (HB + H + GY) }; }
    // conectores entre partes (debajo de las tarjetas)
    for (var i = 0; i < ORDER.length - 1; i++) {
      var a = pos(i), b = pos(i + 1), col = SEC[ORDER[i + 1][1]].c, k = ORDER[i + 1][1];
      var ay = a.y + HB + H / 2, by = b.y + HB + H / 2, d;
      if (i % 3 < 2) d = 'M' + (a.x + W + P) + ',' + ay + ' H' + (b.x - P - 4);
      else {
        var gy = a.y + HB + H + P + (GY - 2 * P) / 2;
        d = 'M' + (a.x + W + P) + ',' + ay + ' H' + (TW - M / 2) + ' V' + gy + ' H' + (M / 2) + ' V' + by + ' H' + (b.x - P - 4);
      }
      s += '<path class="fa-ln" d="' + d + '" stroke="' + col + '" marker-end="url(#fa-m' + k + ')"/>';
    }
    ORDER.forEach(function (o, i) {
      var p = pos(i), sc = SEC[o[1]];
      s += '<g class="fa-card fa-' + o[1] + '">';
      s += '<rect class="fa-fr" x="' + (p.x - P) + '" y="' + (p.y - P) + '" width="' + (W + 2 * P) + '" height="' + (HB + H + 2 * P) + '" rx="30" stroke="' + sc.c + '"/>';
      s += '<rect x="' + p.x + '" y="' + p.y + '" width="' + W + '" height="' + (HB - 12) + '" rx="16" fill="' + sc.c + '"/>';
      s += '<text class="fa-code" x="' + (p.x + 26) + '" y="' + (p.y + 47) + '">' + o[0] + '</text>';
      s += '<text class="fa-name" x="' + (p.x + 26 + o[0].length * 30 + 22) + '" y="' + (p.y + 44) + '">' + o[2] + '</text>';
      s += '<text class="fa-sec" x="' + (p.x + W - 26) + '" y="' + (p.y + 42) + '" text-anchor="end">' + sc.n + '</text>';
      s += render(o[0]).replace('<svg class="flow-svg" ', '<svg x="' + p.x + '" y="' + (p.y + HB) + '" width="' + W + '" height="' + H + '" overflow="visible" ');
      s += '</g>';
    });
    return s + '</svg>';
  }

  window.FLUJOS = { data: F, render: render, renderAll: renderAll };
})();
