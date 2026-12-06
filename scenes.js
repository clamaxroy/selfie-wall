// ================================================
//  SELFIE WALL — SCENE "STICKER VISO"
//  Illustrazioni originali disegnate in canvas (1000 x 1080).
//  head = punto dove va il viso ritagliato: centro x/y e altezza h
// ================================================
var SW_SCENES = (function(){
  var SKIN = '#e9b48a', SKIN_D = '#b97f57', INK = '#1d1d1f';

  function rng(seed){ return function(){ seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; }
  function rr(c, x, y, w, h, r){
    c.beginPath(); c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.quadraticCurveTo(x + w, y, x + w, y + r);
    c.lineTo(x + w, y + h - r); c.quadraticCurveTo(x + w, y + h, x + w - r, y + h); c.lineTo(x + r, y + h);
    c.quadraticCurveTo(x, y + h, x, y + h - r); c.lineTo(x, y + r); c.quadraticCurveTo(x, y, x + r, y); c.closePath();
  }
  function fs(c, fill, lw){ c.fillStyle = fill; c.fill(); c.lineWidth = lw || 6; c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke(); }
  function circle(c, x, y, r, fill, lw){ c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); if (lw === 0){ c.fillStyle = fill; c.fill(); } else fs(c, fill, lw); }
  function grad(c, x0, y0, x1, y1, stops){ var g = c.createLinearGradient(x0, y0, x1, y1); stops.forEach(function(s, i){ g.addColorStop(i / (stops.length - 1), s); }); return g; }
  function sky(c, W, H, a, b){ c.fillStyle = grad(c, 0, 0, 0, H, [a, b]); c.fillRect(0, 0, W, H); }
  function glow(c, x, y, r, col){ var g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); }
  // segmento "arto" con contorno
  function limb(c, pts, w, col){
    c.lineCap = 'round'; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (var i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
    c.strokeStyle = INK; c.lineWidth = w + 12; c.stroke();
    c.strokeStyle = col; c.lineWidth = w; c.stroke();
  }
  function hand(c, x, y, r, col){ circle(c, x, y, r, col || SKIN); }
  function neck(c, x, y, w, h){ rr(c, x - w / 2, y, w, h, w * 0.35); fs(c, SKIN); c.fillStyle = 'rgba(0,0,0,.12)'; c.fillRect(x - w / 2 + 3, y + 3, w - 6, h * 0.35); }
  // busto a trapezio con spalle arrotondate
  function torsoPath(c, cx, top, wt, wb, h){
    c.beginPath();
    c.moveTo(cx - wt / 2, top + 55); c.quadraticCurveTo(cx - wt / 2, top, cx - wt / 2 + 60, top);
    c.lineTo(cx + wt / 2 - 60, top); c.quadraticCurveTo(cx + wt / 2, top, cx + wt / 2, top + 55);
    c.lineTo(cx + wb / 2, top + h); c.lineTo(cx - wb / 2, top + h); c.closePath();
  }
  function torso(c, cx, top, wt, wb, h, col){ torsoPath(c, cx, top, wt, wb, h); fs(c, col); }
  function stars(c, W, H, n, seed, maxY){
    var r = rng(seed); c.fillStyle = '#fff';
    for (var i = 0; i < n; i++){ c.globalAlpha = 0.4 + r() * 0.6; c.beginPath(); c.arc(r() * W, r() * (maxY || H), r() * 2.6 + 0.6, 0, Math.PI * 2); c.fill(); }
    c.globalAlpha = 1;
  }
  function txt(c, s, x, y, size, col, font, align){ c.font = (font || '900') + ' ' + size + 'px "Bebas Neue", Impact, sans-serif'; c.textAlign = align || 'center'; c.textBaseline = 'middle'; c.fillStyle = col; c.fillText(s, x, y); }

  /* ---------- 1. CALCIATORE ---------- */
  function calciatore(c, W, H, t, S){
    sky(c, W, H, '#07142b', '#1b3a66');
    [[110, 70], [890, 70]].forEach(function(p){ glow(c, p[0], p[1], 330, 'rgba(255,255,240,.55)'); c.fillStyle = '#555'; c.fillRect(p[0] - 6, p[1], 12, 330); rr(c, p[0] - 70, p[1] - 30, 140, 60, 10); fs(c, '#f4f4e8', 4); });
    c.fillStyle = '#16233d'; c.fillRect(0, 300, W, 360);
    var r = rng(7), cols = ['#f4d35e', '#ee964b', '#f95738', '#ffffff', '#4fc3f7', t.c1, t.acc];
    for (var y = 318; y < 650; y += 24) for (var x = 8 + (y % 48 ? 12 : 0); x < W; x += 24){ c.fillStyle = cols[Math.floor(r() * cols.length)]; c.globalAlpha = 0.55 + r() * 0.45; c.beginPath(); c.arc(x, y, 8, 0, 7); c.fill(); }
    c.globalAlpha = 1;
    c.fillStyle = t.c2 === '#F4F4F4' ? '#222' : t.c2; c.fillRect(0, 650, W, 52);
    for (var k = 0; k < 3; k++) txt(c, ('AUGURI ' + ((S && S.festeggiato) || '')).toUpperCase().trim(), 167 + k * 333, 677, 32, t.acc);
    for (var s = 0; s < 8; s++){ c.fillStyle = s % 2 ? '#2e7d32' : '#388e3c'; c.fillRect(0, 702 + s * 50, W, 50); }
    c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 8; c.beginPath(); c.ellipse(500, 1000, 330, 120, 0, Math.PI, 0); c.stroke();
    // gambe
    limb(c, [[445, 900], [440, 1040]], 70, SKIN); limb(c, [[555, 900], [560, 1040]], 70, SKIN);
    limb(c, [[440, 985], [440, 1040]], 74, t.c1); limb(c, [[560, 985], [560, 1040]], 74, t.c1);
    rr(c, 395, 1030, 95, 40, 18); fs(c, '#111'); rr(c, 515, 1030, 95, 40, 18); fs(c, '#111');
    rr(c, 375, 820, 250, 115, 22); fs(c, (t.c2 === '#050505' || t.c2 === '#0A0A0A' || t.c2 === '#000000') ? '#111' : t.c2);
    // braccia alzate (dietro il busto)
    limb(c, [[372, 585], [300, 470], [262, 360]], 62, SKIN); limb(c, [[372, 585], [318, 500]], 78, t.c1);
    limb(c, [[628, 585], [700, 470], [738, 360]], 62, SKIN); limb(c, [[628, 585], [682, 500]], 78, t.c1);
    hand(c, 258, 345, 40); hand(c, 742, 345, 40);
    // maglia a strisce
    neck(c, 500, 495, 92, 75);
    c.save(); torsoPath(c, 500, 545, 300, 265, 300); c.clip();
    for (var i = 0; i < 8; i++){ c.fillStyle = i % 2 ? t.c2 : t.c1; c.fillRect(320 + i * 48, 540, 48, 310); }
    c.restore(); torsoPath(c, 500, 545, 300, 265, 300); c.lineWidth = 6; c.strokeStyle = INK; c.stroke();
    c.beginPath(); c.moveTo(455, 545); c.lineTo(500, 600); c.lineTo(545, 545); c.lineWidth = 12; c.strokeStyle = t.acc; c.stroke();
    if (S && S.eta){ c.lineWidth = 8; c.strokeStyle = INK; c.font = '900 120px "Bebas Neue", Impact, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.strokeText(String(S.eta), 500, 720); txt(c, String(S.eta), 500, 720, 120, t.acc); }
    // pallone
    circle(c, 690, 1010, 58, '#fff'); c.beginPath();
    for (var a = 0; a < 5; a++){ var an = a * Math.PI * 2 / 5 - Math.PI / 2; c.lineTo(690 + Math.cos(an) * 22, 1010 + Math.sin(an) * 22); }
    c.closePath(); c.fillStyle = INK; c.fill();
  }

  /* ---------- 2. PILOTA ---------- */
  function pilota(c, W, H, t){
    sky(c, W, H, '#5ec8f2', '#c9eefc');
    c.fillStyle = '#fff'; [[160, 120, 60], [230, 110, 45], [760, 160, 55], [820, 150, 40]].forEach(function(q){ c.beginPath(); c.arc(q[0], q[1], q[2], 0, 7); c.fill(); });
    c.fillStyle = '#90a4ae'; c.fillRect(0, 380, W, 200); var r = rng(11), cols = ['#e53935', '#fdd835', '#ffffff', '#1e88e5', '#43a047'];
    for (var y = 395; y < 570; y += 22) for (var x = 10; x < W; x += 22){ c.fillStyle = cols[Math.floor(r() * 5)]; c.beginPath(); c.arc(x, y, 7, 0, 7); c.fill(); }
    c.fillStyle = '#546e7a'; c.fillRect(0, 370, W, 14);
    for (var i = 0; i < 40; i++){ c.fillStyle = (i % 2) ? '#111' : '#fff'; c.fillRect(i * 25, 580, 25, 15); c.fillStyle = (i % 2) ? '#fff' : '#111'; c.fillRect(i * 25, 595, 25, 15); }
    c.fillStyle = '#3d3d3d'; c.fillRect(0, 610, W, H - 610);
    for (var k = 0; k < 10; k++){ c.fillStyle = k % 2 ? '#e53935' : '#fff'; c.fillRect(k * 100, 640, 100, 30); }
    // pilota
    neck(c, 500, 470, 90, 70);
    torso(c, 500, 525, 310, 300, 300, '#d32f2f');
    c.fillStyle = '#fff'; c.fillRect(470, 525, 60, 300); rr(c, 380, 600, 80, 44, 8); fs(c, '#fdd835', 4); txt(c, '40', 420, 623, 34, INK);
    limb(c, [[378, 575], [300, 700]], 66, '#d32f2f'); hand(c, 300, 715, 40, '#222');
    limb(c, [[622, 575], [720, 450], [770, 330]], 66, '#d32f2f'); hand(c, 772, 318, 40, '#222');
    c.lineWidth = 10; c.strokeStyle = '#555'; c.beginPath(); c.moveTo(775, 340); c.lineTo(795, 70); c.stroke();
    for (var fy = 0; fy < 5; fy++) for (var fx = 0; fx < 6; fx++){ c.fillStyle = (fx + fy) % 2 ? '#111' : '#fff'; c.fillRect(797 + fx * 30, 72 + fy * 30 + Math.sin(fx) * 8, 30, 30); }
    // monoposto
    c.beginPath(); c.moveTo(20, 830); c.lineTo(140, 760); c.lineTo(330, 735); c.quadraticCurveTo(420, 700, 520, 705); c.lineTo(860, 720); c.lineTo(950, 760); c.lineTo(950, 870); c.lineTo(20, 870); c.closePath(); fs(c, '#e53935');
    c.fillStyle = '#fff'; c.fillRect(160, 790, 760, 22); txt(c, '40', 640, 800, 40, '#e53935');
    rr(c, 860, 610, 120, 40, 6); fs(c, '#212121'); c.fillStyle = '#212121'; c.fillRect(905, 650, 20, 80);
    rr(c, 0, 840, 170, 26, 6); fs(c, '#212121');
    [[230, 880], [790, 880]].forEach(function(w){ circle(c, w[0], w[1], 125, '#1a1a1a'); circle(c, w[0], w[1], 62, '#9e9e9e', 5); circle(c, w[0], w[1], 18, '#424242', 4); });
  }

  /* ---------- 3. MOTORINO ---------- */
  function motorino(c, W, H){
    sky(c, W, H, '#7fd3f7', '#e6f7ff');
    var facades = [['#f2c46d', 0, 120], ['#e07a5f', 250, 60], ['#f4a6a6', 500, 100], ['#f6d55c', 750, 40]];
    facades.forEach(function(f, i){
      c.fillStyle = f[0]; c.fillRect(f[1], f[2], 250, 720 - f[2]); c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 4; c.strokeRect(f[1], f[2], 250, 720 - f[2]);
      for (var y = f[2] + 50; y < 640; y += 130) for (var x = f[1] + 35; x < f[1] + 220; x += 100){
        rr(c, x, y, 70, 90, 6); fs(c, '#33475b', 4); c.fillStyle = '#3d8b5a'; c.fillRect(x - 14, y, 14, 90); c.fillRect(x + 70, y, 14, 90);
      }
    });
    c.fillStyle = '#d7ccc8'; c.fillRect(0, 720, W, 50); c.fillStyle = '#5f6368'; c.fillRect(0, 770, W, H - 770);
    c.fillStyle = '#fff'; for (var d = 0; d < W; d += 140) c.fillRect(d, 1030, 80, 12);
    // scooter (retro)
    c.beginPath(); c.moveTo(470, 905); c.lineTo(470, 760); c.quadraticCurveTo(520, 690, 680, 700); c.quadraticCurveTo(840, 710, 840, 830); c.quadraticCurveTo(840, 905, 760, 905); c.closePath(); fs(c, '#80cbc4');
    rr(c, 480, 682, 300, 40, 18); fs(c, '#6d4c41');
    rr(c, 300, 870, 280, 36, 12); fs(c, '#80cbc4');
    // pilota (dietro scudo)
    neck(c, 520, 470, 88, 70);
    torso(c, 520, 525, 280, 250, 230, '#2f6db5');
    c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(512, 530, 16, 225);
    limb(c, [[480, 740], [370, 755], [365, 870]], 72, '#3b5998'); rr(c, 320, 860, 100, 36, 14); fs(c, '#6d4c41');
    // scudo anteriore e manubrio
    c.beginPath(); c.moveTo(230, 905); c.lineTo(250, 610); c.quadraticCurveTo(300, 585, 340, 610); c.lineTo(330, 905); c.closePath(); fs(c, '#80cbc4');
    limb(c, [[600, 580], [470, 560], [330, 545]], 58, '#2f6db5'); hand(c, 318, 545, 34);
    limb(c, [[440, 580], [330, 560]], 58, '#2a5d9b');
    c.lineWidth = 16; c.strokeStyle = INK; c.beginPath(); c.moveTo(285, 600); c.lineTo(300, 530); c.lineTo(350, 530); c.stroke();
    circle(c, 268, 585, 32, '#fff9c4');
    [[270, 935], [745, 935]].forEach(function(w){ circle(c, w[0], w[1], 85, '#1a1a1a'); circle(c, w[0], w[1], 38, '#bdbdbd', 5); });
  }

  /* ---------- 4. ROCKSTAR ---------- */
  function rockstar(c, W, H){
    sky(c, W, H, '#1a0533', '#3b0a57');
    [['rgba(255,214,0,.28)', 150], ['rgba(255,64,129,.28)', 500], ['rgba(0,229,255,.25)', 850]].forEach(function(s){
      c.fillStyle = s[0]; c.beginPath(); c.moveTo(s[1] - 25, 0); c.lineTo(s[1] + 25, 0); c.lineTo(s[1] + 230, 900); c.lineTo(s[1] - 230, 900); c.closePath(); c.fill();
    });
    [[30, 620], [800, 620]].forEach(function(a){ rr(c, a[0], a[1], 170, 280, 10); fs(c, '#212121'); rr(c, a[0] + 18, a[1] + 60, 134, 200, 8); fs(c, '#424242', 3); });
    c.fillStyle = '#3e2723'; c.fillRect(0, 900, W, 180);
    // gambe
    limb(c, [[450, 860], [420, 1010]], 78, '#151515'); limb(c, [[550, 860], [585, 1010]], 78, '#151515');
    rr(c, 365, 995, 110, 44, 16); fs(c, '#4e342e'); rr(c, 535, 995, 110, 44, 16); fs(c, '#4e342e');
    neck(c, 500, 495, 92, 75);
    torso(c, 500, 545, 320, 280, 320, '#1c1c1c');
    c.beginPath(); c.moveTo(450, 547); c.lineTo(500, 700); c.lineTo(550, 547); c.closePath(); fs(c, '#fafafa', 4);
    c.strokeStyle = '#9e9e9e'; c.lineWidth = 4; c.beginPath(); c.moveTo(440, 560); c.lineTo(420, 860); c.moveTo(560, 560); c.lineTo(580, 860); c.stroke();
    // chitarra
    c.save(); c.translate(450, 770); c.rotate(-0.45);
    rr(c, 60, -22, 380, 44, 8); fs(c, '#5d4037'); rr(c, 430, -32, 80, 64, 10); fs(c, '#3e2723');
    c.beginPath(); c.ellipse(-30, 0, 120, 95, 0, 0, Math.PI * 2); fs(c, '#d50000'); c.beginPath(); c.ellipse(-110, 0, 90, 115, 0, 0, Math.PI * 2); fs(c, '#d50000');
    c.beginPath(); c.ellipse(-30, 0, 120, 95, 0, 0, Math.PI * 2); c.fillStyle = '#d50000'; c.fill();
    rr(c, -90, -40, 26, 80, 4); fs(c, '#111', 3); rr(c, -40, -40, 26, 80, 4); fs(c, '#111', 3);
    c.strokeStyle = '#eee'; c.lineWidth = 2; for (var s = -15; s <= 15; s += 6){ c.beginPath(); c.moveTo(-120, s); c.lineTo(440, s); c.stroke(); }
    c.restore();
    limb(c, [[640, 590], [700, 690], [760, 600]], 60, '#1c1c1c'); hand(c, 765, 590, 36);
    limb(c, [[360, 590], [330, 700], [430, 790]], 60, '#1c1c1c'); hand(c, 440, 795, 36);
    [[150, 180, 1], [820, 230, 2], [880, 120, 1]].forEach(function(n){
      c.fillStyle = '#ffd54f'; c.strokeStyle = '#ffd54f'; c.lineWidth = 8;
      c.beginPath(); c.ellipse(n[0], n[1] + 70, 22, 16, -0.4, 0, 7); c.fill(); c.beginPath(); c.moveTo(n[0] + 19, n[1] + 66); c.lineTo(n[0] + 19, n[1]); c.stroke();
      if (n[2] === 2){ c.beginPath(); c.ellipse(n[0] + 60, n[1] + 80, 22, 16, -0.4, 0, 7); c.fill(); c.beginPath(); c.moveTo(n[0] + 79, n[1] + 76); c.lineTo(n[0] + 79, n[1] + 10); c.stroke(); c.lineWidth = 14; c.beginPath(); c.moveTo(n[0] + 19, n[1]); c.lineTo(n[0] + 79, n[1] + 10); c.stroke(); }
      else { c.beginPath(); c.moveTo(n[0] + 19, n[1]); c.quadraticCurveTo(n[0] + 50, n[1] + 20, n[0] + 45, n[1] + 45); c.stroke(); }
    });
    c.fillStyle = '#000'; var r = rng(5); for (var i = 0; i < 14; i++){ var x = i * 75 + r() * 30; c.beginPath(); c.arc(x, 1080, 55, Math.PI, 0); c.fill(); if (r() > 0.4){ c.fillRect(x - 6, 960 + r() * 40, 12, 90); c.beginPath(); c.arc(x, 958 + r() * 30, 14, 0, 7); c.fill(); } }
  }

  /* ---------- 5. ASTRONAUTA ---------- */
  function astronauta(c, W, H, t, S, head){
    sky(c, W, H, '#020414', '#0d1b3d'); stars(c, W, H, 160, 3, 860);
    circle(c, 830, 190, 85, '#ff8a65', 0); c.strokeStyle = '#ffccbc'; c.lineWidth = 10; c.beginPath(); c.ellipse(830, 190, 150, 34, -0.3, 0, Math.PI * 2); c.stroke();
    circle(c, 140, 160, 40, '#4fc3f7', 0);
    c.fillStyle = '#9e9e9e'; c.beginPath(); c.moveTo(0, 880); c.quadraticCurveTo(500, 820, W, 900); c.lineTo(W, H); c.lineTo(0, H); c.closePath(); c.fill();
    c.fillStyle = '#7d7d7d'; [[180, 960, 70, 18], [760, 1010, 90, 22], [470, 1040, 50, 12]].forEach(function(k){ c.beginPath(); c.ellipse(k[0], k[1], k[2], k[3], 0, 0, 7); c.fill(); });
    // casco a bolla dietro la testa
    c.beginPath(); c.arc(head.x, head.y + 10, head.h * 0.68, 0, Math.PI * 2); c.fillStyle = 'rgba(180,220,255,.18)'; c.fill(); c.lineWidth = 14; c.strokeStyle = '#e0f2ff'; c.stroke();
    // zaino + tuta
    rr(c, 300, 560, 400, 300, 40); fs(c, '#cfd8dc');
    limb(c, [[440, 860], [430, 1000]], 100, '#f5f5f5'); limb(c, [[560, 860], [575, 1000]], 100, '#f5f5f5');
    rr(c, 370, 990, 120, 56, 20); fs(c, '#90a4ae'); rr(c, 520, 990, 120, 56, 20); fs(c, '#90a4ae');
    torso(c, 500, 545, 380, 350, 330, '#fafafa');
    c.beginPath(); c.ellipse(500, 545, 150, 40, 0, 0, Math.PI * 2); fs(c, '#b0bec5');
    rr(c, 430, 640, 140, 100, 14); fs(c, '#eceff1', 4); ['#e53935', '#43a047', '#fdd835'].forEach(function(col, i){ circle(c, 460 + i * 40, 690, 13, col, 3); });
    c.fillStyle = '#009246'; c.fillRect(340, 610, 22, 36); c.fillStyle = '#fff'; c.fillRect(362, 610, 22, 36); c.fillStyle = '#ce2b37'; c.fillRect(384, 610, 22, 36);
    limb(c, [[330, 590], [250, 720], [270, 840]], 86, '#f5f5f5'); hand(c, 270, 850, 44, '#90a4ae');
    limb(c, [[670, 590], [760, 690], [800, 600]], 86, '#f5f5f5'); hand(c, 805, 588, 44, '#90a4ae');
    c.lineWidth = 8; c.strokeStyle = '#ddd'; c.beginPath(); c.moveTo(860, 1000); c.lineTo(860, 780); c.stroke();
    c.fillStyle = t.c1; c.fillRect(864, 780, 110, 70); c.fillStyle = t.acc; c.fillRect(864, 805, 110, 18);
  }

  /* ---------- 6. SUPEREROE ---------- */
  function supereroe(c, W, H){
    sky(c, W, H, '#ff9a3c', '#5b2a86');
    circle(c, 500, 720, 260, 'rgba(255,214,102,.45)', 0);
    var r = rng(19);
    for (var x = 0; x < W; x += 70 + r() * 40){ var h = 220 + r() * 380, w = 70 + r() * 60; c.fillStyle = '#2b1640'; c.fillRect(x, 1080 - h, w, h); c.fillStyle = '#ffd54f';
      for (var wy = 1080 - h + 20; wy < 1060; wy += 36) for (var wx = x + 12; wx < x + w - 14; wx += 26) if (r() > 0.55) c.fillRect(wx, wy, 12, 18); }
    c.strokeStyle = 'rgba(255,255,255,.18)'; c.lineWidth = 5; for (var a = 0; a < 24; a++){ var an = a / 24 * Math.PI * 2; c.beginPath(); c.moveTo(500 + Math.cos(an) * 300, 600 + Math.sin(an) * 300); c.lineTo(500 + Math.cos(an) * 700, 600 + Math.sin(an) * 700); c.stroke(); }
    // mantello
    c.beginPath(); c.moveTo(370, 560); c.quadraticCurveTo(250, 800, 130, 1080); c.lineTo(870, 1080); c.quadraticCurveTo(750, 800, 630, 560); c.closePath(); fs(c, '#c62828');
    c.strokeStyle = '#8e0000'; c.lineWidth = 5; [[420, 620, 300, 1060], [580, 620, 700, 1060]].forEach(function(l){ c.beginPath(); c.moveTo(l[0], l[1]); c.lineTo(l[2], l[3]); c.stroke(); });
    limb(c, [[450, 860], [440, 1020]], 80, '#1565c0'); limb(c, [[550, 860], [560, 1020]], 80, '#1565c0');
    limb(c, [[440, 960], [440, 1030]], 88, '#c62828'); limb(c, [[560, 960], [560, 1030]], 88, '#c62828');
    neck(c, 500, 495, 96, 75);
    torso(c, 500, 545, 360, 250, 290, '#1565c0');
    c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 4; c.beginPath(); c.arc(445, 640, 55, 0.2, Math.PI - 0.2); c.moveTo(610, 640); c.arc(555, 640, 55, 0.2, Math.PI - 0.2); c.stroke();
    c.beginPath(); c.moveTo(500, 590); c.lineTo(575, 620); c.lineTo(555, 720); c.lineTo(500, 760); c.lineTo(445, 720); c.lineTo(425, 620); c.closePath(); fs(c, '#fdd835');
    c.beginPath(); for (var p = 0; p < 10; p++){ var ang = p * Math.PI / 5 - Math.PI / 2, rad = p % 2 ? 18 : 42; c.lineTo(500 + Math.cos(ang) * rad, 670 + Math.sin(ang) * rad); } c.closePath(); fs(c, '#c62828', 3);
    rr(c, 375, 815, 250, 36, 8); fs(c, '#fdd835'); rr(c, 390, 848, 220, 60, 18); fs(c, '#c62828');
    limb(c, [[335, 590], [250, 720], [372, 835]], 70, '#1565c0'); hand(c, 380, 838, 40, '#c62828');
    limb(c, [[665, 590], [750, 720], [628, 835]], 70, '#1565c0'); hand(c, 620, 838, 40, '#c62828');
  }

  /* ---------- 7. DJ ---------- */
  function dj(c, W, H){
    sky(c, W, H, '#05010f', '#1b0638');
    [['#00e5ff', 0, 1080, 760, 0], ['#ff4081', 1000, 1080, 240, 0], ['#76ff03', 0, 900, 1000, 120], ['#ffea00', 1000, 860, 0, 200]].forEach(function(l){
      c.strokeStyle = l[0]; c.globalAlpha = 0.55; c.lineWidth = 6; c.beginPath(); c.moveTo(l[1], l[2]); c.lineTo(l[3], l[4]); c.stroke(); c.globalAlpha = 1;
    });
    var r = rng(23); for (var i = 0; i < 60; i++){ c.fillStyle = ['#00e5ff', '#ff4081', '#ffea00', '#b388ff'][i % 4]; c.globalAlpha = 0.5; c.beginPath(); c.arc(r() * W, r() * 600, 4 + r() * 10, 0, 7); c.fill(); }
    c.globalAlpha = 1;
    glow(c, 150, 130, 170, 'rgba(255,255,255,.5)'); circle(c, 150, 130, 70, '#cfd8dc');
    c.strokeStyle = '#90a4ae'; c.lineWidth = 2; for (var g = -60; g <= 60; g += 20){ c.beginPath(); c.moveTo(80, 130 + g); c.lineTo(220, 130 + g); c.moveTo(150 + g, 60); c.lineTo(150 + g, 200); c.stroke(); }
    neck(c, 500, 480, 92, 80);
    torso(c, 500, 535, 330, 310, 300, '#212121');
    [['#00e5ff', 50], ['#ff4081', 90], ['#ffea00', 70], ['#76ff03', 110], ['#b388ff', 60]].forEach(function(b, i){ c.fillStyle = b[0]; c.fillRect(425 + i * 32, 700 - b[1], 22, b[1]); });
    c.lineWidth = 18; c.strokeStyle = '#263238'; c.beginPath(); c.arc(500, 525, 110, Math.PI * 0.05, Math.PI * 0.95); c.stroke();
    circle(c, 395, 545, 42, '#263238'); circle(c, 395, 545, 26, '#00e5ff', 3); circle(c, 605, 545, 42, '#263238'); circle(c, 605, 545, 26, '#00e5ff', 3);
    limb(c, [[640, 590], [720, 470], [760, 330]], 62, '#212121'); hand(c, 762, 316, 40);
    limb(c, [[360, 590], [320, 700], [340, 790]], 62, '#212121'); hand(c, 345, 795, 38);
    // consolle
    c.fillStyle = grad(c, 0, 770, 0, 1080, ['#37474f', '#0d1418']); rr(c, 60, 790, 880, 300, 20); c.fill(); c.lineWidth = 6; c.strokeStyle = INK; c.stroke();
    c.fillStyle = '#00e5ff'; c.fillRect(60, 860, 880, 8); txt(c, 'PARTY', 500, 960, 110, '#ff4081');
    rr(c, 40, 760, 920, 50, 12); fs(c, '#263238');
    [[255, 755], [745, 755]].forEach(function(d){ c.beginPath(); c.ellipse(d[0], d[1], 150, 42, 0, 0, Math.PI * 2); fs(c, '#111'); c.strokeStyle = '#444'; c.lineWidth = 2; c.beginPath(); c.ellipse(d[0], d[1], 100, 28, 0, 0, 7); c.stroke(); circle(c, d[0], d[1] - 2, 14, '#ff4081', 3); });
    rr(c, 430, 720, 140, 55, 8); fs(c, '#424242'); ['#76ff03', '#ffea00', '#ff4081'].forEach(function(k, i){ circle(c, 455 + i * 45, 745, 11, k, 3); });
  }

  /* ---------- 8. RE ---------- */
  function re(c, W, H, t, S, head){
    c.fillStyle = '#4a0d0d'; c.fillRect(0, 0, W, H);
    for (var i = 0; i < 6; i++){ c.fillStyle = grad(c, i * 40, 0, i * 40 + 40, 0, ['#8b1a1a', '#b71c1c', '#7f0000']); c.fillRect(i * 40, 0, 40, 900); c.fillRect(W - (i + 1) * 40, 0, 40, 900); }
    c.fillStyle = '#d4af37'; circle(c, 230, 520, 22, '#d4af37', 4); circle(c, 770, 520, 22, '#d4af37', 4);
    c.fillStyle = '#6a1b1b'; c.fillRect(0, 900, W, 180); c.fillStyle = '#b71c1c'; c.beginPath(); c.moveTo(380, 900); c.lineTo(620, 900); c.lineTo(760, 1080); c.lineTo(240, 1080); c.closePath(); c.fill();
    // trono
    c.beginPath(); c.moveTo(270, 980); c.lineTo(270, 250); c.quadraticCurveTo(270, 60, 500, 40); c.quadraticCurveTo(730, 60, 730, 250); c.lineTo(730, 980); c.closePath(); fs(c, '#d4af37');
    c.beginPath(); c.moveTo(310, 960); c.lineTo(310, 270); c.quadraticCurveTo(310, 110, 500, 90); c.quadraticCurveTo(690, 110, 690, 270); c.lineTo(690, 960); c.closePath(); fs(c, '#8e0000', 4);
    circle(c, 500, 65, 20, '#e53935', 4); circle(c, 285, 250, 16, '#1e88e5', 4); circle(c, 715, 250, 16, '#1e88e5', 4);
    // mantello
    neck(c, 500, 495, 92, 70);
    c.beginPath(); c.moveTo(500, 540); c.quadraticCurveTo(330, 560, 250, 1080); c.lineTo(750, 1080); c.quadraticCurveTo(670, 560, 500, 540); c.closePath(); fs(c, '#c62828');
    torso(c, 500, 550, 300, 270, 330, '#5e35b1');
    c.fillStyle = '#d4af37'; for (var b = 0; b < 5; b++) circle(c, 500, 610 + b * 55, 10, '#d4af37', 3);
    rr(c, 270, 520, 460, 90, 45); fs(c, '#fafafa'); c.fillStyle = INK; var r = rng(31); for (var d = 0; d < 16; d++){ c.beginPath(); c.ellipse(295 + r() * 410, 540 + r() * 50, 5, 9, 0, 0, 7); c.fill(); }
    c.lineWidth = 6; c.strokeStyle = '#d4af37'; c.beginPath(); c.arc(500, 600, 70, 0.3, Math.PI - 0.3); c.stroke(); circle(c, 500, 680, 22, '#d4af37', 4); circle(c, 500, 680, 9, '#e53935', 0);
    limb(c, [[640, 600], [700, 720], [690, 770]], 70, '#5e35b1'); hand(c, 690, 780, 38);
    c.lineWidth = 16; c.strokeStyle = INK; c.beginPath(); c.moveTo(700, 880); c.lineTo(740, 420); c.stroke(); c.lineWidth = 10; c.strokeStyle = '#d4af37'; c.stroke(); circle(c, 742, 405, 30, '#d4af37'); circle(c, 742, 405, 12, '#1e88e5', 3);
    limb(c, [[360, 600], [300, 720], [360, 800]], 70, '#5e35b1'); hand(c, 368, 806, 38);
    // corona sopra la testa
    var cy = head.y - head.h * 0.5, cw = head.h * 0.62;
    c.beginPath(); c.moveTo(head.x - cw / 2, cy); c.lineTo(head.x - cw / 2, cy - 110); c.lineTo(head.x - cw / 4, cy - 50); c.lineTo(head.x, cy - 140); c.lineTo(head.x + cw / 4, cy - 50); c.lineTo(head.x + cw / 2, cy - 110); c.lineTo(head.x + cw / 2, cy); c.closePath(); fs(c, '#ffc107');
    circle(c, head.x, cy - 140, 14, '#e53935', 4); circle(c, head.x - cw / 2, cy - 110, 11, '#1e88e5', 4); circle(c, head.x + cw / 2, cy - 110, 11, '#1e88e5', 4);
    c.fillStyle = '#ff8f00'; c.fillRect(head.x - cw / 2, cy - 28, cw, 18);
  }

  /* ---------- 9. CHEF ---------- */
  function chef(c, W, H, t, S, head){
    c.fillStyle = '#f5f7fa'; c.fillRect(0, 0, W, H);
    c.strokeStyle = '#cfd8e3'; c.lineWidth = 3; for (var x = 0; x <= W; x += 80){ c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 820); c.stroke(); } for (var y = 0; y <= 820; y += 80){ c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
    rr(c, 30, 300, 230, 18, 4); fs(c, '#8d6e63'); rr(c, 740, 300, 230, 18, 4); fs(c, '#8d6e63');
    [[70, 250, 40], [150, 240, 50], [220, 260, 30], [790, 245, 45], [880, 255, 38]].forEach(function(p){ rr(c, p[0] - p[2], 300 - p[2] * 1.5, p[2] * 2, p[2] * 1.5, 10); fs(c, '#d87d4a', 4); });
    [[90, 380], [140, 400], [860, 380], [910, 400]].forEach(function(u){ c.lineWidth = 8; c.strokeStyle = '#78909c'; c.beginPath(); c.moveTo(u[0], 320); c.lineTo(u[0], u[1] + 80); c.stroke(); circle(c, u[0], u[1] + 90, 18, '#90a4ae', 4); });
    // cappello
    var hy = head.y - head.h * 0.45;
    rr(c, head.x - 120, hy - 120, 240, 130, 10); fs(c, '#ffffff');
    [[-90, -150, 80], [0, -190, 95], [90, -150, 80]].forEach(function(p){ circle(c, head.x + p[0], hy + p[1], p[2], '#ffffff'); });
    c.fillStyle = '#fff'; c.fillRect(head.x - 114, hy - 160, 228, 150);
    c.strokeStyle = '#d0d0d0'; c.lineWidth = 4; [-60, 0, 60].forEach(function(o){ c.beginPath(); c.moveTo(head.x + o, hy - 110); c.lineTo(head.x + o, hy); c.stroke(); });
    // giacca
    neck(c, 500, 495, 92, 70);
    torso(c, 500, 545, 340, 310, 300, '#ffffff');
    c.beginPath(); c.moveTo(440, 545); c.lineTo(500, 640); c.lineTo(560, 545); c.closePath(); fs(c, '#e53935', 4);
    [[460, 670], [460, 730], [460, 790], [545, 670], [545, 730], [545, 790]].forEach(function(b){ circle(c, b[0], b[1], 11, '#424242', 3); });
    limb(c, [[345, 595], [300, 700], [330, 780]], 70, '#ffffff'); hand(c, 335, 790, 38);
    c.fillStyle = SKIN; rr(c, 322, 730, 26, 50, 12); fs(c, SKIN, 4);
    limb(c, [[655, 595], [720, 690]], 70, '#ffffff'); hand(c, 735, 700, 38);
    c.lineWidth = 22; c.strokeStyle = INK; c.beginPath(); c.moveTo(745, 700); c.lineTo(800, 690); c.stroke();
    circle(c, 860, 680, 115, '#546e7a'); circle(c, 860, 680, 98, '#f4c26b', 4); circle(c, 860, 680, 82, '#e2533a', 0);
    [[830, 650], [890, 660], [850, 720], [900, 715], [820, 700]].forEach(function(p){ circle(c, p[0], p[1], 14, '#a3231b', 0); });
    c.fillStyle = '#fff8e1'; [[870, 630], [835, 690], [885, 690]].forEach(function(p){ c.beginPath(); c.arc(p[0], p[1], 12, 0, 7); c.fill(); });
    c.fillStyle = '#4caf50'; [[860, 670], [900, 690]].forEach(function(p){ c.beginPath(); c.ellipse(p[0], p[1], 12, 6, 0.6, 0, 7); c.fill(); });
    // bancone
    c.fillStyle = grad(c, 0, 850, 0, 1080, ['#a1887f', '#6d4c41']); c.fillRect(0, 850, W, 230); c.fillStyle = '#d7ccc8'; c.fillRect(0, 840, W, 22);
    rr(c, 120, 880, 260, 90, 16); fs(c, '#c08a5a'); circle(c, 190, 925, 30, '#e53935'); circle(c, 260, 935, 28, '#e53935'); c.fillStyle = '#388e3c'; c.beginPath(); c.ellipse(320, 920, 24, 12, 0.4, 0, 7); c.fill();
  }

  /* ---------- 10. SURFISTA ---------- */
  function surfista(c, W, H){
    sky(c, W, H, '#4fc3f7', '#e1f5fe');
    glow(c, 160, 150, 200, 'rgba(255,235,59,.8)'); circle(c, 160, 150, 70, '#ffeb3b', 0);
    c.strokeStyle = '#37474f'; c.lineWidth = 5; [[640, 120], [720, 160], [300, 260]].forEach(function(g){ c.beginPath(); c.moveTo(g[0] - 22, g[1]); c.quadraticCurveTo(g[0] - 10, g[1] - 14, g[0], g[1]); c.quadraticCurveTo(g[0] + 10, g[1] - 14, g[0] + 22, g[1]); c.stroke(); });
    // onda
    c.beginPath(); c.moveTo(0, 760); c.quadraticCurveTo(250, 700, 520, 720); c.quadraticCurveTo(820, 720, 880, 420); c.quadraticCurveTo(940, 200, 1000, 260); c.lineTo(1000, 1080); c.lineTo(0, 1080); c.closePath(); c.fillStyle = grad(c, 0, 300, 0, 1080, ['#0277bd', '#01579b']); c.fill();
    c.beginPath(); c.moveTo(880, 420); c.quadraticCurveTo(940, 200, 1000, 260); c.quadraticCurveTo(930, 300, 960, 460); c.quadraticCurveTo(930, 600, 820, 700); c.closePath(); c.fillStyle = '#4fc3f7'; c.fill();
    c.fillStyle = '#fff'; var r = rng(41); for (var i = 0; i < 40; i++){ c.globalAlpha = 0.7; c.beginPath(); c.arc(860 + r() * 140, 240 + r() * 120, 6 + r() * 16, 0, 7); c.fill(); }
    c.globalAlpha = 1; c.fillStyle = 'rgba(255,255,255,.5)'; for (var w = 0; w < 6; w++){ c.beginPath(); c.ellipse(120 + w * 150, 880 + (w % 2) * 60, 70, 8, 0, 0, 7); c.fill(); }
    // tavola
    c.save(); c.translate(500, 960); c.rotate(-0.12); c.beginPath(); c.ellipse(0, 0, 360, 48, 0, 0, Math.PI * 2); fs(c, '#ffca28'); c.fillStyle = '#e53935'; c.fillRect(-330, -6, 660, 12); c.restore();
    c.fillStyle = 'rgba(255,255,255,.85)'; for (var s = 0; s < 18; s++){ c.beginPath(); c.arc(140 + r() * 120, 940 + r() * 70, 6 + r() * 12, 0, 7); c.fill(); }
    // surfista
    limb(c, [[450, 820], [380, 880], [420, 945]], 70, SKIN); limb(c, [[550, 820], [630, 870], [590, 935]], 70, SKIN);
    rr(c, 395, 760, 210, 110, 24); fs(c, '#26a69a'); c.fillStyle = '#ffeb3b'; [[440, 800], [520, 790], [570, 840], [470, 850]].forEach(function(f){ c.beginPath(); c.arc(f[0], f[1], 12, 0, 7); c.fill(); });
    neck(c, 500, 470, 88, 70);
    torso(c, 500, 520, 270, 230, 250, '#ff7043');
    c.fillStyle = SKIN; c.beginPath(); c.moveTo(440, 520); c.quadraticCurveTo(500, 580, 560, 520); c.fill();
    limb(c, [[375, 560], [290, 560], [200, 610]], 58, SKIN); hand(c, 190, 615, 36);
    limb(c, [[625, 560], [710, 530], [800, 520]], 58, SKIN); hand(c, 812, 518, 36);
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
    { id:'surfista',   nome:'Surfista',   emoji:'🏄', head:{ x:500, y:290, h:360 }, draw:surfista }
  ];
})();
