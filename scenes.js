// ================================================
//  SELFIE WALL — SCENE "STICKER VISO" (v2, stile animazione moderna)
//  Illustrazioni originali disegnate in canvas (1000 x 1080).
//  head = punto dove va il viso ritagliato: centro x/y e altezza h
// ================================================
var SW_SCENES = (function(){
  var SKIN = '#e3a880';

  /* ---------- colori ---------- */
  function rgb(h){ h = h.replace('#', ''); if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2]; var n = parseInt(h, 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
  function mix(a, b, t){ var A = rgb(a), B = rgb(b); return 'rgb(' + Math.round(A[0] + (B[0] - A[0]) * t) + ',' + Math.round(A[1] + (B[1] - A[1]) * t) + ',' + Math.round(A[2] + (B[2] - A[2]) * t) + ')'; }
  function L(c, t){ return mix(c, '#ffffff', t); }
  function D(c, t){ return mix(c, '#000000', t); }
  function rgba(h, a){ var A = rgb(h); return 'rgba(' + A[0] + ',' + A[1] + ',' + A[2] + ',' + a + ')'; }
  function rng(seed){ return function(){ seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; }

  /* ---------- primitive ---------- */
  function lin(c, x0, y0, x1, y1, stops){ var g = c.createLinearGradient(x0, y0, x1, y1); stops.forEach(function(s, i){ if (typeof s === 'string') g.addColorStop(i / (stops.length - 1), s); else g.addColorStop(s[0], s[1]); }); return g; }
  function rad(c, x, y, r0, r1, stops){ var g = c.createRadialGradient(x, y, r0, x, y, r1); stops.forEach(function(s, i){ if (typeof s === 'string') g.addColorStop(i / (stops.length - 1), s); else g.addColorStop(s[0], s[1]); }); return g; }
  function rr(c, x, y, w, h, r){
    c.beginPath(); c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.quadraticCurveTo(x + w, y, x + w, y + r);
    c.lineTo(x + w, y + h - r); c.quadraticCurveTo(x + w, y + h, x + w - r, y + h); c.lineTo(x + r, y + h);
    c.quadraticCurveTo(x, y + h, x, y + h - r); c.lineTo(x, y + r); c.quadraticCurveTo(x, y, x + r, y); c.closePath();
  }
  function glow(c, x, y, r, col, a){ c.fillStyle = rad(c, x, y, 0, r, [[0, rgba(col, a == null ? 0.8 : a)], [1, rgba(col, 0)]]); c.fillRect(x - r, y - r, r * 2, r * 2); }
  function ground(c, x, y, rx, ry, a){ c.save(); c.translate(x, y); c.scale(1, ry / rx); c.fillStyle = rad(c, 0, 0, 0, rx, [[0, 'rgba(0,0,0,' + a + ')'], [1, 'rgba(0,0,0,0)']]); c.beginPath(); c.arc(0, 0, rx, 0, Math.PI * 2); c.fill(); c.restore(); }
  function vignette(c, W, H, a){ c.fillStyle = rad(c, W / 2, H * 0.45, H * 0.35, H * 0.9, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,' + a + ')']]); c.fillRect(0, 0, W, H); }
  function bokeh(c, W, H, n, seed, cols, y0, y1, r0, r1, a){
    var r = rng(seed);
    for (var i = 0; i < n; i++){ var x = r() * W, y = y0 + r() * (y1 - y0), s = r0 + r() * (r1 - r0), col = cols[Math.floor(r() * cols.length)];
      c.fillStyle = rad(c, x, y, 0, s, [[0, rgba(col, a)], [0.6, rgba(col, a * 0.6)], [1, rgba(col, 0)]]); c.beginPath(); c.arc(x, y, s, 0, 7); c.fill(); }
  }
  // riempimento con volume (luce da sinistra-alto)
  function volume(c, col, x0, y0, x1, y1, k){
    k = k == null ? 0.22 : k;
    c.fillStyle = lin(c, x0, y0, x1, y1, [[0, L(col, k)], [0.45, col], [1, D(col, k * 1.5)]]); c.fill();
  }
  function edge(c, col, w){ c.lineWidth = w || 2.5; c.strokeStyle = D(col, 0.35); c.lineJoin = 'round'; c.stroke(); }
  // arto affusolato con volume
  function limb(c, x1, y1, x2, y2, w1, w2, col){
    var dx = x2 - x1, dy = y2 - y1, len = Math.sqrt(dx * dx + dy * dy) || 1, nx = -dy / len, ny = dx / len, a = Math.atan2(dy, dx);
    c.beginPath();
    c.arc(x1, y1, w1 / 2, a + Math.PI / 2, a - Math.PI / 2);
    c.lineTo(x2 + nx * -w2 / 2, y2 + ny * -w2 / 2);
    c.arc(x2, y2, w2 / 2, a - Math.PI / 2, a + Math.PI / 2);
    c.closePath();
    var m = Math.max(w1, w2) / 2;
    c.fillStyle = lin(c, (x1 + x2) / 2 + nx * m, (y1 + y2) / 2 + ny * m, (x1 + x2) / 2 - nx * m, (y1 + y2) / 2 - ny * m, [[0, D(col, 0.28)], [0.35, col], [0.75, L(col, 0.12)], [1, D(col, 0.15)]]);
    c.fill(); edge(c, col, 2);
  }
  function arm(c, pts, w, sleeve, mode){   // pts: spalla, gomito, polso · mode: long | short | bare
    mode = mode || 'long';
    var fore = mode === 'long' ? sleeve : SKIN;
    limb(c, pts[1][0], pts[1][1], pts[2][0], pts[2][1], w * 0.86, w * 0.7, fore);
    if (mode === 'short'){
      limb(c, pts[0][0], pts[0][1], pts[1][0], pts[1][1], w * 0.92, w * 0.82, SKIN);
      var mx = pts[0][0] + (pts[1][0] - pts[0][0]) * 0.55, my = pts[0][1] + (pts[1][1] - pts[0][1]) * 0.55;
      limb(c, pts[0][0], pts[0][1], mx, my, w * 1.08, w * 1.02, sleeve);
    } else limb(c, pts[0][0], pts[0][1], pts[1][0], pts[1][1], w, w * 0.88, mode === 'bare' ? SKIN : sleeve);
  }
  function fist(c, x, y, r, ang, col){
    col = col || SKIN; c.save(); c.translate(x, y); c.rotate(ang || 0);
    c.beginPath(); c.ellipse(0, 0, r * 1.05, r * 0.9, 0, 0, Math.PI * 2);
    c.fillStyle = rad(c, -r * 0.35, -r * 0.4, r * 0.1, r * 1.3, [L(col, 0.18), col, D(col, 0.25)]); c.fill(); edge(c, col, 2);
    c.strokeStyle = D(col, 0.3); c.lineWidth = 2; for (var i = -1; i <= 1; i++){ c.beginPath(); c.moveTo(r * 0.55, i * r * 0.32); c.lineTo(r * 0.95, i * r * 0.32); c.stroke(); }
    c.beginPath(); c.ellipse(-r * 0.2, r * 0.55, r * 0.45, r * 0.26, -0.4, 0, Math.PI * 2); c.fillStyle = D(col, 0.06); c.fill(); edge(c, col, 1.5);
    c.restore();
  }
  function neck(c, x, y, w, h){
    rr(c, x - w / 2, y, w, h, w * 0.3); c.fillStyle = lin(c, x - w / 2, 0, x + w / 2, 0, [D(SKIN, 0.25), SKIN, D(SKIN, 0.15)]); c.fill();
    c.fillStyle = lin(c, 0, y, 0, y + h * 0.6, ['rgba(60,25,10,.45)', 'rgba(60,25,10,0)']); c.fillRect(x - w / 2, y, w, h * 0.6);
  }
  function torsoPath(c, cx, top, wt, wb, h, sh){
    sh = sh || 70;
    c.beginPath();
    c.moveTo(cx - wt / 2, top + sh);
    c.bezierCurveTo(cx - wt / 2, top + sh * 0.25, cx - wt / 2 + sh * 0.45, top, cx - wt * 0.18, top - 4);
    c.quadraticCurveTo(cx, top + 14, cx + wt * 0.18, top - 4);
    c.bezierCurveTo(cx + wt / 2 - sh * 0.45, top, cx + wt / 2, top + sh * 0.25, cx + wt / 2, top + sh);
    c.bezierCurveTo(cx + wt / 2 - 6, top + h * 0.55, cx + wb / 2 + 8, top + h * 0.8, cx + wb / 2, top + h);
    c.lineTo(cx - wb / 2, top + h);
    c.bezierCurveTo(cx - wb / 2 - 8, top + h * 0.8, cx - wt / 2 + 6, top + h * 0.55, cx - wt / 2, top + sh);
    c.closePath();
  }
  function torso(c, cx, top, wt, wb, h, col, k){
    torsoPath(c, cx, top, wt, wb, h); c.fillStyle = lin(c, cx - wt / 2, 0, cx + wt / 2, 0, [[0, D(col, 0.3)], [0.25, L(col, k || 0.1)], [0.6, col], [1, D(col, 0.38)]]); c.fill();
    c.save(); torsoPath(c, cx, top, wt, wb, h); c.clip(); c.fillStyle = lin(c, 0, top, 0, top + h, [[0, 'rgba(0,0,0,0)'], [0.75, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.25)']]); c.fillRect(cx - wt, top, wt * 2, h);
    c.fillStyle = rad(c, cx, top, 0, wt * 0.32, [[0, 'rgba(0,0,0,.35)'], [1, 'rgba(0,0,0,0)']]); c.fillRect(cx - wt, top - 10, wt * 2, wt * 0.4); c.restore();
    torsoPath(c, cx, top, wt, wb, h); edge(c, col, 2.5);
  }
  function txt(c, s, x, y, size, col, weight, align){ c.font = (weight || '900') + ' ' + size + 'px "Bebas Neue", Impact, sans-serif'; c.textAlign = align || 'center'; c.textBaseline = 'middle'; c.fillStyle = col; c.fillText(s, x, y); }
  function metal(c, x0, y0, x1, y1, base){ var g = base || 'gold'; var st = g === 'gold' ? ['#6e4f0e', '#f6dc7b', '#b8892a', '#fff1b2', '#8a6416'] : ['#5d6670', '#f2f5f8', '#9aa4ad', '#ffffff', '#6c757d']; return lin(c, x0, y0, x1, y1, st); }
  function star4(c, x, y, r, col, a){ c.save(); c.globalAlpha = a == null ? 1 : a; c.fillStyle = col; c.beginPath(); c.moveTo(x, y - r); c.quadraticCurveTo(x, y, x + r, y); c.quadraticCurveTo(x, y, x, y + r); c.quadraticCurveTo(x, y, x - r, y); c.quadraticCurveTo(x, y, x, y - r); c.fill(); c.restore(); }
  function stars(c, W, H, n, seed, maxY){ var r = rng(seed); for (var i = 0; i < n; i++){ var x = r() * W, y = r() * maxY, s = r() * 1.8 + 0.4; c.fillStyle = 'rgba(255,255,255,' + (0.35 + r() * 0.65) + ')'; c.beginPath(); c.arc(x, y, s, 0, 7); c.fill(); if (r() > 0.93) star4(c, x, y, 9 + r() * 8, '#fff', 0.8); } }

  /* ================= 1. CALCIATORE ================= */
  function calciatore(c, W, H, t, S){
    c.fillStyle = lin(c, 0, 0, 0, 700, ['#040a1a', '#0d2347', '#1b3d6e']); c.fillRect(0, 0, W, 700);
    // tetto stadio
    c.fillStyle = '#060b16'; c.beginPath(); c.moveTo(0, 230); c.quadraticCurveTo(500, 150, W, 230); c.lineTo(W, 0); c.lineTo(0, 0); c.closePath(); c.fill();
    // tribune con folla sfocata
    c.fillStyle = lin(c, 0, 250, 0, 640, ['#101c33', '#1a2a47']); c.beginPath(); c.moveTo(0, 250); c.quadraticCurveTo(500, 190, W, 250); c.lineTo(W, 650); c.lineTo(0, 650); c.closePath(); c.fill();
    bokeh(c, W, H, 900, 7, ['#ffffff', '#ffd166', '#ef476f', '#4cc9f0', t.c1, t.acc, '#f8f9fa'], 250, 640, 3, 9, 0.5);
    // fari con flare
    [[90, 120], [910, 120]].forEach(function(p){ glow(c, p[0], p[1], 380, '#fff6d8', 0.55); glow(c, p[0], p[1], 90, '#ffffff', 0.95); star4(c, p[0], p[1], 70, 'rgba(255,255,255,.5)'); });
    // led board
    c.fillStyle = lin(c, 0, 640, 0, 700, [D(t.c1, 0.4), D(t.c1, 0.65)]); c.fillRect(0, 640, W, 60);
    c.save(); c.shadowColor = t.acc; c.shadowBlur = 18;
    for (var k = 0; k < 3; k++) txt(c, ('AUGURI ' + ((S && S.festeggiato) || '')).toUpperCase().trim(), 167 + k * 333, 672, 32, L(t.acc, 0.2));
    c.restore();
    // campo in prospettiva
    for (var s = 0; s < 9; s++){ var y0 = 700 + s * 44, y1 = y0 + 44; c.fillStyle = s % 2 ? '#2f8f3a' : '#37a043'; c.fillRect(0, y0, W, 44); }
    c.fillStyle = lin(c, 0, 700, 0, 1080, ['rgba(255,255,255,.18)', 'rgba(0,0,0,.25)']); c.fillRect(0, 700, W, 380);
    c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 6; c.beginPath(); c.moveTo(0, 760); c.lineTo(W, 760); c.stroke();
    c.beginPath(); c.ellipse(500, 1010, 360, 110, 0, Math.PI, 0); c.stroke();
    ground(c, 500, 1050, 260, 40, 0.45);
    // gambe
    var sock = t.c1, boot = '#141414';
    [[440, -1], [560, 1]].forEach(function(l){
      limb(c, l[0], 905, l[0] + l[1] * 6, 990, 82, 64, SKIN);
      limb(c, l[0] + l[1] * 6, 975, l[0] + l[1] * 8, 1035, 70, 62, sock);
      c.save(); c.translate(l[0] + l[1] * 10, 1045); rr(c, -48 + l[1] * 8, -16, 96, 34, 16); c.fillStyle = lin(c, 0, -16, 0, 18, ['#3a3a3a', boot]); c.fill(); c.fillStyle = '#fff'; c.fillRect(-20 + l[1] * 10, -10, 26, 4); c.restore();
    });
    // pantaloncini
    var shorts = (t.c2 === '#050505' || t.c2 === '#0A0A0A' || t.c2 === '#000000') ? '#111418' : t.c2;
    c.beginPath(); c.moveTo(372, 818); c.lineTo(628, 818); c.lineTo(640, 930); c.lineTo(508, 935); c.lineTo(500, 900); c.lineTo(492, 935); c.lineTo(360, 930); c.closePath(); volume(c, shorts, 360, 818, 640, 935, 0.25); edge(c, shorts, 2);
    // braccia alzate
    arm(c, [[368, 590], [300, 470], [262, 360]], 64, t.c1, 'short');
    arm(c, [[632, 590], [700, 470], [738, 360]], 64, t.c1, 'short');
    fist(c, 258, 338, 38, -1.9); fist(c, 742, 338, 38, -1.2);
    // maglia a strisce
    neck(c, 500, 488, 86, 80);
    c.save(); torsoPath(c, 500, 545, 310, 268, 290); c.clip();
    for (var i = 0; i < 9; i++){ c.fillStyle = i % 2 ? t.c2 : t.c1; c.fillRect(320 + i * 42, 530, 42, 320); }
    c.fillStyle = lin(c, 345, 0, 655, 0, [[0, 'rgba(0,0,0,.45)'], [0.25, 'rgba(255,255,255,.12)'], [0.6, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.5)']]); c.fillRect(330, 530, 340, 320);
    c.fillStyle = lin(c, 0, 545, 0, 835, ['rgba(0,0,0,0)', 'rgba(0,0,0,.3)']); c.fillRect(330, 700, 340, 140);
    c.strokeStyle = 'rgba(0,0,0,.18)'; c.lineWidth = 3; [[430, 640, 470, 760], [580, 650, 545, 770]].forEach(function(f){ c.beginPath(); c.moveTo(f[0], f[1]); c.quadraticCurveTo((f[0] + f[2]) / 2 + 15, (f[1] + f[3]) / 2, f[2], f[3]); c.stroke(); });
    c.restore(); torsoPath(c, 500, 545, 310, 268, 290); edge(c, t.c1, 2);
    c.beginPath(); c.moveTo(452, 541); c.lineTo(500, 600); c.lineTo(548, 541); c.lineWidth = 12; c.strokeStyle = t.acc; c.lineJoin = 'round'; c.stroke();
    if (S && S.eta){ c.save(); c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 6; c.shadowOffsetY = 3; txt(c, String(S.eta), 500, 712, 118, '#ffffff'); c.restore(); }
    // pallone
    var bx = 700, by = 1012, br = 56;
    c.beginPath(); c.arc(bx, by, br, 0, 7); c.fillStyle = rad(c, bx - 18, by - 22, 4, br * 1.2, ['#ffffff', '#e9ecef', '#9aa1a8']); c.fill();
    c.fillStyle = '#1b1b1b'; c.beginPath(); for (var a = 0; a < 5; a++){ var an = a * Math.PI * 2 / 5 - Math.PI / 2; c.lineTo(bx + 4 + Math.cos(an) * 20, by + 2 + Math.sin(an) * 20); } c.closePath(); c.fill();
    [[0.2, 0.75], [1.45, 0.78], [2.7, 0.8], [3.95, 0.8], [5.2, 0.78]].forEach(function(q){ c.beginPath(); c.arc(bx + Math.cos(q[0]) * br * q[1], by + Math.sin(q[0]) * br * q[1], 9, 0, 7); c.fill(); });
    vignette(c, W, H, 0.35);
  }

  /* ================= 2. PILOTA ================= */
  function pilota(c, W, H, t){
    c.fillStyle = lin(c, 0, 0, 0, 600, ['#ff9a5a', '#ffc58f', '#ffe7c7']); c.fillRect(0, 0, W, 600);
    glow(c, 780, 260, 260, '#fff3c4', 0.8);
    // tribuna sfocata
    c.fillStyle = lin(c, 0, 330, 0, 560, ['#6b7a8f', '#4a586c']); c.fillRect(0, 330, W, 230);
    bokeh(c, W, H, 700, 11, ['#ffffff', '#ffd166', '#ef476f', '#118ab2', '#06d6a0'], 340, 555, 3, 8, 0.55);
    c.fillStyle = '#2b3442'; c.fillRect(0, 320, W, 16);
    for (var i = 0; i < 40; i++){ c.fillStyle = (i % 2) ? '#111' : '#f5f5f5'; c.fillRect(i * 25, 560, 25, 14); c.fillStyle = (i % 2) ? '#f5f5f5' : '#111'; c.fillRect(i * 25, 574, 25, 14); }
    c.fillStyle = lin(c, 0, 588, 0, H, ['#4a4f57', '#2b2e33']); c.fillRect(0, 588, W, H - 588);
    for (var k = 0; k < 10; k++){ c.fillStyle = k % 2 ? '#d62828' : '#f1f1f1'; c.beginPath(); c.moveTo(k * 100, 620); c.lineTo(k * 100 + 100, 620); c.lineTo(k * 100 + 90, 648); c.lineTo(k * 100 - 10, 648); c.closePath(); c.fill(); }
    c.strokeStyle = 'rgba(255,255,255,.25)'; c.lineWidth = 3; var r = rng(4); for (var m = 0; m < 26; m++){ var yy = 680 + r() * 380, xx = r() * W; c.beginPath(); c.moveTo(xx, yy); c.lineTo(xx + 80 + r() * 160, yy); c.stroke(); }
    // pilota
    neck(c, 500, 465, 86, 75);
    torso(c, 500, 520, 320, 300, 280, '#c1121f', 0.15);
    c.fillStyle = 'rgba(255,255,255,.92)'; c.fillRect(478, 525, 44, 260);
    c.beginPath(); c.moveTo(440, 520); c.quadraticCurveTo(500, 470, 560, 520); c.lineTo(548, 540); c.quadraticCurveTo(500, 505, 452, 540); c.closePath(); volume(c, '#1d1d1f', 440, 470, 560, 540);
    rr(c, 375, 590, 82, 42, 8); volume(c, '#ffd166', 375, 590, 457, 632); txt(c, '40', 416, 612, 32, '#1d1d1f');
    rr(c, 548, 600, 80, 30, 6); volume(c, '#f1f1f1', 548, 600, 628, 630);
    arm(c, [[365, 575], [320, 660], [300, 720]], 60, '#c1121f');
    arm(c, [[635, 575], [710, 460], [765, 335]], 60, '#c1121f');
    fist(c, 300, 735, 34, 1.4, '#1d1d1f'); fist(c, 770, 318, 34, -1.3, '#1d1d1f');
    c.lineCap = 'round'; c.lineWidth = 10; c.strokeStyle = metal(c, 770, 0, 790, 0, 'silver'); c.beginPath(); c.moveTo(772, 345); c.lineTo(796, 72); c.stroke();
    c.save(); c.translate(798, 74); for (var fy = 0; fy < 5; fy++) for (var fx = 0; fx < 6; fx++){ var w = Math.sin(fx * 0.9) * 10; c.fillStyle = (fx + fy) % 2 ? '#1b1b1b' : '#f8f8f8'; c.fillRect(fx * 30, fy * 30 + w, 30, 31); }
    c.fillStyle = lin(c, 0, 0, 180, 0, ['rgba(0,0,0,0)', 'rgba(0,0,0,.25)', 'rgba(255,255,255,.1)', 'rgba(0,0,0,.3)']); c.fillRect(0, -10, 180, 170); c.restore();
    // monoposto
    ground(c, 500, 1000, 470, 50, 0.55);
    c.beginPath(); c.moveTo(25, 840); c.bezierCurveTo(80, 790, 200, 760, 340, 742); c.bezierCurveTo(420, 712, 600, 708, 700, 722); c.lineTo(900, 742); c.bezierCurveTo(950, 752, 965, 800, 960, 880); c.lineTo(30, 880); c.closePath();
    c.fillStyle = lin(c, 0, 705, 0, 880, ['#ff4d4d', '#d90429', '#7a0010']); c.fill();
    c.save(); c.clip(); c.fillStyle = lin(c, 0, 740, 0, 780, ['rgba(255,255,255,.55)', 'rgba(255,255,255,0)']); c.fillRect(0, 735, W, 50); c.fillStyle = '#f1f1f1'; c.fillRect(150, 800, 780, 18); c.restore();
    txt(c, '40', 640, 800, 44, '#f1f1f1');
    rr(c, 858, 600, 128, 34, 8); c.fillStyle = lin(c, 0, 600, 0, 634, ['#3a3d42', '#16181b']); c.fill(); c.fillStyle = '#16181b'; c.fillRect(902, 634, 22, 100);
    rr(c, 0, 848, 175, 26, 8); c.fillStyle = lin(c, 0, 848, 0, 874, ['#3a3d42', '#16181b']); c.fill();
    [[232, 880], [792, 880]].forEach(function(w){
      c.beginPath(); c.arc(w[0], w[1], 124, 0, 7); c.fillStyle = rad(c, w[0] - 30, w[1] - 40, 10, 130, ['#3a3a3a', '#151515', '#050505']); c.fill();
      c.beginPath(); c.arc(w[0], w[1], 66, 0, 7); c.fillStyle = metal(c, w[0] - 66, w[1] - 66, w[0] + 66, w[1] + 66, 'silver'); c.fill();
      c.beginPath(); c.arc(w[0], w[1], 22, 0, 7); c.fillStyle = '#2b2b2b'; c.fill();
      c.strokeStyle = 'rgba(255,255,255,.12)'; c.lineWidth = 6; c.beginPath(); c.arc(w[0], w[1], 100, 3.6, 4.6); c.stroke();
    });
    vignette(c, W, H, 0.25);
  }

  /* ================= 3. MOTORINO ================= */
  function motorino(c, W, H){
    c.fillStyle = lin(c, 0, 0, 0, 500, ['#7cc6f2', '#bfe6fb', '#fff1d6']); c.fillRect(0, 0, W, 760);
    var fac = [['#e9b872', 0, 110], ['#d9774e', 250, 50], ['#efa8a0', 500, 90], ['#f2cf63', 750, 30]];
    fac.forEach(function(f, n){
      c.fillStyle = lin(c, f[1], 0, f[1] + 250, 0, [L(f[0], 0.08), f[0], D(f[0], 0.12)]); c.fillRect(f[1], f[2], 250, 730 - f[2]);
      c.fillStyle = D(f[0], 0.18); c.fillRect(f[1], f[2], 250, 14);
      for (var y = f[2] + 60; y < 640; y += 135) for (var x = f[1] + 38; x < f[1] + 220; x += 100){
        c.fillStyle = rgba('#000000', 0.18); c.fillRect(x + 5, y + 6, 66, 92);
        rr(c, x, y, 64, 88, 4); c.fillStyle = lin(c, x, y, x + 64, y + 88, ['#9fd3f0', '#2f4d66', '#16283a']); c.fill();
        c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.moveTo(x + 6, y + 6); c.lineTo(x + 30, y + 6); c.lineTo(x + 6, y + 40); c.closePath(); c.fill();
        c.fillStyle = lin(c, 0, y, 0, y + 88, ['#4f8a5b', '#2f5e3a']); c.fillRect(x - 14, y, 13, 88); c.fillRect(x + 65, y, 13, 88);
        if ((x + y + n) % 3 === 0){ c.fillStyle = '#3d2b1f'; c.fillRect(x - 16, y + 88, 96, 6); c.fillStyle = '#e63946'; [0, 1, 2, 3].forEach(function(q){ c.beginPath(); c.arc(x + 4 + q * 20, y + 84, 7, 0, 7); c.fill(); }); c.fillStyle = '#2d6a4f'; c.fillRect(x - 10, y + 84, 84, 5); }
      }
    });
    c.fillStyle = 'rgba(255,214,150,.25)'; c.fillRect(0, 0, W, 730);
    c.fillStyle = lin(c, 0, 730, 0, 780, ['#cdb9a8', '#a89382']); c.fillRect(0, 730, W, 50);
    c.fillStyle = lin(c, 0, 780, 0, H, ['#6b6f75', '#3e4146']); c.fillRect(0, 780, W, H - 780);
    c.fillStyle = 'rgba(255,255,255,.8)'; for (var d = 0; d < W; d += 150) c.fillRect(d, 1040, 90, 10);
    ground(c, 520, 1020, 380, 34, 0.5);
    // scooter: corpo posteriore
    var mint = '#8fd3c3';
    c.beginPath(); c.moveTo(470, 905); c.lineTo(470, 770); c.bezierCurveTo(500, 700, 640, 690, 720, 705); c.bezierCurveTo(820, 720, 850, 800, 845, 860); c.quadraticCurveTo(840, 905, 770, 905); c.closePath();
    c.fillStyle = lin(c, 470, 690, 470, 905, [L(mint, 0.35), mint, D(mint, 0.35)]); c.fill(); edge(c, mint, 2);
    c.fillStyle = 'rgba(255,255,255,.45)'; c.beginPath(); c.ellipse(660, 735, 120, 14, -0.05, 0, 7); c.fill();
    rr(c, 485, 680, 295, 38, 18); c.fillStyle = lin(c, 0, 680, 0, 718, ['#8a5a3c', '#5a3826']); c.fill();
    rr(c, 300, 870, 285, 34, 12); c.fillStyle = lin(c, 0, 870, 0, 904, [L(mint, 0.2), D(mint, 0.25)]); c.fill();
    // pilota
    neck(c, 520, 462, 84, 72);
    torso(c, 520, 515, 285, 255, 235, '#2b5fa6', 0.15);
    c.strokeStyle = metal(c, 0, 520, 0, 750, 'silver'); c.lineWidth = 5; c.beginPath(); c.moveTo(520, 528); c.lineTo(522, 748); c.stroke();
    limb(c, 482, 745, 372, 755, 84, 72, '#33507a'); limb(c, 372, 755, 368, 862, 70, 58, '#33507a');
    rr(c, 322, 858, 104, 34, 15); c.fillStyle = lin(c, 0, 858, 0, 892, ['#8a5a3c', '#4a2e1f']); c.fill();
    // scudo anteriore
    c.beginPath(); c.moveTo(228, 905); c.bezierCurveTo(232, 760, 238, 650, 255, 612); c.quadraticCurveTo(300, 590, 342, 612); c.bezierCurveTo(338, 700, 334, 800, 332, 905); c.closePath();
    c.fillStyle = lin(c, 228, 0, 342, 0, [L(mint, 0.3), mint, D(mint, 0.3)]); c.fill(); edge(c, mint, 2);
    arm(c, [[445, 575], [395, 580], [338, 548]], 52, '#244f8c');
    arm(c, [[598, 575], [470, 568], [340, 540]], 56, '#2b5fa6');
    fist(c, 330, 540, 30, 3.0);
    c.lineCap = 'round'; c.lineWidth = 14; c.strokeStyle = metal(c, 280, 520, 360, 600, 'silver'); c.beginPath(); c.moveTo(288, 605); c.lineTo(302, 532); c.lineTo(355, 528); c.stroke();
    c.beginPath(); c.arc(266, 588, 32, 0, 7); c.fillStyle = metal(c, 234, 556, 298, 620, 'silver'); c.fill(); c.beginPath(); c.arc(266, 588, 22, 0, 7); c.fillStyle = rad(c, 260, 580, 2, 24, ['#ffffff', '#fff3b0', '#e0c060']); c.fill();
    glow(c, 240, 590, 90, '#fff6cc', 0.35);
    [[272, 935], [748, 935]].forEach(function(w){ c.beginPath(); c.arc(w[0], w[1], 86, 0, 7); c.fillStyle = rad(c, w[0] - 20, w[1] - 25, 8, 90, ['#3a3a3a', '#111']); c.fill(); c.beginPath(); c.arc(w[0], w[1], 42, 0, 7); c.fillStyle = metal(c, w[0] - 42, w[1] - 42, w[0] + 42, w[1] + 42, 'silver'); c.fill(); });
    vignette(c, W, H, 0.2);
  }

  /* ================= 4. ROCKSTAR ================= */
  function rockstar(c, W, H){
    c.fillStyle = lin(c, 0, 0, 0, H, ['#0b0217', '#25073d', '#12031f']); c.fillRect(0, 0, W, H);
    bokeh(c, W, H, 140, 5, ['#ff4fd8', '#7b5cff', '#00e5ff', '#ffd166'], 0, 600, 10, 40, 0.35);
    c.globalCompositeOperation = 'lighter';
    [['#ffd166', 160, -0.15], ['#ff4fd8', 500, 0], ['#00e5ff', 840, 0.15]].forEach(function(s){
      c.save(); c.translate(s[1], -20); c.rotate(s[2]);
      c.fillStyle = lin(c, 0, 0, 0, 950, [[0, rgba(s[0], 0.55)], [1, rgba(s[0], 0)]]);
      c.beginPath(); c.moveTo(-18, 0); c.lineTo(18, 0); c.lineTo(250, 950); c.lineTo(-250, 950); c.closePath(); c.fill(); c.restore();
      glow(c, s[1], 0, 90, s[0], 0.9);
    });
    c.globalCompositeOperation = 'source-over';
    c.fillStyle = 'rgba(255,255,255,.06)'; c.fillRect(0, 600, W, 300);
    [[30, 610], [790, 610]].forEach(function(a){ rr(c, a[0], a[1], 180, 290, 10); c.fillStyle = lin(c, a[0], 0, a[0] + 180, 0, ['#2a2a2e', '#121214']); c.fill(); rr(c, a[0] + 18, a[1] + 54, 144, 210, 8); c.fillStyle = 'rgba(255,255,255,.06)'; c.fill(); c.fillStyle = '#c9a227'; c.fillRect(a[0] + 18, a[1] + 18, 60, 14); });
    c.fillStyle = lin(c, 0, 900, 0, H, ['#3a2318', '#1a0f0a']); c.fillRect(0, 900, W, 180);
    ground(c, 500, 1010, 240, 36, 0.6);
    // gambe
    limb(c, 455, 850, 425, 1005, 80, 66, '#18181b'); limb(c, 545, 850, 580, 1005, 80, 66, '#18181b');
    [[425, -1], [585, 1]].forEach(function(b){ rr(c, b[0] - 55 + b[1] * 10, 990, 110, 46, 18); c.fillStyle = lin(c, 0, 990, 0, 1036, ['#5a3a2a', '#2a160d']); c.fill(); });
    neck(c, 500, 488, 86, 80);
    torso(c, 500, 545, 330, 285, 320, '#1c1c1f', 0.18);
    c.beginPath(); c.moveTo(452, 548); c.lineTo(500, 690); c.lineTo(548, 548); c.closePath(); c.fillStyle = lin(c, 452, 0, 548, 0, ['#d9d9d9', '#ffffff', '#cfcfcf']); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.18)'; c.lineWidth = 4; c.beginPath(); c.moveTo(440, 560); c.quadraticCurveTo(415, 700, 425, 860); c.moveTo(560, 560); c.quadraticCurveTo(585, 700, 575, 860); c.stroke();
    c.fillStyle = metal(c, 0, 0, 30, 30, 'silver'); [[430, 640], [570, 640]].forEach(function(s){ c.beginPath(); c.arc(s[0], s[1], 6, 0, 7); c.fill(); });
    // chitarra sunburst
    c.save(); c.translate(452, 772); c.rotate(-0.45);
    rr(c, 70, -20, 370, 40, 6); c.fillStyle = lin(c, 0, -20, 0, 20, ['#8b5a2b', '#5a3618']); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 2; for (var f = 100; f < 430; f += 32){ c.beginPath(); c.moveTo(f, -20); c.lineTo(f, 20); c.stroke(); }
    rr(c, 430, -30, 86, 60, 12); c.fillStyle = '#2b1a0e'; c.fill();
    c.beginPath(); c.ellipse(-40, 0, 125, 98, 0, 0, Math.PI * 2); c.ellipse(-122, 0, 92, 118, 0, 0, Math.PI * 2);
    c.fillStyle = rad(c, -80, 0, 10, 160, ['#ffcf5a', '#e0541a', '#5a0a0a']); c.fill();
    c.fillStyle = 'rgba(255,255,255,.25)'; c.beginPath(); c.ellipse(-110, -60, 60, 16, -0.3, 0, 7); c.fill();
    rr(c, -98, -40, 26, 80, 4); c.fillStyle = '#111'; c.fill(); rr(c, -48, -40, 26, 80, 4); c.fill();
    c.strokeStyle = 'rgba(240,240,240,.85)'; c.lineWidth = 1.5; for (var s2 = -14; s2 <= 14; s2 += 5.6){ c.beginPath(); c.moveTo(-130, s2); c.lineTo(445, s2 * 0.8); c.stroke(); }
    c.restore();
    arm(c, [[645, 590], [705, 690], [762, 600]], 58, '#1c1c1f');
    arm(c, [[355, 590], [330, 700], [432, 790]], 58, '#1c1c1f');
    fist(c, 770, 590, 32, -0.8); fist(c, 445, 796, 32, 0.6);
    // pubblico con luci telefoni
    var r = rng(5); c.fillStyle = '#050208';
    for (var i = 0; i < 16; i++){ var x = i * 66 + r() * 20; c.beginPath(); c.ellipse(x, 1080, 46, 70, 0, Math.PI, 0); c.fill(); c.beginPath(); c.arc(x, 1000, 26, 0, 7); c.fill();
      if (r() > 0.45){ var hx = x + (r() - 0.5) * 40, hy = 930 - r() * 40; c.fillRect(hx - 6, hy, 12, 80); c.beginPath(); c.arc(hx, hy, 12, 0, 7); c.fill(); if (r() > 0.5) glow(c, hx, hy - 16, 22, '#ffffff', 0.85); } }
    vignette(c, W, H, 0.3);
  }

  /* ================= 5. ASTRONAUTA ================= */
  function astronauta(c, W, H, t, S, head){
    c.fillStyle = lin(c, 0, 0, 0, H, ['#02030b', '#0a1030', '#120a2e']); c.fillRect(0, 0, W, H);
    glow(c, 200, 260, 380, '#6a3df0', 0.35); glow(c, 760, 380, 420, '#1fb6ff', 0.25); glow(c, 520, 120, 260, '#ff4fd8', 0.18);
    stars(c, W, H, 260, 3, 860);
    // pianeta con atmosfera
    glow(c, 830, 190, 160, '#ffb38a', 0.45);
    c.beginPath(); c.arc(830, 190, 92, 0, 7); c.fillStyle = rad(c, 795, 160, 10, 110, ['#ffd3b0', '#f07c4a', '#7a2a1a']); c.fill();
    c.save(); c.translate(830, 190); c.rotate(-0.35); c.strokeStyle = 'rgba(255,214,180,.75)'; c.lineWidth = 9; c.beginPath(); c.ellipse(0, 0, 165, 34, 0, Math.PI * 1.05, Math.PI * 1.95, true); c.stroke(); c.restore();
    c.beginPath(); c.arc(130, 150, 38, 0, 7); c.fillStyle = rad(c, 118, 138, 4, 44, ['#bff3ff', '#2aa7d8', '#0b3d5c']); c.fill();
    // suolo lunare
    c.beginPath(); c.moveTo(0, 870); c.bezierCurveTo(260, 820, 700, 840, W, 890); c.lineTo(W, H); c.lineTo(0, H); c.closePath(); c.fillStyle = lin(c, 0, 830, 0, H, ['#b9bcc4', '#7a7e88', '#3f424a']); c.fill();
    [[180, 960, 80, 20], [770, 1015, 100, 24], [470, 1048, 56, 13]].forEach(function(k){ c.save(); c.translate(k[0], k[1]); c.scale(1, k[3] / k[2]); c.beginPath(); c.arc(0, 0, k[2], 0, 7); c.fillStyle = rad(c, 0, -k[2] * 0.4, 4, k[2], ['#5d616a', '#8a8e97']); c.fill(); c.restore(); });
    ground(c, 500, 1020, 230, 34, 0.5);
    // casco a bolla
    var hx = head.x, hy = head.y + 10, hr = head.h * 0.68;
    c.beginPath(); c.arc(hx, hy, hr, 0, 7); c.fillStyle = rad(c, hx - hr * 0.3, hy - hr * 0.4, hr * 0.1, hr, ['rgba(210,235,255,.18)', 'rgba(140,190,240,.12)', 'rgba(80,130,200,.28)']); c.fill();
    c.lineWidth = 10; c.strokeStyle = metal(c, hx - hr, hy - hr, hx + hr, hy + hr, 'silver'); c.stroke();
    // zaino e tuta
    rr(c, 296, 560, 408, 300, 44); c.fillStyle = lin(c, 296, 0, 704, 0, ['#8d97a3', '#cfd6de', '#7c8692']); c.fill();
    var suit = '#eef1f4';
    limb(c, 445, 855, 432, 995, 104, 92, suit); limb(c, 555, 855, 572, 995, 104, 92, suit);
    [[432, -1], [572, 1]].forEach(function(b){ rr(c, b[0] - 62, 985, 124, 58, 22); c.fillStyle = lin(c, 0, 985, 0, 1043, ['#a8b2bd', '#5e6873']); c.fill(); });
    torso(c, 500, 545, 390, 352, 320, suit, 0.08);
    c.beginPath(); c.ellipse(500, 548, 158, 42, 0, 0, Math.PI * 2); c.fillStyle = metal(c, 340, 510, 660, 590, 'silver'); c.fill();
    rr(c, 428, 640, 144, 102, 14); c.fillStyle = lin(c, 0, 640, 0, 742, ['#dfe4ea', '#aab3bd']); c.fill();
    ['#ef476f', '#06d6a0', '#ffd166'].forEach(function(col, i){ c.beginPath(); c.arc(462 + i * 38, 692, 12, 0, 7); c.fillStyle = rad(c, 458 + i * 38, 688, 1, 13, ['#ffffff', col, D(col, 0.4)]); c.fill(); });
    c.fillStyle = '#009246'; c.fillRect(342, 612, 22, 34); c.fillStyle = '#f4f4f4'; c.fillRect(364, 612, 22, 34); c.fillStyle = '#ce2b37'; c.fillRect(386, 612, 22, 34);
    arm(c, [[328, 595], [252, 720], [270, 838]], 90, suit);
    arm(c, [[672, 595], [762, 690], [800, 600]], 90, suit);
    fist(c, 272, 858, 44, 1.6, '#9aa4af'); fist(c, 806, 580, 44, -1.2, '#9aa4af');
    c.lineWidth = 7; c.strokeStyle = metal(c, 855, 0, 865, 0, 'silver'); c.beginPath(); c.moveTo(860, 1000); c.lineTo(860, 770); c.stroke();
    c.save(); c.beginPath(); c.moveTo(864, 772); c.bezierCurveTo(900, 760, 930, 790, 975, 776); c.lineTo(975, 846); c.bezierCurveTo(930, 860, 900, 830, 864, 842); c.closePath(); c.fillStyle = lin(c, 864, 0, 975, 0, [t.c1, L(t.c1, 0.2), D(t.c1, 0.2)]); c.fill(); c.clip(); c.fillStyle = t.acc; c.fillRect(864, 800, 112, 16); c.restore();
    // riflesso sul vetro del casco (sopra il viso viene comunque coperto, resta sul bordo)
    vignette(c, W, H, 0.3);
  }

  /* ================= 6. SUPEREROE ================= */
  function supereroe(c, W, H){
    c.fillStyle = lin(c, 0, 0, 0, H, ['#1c1446', '#6a2c70', '#f0745e', '#ffc75f']); c.fillRect(0, 0, W, H);
    glow(c, 500, 700, 420, '#ffd27a', 0.6);
    var r = rng(19), x;
    for (var layer = 0; layer < 2; layer++){
      var col = layer ? '#24133f' : '#3e2560', base = layer ? 1080 : 1000;
      for (x = -20; x < W; x += 60 + r() * 50){ var h = (layer ? 260 : 380) + r() * (layer ? 360 : 260), w = 60 + r() * 70;
        c.fillStyle = lin(c, x, 0, x + w, 0, [L(col, 0.08), col, D(col, 0.2)]); c.fillRect(x, base - h, w, h);
        c.fillStyle = layer ? 'rgba(255,214,120,.9)' : 'rgba(255,214,120,.45)';
        for (var wy = base - h + 22; wy < base - 20; wy += 34) for (var wx = x + 10; wx < x + w - 14; wx += 24) if (r() > 0.6) c.fillRect(wx, wy, 11, 16); }
    }
    c.globalCompositeOperation = 'lighter'; c.strokeStyle = 'rgba(255,230,180,.12)'; c.lineWidth = 4;
    for (var a = 0; a < 30; a++){ var an = a / 30 * Math.PI * 2; c.beginPath(); c.moveTo(500 + Math.cos(an) * 320, 620 + Math.sin(an) * 320); c.lineTo(500 + Math.cos(an) * 760, 620 + Math.sin(an) * 760); c.stroke(); }
    c.globalCompositeOperation = 'source-over';
    // mantello
    c.beginPath(); c.moveTo(372, 560); c.bezierCurveTo(300, 700, 220, 900, 120, 1080); c.lineTo(880, 1080); c.bezierCurveTo(780, 900, 700, 700, 628, 560); c.closePath();
    c.fillStyle = lin(c, 120, 0, 880, 0, ['#5a0b14', '#b3152b', '#e0283f', '#9b1024', '#4a0810']); c.fill();
    c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 10; [[420, 640, 300, 1070], [580, 640, 700, 1070], [500, 700, 500, 1070]].forEach(function(l){ c.beginPath(); c.moveTo(l[0], l[1]); c.quadraticCurveTo((l[0] + l[2]) / 2 + 20, (l[1] + l[3]) / 2, l[2], l[3]); c.stroke(); });
    ground(c, 500, 1050, 200, 26, 0.5);
    var blue = '#1f5fbf';
    limb(c, 455, 858, 445, 1015, 86, 70, blue); limb(c, 545, 858, 556, 1015, 86, 70, blue);
    [[445], [556]].forEach(function(b){ limb(c, b[0], 965, b[0], 1035, 86, 80, '#c1121f'); });
    neck(c, 500, 485, 94, 82);
    torso(c, 500, 545, 370, 255, 280, blue, 0.2);
    c.save(); torsoPath(c, 500, 545, 370, 255, 280); c.clip();
    [[440, 640], [560, 640]].forEach(function(p){ c.fillStyle = rad(c, p[0], p[1] - 20, 10, 90, ['rgba(255,255,255,.18)', 'rgba(255,255,255,0)']); c.fillRect(p[0] - 100, p[1] - 100, 200, 200); });
    c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 4; c.beginPath(); c.arc(445, 640, 58, 0.25, Math.PI - 0.25); c.moveTo(613, 640); c.arc(555, 640, 58, 0.25, Math.PI - 0.25); c.moveTo(500, 700); c.lineTo(500, 800); c.stroke();
    c.restore();
    c.beginPath(); c.moveTo(500, 588); c.lineTo(578, 618); c.lineTo(558, 718); c.lineTo(500, 760); c.lineTo(442, 718); c.lineTo(422, 618); c.closePath(); c.fillStyle = metal(c, 422, 588, 578, 760, 'gold'); c.fill();
    c.beginPath(); for (var p = 0; p < 10; p++){ var ang = p * Math.PI / 5 - Math.PI / 2, rd = p % 2 ? 17 : 40; c.lineTo(500 + Math.cos(ang) * rd, 668 + Math.sin(ang) * rd); } c.closePath(); c.fillStyle = lin(c, 460, 630, 540, 710, ['#ff4d5e', '#b3152b']); c.fill();
    rr(c, 372, 812, 256, 36, 10); c.fillStyle = metal(c, 372, 812, 628, 848, 'gold'); c.fill();
    rr(c, 388, 845, 224, 62, 20); volume(c, '#c1121f', 388, 845, 612, 907);
    arm(c, [[333, 592], [252, 720], [372, 832]], 72, blue);
    arm(c, [[667, 592], [748, 720], [628, 832]], 72, blue);
    fist(c, 382, 836, 38, 0.3, '#c1121f'); fist(c, 618, 836, 38, 2.8, '#c1121f');
    vignette(c, W, H, 0.25);
  }

  /* ================= 7. DJ ================= */
  function dj(c, W, H){
    c.fillStyle = lin(c, 0, 0, 0, H, ['#05010d', '#160634', '#0a0318']); c.fillRect(0, 0, W, H);
    bokeh(c, W, H, 120, 23, ['#00e5ff', '#ff2bd6', '#ffe600', '#8b5cff'], 0, 700, 8, 34, 0.45);
    c.globalCompositeOperation = 'lighter';
    [['#00e5ff', 0, 1080, 780, -40], ['#ff2bd6', 1000, 1080, 220, -40], ['#7bff00', 0, 880, 1000, 60], ['#ffe600', 1000, 820, 0, 160], ['#00e5ff', 500, 1080, 980, 0]].forEach(function(l){
      c.strokeStyle = rgba(l[0], 0.12); c.lineWidth = 16; c.beginPath(); c.moveTo(l[1], l[2]); c.lineTo(l[3], l[4]); c.stroke();
      c.strokeStyle = rgba(l[0], 0.8); c.lineWidth = 3; c.stroke();
    });
    glow(c, 150, 120, 200, '#ffffff', 0.35);
    c.globalCompositeOperation = 'source-over';
    c.beginPath(); c.arc(150, 120, 68, 0, 7); c.fillStyle = metal(c, 82, 52, 218, 188, 'silver'); c.fill();
    c.save(); c.beginPath(); c.arc(150, 120, 68, 0, 7); c.clip(); var r = rng(2);
    for (var gx = 82; gx < 220; gx += 14) for (var gy = 52; gy < 190; gy += 14){ c.fillStyle = 'rgba(255,255,255,' + (0.1 + r() * 0.6) + ')'; c.fillRect(gx, gy, 12, 12); } c.restore();
    neck(c, 500, 470, 86, 80);
    torso(c, 500, 528, 335, 312, 300, '#1b1b22', 0.2);
    var eq = [['#00e5ff', 52], ['#ff2bd6', 92], ['#ffe600', 70], ['#7bff00', 112], ['#8b5cff', 62]];
    c.save(); c.shadowBlur = 14; eq.forEach(function(b, i){ c.shadowColor = b[0]; c.fillStyle = b[0]; rr(c, 424 + i * 32, 700 - b[1], 22, b[1], 4); c.fill(); }); c.restore();
    c.lineWidth = 18; c.strokeStyle = lin(c, 390, 0, 610, 0, ['#2c2f36', '#5a606b', '#2c2f36']); c.beginPath(); c.arc(500, 520, 112, Math.PI * 0.05, Math.PI * 0.95); c.stroke();
    [395, 605].forEach(function(x){ c.beginPath(); c.arc(x, 542, 44, 0, 7); c.fillStyle = rad(c, x - 10, 530, 4, 46, ['#4a4f58', '#16181c']); c.fill(); c.beginPath(); c.arc(x, 542, 28, 0, 7); c.lineWidth = 4; c.strokeStyle = '#00e5ff'; c.shadowColor = '#00e5ff'; c.shadowBlur = 12; c.stroke(); c.shadowBlur = 0; });
    arm(c, [[648, 580], [722, 465], [762, 330]], 60, '#1b1b22');
    arm(c, [[352, 580], [318, 690], [342, 785]], 60, '#1b1b22');
    fist(c, 765, 312, 34, -1.4); fist(c, 346, 795, 34, 1.4);
    // consolle
    c.save(); c.shadowColor = 'rgba(0,229,255,.6)'; c.shadowBlur = 30;
    rr(c, 60, 790, 880, 300, 22); c.fillStyle = lin(c, 0, 790, 0, 1080, ['#2a2f3a', '#0b0d12']); c.fill(); c.restore();
    c.fillStyle = lin(c, 60, 0, 940, 0, ['#00e5ff', '#ff2bd6', '#ffe600', '#00e5ff']); c.fillRect(60, 858, 880, 6);
    c.save(); c.shadowColor = '#ff2bd6'; c.shadowBlur = 25; txt(c, 'PARTY', 500, 965, 120, '#ff6be6'); c.restore();
    rr(c, 40, 755, 920, 54, 12); c.fillStyle = lin(c, 0, 755, 0, 809, ['#3c4250', '#1c2028']); c.fill();
    [[255, 752], [745, 752]].forEach(function(d){
      c.save(); c.translate(d[0], d[1]); c.scale(1, 0.29);
      c.beginPath(); c.arc(0, 0, 150, 0, 7); c.fillStyle = rad(c, -40, -40, 10, 160, ['#2a2a2a', '#0b0b0b']); c.fill();
      c.strokeStyle = 'rgba(255,255,255,.07)'; c.lineWidth = 3; for (var g = 40; g < 150; g += 12){ c.beginPath(); c.arc(0, 0, g, 0, 7); c.stroke(); }
      c.beginPath(); c.arc(0, 0, 36, 0, 7); c.fillStyle = '#ff2bd6'; c.fill(); c.restore();
      c.fillStyle = 'rgba(255,255,255,.18)'; c.beginPath(); c.ellipse(d[0] - 50, d[1] - 18, 60, 8, -0.2, 0, 7); c.fill();
    });
    rr(c, 428, 716, 144, 60, 8); c.fillStyle = lin(c, 0, 716, 0, 776, ['#3c4250', '#14171d']); c.fill();
    ['#7bff00', '#ffe600', '#ff2bd6'].forEach(function(k, i){ c.beginPath(); c.arc(455 + i * 45, 744, 10, 0, 7); c.fillStyle = k; c.shadowColor = k; c.shadowBlur = 10; c.fill(); c.shadowBlur = 0; });
    vignette(c, W, H, 0.35);
  }

  /* ================= 8. RE / REGINA ================= */
  function re(c, W, H, t, S, head){
    c.fillStyle = lin(c, 0, 0, 0, H, ['#2a0608', '#4a0d10', '#2a0608']); c.fillRect(0, 0, W, H);
    glow(c, 500, 300, 520, '#ffb347', 0.25);
    // tende con pieghe
    [[0, 1], [W, -1]].forEach(function(side){
      for (var i = 0; i < 7; i++){ var x = side[0] + side[1] * i * 36;
        c.fillStyle = lin(c, x, 0, x + side[1] * 36, 0, ['#5a0a0e', '#b3202a', '#e0484f', '#8a1218', '#4a070b']);
        c.fillRect(Math.min(x, x + side[1] * 36), 0, 36, 920); }
    });
    c.fillStyle = metal(c, 0, 0, 0, 40, 'gold'); c.fillRect(0, 0, W, 26);
    [[245, 520], [755, 520]].forEach(function(q){ c.beginPath(); c.arc(q[0], q[1], 20, 0, 7); c.fillStyle = metal(c, q[0] - 20, q[1] - 20, q[0] + 20, q[1] + 20, 'gold'); c.fill(); c.fillStyle = metal(c, q[0] - 10, 0, q[0] + 10, 0, 'gold'); c.fillRect(q[0] - 8, q[1] + 18, 16, 60); });
    c.fillStyle = lin(c, 0, 900, 0, H, ['#3a0d10', '#1a0406']); c.fillRect(0, 900, W, 180);
    c.beginPath(); c.moveTo(380, 900); c.lineTo(620, 900); c.lineTo(780, 1080); c.lineTo(220, 1080); c.closePath(); c.fillStyle = lin(c, 0, 900, 0, 1080, ['#9b1d24', '#5a0b10']); c.fill();
    c.strokeStyle = metal(c, 0, 900, 0, 1080, 'gold'); c.lineWidth = 6; c.stroke();
    // trono
    c.beginPath(); c.moveTo(268, 990); c.lineTo(268, 250); c.bezierCurveTo(268, 110, 380, 40, 500, 36); c.bezierCurveTo(620, 40, 732, 110, 732, 250); c.lineTo(732, 990); c.closePath();
    c.fillStyle = metal(c, 268, 36, 732, 990, 'gold'); c.fill();
    c.beginPath(); c.moveTo(308, 970); c.lineTo(308, 268); c.bezierCurveTo(308, 150, 400, 92, 500, 88); c.bezierCurveTo(600, 92, 692, 150, 692, 268); c.lineTo(692, 970); c.closePath();
    c.fillStyle = rad(c, 500, 300, 40, 520, ['#c4262f', '#7a0d14', '#3a0508']); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.06)'; c.lineWidth = 2; for (var q = 330; q < 690; q += 40){ c.beginPath(); c.moveTo(q, 200); c.lineTo(q, 960); c.stroke(); }
    [[500, 62, '#e63946', 18], [286, 250, '#1d70d6', 15], [714, 250, '#1d70d6', 15]].forEach(function(j){ c.beginPath(); c.arc(j[0], j[1], j[3], 0, 7); c.fillStyle = rad(c, j[0] - 5, j[1] - 6, 1, j[3], ['#ffffff', j[2], D(j[2], 0.5)]); c.fill(); });
    // mantello
    neck(c, 500, 488, 88, 76);
    c.beginPath(); c.moveTo(500, 540); c.bezierCurveTo(360, 552, 290, 760, 250, 1080); c.lineTo(750, 1080); c.bezierCurveTo(710, 760, 640, 552, 500, 540); c.closePath();
    c.fillStyle = lin(c, 250, 0, 750, 0, ['#5a0a10', '#c62835', '#e0485a', '#a01622', '#4a070c']); c.fill();
    torso(c, 500, 552, 300, 272, 330, '#4b2a8a', 0.15);
    c.fillStyle = metal(c, 0, 0, 20, 20, 'gold'); for (var b = 0; b < 5; b++){ c.beginPath(); c.arc(500, 615 + b * 54, 9, 0, 7); c.fill(); }
    rr(c, 268, 518, 464, 92, 46); c.fillStyle = lin(c, 0, 518, 0, 610, ['#ffffff', '#ebe7df', '#c9c2b5']); c.fill();
    c.fillStyle = '#1a1a1a'; var r = rng(31); for (var d = 0; d < 18; d++){ c.beginPath(); c.ellipse(292 + r() * 416, 540 + r() * 50, 4, 8, 0, 0, 7); c.fill(); }
    c.lineWidth = 7; c.strokeStyle = metal(c, 430, 600, 570, 680, 'gold'); c.beginPath(); c.arc(500, 600, 70, 0.3, Math.PI - 0.3); c.stroke();
    c.beginPath(); c.arc(500, 680, 22, 0, 7); c.fillStyle = metal(c, 478, 658, 522, 702, 'gold'); c.fill(); c.beginPath(); c.arc(500, 680, 9, 0, 7); c.fillStyle = '#e63946'; c.fill();
    arm(c, [[642, 602], [700, 720], [690, 772]], 70, '#4b2a8a');
    c.lineCap = 'round'; c.lineWidth = 14; c.strokeStyle = metal(c, 690, 0, 750, 0, 'gold'); c.beginPath(); c.moveTo(700, 885); c.lineTo(742, 425); c.stroke();
    c.beginPath(); c.arc(744, 405, 32, 0, 7); c.fillStyle = metal(c, 712, 373, 776, 437, 'gold'); c.fill(); c.beginPath(); c.arc(744, 405, 13, 0, 7); c.fillStyle = rad(c, 740, 400, 1, 14, ['#ffffff', '#1d70d6', '#0b2f66']); c.fill();
    fist(c, 694, 782, 36, 1.3);
    arm(c, [[358, 602], [300, 720], [362, 800]], 70, '#4b2a8a'); fist(c, 370, 808, 36, 0.4);
    // corona
    var cy = head.y - head.h * 0.5, cw = head.h * 0.62, hx = head.x;
    c.beginPath(); c.moveTo(hx - cw / 2, cy); c.lineTo(hx - cw / 2 - 8, cy - 112); c.lineTo(hx - cw / 4, cy - 52); c.lineTo(hx, cy - 142); c.lineTo(hx + cw / 4, cy - 52); c.lineTo(hx + cw / 2 + 8, cy - 112); c.lineTo(hx + cw / 2, cy); c.closePath();
    c.fillStyle = metal(c, hx - cw / 2, cy - 140, hx + cw / 2, cy, 'gold'); c.fill();
    rr(c, hx - cw / 2 - 4, cy - 30, cw + 8, 24, 6); c.fillStyle = metal(c, 0, cy - 30, 0, cy - 6, 'gold'); c.fill();
    [[0, -142, '#e63946', 14], [-cw / 2 - 8, -112, '#1d70d6', 11], [cw / 2 + 8, -112, '#1d70d6', 11], [-cw / 4, -18, '#2a9d8f', 8], [cw / 4, -18, '#2a9d8f', 8], [0, -18, '#e63946', 9]].forEach(function(j){ c.beginPath(); c.arc(hx + j[0], cy + j[1], j[3], 0, 7); c.fillStyle = rad(c, hx + j[0] - 3, cy + j[1] - 4, 1, j[3], ['#ffffff', j[2], D(j[2], 0.5)]); c.fill(); });
    star4(c, hx - 40, cy - 90, 16, '#fffbe0', 0.9); star4(c, hx + 60, cy - 60, 10, '#fffbe0', 0.8);
    vignette(c, W, H, 0.35);
  }

  /* ================= 9. CHEF ================= */
  function chef(c, W, H, t, S, head){
    c.fillStyle = lin(c, 0, 0, 0, 840, ['#f4efe6', '#e6ddd0']); c.fillRect(0, 0, W, 840);
    for (var y = 0; y < 840; y += 46) for (var x = (y / 46) % 2 ? -46 : 0; x < W; x += 92){
      rr(c, x + 3, y + 3, 86, 40, 6); c.fillStyle = lin(c, 0, y, 0, y + 40, ['#ffffff', '#ece6dc']); c.fill(); }
    glow(c, 500, 200, 520, '#fff2d6', 0.55);
    [[150, 0], [850, 0]].forEach(function(l){ c.strokeStyle = '#2b2b2b'; c.lineWidth = 3; c.beginPath(); c.moveTo(l[0], 0); c.lineTo(l[0], 90); c.stroke();
      c.beginPath(); c.moveTo(l[0] - 60, 140); c.quadraticCurveTo(l[0], 70, l[0] + 60, 140); c.closePath(); c.fillStyle = lin(c, 0, 90, 0, 140, ['#2f3a40', '#1a2226']); c.fill(); glow(c, l[0], 150, 120, '#ffd88a', 0.6); });
    rr(c, 20, 300, 250, 16, 4); c.fillStyle = lin(c, 0, 300, 0, 316, ['#a97c50', '#6b4a2b']); c.fill(); rr(c, 730, 300, 250, 16, 4); c.fill();
    [[70, 42], [160, 54], [232, 32], [790, 48], [885, 40]].forEach(function(p){ var px = p[0], r0 = p[1];
      rr(c, px - r0, 300 - r0 * 1.5, r0 * 2, r0 * 1.5, 10); c.fillStyle = lin(c, px - r0, 0, px + r0, 0, ['#7a3e1d', '#e0915a', '#b5642f', '#6a3317']); c.fill(); });
    [[100, 380], [146, 405], [856, 380], [902, 405]].forEach(function(u){ c.lineWidth = 7; c.strokeStyle = metal(c, u[0] - 4, 0, u[0] + 4, 0, 'silver'); c.beginPath(); c.moveTo(u[0], 316); c.lineTo(u[0], u[1] + 70); c.stroke(); c.beginPath(); c.ellipse(u[0], u[1] + 86, 16, 22, 0, 0, 7); c.fillStyle = metal(c, u[0] - 16, u[1] + 64, u[0] + 16, u[1] + 108, 'silver'); c.fill(); });
    // cappello
    var hy = head.y - head.h * 0.45, hx = head.x;
    c.beginPath(); c.moveTo(hx - 118, hy + 8); c.lineTo(hx - 112, hy - 110);
    c.bezierCurveTo(hx - 200, hy - 120, hx - 190, hy - 250, hx - 90, hy - 230); c.bezierCurveTo(hx - 70, hy - 300, hx + 70, hy - 300, hx + 90, hy - 230);
    c.bezierCurveTo(hx + 190, hy - 250, hx + 200, hy - 120, hx + 112, hy - 110); c.lineTo(hx + 118, hy + 8); c.closePath();
    c.fillStyle = lin(c, hx - 200, 0, hx + 200, 0, ['#d6d9de', '#ffffff', '#f2f3f5', '#c4c8ce']); c.fill();
    c.strokeStyle = 'rgba(0,0,0,.08)'; c.lineWidth = 4; [-60, 0, 60].forEach(function(o){ c.beginPath(); c.moveTo(hx + o, hy - 120); c.lineTo(hx + o * 1.05, hy + 4); c.stroke(); });
    rr(c, hx - 120, hy - 40, 240, 50, 10); c.fillStyle = lin(c, 0, hy - 40, 0, hy + 10, ['#ffffff', '#d9dce1']); c.fill();
    // giacca
    neck(c, 500, 488, 86, 76);
    torso(c, 500, 545, 345, 312, 300, '#f7f7f5', 0.05);
    c.beginPath(); c.moveTo(442, 542); c.quadraticCurveTo(500, 560, 558, 542); c.lineTo(500, 642); c.closePath(); c.fillStyle = lin(c, 442, 0, 558, 0, ['#a4161a', '#e5383b', '#a4161a']); c.fill();
    c.strokeStyle = 'rgba(0,0,0,.08)'; c.lineWidth = 3; c.beginPath(); c.moveTo(505, 600); c.lineTo(505, 840); c.stroke();
    [[462, 668], [462, 728], [462, 788], [548, 668], [548, 728], [548, 788]].forEach(function(b){ c.beginPath(); c.arc(b[0], b[1], 10, 0, 7); c.fillStyle = rad(c, b[0] - 3, b[1] - 3, 1, 11, ['#9aa0a6', '#3c4043']); c.fill(); });
    arm(c, [[343, 598], [298, 702], [330, 780]], 70, '#f7f7f5');
    fist(c, 336, 792, 36, -1.4);
    c.beginPath(); c.ellipse(312, 752, 13, 26, -0.2, 0, 7); c.fillStyle = lin(c, 300, 0, 325, 0, [D(SKIN, 0.15), L(SKIN, 0.1)]); c.fill();
    arm(c, [[657, 598], [722, 692], [742, 700]], 70, '#f7f7f5');
    fist(c, 745, 702, 34, 0);
    c.lineCap = 'round'; c.lineWidth = 20; c.strokeStyle = lin(c, 745, 0, 800, 0, ['#2a2a2a', '#555']); c.beginPath(); c.moveTo(752, 702); c.lineTo(802, 692); c.stroke();
    c.beginPath(); c.arc(862, 682, 118, 0, 7); c.fillStyle = metal(c, 744, 564, 980, 800, 'silver'); c.fill();
    c.beginPath(); c.arc(862, 682, 100, 0, 7); c.fillStyle = rad(c, 840, 660, 10, 110, ['#ffd67a', '#e8a23a', '#a86418']); c.fill();
    c.beginPath(); c.arc(862, 682, 84, 0, 7); c.fillStyle = rad(c, 850, 670, 10, 90, ['#f05a3a', '#c8341f']); c.fill();
    [[832, 650], [892, 660], [852, 720], [902, 715], [822, 700], [870, 690]].forEach(function(p){ c.beginPath(); c.arc(p[0], p[1], 14, 0, 7); c.fillStyle = rad(c, p[0] - 4, p[1] - 4, 1, 15, ['#d1495b', '#7a1020']); c.fill(); });
    c.fillStyle = '#fff6dc'; [[870, 630], [838, 690], [886, 694]].forEach(function(p){ c.beginPath(); c.ellipse(p[0], p[1], 14, 10, 0.3, 0, 7); c.fill(); });
    c.fillStyle = '#3a8f3a'; [[860, 668], [902, 690], [828, 672]].forEach(function(p){ c.beginPath(); c.ellipse(p[0], p[1], 13, 6, 0.6, 0, 7); c.fill(); });
    c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 6; c.lineCap = 'round'; [[840, 560], [875, 540], [905, 565]].forEach(function(s){ c.beginPath(); c.moveTo(s[0], s[1] + 40); c.bezierCurveTo(s[0] - 15, s[1] + 20, s[0] + 15, s[1] + 10, s[0], s[1] - 20); c.stroke(); });
    // bancone
    c.fillStyle = lin(c, 0, 840, 0, H, ['#e9e4dc', '#b9b1a5']); c.fillRect(0, 840, W, 30);
    c.fillStyle = lin(c, 0, 870, 0, H, ['#8a5a3a', '#4e321f']); c.fillRect(0, 870, W, H - 870);
    rr(c, 120, 882, 270, 86, 16); c.fillStyle = lin(c, 0, 882, 0, 968, ['#d9a066', '#a5703e']); c.fill();
    [[195, 920, 30], [262, 932, 28]].forEach(function(p){ c.beginPath(); c.arc(p[0], p[1], p[2], 0, 7); c.fillStyle = rad(c, p[0] - 8, p[1] - 10, 2, p[2], ['#ff8a7a', '#e63946', '#8a1018']); c.fill(); });
    c.fillStyle = '#2d6a4f'; c.beginPath(); c.ellipse(330, 918, 26, 12, 0.4, 0, 7); c.fill();
    vignette(c, W, H, 0.2);
  }

  /* ================= 10. SURFISTA ================= */
  function surfista(c, W, H){
    c.fillStyle = lin(c, 0, 0, 0, 760, ['#2aa7e0', '#7fd1f2', '#fff0cf']); c.fillRect(0, 0, W, 760);
    glow(c, 170, 160, 260, '#fff6b0', 0.85); c.beginPath(); c.arc(170, 160, 64, 0, 7); c.fillStyle = rad(c, 160, 150, 4, 66, ['#ffffff', '#fff3a0', '#ffd24a']); c.fill();
    c.fillStyle = 'rgba(255,255,255,.85)'; [[620, 120, 70], [700, 110, 52], [760, 130, 44], [330, 250, 46], [380, 240, 36]].forEach(function(q){ c.beginPath(); c.arc(q[0], q[1], q[2], 0, 7); c.fill(); });
    c.strokeStyle = '#2b3a44'; c.lineWidth = 4; c.lineCap = 'round'; [[640, 220], [700, 250], [290, 330]].forEach(function(g){ c.beginPath(); c.moveTo(g[0] - 20, g[1]); c.quadraticCurveTo(g[0] - 9, g[1] - 12, g[0], g[1]); c.quadraticCurveTo(g[0] + 9, g[1] - 12, g[0] + 20, g[1]); c.stroke(); });
    // mare e onda
    c.fillStyle = lin(c, 0, 700, 0, H, ['#1592c4', '#0a5f8c', '#06375a']); c.fillRect(0, 700, W, H - 700);
    c.beginPath(); c.moveTo(0, 760); c.bezierCurveTo(260, 690, 470, 730, 560, 720); c.bezierCurveTo(800, 700, 860, 520, 880, 410); c.bezierCurveTo(910, 250, 990, 220, 1000, 250); c.lineTo(1000, 1080); c.lineTo(0, 1080); c.closePath();
    c.fillStyle = lin(c, 600, 300, 1000, 900, ['#5fd4f0', '#1a9cc9', '#0b5f8f', '#06375a']); c.fill();
    c.beginPath(); c.moveTo(880, 410); c.bezierCurveTo(910, 250, 990, 220, 1000, 250); c.bezierCurveTo(935, 300, 955, 450, 930, 560); c.bezierCurveTo(900, 650, 840, 700, 780, 720); c.closePath();
    c.fillStyle = lin(c, 820, 250, 1000, 700, ['rgba(180,245,255,.9)', 'rgba(60,190,225,.6)', 'rgba(10,95,140,.2)']); c.fill();
    var r = rng(41); c.fillStyle = '#ffffff'; for (var i = 0; i < 70; i++){ c.globalAlpha = 0.35 + r() * 0.6; c.beginPath(); c.arc(860 + r() * 150, 210 + r() * 150, 4 + r() * 16, 0, 7); c.fill(); }
    c.globalAlpha = 1; c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 4; for (var w = 0; w < 9; w++){ var yy = 820 + w * 28; c.beginPath(); c.moveTo(40 + (w % 3) * 120, yy); c.quadraticCurveTo(180 + (w % 3) * 120, yy - 10, 300 + (w % 3) * 120, yy); c.stroke(); }
    // tavola
    c.save(); c.translate(500, 962); c.rotate(-0.12);
    c.beginPath(); c.ellipse(0, 6, 370, 50, 0, 0, Math.PI * 2); c.fillStyle = 'rgba(0,40,60,.35)'; c.fill();
    c.beginPath(); c.ellipse(0, 0, 360, 46, 0, 0, Math.PI * 2); c.fillStyle = lin(c, 0, -46, 0, 46, ['#fff3b0', '#ffc23d', '#d98e04']); c.fill();
    c.fillStyle = '#e63946'; c.fillRect(-330, -6, 660, 12); c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(-60, -26, 220, 8, 0, 0, 7); c.fill();
    c.restore();
    c.fillStyle = 'rgba(255,255,255,.9)'; for (var s = 0; s < 30; s++){ c.globalAlpha = 0.4 + r() * 0.6; c.beginPath(); c.arc(120 + r() * 160, 930 + r() * 80, 4 + r() * 12, 0, 7); c.fill(); } c.globalAlpha = 1;
    // surfista
    limb(c, 452, 815, 382, 880, 78, 66, '#1e2a36'); limb(c, 382, 880, 420, 940, 66, 54, SKIN);
    limb(c, 548, 815, 630, 870, 78, 66, '#1e2a36'); limb(c, 630, 870, 592, 935, 66, 54, SKIN);
    c.beginPath(); c.moveTo(390, 760); c.lineTo(610, 760); c.lineTo(625, 860); c.lineTo(510, 868); c.lineTo(500, 835); c.lineTo(490, 868); c.lineTo(375, 860); c.closePath(); volume(c, '#16a085', 375, 760, 625, 868, 0.25);
    c.save(); c.clip(); c.fillStyle = 'rgba(255,230,90,.85)'; [[430, 790], [520, 785], [575, 830], [460, 845], [600, 795]].forEach(function(f){ for (var p = 0; p < 5; p++){ var an = p * Math.PI * 2 / 5; c.beginPath(); c.ellipse(f[0] + Math.cos(an) * 9, f[1] + Math.sin(an) * 9, 8, 5, an, 0, 7); c.fill(); } }); c.restore();
    neck(c, 500, 458, 84, 72);
    torso(c, 500, 512, 280, 236, 255, '#ff6b35', 0.15);
    c.beginPath(); c.moveTo(442, 510); c.quadraticCurveTo(500, 580, 558, 510); c.closePath(); c.fillStyle = lin(c, 0, 505, 0, 560, [D(SKIN, 0.2), SKIN]); c.fill();
    c.fillStyle = 'rgba(255,255,255,.85)'; txt(c, 'SURF', 500, 650, 60, 'rgba(255,255,255,.85)');
    arm(c, [[376, 556], [290, 560], [205, 610]], 56, null, 'bare');
    arm(c, [[624, 556], [712, 530], [805, 518]], 56, null, 'bare');
    fist(c, 192, 616, 32, 2.7); fist(c, 818, 516, 32, -0.1);
    vignette(c, W, H, 0.2);
  }


  /* ================= 11. PIRATA ================= */
  function pirata(c, W, H, t, S, head){
    c.fillStyle = lin(c, 0, 0, 0, 760, ['#2b1b4a', '#a8486a', '#ff9e5e', '#ffd28f']); c.fillRect(0, 0, W, 760);
    glow(c, 200, 600, 300, '#ffd28f', 0.7);
    c.fillStyle = lin(c, 0, 600, 0, 800, ['#2c3e6b', '#152040']); c.fillRect(0, 600, W, 200);
    c.strokeStyle = 'rgba(255,210,150,.35)'; c.lineWidth = 3; for (var w = 0; w < 8; w++){ c.beginPath(); c.moveTo(60 + w * 110, 640 + (w % 3) * 30); c.lineTo(130 + w * 110, 640 + (w % 3) * 30); c.stroke(); }
    // albero e vele
    c.fillStyle = lin(c, 860, 0, 900, 0, ['#4a2d16', '#7a4d26', '#3a210f']); c.fillRect(860, 0, 36, 820);
    c.beginPath(); c.moveTo(610, 40); c.quadraticCurveTo(700, 220, 620, 420); c.lineTo(860, 420); c.lineTo(860, 40); c.closePath(); c.fillStyle = lin(c, 610, 0, 860, 0, ['#d9c7a5', '#f3e7cf', '#cbb48a']); c.fill();
    c.strokeStyle = 'rgba(60,40,20,.6)'; c.lineWidth = 3; [[0, 60, 860, 420], [0, 300, 860, 100], [120, 0, 860, 600]].forEach(function(l){ c.beginPath(); c.moveTo(l[0], l[1]); c.lineTo(l[2], l[3]); c.stroke(); });
    // ponte
    c.fillStyle = lin(c, 0, 780, 0, H, ['#8a5a32', '#5e3a1e']); c.fillRect(0, 780, W, H - 780);
    c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 3; for (var y = 820; y < H; y += 50){ c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
    c.fillStyle = lin(c, 0, 740, 0, 800, ['#6b4426', '#3e2611']); c.fillRect(0, 740, W, 50); for (var b = 20; b < W; b += 70){ c.fillStyle = lin(c, b, 0, b + 18, 0, ['#7a4d26', '#3e2611']); c.fillRect(b, 690, 18, 70); }
    ground(c, 500, 1040, 230, 30, 0.5);
    // gambe e stivali
    limb(c, 455, 860, 440, 990, 80, 70, '#2b2b33'); limb(c, 545, 860, 560, 990, 80, 70, '#2b2b33');
    [[440, -1], [560, 1]].forEach(function(l){ rr(c, l[0] - 46, 950, 92, 100, 18); c.fillStyle = lin(c, l[0] - 46, 0, l[0] + 46, 0, ['#2a160b', '#5a3418', '#2a160b']); c.fill(); });
    // giacca
    neck(c, 500, 488, 86, 78);
    torso(c, 500, 545, 340, 330, 330, '#9b1b1b', 0.18);
    c.beginPath(); c.moveTo(450, 545); c.lineTo(500, 700); c.lineTo(550, 545); c.closePath(); c.fillStyle = lin(c, 450, 0, 550, 0, ['#e8e2d4', '#ffffff', '#d8d0bf']); c.fill();
    for (var r0 = 0; r0 < 4; r0++){ c.beginPath(); c.ellipse(500, 565 + r0 * 30, 26 - r0 * 4, 10, 0, 0, 7); c.fillStyle = 'rgba(255,255,255,.9)'; c.fill(); }
    c.fillStyle = metal(c, 0, 0, 20, 20, 'gold'); [[430, 640], [430, 700], [430, 760], [570, 640], [570, 700], [570, 760]].forEach(function(p){ c.beginPath(); c.arc(p[0], p[1], 8, 0, 7); c.fill(); });
    rr(c, 335, 800, 330, 38, 6); c.fillStyle = lin(c, 0, 800, 0, 838, ['#3a2312', '#1e1209']); c.fill(); rr(c, 478, 796, 44, 46, 6); c.fillStyle = metal(c, 478, 796, 522, 842, 'gold'); c.fill();
    // braccio con sciabola
    arm(c, [[640, 590], [720, 500], [770, 400]], 62, '#9b1b1b');
    c.save(); c.translate(772, 392); c.rotate(-0.5);
    rr(c, -8, -230, 16, 220, 8); c.fillStyle = metal(c, -8, 0, 8, 0, 'silver'); c.fill();
    c.beginPath(); c.moveTo(-8, -230); c.quadraticCurveTo(20, -260, 6, -280); c.lineTo(8, -230); c.fill();
    rr(c, -40, -14, 80, 16, 6); c.fillStyle = metal(c, -40, 0, 40, 0, 'gold'); c.fill(); c.restore();
    fist(c, 772, 392, 34, -1.2);
    arm(c, [[360, 590], [300, 700], [362, 790]], 62, '#9b1b1b'); fist(c, 368, 798, 34, 0.5);
    // pappagallo sulla spalla
    var px = 340, py = 520;
    c.beginPath(); c.ellipse(px, py, 34, 52, -0.3, 0, 7); c.fillStyle = lin(c, px - 34, py - 52, px + 34, py + 52, ['#4cd964', '#1f9d3a']); c.fill();
    c.beginPath(); c.arc(px + 8, py - 52, 26, 0, 7); c.fillStyle = rad(c, px, py - 60, 4, 28, ['#ff6b6b', '#d62828']); c.fill();
    c.beginPath(); c.moveTo(px + 28, py - 54); c.quadraticCurveTo(px + 52, py - 50, px + 34, py - 34); c.closePath(); c.fillStyle = '#f2c94c'; c.fill();
    c.beginPath(); c.arc(px + 16, py - 58, 5, 0, 7); c.fillStyle = '#111'; c.fill();
    c.beginPath(); c.moveTo(px - 10, py + 40); c.lineTo(px - 30, py + 110); c.lineTo(px + 6, py + 50); c.closePath(); c.fillStyle = '#1d6fd1'; c.fill();
    // tricorno
    var hy = head.y - head.h * 0.42, hx = head.x;
    c.beginPath(); c.moveTo(hx - 230, hy - 10); c.quadraticCurveTo(hx - 120, hy - 40, hx - 100, hy - 140); c.quadraticCurveTo(hx, hy - 190, hx + 100, hy - 140); c.quadraticCurveTo(hx + 120, hy - 40, hx + 230, hy - 10); c.quadraticCurveTo(hx, hy - 70, hx - 230, hy - 10); c.closePath();
    c.fillStyle = lin(c, hx - 230, 0, hx + 230, 0, ['#0e0e12', '#2c2c36', '#0e0e12']); c.fill();
    c.strokeStyle = metal(c, hx - 230, 0, hx + 230, 0, 'gold'); c.lineWidth = 6; c.stroke();
    c.fillStyle = '#f2f2f2'; c.beginPath(); c.arc(hx, hy - 110, 20, 0, 7); c.fill(); c.fillStyle = '#111'; c.beginPath(); c.arc(hx - 7, hy - 112, 5, 0, 7); c.arc(hx + 7, hy - 112, 5, 0, 7); c.fill();
    c.strokeStyle = '#f2f2f2'; c.lineWidth = 6; c.beginPath(); c.moveTo(hx - 26, hy - 84); c.lineTo(hx + 26, hy - 70); c.moveTo(hx + 26, hy - 84); c.lineTo(hx - 26, hy - 70); c.stroke();
    vignette(c, W, H, 0.3);
  }

  /* ================= 12. COWBOY ================= */
  function cowboy(c, W, H, t, S, head){
    c.fillStyle = lin(c, 0, 0, 0, 700, ['#3d5a99', '#e9795d', '#ffc46b']); c.fillRect(0, 0, W, 700);
    glow(c, 760, 560, 320, '#ffe0a0', 0.75); c.beginPath(); c.arc(760, 560, 70, 0, 7); c.fillStyle = rad(c, 750, 550, 4, 72, ['#fffbe0', '#ffd36b']); c.fill();
    [[0, 520, 260, 380, 420, 560], [520, 560, 650, 420, 1000, 470]].forEach(function(m){ c.beginPath(); c.moveTo(m[0], 700); c.lineTo(m[0], m[1]); c.lineTo(m[2], m[3]); c.lineTo(m[4], m[3]); c.lineTo(m[4] + 40, m[5]); c.lineTo(m[4] + 40, 700); c.closePath(); c.fillStyle = lin(c, 0, m[3], 0, 700, ['#b5523a', '#7a3020']); c.fill(); });
    c.fillStyle = lin(c, 0, 640, 0, H, ['#e2a55e', '#c27a3a', '#8a4f22']); c.fillRect(0, 640, W, H - 640);
    var r = rng(9); c.fillStyle = 'rgba(120,60,20,.35)'; for (var i = 0; i < 60; i++){ c.beginPath(); c.ellipse(r() * W, 700 + r() * 380, 6 + r() * 14, 3 + r() * 4, 0, 0, 7); c.fill(); }
    // cactus
    [[120, 760, 1], [880, 720, 0.8]].forEach(function(k){ c.save(); c.translate(k[0], k[1]); c.scale(k[2], k[2]);
      var g = lin(c, -30, 0, 30, 0, ['#2d6a4f', '#52b788', '#1b4332']);
      rr(c, -30, -220, 60, 300, 30); c.fillStyle = g; c.fill(); rr(c, -95, -150, 50, 110, 25); c.fill(); rr(c, -95, -70, 90, 40, 20); c.fill(); rr(c, 45, -190, 50, 120, 25); c.fill(); rr(c, 10, -95, 85, 40, 20); c.fill(); c.restore(); });
    ground(c, 500, 1040, 230, 30, 0.5);
    limb(c, 455, 860, 440, 990, 80, 70, '#2f4a7a'); limb(c, 545, 860, 560, 990, 80, 70, '#2f4a7a');
    [[440], [560]].forEach(function(l){ rr(c, l[0] - 48, 960, 96, 88, 18); c.fillStyle = lin(c, l[0] - 48, 0, l[0] + 48, 0, ['#5a2e12', '#9b5a2a', '#5a2e12']); c.fill(); });
    neck(c, 500, 488, 86, 78);
    torso(c, 500, 545, 335, 300, 300, '#4a6fa5', 0.12);
    // gilet
    [[-1], [1]].forEach(function(sd){ var s0 = sd[0]; c.beginPath(); c.moveTo(500 + s0 * 165, 600); c.lineTo(500 + s0 * 60, 560); c.lineTo(500 + s0 * 40, 840); c.lineTo(500 + s0 * 152, 845); c.closePath(); c.fillStyle = lin(c, 500 + s0 * 165, 0, 500 + s0 * 40, 0, ['#5a3418', '#8a5a2e']); c.fill(); });
    c.fillStyle = metal(c, 0, 0, 30, 30, 'silver'); [[520, 680], [520, 740]].forEach(function(p){ c.beginPath(); c.arc(p[0], p[1], 6, 0, 7); c.fill(); });
    c.beginPath(); c.moveTo(440, 545); c.quadraticCurveTo(500, 600, 560, 545); c.lineTo(500, 640); c.closePath(); c.fillStyle = lin(c, 440, 0, 560, 0, ['#9b1b1b', '#e63946', '#9b1b1b']); c.fill();
    rr(c, 350, 812, 300, 36, 6); c.fillStyle = lin(c, 0, 812, 0, 848, ['#4a2a12', '#24140a']); c.fill(); rr(c, 462, 802, 76, 56, 10); c.fillStyle = metal(c, 462, 802, 538, 858, 'silver'); c.fill();
    arm(c, [[642, 590], [720, 690], [760, 600]], 62, '#4a6fa5'); fist(c, 765, 590, 34, -0.8);
    c.strokeStyle = '#c9a26b'; c.lineWidth = 7; c.beginPath(); c.ellipse(820, 470, 90, 60, -0.3, 0, 7); c.stroke(); c.beginPath(); c.moveTo(770, 585); c.quadraticCurveTo(790, 520, 760, 490); c.stroke();
    arm(c, [[358, 590], [300, 700], [362, 800]], 62, '#4a6fa5'); fist(c, 368, 806, 34, 0.5);
    // cappello
    var hy = head.y - head.h * 0.42, hx = head.x;
    c.beginPath(); c.ellipse(hx, hy, 250, 46, 0, 0, Math.PI * 2); c.fillStyle = lin(c, hx - 250, 0, hx + 250, 0, ['#5a3418', '#a8743e', '#5a3418']); c.fill();
    c.beginPath(); c.moveTo(hx - 130, hy - 6); c.bezierCurveTo(hx - 140, hy - 120, hx - 90, hy - 170, hx - 30, hy - 150); c.quadraticCurveTo(hx, hy - 130, hx + 30, hy - 150); c.bezierCurveTo(hx + 90, hy - 170, hx + 140, hy - 120, hx + 130, hy - 6); c.closePath();
    c.fillStyle = lin(c, hx - 130, 0, hx + 130, 0, ['#6b3e1c', '#b8834a', '#6b3e1c']); c.fill();
    c.fillStyle = '#3a1f0c'; c.fillRect(hx - 128, hy - 40, 256, 22);
    vignette(c, W, H, 0.28);
  }

  /* ================= 13. PADEL ================= */
  function padel(c, W, H, t){
    c.fillStyle = lin(c, 0, 0, 0, 600, ['#0d1b2a', '#1b3a57']); c.fillRect(0, 0, W, 600);
    [[120, 60], [500, 40], [880, 60]].forEach(function(p){ glow(c, p[0], p[1], 220, '#ffffff', 0.45); rr(c, p[0] - 60, p[1] - 14, 120, 28, 6); c.fillStyle = '#f8f9fa'; c.fill(); });
    // pareti di vetro con struttura
    c.fillStyle = 'rgba(180,220,255,.12)'; c.fillRect(0, 180, W, 480);
    c.strokeStyle = '#1c1c1c'; c.lineWidth = 10; for (var x = 0; x <= W; x += 200){ c.beginPath(); c.moveTo(x, 180); c.lineTo(x, 660); c.stroke(); }
    c.beginPath(); c.moveTo(0, 180); c.lineTo(W, 180); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.25)'; c.lineWidth = 4; for (var g = 0; g < W; g += 200){ c.beginPath(); c.moveTo(g + 30, 200); c.lineTo(g + 90, 300); c.stroke(); }
    c.fillStyle = 'rgba(0,0,0,.35)'; for (var m = 0; m < W; m += 12){ c.fillRect(m, 180, 2, 140); } 
    // campo blu
    c.beginPath(); c.moveTo(0, 660); c.lineTo(W, 660); c.lineTo(W, H); c.lineTo(0, H); c.closePath(); c.fillStyle = lin(c, 0, 660, 0, H, ['#1f6fb2', '#14518a']); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 7; c.beginPath(); c.moveTo(0, 760); c.lineTo(W, 760); c.moveTo(500, 760); c.lineTo(500, H); c.stroke();
    // rete
    c.fillStyle = 'rgba(20,20,20,.55)'; c.fillRect(0, 610, W, 60); c.strokeStyle = 'rgba(255,255,255,.15)'; c.lineWidth = 1; for (var n = 0; n < W; n += 10){ c.beginPath(); c.moveTo(n, 610); c.lineTo(n, 670); c.stroke(); }
    c.fillStyle = '#f1f1f1'; c.fillRect(0, 604, W, 8);
    ground(c, 500, 1040, 220, 30, 0.45);
    var shirt = t.c1, shorts = (t.c2 === '#050505' || t.c2 === '#0A0A0A' || t.c2 === '#000000') ? '#15171c' : t.c2;
    limb(c, 452, 880, 430, 1000, 74, 62, SKIN); limb(c, 548, 880, 575, 1000, 74, 62, SKIN);
    [[430, -1], [575, 1]].forEach(function(l){ rr(c, l[0] - 48, 990, 96, 44, 18); c.fillStyle = lin(c, 0, 990, 0, 1034, ['#ffffff', '#c9ced6']); c.fill(); c.fillStyle = shirt; c.fillRect(l[0] - 30, 1004, 60, 6); });
    c.beginPath(); c.moveTo(378, 800); c.lineTo(622, 800); c.lineTo(636, 905); c.lineTo(508, 910); c.lineTo(500, 880); c.lineTo(492, 910); c.lineTo(364, 905); c.closePath(); volume(c, shorts, 364, 800, 636, 910, 0.2);
    neck(c, 500, 485, 86, 78);
    torso(c, 500, 542, 320, 280, 275, shirt, 0.15);
    c.fillStyle = 'rgba(255,255,255,.85)'; c.fillRect(352, 600, 296, 10);
    txt(c, 'PADEL', 500, 700, 64, 'rgba(255,255,255,.9)');
    arm(c, [[370, 590], [310, 700], [372, 790]], 58, shirt, 'short'); fist(c, 378, 798, 32, 0.5);
    arm(c, [[630, 590], [712, 500], [748, 400]], 58, shirt, 'short');
    // racchetta
    c.save(); c.translate(752, 392); c.rotate(0.35);
    rr(c, -14, -10, 28, 90, 10); c.fillStyle = lin(c, -14, 0, 14, 0, ['#111', '#444', '#111']); c.fill();
    c.beginPath(); c.ellipse(0, -130, 100, 125, 0, 0, Math.PI * 2); c.fillStyle = lin(c, -100, -250, 100, -10, [L(t.acc, 0.2), t.acc, D(t.acc, 0.3)]); c.fill();
    c.lineWidth = 8; c.strokeStyle = '#1a1a1a'; c.stroke();
    c.fillStyle = 'rgba(0,0,0,.35)'; for (var hy = -220; hy < -40; hy += 26) for (var hx = -70; hx <= 70; hx += 26){ if ((hx * hx) / 8100 + ((hy + 130) * (hy + 130)) / 12100 < 0.85){ c.beginPath(); c.arc(hx, hy, 5, 0, 7); c.fill(); } }
    c.restore();
    fist(c, 752, 392, 32, -1.2);
    c.beginPath(); c.arc(860, 220, 26, 0, 7); c.fillStyle = rad(c, 852, 212, 3, 28, ['#f7ffb0', '#d8f03c', '#8aa30a']); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 3; c.beginPath(); c.arc(860, 220, 26, 0.6, 2.4); c.stroke();
    c.strokeStyle = 'rgba(216,240,60,.35)'; c.lineWidth = 8; c.beginPath(); c.moveTo(830, 240); c.lineTo(760, 290); c.stroke();
    vignette(c, W, H, 0.3);
  }

  return [
    { id:'calciatore', nome:'Calciatore', emoji:'⚽', head:{ x:500, y:315, h:380 }, draw:calciatore },
    { id:'pilota',     nome:'Pilota',     emoji:'🏎️', head:{ x:500, y:290, h:370 }, draw:pilota },
    { id:'motorino',   nome:'Motorino',   emoji:'🛵', head:{ x:520, y:290, h:370 }, draw:motorino },
    { id:'rockstar',   nome:'Rockstar',   emoji:'🎸', head:{ x:500, y:315, h:380 }, draw:rockstar },
    { id:'astronauta', nome:'Astronauta', emoji:'🚀', head:{ x:500, y:320, h:360 }, draw:astronauta },
    { id:'supereroe',  nome:'Supereroe',  emoji:'🦸', head:{ x:500, y:315, h:380 }, draw:supereroe },
    { id:'dj',         nome:'DJ',         emoji:'🎧', head:{ x:500, y:300, h:370 }, draw:dj },
    { id:'re',         nome:'Re / Regina',emoji:'👑', head:{ x:500, y:330, h:360 }, draw:re },
    { id:'chef',       nome:'Chef',       emoji:'👨‍🍳', head:{ x:500, y:340, h:360 }, draw:chef },
    { id:'surfista',   nome:'Surfista',   emoji:'🏄', head:{ x:500, y:290, h:360 }, draw:surfista },
    { id:'padel',      nome:'Padel',      emoji:'🎾', head:{ x:500, y:310, h:370 }, draw:padel },
    { id:'pirata',     nome:'Pirata',     emoji:'🏴‍☠️', head:{ x:500, y:330, h:360 }, draw:pirata },
    { id:'cowboy',     nome:'Cowboy',     emoji:'🤠', head:{ x:500, y:330, h:360 }, draw:cowboy }
  ];
})();
