// art.js — every painted background and character in Emberwick Light, drawn
// with canvas gradients and silhouettes. No image files: the storm, the sea,
// the cottage fire and the great lens are all code.

function seeded(n) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

function verticalGradient(ctx, y0, y1, stops) {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  for (const [at, colour] of stops) g.addColorStop(at, colour);
  return g;
}

function glowCircle(ctx, x, y, r, colour) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, colour);
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
}

function drawRain(ctx, time, count, alpha) {
  ctx.strokeStyle = `rgba(190,215,245,${alpha})`;
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = 0; i < count; i++) {
    const speed = 620 + seeded(i) * 260;
    const x = (seeded(i + 500) * 1400 + time * 130) % 1400 - 60;
    const y = (seeded(i + 900) * 620 + time * speed) % 620 - 40;
    ctx.moveTo(x, y);
    ctx.lineTo(x - 9, y + 30);
  }
  ctx.stroke();
}

function drawSea(ctx, time, horizonY) {
  ctx.fillStyle = verticalGradient(ctx, horizonY, 548, [[0, "#1d3a5f"], [0.5, "#142c4c"], [1, "#0c1e38"]]);
  ctx.fillRect(0, horizonY, 1280, 548 - horizonY);
  for (let row = 0; row < 7; row++) {
    const y = horizonY + 16 + row * 30;
    ctx.strokeStyle = `rgba(150,200,240,${0.10 + row * 0.035})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let x = -20; x <= 1300; x += 26) {
      const wave = Math.sin(x * 0.018 + time * 1.7 + row * 1.9) * (4 + row);
      if (x === -20) ctx.moveTo(x, y + wave); else ctx.lineTo(x, y + wave);
    }
    ctx.stroke();
  }
  // Foam caps that sparkle as they drift.
  ctx.fillStyle = "rgba(225,242,255,0.5)";
  for (let i = 0; i < 42; i++) {
    const x = (seeded(i + 31) * 1280 + time * (14 + seeded(i) * 22)) % 1280;
    const y = horizonY + 12 + seeded(i + 77) * 190;
    ctx.beginPath(); ctx.ellipse(x, y, 9 + seeded(i + 3) * 16, 2.6, 0, 0, Math.PI * 2); ctx.fill();
  }
}

function drawShipSilhouette(ctx, x, y, scale, time) {
  ctx.save();
  ctx.translate(x, y + Math.sin(time * 1.3) * 3);
  ctx.scale(scale, scale);
  ctx.fillStyle = "#0a1424";
  ctx.beginPath();
  ctx.moveTo(-70, 26); ctx.lineTo(70, 26); ctx.lineTo(48, 46); ctx.lineTo(-46, 46); ctx.closePath(); ctx.fill();
  ctx.fillRect(-4, -78, 6, 104);
  ctx.fillRect(-46, -58, 5, 84);
  ctx.fillRect(38, -58, 5, 84);
  ctx.fillStyle = "rgba(214,228,245,0.82)";
  for (const [mx, top] of [[-44, -56], [0, -76], [40, -56]]) {
    ctx.beginPath();
    ctx.moveTo(mx, top); ctx.quadraticCurveTo(mx + 30, top + 26, mx + 4, top + 52);
    ctx.lineTo(mx, top + 52); ctx.closePath(); ctx.fill();
  }
  glowCircle(ctx, 0, 16, 26, "rgba(255,190,90,0.55)");
  ctx.fillStyle = "#ffcf7a";
  ctx.beginPath(); ctx.arc(0, 16, 4.5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawLighthouseTower(ctx, state, time) {
  // Tapered striped tower, the focal point of the jetty.
  const topX = 78, baseX = 34, topW = 92, baseW = 168, topY = 118, baseY = 452;
  for (let band = 0; band < 6; band++) {
    const t0 = band / 6, t1 = (band + 1) / 6;
    const y0 = topY + (baseY - topY) * t0, y1 = topY + (baseY - topY) * t1;
    const x0 = topX + (baseX - topX) * t0, x1 = topX + (baseX - topX) * t1;
    const w0 = topW + (baseW - topW) * t0, w1 = topW + (baseW - topW) * t1;
    ctx.fillStyle = band % 2 ? "#b3402f" : "#e8e0cc";
    ctx.beginPath();
    ctx.moveTo(x0, y0); ctx.lineTo(x0 + w0, y0); ctx.lineTo(x1 + w1, y1); ctx.lineTo(x1, y1);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "rgba(10,18,36,0.20)";
    ctx.beginPath();
    ctx.moveTo(x0 + w0 * 0.62, y0); ctx.lineTo(x0 + w0, y0); ctx.lineTo(x1 + w1, y1); ctx.lineTo(x1 + w1 * 0.62, y1);
    ctx.closePath(); ctx.fill();
  }
  // Gallery and lamp room.
  ctx.fillStyle = "#22314d"; ctx.fillRect(62, 102, 124, 16);
  ctx.fillStyle = state.flags.lampLit ? "#ffe9a3" : "#31435f";
  ctx.fillRect(84, 56, 80, 48);
  ctx.strokeStyle = "#16233c"; ctx.lineWidth = 5;
  for (let i = 0; i <= 4; i++) {
    ctx.beginPath(); ctx.moveTo(84 + i * 20, 56); ctx.lineTo(84 + i * 20, 104); ctx.stroke();
  }
  ctx.fillStyle = "#8c2f22";
  ctx.beginPath(); ctx.moveTo(72, 58); ctx.lineTo(124, 18); ctx.lineTo(176, 58); ctx.closePath(); ctx.fill();
  if (state.flags.lampLit) {
    const sweep = state.won ? -0.42 : Math.sin(time * 0.55) * 0.5;
    ctx.save();
    ctx.translate(124, 80); ctx.rotate(-0.12 + sweep);
    const beam = ctx.createLinearGradient(0, 0, 900, 0);
    beam.addColorStop(0, "rgba(255,233,163,0.55)");
    beam.addColorStop(1, "rgba(255,233,163,0)");
    ctx.fillStyle = beam;
    ctx.beginPath(); ctx.moveTo(0, -12); ctx.lineTo(900, -120); ctx.lineTo(900, 120); ctx.lineTo(0, 12); ctx.closePath(); ctx.fill();
    ctx.restore();
    glowCircle(ctx, 124, 80, 90, "rgba(255,220,130,0.5)");
  }
}

function drawJetty(ctx, state, time) {
  ctx.fillStyle = verticalGradient(ctx, 0, 340, [[0, "#0d1830"], [0.6, "#1b2f52"], [1, "#33507a"]]);
  ctx.fillRect(0, 0, 1280, 548);
  // Moon behind racing cloud.
  glowCircle(ctx, 1060, 92, 130, "rgba(220,232,255,0.35)");
  ctx.fillStyle = "#e9eef7";
  ctx.beginPath(); ctx.arc(1060, 92, 42, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "rgba(24,40,68,0.62)";
  for (let i = 0; i < 6; i++) {
    const cx = ((seeded(i + 8) * 1400 + time * (16 + i * 5)) % 1500) - 110;
    const cy = 46 + seeded(i + 21) * 120;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 150 + seeded(i) * 130, 26 + seeded(i + 4) * 18, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  drawSea(ctx, time, 306);
  drawShipSilhouette(ctx, 1088, 268, 0.72, time);
  // Rocky point and plank jetty in the foreground.
  ctx.fillStyle = "#26334a";
  ctx.beginPath();
  ctx.moveTo(0, 548); ctx.lineTo(0, 452); ctx.quadraticCurveTo(420, 404, 820, 438);
  ctx.quadraticCurveTo(1120, 462, 1280, 446); ctx.lineTo(1280, 548); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(140,170,210,0.20)"; ctx.lineWidth = 3;
  for (let i = 0; i < 12; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 118 - 40, 548);
    ctx.lineTo(340 + i * 62, 438);
    ctx.stroke();
  }
  drawLighthouseTower(ctx, state, time);
  // Keeper's cottage with one warm window.
  ctx.fillStyle = "#4a3a30"; ctx.fillRect(500, 300, 252, 152);
  ctx.fillStyle = "#5d4838"; ctx.fillRect(500, 300, 252, 14);
  ctx.fillStyle = "#2e2438";
  ctx.beginPath(); ctx.moveTo(476, 304); ctx.lineTo(626, 216); ctx.lineTo(776, 304); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#6b5540"; ctx.fillRect(688, 232, 34, 58);
  ctx.fillStyle = "rgba(220,230,245,0.35)";
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.ellipse(706 + Math.sin(time + i) * 8 + i * 16, 222 - i * 22, 15 + i * 7, 10 + i * 4, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  glowCircle(ctx, 706, 356, 74, "rgba(255,176,84,0.4)");
  ctx.fillStyle = "#ffbe62"; ctx.fillRect(678, 326, 56, 62);
  ctx.strokeStyle = "#3a2a1e"; ctx.lineWidth = 5; ctx.strokeRect(678, 326, 56, 62);
  ctx.beginPath(); ctx.moveTo(706, 326); ctx.lineTo(706, 388); ctx.moveTo(678, 357); ctx.lineTo(734, 357); ctx.stroke();
  ctx.fillStyle = "#7a4a26"; ctx.fillRect(570, 306, 92, 146);
  ctx.strokeStyle = "#4e2f16"; ctx.lineWidth = 4; ctx.strokeRect(570, 306, 92, 146);
  ctx.fillStyle = "#e3b94e"; ctx.beginPath(); ctx.arc(646, 384, 6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#e8dcc0"; ctx.font = "700 17px Georgia, serif"; ctx.textAlign = "center";
  ctx.fillText("EMBERWICK", 616, 292);
  // Bench where Bram watches the tide, spectacles glinting until taken.
  ctx.fillStyle = "#5d4028";
  ctx.fillRect(104, 438, 176, 14); ctx.fillRect(104, 404, 176, 12);
  ctx.fillRect(118, 452, 14, 44); ctx.fillRect(252, 452, 14, 44);
  ctx.fillRect(118, 404, 12, 48); ctx.fillRect(254, 404, 12, 48);
  if (!state.flags.tookSpectacles) {
    glowCircle(ctx, 196, 430, 34, "rgba(255,215,106,0.45)");
    ctx.strokeStyle = "#ffd76a"; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.arc(182, 430, 11, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(208, 430, 11, 0, Math.PI * 2); ctx.stroke();
  }
  // Fish crates and the oil can.
  for (const [x, y, w] of [[330, 424, 118], [436, 424, 104], [378, 362, 112]]) {
    ctx.fillStyle = "#6e5232"; ctx.fillRect(x, y, w, 62);
    ctx.strokeStyle = "#43301c"; ctx.lineWidth = 4; ctx.strokeRect(x, y, w, 62);
    ctx.beginPath(); ctx.moveTo(x, y + 20); ctx.lineTo(x + w, y + 20); ctx.moveTo(x, y + 42); ctx.lineTo(x + w, y + 42); ctx.stroke();
  }
  if (!state.flags.tookOilCan) {
    ctx.fillStyle = "#b8642e";
    ctx.beginPath(); ctx.moveTo(486, 486); ctx.lineTo(494, 446); ctx.lineTo(524, 446); ctx.lineTo(532, 486); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#5e3c1e"; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(520, 446); ctx.lineTo(544, 424); ctx.stroke();
    glowCircle(ctx, 510, 458, 36, "rgba(255,190,100,0.35)");
  }
  // Pip the gull on his post.
  ctx.fillStyle = "#4a3826"; ctx.fillRect(756, 402, 16, 100);
  drawGull(ctx, 764, 386 + Math.sin(time * 2.2) * 2, time);
  // Rowboat knocking at the jetty edge.
  ctx.save();
  ctx.translate(1010, 468 + Math.sin(time * 1.6) * 4);
  ctx.rotate(Math.sin(time * 1.6) * 0.02);
  ctx.fillStyle = "#7a3b2a";
  ctx.beginPath();
  ctx.moveTo(-168, -52); ctx.quadraticCurveTo(-120, 22, 0, 30);
  ctx.quadraticCurveTo(120, 22, 172, -58);
  ctx.quadraticCurveTo(0, -26, -168, -52); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#e8e0cc"; ctx.lineWidth = 9; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(-168, -52); ctx.quadraticCurveTo(0, -26, 172, -58); ctx.stroke();
  ctx.fillStyle = "#5d4028";
  ctx.fillRect(-96, -34, 52, 10); ctx.fillRect(28, -36, 52, 10);
  ctx.strokeStyle = "#5d4028"; ctx.lineWidth = 7; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(-30, -48); ctx.lineTo(88, -96); ctx.stroke();
  ctx.restore();
  // Tide bell on its frame.
  ctx.fillStyle = "#3a2c20";
  ctx.fillRect(1184, 330, 14, 168); ctx.fillRect(1228, 330, 14, 168); ctx.fillRect(1172, 318, 82, 14);
  ctx.save();
  ctx.translate(1213, 332); ctx.rotate(Math.sin(time * 1.1) * 0.08);
  ctx.fillStyle = "#c9a24d";
  ctx.beginPath();
  ctx.moveTo(-24, 58); ctx.quadraticCurveTo(-20, 8, 0, 0); ctx.quadraticCurveTo(20, 8, 24, 58);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#8a6c2a"; ctx.fillRect(-28, 56, 56, 9);
  ctx.restore();
  drawRain(ctx, time, 90, 0.30);
}

export function drawGull(ctx, x, y, time) {
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = "#eef3f8";
  ctx.beginPath(); ctx.ellipse(0, 0, 34, 20, -0.25, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#b9c9da";
  ctx.beginPath(); ctx.ellipse(-8, -4, 26, 12, -0.35, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#eef3f8";
  ctx.beginPath(); ctx.arc(30, -18, 14, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#e8973e";
  ctx.beginPath(); ctx.moveTo(42, -20); ctx.lineTo(66, -13); ctx.lineTo(42, -8); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#16233c";
  ctx.beginPath(); ctx.arc(34, -21, 3.2, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#e8973e"; ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.moveTo(-4, 18); ctx.lineTo(-4, 34); ctx.moveTo(10, 17); ctx.lineTo(10, 34); ctx.stroke();
  ctx.restore();
}

function drawFireplace(ctx, state, time) {
  ctx.fillStyle = "#5a4038"; ctx.fillRect(76, 300, 208, 204);
  ctx.fillStyle = "#6e4f42";
  for (let row = 0; row < 5; row++) {
    for (let col = 0; col < 4; col++) {
      ctx.fillRect(84 + col * 50 + (row % 2) * 18, 308 + row * 38, 42, 30);
    }
  }
  ctx.fillStyle = "#241610";
  ctx.beginPath();
  ctx.moveTo(118, 504); ctx.lineTo(118, 392);
  ctx.quadraticCurveTo(180, 338, 242, 392); ctx.lineTo(242, 504); ctx.closePath(); ctx.fill();
  glowCircle(ctx, 180, 452, 110, "rgba(255,140,50,0.45)");
  for (let i = 0; i < 5; i++) {
    const fx = 146 + i * 17;
    const fh = 52 + Math.sin(time * 7 + i * 2.1) * 14;
    ctx.fillStyle = i % 2 ? "#ff9a3c" : "#ffc95e";
    ctx.beginPath();
    ctx.moveTo(fx - 13, 498);
    ctx.quadraticCurveTo(fx, 498 - fh, fx + 4, 498 - fh - 22);
    ctx.quadraticCurveTo(fx + 15, 498 - fh * 0.5, fx + 13, 498);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = "#3a2415";
  ctx.save(); ctx.translate(180, 496); ctx.rotate(0.06); ctx.fillRect(-52, -8, 104, 15); ctx.restore();
  ctx.save(); ctx.translate(180, 488); ctx.rotate(-0.1); ctx.fillRect(-44, -7, 88, 13); ctx.restore();
  // Mantelpiece with clock, shell, photograph and the match tin.
  ctx.fillStyle = "#4e3620"; ctx.fillRect(62, 282, 236, 18);
  ctx.fillStyle = "#e8dcc0";
  ctx.beginPath(); ctx.arc(116, 252, 26, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#4e3620"; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(116, 252, 26, 0, Math.PI * 2); ctx.stroke();
  ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.moveTo(116, 252); ctx.lineTo(116, 234); ctx.moveTo(116, 252); ctx.lineTo(130, 260); ctx.stroke();
  ctx.fillStyle = "#31517a"; ctx.fillRect(196, 238, 44, 44);
  ctx.fillStyle = "#cfe0f2"; ctx.fillRect(202, 244, 32, 26);
  ctx.fillStyle = "#b3402f"; ctx.fillRect(212, 250, 9, 20);
  if (!state.flags.tookMatches) {
    glowCircle(ctx, 164, 262, 34, "rgba(255,215,106,0.4)");
    ctx.fillStyle = "#31517a"; ctx.fillRect(146, 250, 38, 30);
    ctx.fillStyle = "#e2543e"; ctx.fillRect(146, 250, 38, 8);
  }
}

export function drawBram(ctx, state, time) {
  const x = 486, y = 504;
  // Armchair.
  ctx.fillStyle = "#5d3a4a";
  ctx.beginPath(); ctx.roundRect(x - 86, y - 196, 172, 170, 34); ctx.fill();
  ctx.fillStyle = "#6e4658";
  ctx.beginPath(); ctx.roundRect(x - 102, y - 108, 44, 108, 18); ctx.fill();
  ctx.beginPath(); ctx.roundRect(x + 58, y - 108, 44, 108, 18); ctx.fill();
  const breathe = Math.sin(time * 1.4) * 2;
  // Sweater body and resting arms.
  ctx.fillStyle = "#33506e";
  ctx.beginPath();
  ctx.moveTo(x - 54, y - 30); ctx.quadraticCurveTo(x - 60, y - 138 + breathe, x, y - 146 + breathe);
  ctx.quadraticCurveTo(x + 60, y - 138 + breathe, x + 54, y - 30); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#33506e"; ctx.lineWidth = 26; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(x - 48, y - 118); ctx.quadraticCurveTo(x - 84, y - 70, x - 66, y - 38); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 48, y - 118); ctx.quadraticCurveTo(x + 84, y - 70, x + 66, y - 38); ctx.stroke();
  ctx.fillStyle = "#d9a37e";
  ctx.beginPath(); ctx.arc(x - 66, y - 34, 13, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 66, y - 34, 13, 0, Math.PI * 2); ctx.fill();
  // Legs, one ankle bandaged and propped on a stool.
  ctx.strokeStyle = "#3c3a44"; ctx.lineWidth = 30;
  ctx.beginPath(); ctx.moveTo(x - 28, y - 34); ctx.lineTo(x - 40, y - 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 28, y - 34); ctx.lineTo(x + 86, y - 26); ctx.stroke();
  ctx.fillStyle = "#4e3620"; ctx.fillRect(x + 66, y - 22, 74, 12); ctx.fillRect(x + 76, y - 10, 12, 12); ctx.fillRect(x + 118, y - 10, 12, 12);
  ctx.fillStyle = "#e8e0cc";
  ctx.beginPath(); ctx.ellipse(x + 92, y - 30, 20, 12, 0.3, 0, Math.PI * 2); ctx.fill();
  // Head, great grey beard, spectacles once returned.
  ctx.fillStyle = "#d9a37e";
  ctx.beginPath(); ctx.arc(x, y - 178 + breathe, 34, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#cfd6de";
  ctx.beginPath();
  ctx.moveTo(x - 32, y - 164 + breathe);
  ctx.quadraticCurveTo(x - 28, y - 96, x, y - 88);
  ctx.quadraticCurveTo(x + 28, y - 96, x + 32, y - 164 + breathe);
  ctx.quadraticCurveTo(x + 14, y - 150 + breathe, x, y - 152 + breathe);
  ctx.quadraticCurveTo(x - 14, y - 150 + breathe, x - 32, y - 164 + breathe);
  ctx.fill();
  ctx.beginPath(); ctx.arc(x, y - 206 + breathe, 30, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#26334a";
  ctx.beginPath(); ctx.arc(x - 12, y - 182 + breathe, 3.4, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 12, y - 182 + breathe, 3.4, 0, Math.PI * 2); ctx.fill();
  if (state.flags.bramHelped) {
    ctx.strokeStyle = "#d9b45c"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(x - 13, y - 182 + breathe, 11, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(x + 13, y - 182 + breathe, 11, 0, Math.PI * 2); ctx.stroke();
  }
}

function drawCottage(ctx, state, time) {
  ctx.fillStyle = verticalGradient(ctx, 0, 548, [[0, "#3d2c22"], [0.65, "#543e2c"], [1, "#2c1f16"]]);
  ctx.fillRect(0, 0, 1280, 548);
  ctx.fillStyle = "#2c1f16";
  for (const bx of [140, 470, 800, 1130]) ctx.fillRect(bx, 0, 34, 150);
  ctx.fillRect(0, 128, 1280, 22);
  // Framed seascape and hanging herbs fill the cottage's upper wall.
  ctx.fillStyle = "#6e5232"; ctx.fillRect(548, 34, 220, 78);
  ctx.fillStyle = "#33507a"; ctx.fillRect(558, 44, 200, 58);
  ctx.fillStyle = "#e8e0cc";
  ctx.beginPath(); ctx.moveTo(640, 52); ctx.lineTo(640, 88); ctx.lineTo(672, 88); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#b3402f"; ctx.fillRect(596, 58, 16, 44);
  ctx.fillStyle = "#e8e0cc"; ctx.fillRect(596, 72, 16, 12);
  ctx.strokeStyle = "#5d7a4a"; ctx.lineWidth = 4; ctx.lineCap = "round";
  for (const hx of [262, 300, 338]) {
    ctx.beginPath(); ctx.moveTo(hx, 128); ctx.lineTo(hx, 168); ctx.stroke();
    ctx.fillStyle = "#6e8c52";
    ctx.beginPath(); ctx.ellipse(hx, 186, 15, 24, 0, 0, Math.PI * 2); ctx.fill();
  }
  glowCircle(ctx, 1010, 84, 96, "rgba(255,190,100,0.30)");
  ctx.strokeStyle = "#2c1f16"; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(1010, 0); ctx.lineTo(1010, 52); ctx.stroke();
  ctx.fillStyle = "#ffcf7a"; ctx.fillRect(994, 62, 32, 42);
  ctx.strokeStyle = "#2c2c34"; ctx.strokeRect(994, 62, 32, 42);
  // Floorboards and a braided rug.
  ctx.fillStyle = "#4a3421"; ctx.fillRect(0, 452, 1280, 96);
  ctx.strokeStyle = "rgba(20,12,6,0.45)"; ctx.lineWidth = 3;
  for (let i = 0; i < 16; i++) {
    ctx.beginPath(); ctx.moveTo(i * 86, 452); ctx.lineTo(i * 86 - 30, 548); ctx.stroke();
  }
  ctx.fillStyle = "#7a3b3b";
  ctx.beginPath(); ctx.ellipse(640, 516, 330, 30, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#96604a";
  ctx.beginPath(); ctx.ellipse(640, 516, 250, 21, 0, 0, Math.PI * 2); ctx.fill();
  // Storm window above the chart table.
  ctx.fillStyle = "#16283f"; ctx.fillRect(662, 176, 196, 168);
  drawShipSilhouette(ctx, 760, 286, 0.5, time);
  ctx.strokeStyle = "#3a2a1a"; ctx.lineWidth = 9; ctx.strokeRect(662, 176, 196, 168);
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(760, 176); ctx.lineTo(760, 344); ctx.moveTo(662, 260); ctx.lineTo(858, 260); ctx.stroke();
  ctx.save();
  ctx.beginPath(); ctx.rect(662, 176, 196, 168); ctx.clip();
  drawRain(ctx, time, 26, 0.4);
  ctx.restore();
  drawFireplace(ctx, state, time);
  drawBram(ctx, state, time);
  // Chart table with the red-ink rocks.
  ctx.fillStyle = "#5d4028"; ctx.fillRect(648, 416, 226, 18);
  ctx.fillRect(664, 434, 16, 72); ctx.fillRect(842, 434, 16, 72);
  ctx.fillStyle = "#e8dcc0";
  ctx.save(); ctx.translate(760, 408); ctx.rotate(-0.03); ctx.fillRect(-96, -16, 192, 34); ctx.restore();
  ctx.strokeStyle = "#7a9cc4"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(690, 404); ctx.quadraticCurveTo(760, 388, 832, 406); ctx.stroke();
  ctx.strokeStyle = "#b3402f"; ctx.lineWidth = 4;
  for (const rx of [724, 756, 788]) {
    ctx.beginPath(); ctx.moveTo(rx - 8, 398); ctx.lineTo(rx + 8, 414);
    ctx.moveTo(rx + 8, 398); ctx.lineTo(rx - 8, 414); ctx.stroke();
  }
  glowCircle(ctx, 660, 392, 56, "rgba(255,190,100,0.4)");
  ctx.fillStyle = "#ffcf7a";
  ctx.beginPath(); ctx.ellipse(660, 392, 8, 15, 0, 0, Math.PI * 2); ctx.fill();
  // Store-shed door, locked until Bram's key turns.
  ctx.fillStyle = "#3f5a52"; ctx.fillRect(940, 288, 104, 216);
  ctx.strokeStyle = "#24382f"; ctx.lineWidth = 5; ctx.strokeRect(940, 288, 104, 216);
  ctx.beginPath(); ctx.moveTo(940, 288); ctx.lineTo(1044, 504); ctx.moveTo(1044, 288); ctx.lineTo(940, 504); ctx.stroke();
  ctx.fillStyle = state.flags.shedUnlocked ? "#8fae9f" : "#e3b94e";
  ctx.beginPath(); ctx.arc(1024, 400, 8, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#e8dcc0"; ctx.font = "700 16px Georgia, serif"; ctx.textAlign = "center";
  ctx.fillText("STORE SHED", 992, 272);
  // Stairs curling up to the lamp room.
  ctx.fillStyle = "#4e3620";
  for (let i = 0; i < 7; i++) ctx.fillRect(1096 + i * 4, 470 - i * 34, 156 - i * 4, 18);
  ctx.strokeStyle = "#6e5232"; ctx.lineWidth = 8; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(1104, 452); ctx.lineTo(1240, 252); ctx.stroke();
  glowCircle(ctx, 1180, 210, 90, state.flags.lampLit ? "rgba(255,220,130,0.5)" : "rgba(140,170,220,0.18)");
  // Door back to the jetty, at the left edge behind Mara's entry.
  ctx.fillStyle = "#6e5232"; ctx.fillRect(6, 330, 54, 174);
  ctx.strokeStyle = "#43301c"; ctx.lineWidth = 4; ctx.strokeRect(6, 330, 54, 174);
}

function drawShed(ctx, state, time) {
  ctx.fillStyle = verticalGradient(ctx, 0, 548, [[0, "#1e2e33"], [0.7, "#2c4248"], [1, "#16242a"]]);
  ctx.fillRect(0, 0, 1280, 548);
  ctx.strokeStyle = "rgba(10,18,22,0.5)"; ctx.lineWidth = 3;
  for (let x = 0; x < 1280; x += 92) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 452); ctx.stroke();
  }
  ctx.fillStyle = "#24343a"; ctx.fillRect(0, 452, 1280, 96);
  ctx.strokeStyle = "rgba(120,160,170,0.16)";
  for (let i = 0; i < 14; i++) {
    ctx.beginPath(); ctx.moveTo(i * 98, 452); ctx.lineTo(i * 98 - 34, 548); ctx.stroke();
  }
  // Hanging lantern, swaying with the storm.
  const sway = Math.sin(time * 1.5) * 14;
  ctx.strokeStyle = "#10181c"; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(640, 0); ctx.lineTo(640 + sway, 108); ctx.stroke();
  glowCircle(ctx, 640 + sway, 140, 150, "rgba(255,190,100,0.35)");
  ctx.fillStyle = "#2c2c34"; ctx.fillRect(618 + sway, 108, 44, 12);
  ctx.fillStyle = "#ffcf7a"; ctx.fillRect(624 + sway, 120, 32, 42);
  ctx.strokeStyle = "#2c2c34"; ctx.lineWidth = 4; ctx.strokeRect(624 + sway, 120, 32, 42);
  // Shelves of jars, wicks and Bram's labelled mysteries.
  ctx.fillStyle = "#4e3a26";
  for (const sy of [286, 366, 446]) ctx.fillRect(84, sy, 300, 14);
  const jarColours = ["#7a9c6e", "#b8642e", "#5d7ea6", "#c9a24d", "#8c5a7a", "#6e8c8c"];
  for (let shelf = 0; shelf < 3; shelf++) {
    for (let jar = 0; jar < 5; jar++) {
      const jx = 104 + jar * 58, jy = [286, 366, 446][shelf];
      ctx.fillStyle = jarColours[(shelf * 5 + jar) % jarColours.length];
      ctx.beginPath(); ctx.roundRect(jx, jy - 48, 38, 48, 8); ctx.fill();
      ctx.fillStyle = "rgba(240,240,230,0.75)"; ctx.fillRect(jx + 6, jy - 30, 26, 16);
      ctx.fillStyle = "#3a2c1c"; ctx.fillRect(jx + 4, jy - 56, 30, 9);
    }
  }
  ctx.fillStyle = "#e8dcc0"; ctx.font = "700 15px Georgia, serif"; ctx.textAlign = "center";
  ctx.fillText("DO NOT", 250, 206);
  // The lamp-oil barrel, stencilled and gleaming at the tap.
  ctx.fillStyle = "#6e4a2a";
  ctx.beginPath();
  ctx.moveTo(486, 504); ctx.quadraticCurveTo(462, 414, 486, 330);
  ctx.lineTo(624, 330); ctx.quadraticCurveTo(648, 414, 624, 504); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#3a2c1c"; ctx.lineWidth = 7;
  for (const by of [356, 418, 482]) {
    ctx.beginPath(); ctx.moveTo(472, by); ctx.quadraticCurveTo(555, by + 16, 638, by); ctx.stroke();
  }
  ctx.fillStyle = "#e8dcc0"; ctx.font = "700 21px Georgia, serif";
  ctx.fillText("LAMP OIL", 555, 408);
  ctx.fillStyle = "#c9a24d"; ctx.fillRect(544, 448, 22, 30);
  ctx.beginPath(); ctx.arc(555, 486, 8, 0, Math.PI * 2); ctx.fill();
  glowCircle(ctx, 555, 470, 52, "rgba(255,205,110,0.35)");
  // Toolbox, crank handle resting on top until taken.
  ctx.fillStyle = "#8c3a2e"; ctx.fillRect(724, 436, 196, 70);
  ctx.fillStyle = "#a34a3a"; ctx.fillRect(724, 420, 196, 22);
  ctx.strokeStyle = "#4e2018"; ctx.lineWidth = 4; ctx.strokeRect(724, 420, 196, 86);
  ctx.strokeStyle = "#d7c9a8"; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(822, 420, 34, Math.PI, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = "#e3b94e"; ctx.fillRect(806, 452, 32, 20);
  if (!state.flags.tookCrank) {
    glowCircle(ctx, 822, 404, 46, "rgba(255,215,106,0.4)");
    ctx.strokeStyle = "#c7d5ea"; ctx.lineWidth = 9; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(772, 412); ctx.lineTo(826, 382); ctx.lineTo(826, 356); ctx.stroke();
    ctx.fillStyle = "#7a4a26"; ctx.beginPath(); ctx.roundRect(814, 338, 26, 20, 6); ctx.fill();
  }
  // Coiled rope and a spare wick roll.
  ctx.strokeStyle = "#a8895a"; ctx.lineWidth = 13;
  for (let ring = 0; ring < 3; ring++) {
    ctx.beginPath(); ctx.ellipse(1070, 472 - ring * 16, 78 - ring * 14, 24 - ring * 3, 0, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.strokeStyle = "#8a6c42"; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(1136, 452); ctx.quadraticCurveTo(1180, 420, 1164, 388); ctx.stroke();
  // Door back to the cottage.
  ctx.fillStyle = "#3f5a52"; ctx.fillRect(1162, 308, 92, 196);
  ctx.strokeStyle = "#24382f"; ctx.lineWidth = 5; ctx.strokeRect(1162, 308, 92, 196);
  ctx.fillStyle = "#e3b94e"; ctx.beginPath(); ctx.arc(1180, 412, 7, 0, Math.PI * 2); ctx.fill();
}

function drawLampRoom(ctx, state, time) {
  ctx.fillStyle = verticalGradient(ctx, 0, 548, [[0, "#101c30"], [0.6, "#1c2f4c"], [1, "#0c1626"]]);
  ctx.fillRect(0, 0, 1280, 548);
  // Arched storm windows all around.
  for (const wx of [196, 392, 856]) {
    ctx.fillStyle = "#243d5e";
    ctx.beginPath();
    ctx.moveTo(wx, 330); ctx.lineTo(wx, 150);
    ctx.quadraticCurveTo(wx + 62, 84, wx + 124, 150);
    ctx.lineTo(wx + 124, 330); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#0e1828"; ctx.lineWidth = 8; ctx.stroke();
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(wx + 62, 96); ctx.lineTo(wx + 62, 330); ctx.stroke();
  }
  ctx.save();
  ctx.beginPath(); ctx.rect(196, 84, 932, 246); ctx.clip();
  drawRain(ctx, time, 40, 0.35);
  ctx.restore();
  // Ship window, the reason for everything.
  ctx.fillStyle = "#1d3a5f"; ctx.fillRect(1094, 178, 134, 214);
  ctx.save();
  ctx.beginPath(); ctx.rect(1094, 178, 134, 214); ctx.clip();
  ctx.fillStyle = "#1d3a5f"; ctx.fillRect(1094, 178, 134, 214);
  drawShipSilhouette(ctx, 1160, 300, 0.62, time);
  ctx.restore();
  ctx.strokeStyle = "#0e1828"; ctx.lineWidth = 8; ctx.strokeRect(1094, 178, 134, 214);
  // Iron floor plates.
  ctx.fillStyle = "#1a283e"; ctx.fillRect(0, 452, 1280, 96);
  ctx.strokeStyle = "rgba(140,175,220,0.22)"; ctx.lineWidth = 3;
  for (let i = 0; i < 10; i++) {
    ctx.beginPath(); ctx.moveTo(i * 140, 452); ctx.lineTo(i * 140 - 40, 548); ctx.stroke();
  }
  // Stairs down.
  ctx.fillStyle = "#2c3e5c";
  for (let i = 0; i < 5; i++) ctx.fillRect(66, 470 - i * 36, 118 - i * 8, 16);
  ctx.strokeStyle = "#46608a"; ctx.lineWidth = 7; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(78, 452); ctx.lineTo(168, 308); ctx.stroke();
  // Oil reservoir tank with a sight-glass that fills.
  ctx.fillStyle = "#7a4a26";
  ctx.beginPath(); ctx.roundRect(344, 392, 142, 112, 16); ctx.fill();
  ctx.strokeStyle = "#4e2f16"; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.roundRect(344, 392, 142, 112, 16); ctx.stroke();
  ctx.fillStyle = "#16233c"; ctx.fillRect(398, 408, 30, 80);
  if (state.flags.oilFilled) {
    ctx.fillStyle = "#ffb84d"; ctx.fillRect(401, 418, 24, 67);
    glowCircle(ctx, 413, 448, 46, "rgba(255,184,77,0.4)");
  }
  ctx.fillStyle = "#96603a";
  ctx.beginPath(); ctx.ellipse(415, 394, 71, 18, 0, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#4e2f16"; ctx.fillRect(362, 504, 16, 14); ctx.fillRect(452, 504, 16, 14);
  ctx.strokeStyle = "#8a6c42"; ctx.lineWidth = 9;
  ctx.beginPath(); ctx.moveTo(470, 420); ctx.quadraticCurveTo(540, 440, 600, 448); ctx.stroke();
  // The great lens: concentric prism rings around the flame.
  const lensX = 680, lensY = 292;
  if (state.flags.lampLit) {
    const sweep = Math.sin(time * 0.55) * 0.55;
    for (const dir of [0, Math.PI]) {
      ctx.save();
      ctx.translate(lensX, lensY); ctx.rotate(dir + sweep * (dir ? -1 : 1) - 0.05);
      const beam = ctx.createLinearGradient(0, 0, 760, 0);
      beam.addColorStop(0, "rgba(255,233,163,0.30)");
      beam.addColorStop(1, "rgba(255,233,163,0)");
      ctx.fillStyle = beam;
      ctx.beginPath(); ctx.moveTo(0, -14); ctx.lineTo(760, -104); ctx.lineTo(760, 104); ctx.lineTo(0, 14); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    glowCircle(ctx, lensX, lensY, 220, "rgba(255,220,130,0.32)");
  }
  ctx.fillStyle = "#22314d"; ctx.fillRect(lensX - 150, 452, 300, 22);
  ctx.fillRect(lensX - 26, 420, 52, 36);
  for (let ring = 5; ring >= 1; ring--) {
    const r = ring * 30;
    ctx.fillStyle = state.flags.lampLit
      ? `rgba(255,${176 + ring * 10},${64 + ring * 16},${0.30 + ring * 0.07})`
      : `rgba(${86 + ring * 12},${118 + ring * 10},${156 + ring * 8},0.5)`;
    ctx.beginPath(); ctx.ellipse(lensX, lensY, r * 0.92, r * 1.08, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = state.flags.lampLit ? "rgba(146,92,20,0.8)" : "rgba(190,215,245,0.55)";
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(lensX, lensY, r * 0.92, r * 1.08, 0, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.strokeStyle = "#16233c"; ctx.lineWidth = 7;
  for (const dx of [-118, -58, 0, 58, 118]) {
    ctx.beginPath();
    ctx.moveTo(lensX + dx, lensY - 158);
    ctx.quadraticCurveTo(lensX + dx * 1.12, lensY, lensX + dx, lensY + 158);
    ctx.stroke();
  }
  ctx.fillStyle = "#2c3e5c";
  ctx.beginPath(); ctx.ellipse(lensX, lensY - 166, 132, 24, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(lensX, lensY + 166, 140, 24, 0, 0, Math.PI * 2); ctx.fill();
  // The flame itself, or the cold wick waiting.
  if (state.flags.lampLit) {
    const flicker = Math.sin(time * 9) * 5;
    ctx.fillStyle = "#fff3c4";
    ctx.beginPath();
    ctx.moveTo(lensX - 22, lensY + 52);
    ctx.quadraticCurveTo(lensX - 6, lensY - 40 + flicker, lensX + 6, lensY - 84 + flicker);
    ctx.quadraticCurveTo(lensX + 26, lensY - 20, lensX + 22, lensY + 52);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#ff9a3c";
    ctx.beginPath(); ctx.ellipse(lensX, lensY + 30, 15, 30, 0, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.fillStyle = "#3a2c1c"; ctx.fillRect(lensX - 7, lensY + 18, 14, 40);
    ctx.fillStyle = state.flags.oilFilled ? "#1c1410" : "#6e5a42";
    ctx.beginPath(); ctx.ellipse(lensX, lensY + 14, 10, 14, 0, 0, Math.PI * 2); ctx.fill();
  }
  // Crank socket and, once fitted, the handle turning with the beam.
  ctx.fillStyle = "#2c3e5c";
  ctx.beginPath(); ctx.roundRect(916, 396, 118, 108, 14); ctx.fill();
  ctx.strokeStyle = "#46608a"; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.roundRect(916, 396, 118, 108, 14); ctx.stroke();
  ctx.fillStyle = "#101a2c";
  ctx.beginPath(); ctx.arc(975, 438, 24, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#8fa6c4"; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(975, 438, 24, 0, Math.PI * 2); ctx.stroke();
  if (state.flags.crankFitted) {
    const angle = state.flags.lampLit ? time * 1.4 : 0.7;
    const hx = 975 + Math.cos(angle) * 52, hy = 438 + Math.sin(angle) * 52;
    ctx.strokeStyle = "#c7d5ea"; ctx.lineWidth = 11; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(975, 438); ctx.lineTo(hx, hy); ctx.stroke();
    ctx.fillStyle = "#7a4a26";
    ctx.beginPath(); ctx.arc(hx, hy, 15, 0, Math.PI * 2); ctx.fill();
    glowCircle(ctx, 975, 438, 60, "rgba(160,200,240,0.3)");
  }
}

// Mara, readable by silhouette: yellow oilskin coat, red scarf, dark bob,
// lantern swinging as she walks to wherever the player clicked.
export function drawMara(ctx, state, time) {
  const x = state.player.x;
  const groundY = state.player.groundY;
  const walking = state.player.walking;
  const stride = walking ? Math.sin(time * 11) : 0;
  const bob = walking ? Math.abs(Math.sin(time * 11)) * 5 : Math.sin(time * 1.8) * 1.6;
  const dir = state.player.facing;
  ctx.save();
  ctx.translate(x, groundY - bob);
  ctx.scale(dir, 1);
  ctx.fillStyle = "rgba(4,8,18,0.4)";
  ctx.beginPath(); ctx.ellipse(0, bob + 4, 44, 10, 0, 0, Math.PI * 2); ctx.fill();
  // Boots and legs mid-stride.
  ctx.strokeStyle = "#46536e"; ctx.lineWidth = 18; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(-8, -78); ctx.lineTo(-8 + stride * 26, -6); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(12, -78); ctx.lineTo(12 - stride * 26, -6); ctx.stroke();
  ctx.fillStyle = "#1c2434";
  ctx.beginPath(); ctx.ellipse(-4 + stride * 26, -4, 17, 8, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(16 - stride * 26, -4, 17, 8, 0, 0, Math.PI * 2); ctx.fill();
  // Oilskin coat, flaring to the knees.
  const coat = ctx.createLinearGradient(0, -196, 0, -52);
  coat.addColorStop(0, "#f2b83c");
  coat.addColorStop(1, "#d98f26");
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(-30, -186);
  ctx.quadraticCurveTo(0, -202, 32, -186);
  ctx.quadraticCurveTo(46, -110, 40, -72);
  ctx.quadraticCurveTo(0, -60, -40, -72);
  ctx.quadraticCurveTo(-46, -110, -30, -186);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(120,72,16,0.55)"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(4, -186); ctx.lineTo(4, -56); ctx.stroke();
  ctx.fillStyle = "#8a5a16";
  for (const by of [-160, -132, -104]) {
    ctx.beginPath(); ctx.arc(12, by, 4, 0, Math.PI * 2); ctx.fill();
  }
  // Arms: one swings, one carries the lantern.
  ctx.strokeStyle = "#e0a02e"; ctx.lineWidth = 19;
  ctx.beginPath(); ctx.moveTo(-26, -172); ctx.quadraticCurveTo(-48, -128, -40 + stride * 14, -92); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(28, -172); ctx.quadraticCurveTo(54, -136, 56, -104); ctx.stroke();
  ctx.fillStyle = "#e0aa82";
  ctx.beginPath(); ctx.arc(-40 + stride * 14, -88, 10, 0, Math.PI * 2); ctx.fill();
  const lanternSwing = walking ? Math.sin(time * 11) * 0.16 : Math.sin(time * 1.8) * 0.05;
  ctx.save();
  ctx.translate(56, -100); ctx.rotate(lanternSwing);
  glowCircle(ctx, 0, 34, 62, "rgba(255,200,100,0.45)");
  ctx.strokeStyle = "#3a2c1c"; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 14); ctx.stroke();
  ctx.fillStyle = "#2c2c34"; ctx.fillRect(-15, 14, 30, 8);
  ctx.fillStyle = "#ffcf7a"; ctx.fillRect(-12, 22, 24, 30);
  ctx.strokeStyle = "#2c2c34"; ctx.lineWidth = 3.5; ctx.strokeRect(-12, 22, 24, 30);
  ctx.fillStyle = "#2c2c34"; ctx.fillRect(-15, 52, 30, 7);
  ctx.restore();
  // Head, bob haircut, red scarf streaming in the wind. Hair is a cap over
  // the crown and back of the head only, so her face stays readable.
  ctx.fillStyle = "#e8b48c";
  ctx.beginPath(); ctx.arc(2, -216, 27, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#33241e";
  ctx.beginPath();
  ctx.arc(0, -220, 29, Math.PI * 0.82, Math.PI * 2.02);
  ctx.quadraticCurveTo(24, -228, 12, -234);
  ctx.quadraticCurveTo(-6, -226, -20, -232);
  ctx.quadraticCurveTo(-30, -224, -27, -198);
  ctx.quadraticCurveTo(-34, -214, -26, -232);
  ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.ellipse(-24, -206, 8, 18, 0.15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#26334a";
  ctx.beginPath(); ctx.arc(14, -214, 3.4, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#a86a4a"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(16, -202, 7, 0.2, Math.PI * 0.7); ctx.stroke();
  ctx.fillStyle = "#b3402f";
  ctx.beginPath(); ctx.ellipse(0, -190, 26, 11, 0, 0, Math.PI * 2); ctx.fill();
  const scarfWave = Math.sin(time * 6) * 7;
  ctx.beginPath();
  ctx.moveTo(-16, -192);
  ctx.quadraticCurveTo(-58, -186 + scarfWave, -84, -168 + scarfWave);
  ctx.quadraticCurveTo(-56, -162 + scarfWave, -18, -176);
  ctx.closePath(); ctx.fill();
  ctx.restore();
}

// Glowing brass markers with name pills, so every usable thing reads at a glance.
export function drawHotspotMarkers(ctx, scene, state, hoverId, time) {
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  for (const h of scene.hotspots) {
    const cx = h.x + h.w / 2;
    const cy = h.y + 14;
    const hovered = hoverId === h.id;
    const pulse = 1 + Math.sin(time * 3.4 + cx * 0.01) * 0.14;
    glowCircle(ctx, cx, cy, (hovered ? 34 : 24) * pulse, "rgba(255,205,110,0.5)");
    ctx.fillStyle = hovered ? "#ffe9a3" : "#ffd76a";
    ctx.strokeStyle = "#7a5a16"; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(cx, cy, (hovered ? 10 : 8) * pulse, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#5e430e";
    ctx.beginPath(); ctx.arc(cx, cy, 3, 0, Math.PI * 2); ctx.fill();
    ctx.font = hovered ? "700 19px Georgia, serif" : "600 16px Georgia, serif";
    const label = hovered ? `${h.verb} ${h.label}` : h.label;
    const w = ctx.measureText(label).width + 24;
    const lx = Math.max(8, Math.min(1280 - w - 8, cx - w / 2));
    const ly = Math.max(8, cy - 44);
    ctx.fillStyle = hovered ? "rgba(61,47,18,0.94)" : "rgba(16,26,44,0.82)";
    ctx.strokeStyle = hovered ? "#ffd76a" : "rgba(201,162,77,0.75)";
    ctx.lineWidth = hovered ? 2.5 : 1.6;
    ctx.beginPath(); ctx.roundRect(lx, ly, w, 30, 15); ctx.fill(); ctx.stroke();
    ctx.fillStyle = hovered ? "#ffe9a3" : "#e8dcc0";
    ctx.fillText(label, lx + w / 2, ly + 16);
  }
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(" ");
  const lines = [];
  let line = "";
  for (const word of words) {
    const trial = line ? `${line} ${word}` : word;
    if (ctx.measureText(trial).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else line = trial;
  }
  if (line) lines.push(line);
  return lines;
}

export function drawDialogueBar(ctx, state) {
  ctx.fillStyle = "#0d1626";
  ctx.fillRect(0, 548, 1280, 92);
  ctx.fillStyle = "#c9a24d";
  ctx.fillRect(0, 548, 1280, 3);
  const { speaker, text } = state.dialogue;
  ctx.fillStyle = speaker === "Bram" ? "#a8c8a0" : speaker === "Pip" ? "#c7d5ea" : "#ffd76a";
  ctx.font = "700 21px Georgia, serif";
  ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
  ctx.fillText(speaker, 28, 582);
  ctx.fillStyle = "#eef2f8";
  ctx.font = "21px Georgia, serif";
  const lines = wrapText(ctx, text, 1216).slice(0, 2);
  lines.forEach((line, i) => ctx.fillText(line, 28, 606 + i * 25));
  if (lines.length < 2) {
    ctx.fillStyle = "#7d92b4";
    ctx.font = "italic 15px Georgia, serif";
    ctx.fillText("Click to walk · click a glowing hotspot to use it · H hides labels · R restarts", 28, 630);
  }
}

export function drawSceneTitle(ctx, title) {
  ctx.font = "700 16px Georgia, serif";
  const w = ctx.measureText(title).width + 30;
  ctx.fillStyle = "rgba(13,22,38,0.78)";
  ctx.strokeStyle = "rgba(201,162,77,0.8)"; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.roundRect(14, 12, w, 32, 16); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#ffe9a3";
  ctx.textAlign = "left"; ctx.textBaseline = "middle";
  ctx.fillText(title, 29, 29);
}

export function paintScene(ctx, state, time) {
  if (state.scene === "jetty") drawJetty(ctx, state, time);
  else if (state.scene === "cottage") drawCottage(ctx, state, time);
  else if (state.scene === "shed") drawShed(ctx, state, time);
  else if (state.scene === "lamp") drawLampRoom(ctx, state, time);
}

// Dawn after the rescue: the beam still sweeping, the ship safe past the rocks.
export function paintEnding(ctx, state, time) {
  ctx.fillStyle = verticalGradient(ctx, 0, 548, [[0, "#2c4468"], [0.55, "#7a7a8c"], [0.8, "#e0a868"], [1, "#f2c98a"]]);
  ctx.fillRect(0, 0, 1280, 548);
  glowCircle(ctx, 1010, 330, 260, "rgba(255,205,130,0.55)");
  ctx.fillStyle = "#ffe3ae";
  ctx.beginPath(); ctx.arc(1010, 336, 54, 0, Math.PI * 2); ctx.fill();
  drawSea(ctx, time, 356);
  drawShipSilhouette(ctx, 880, 318, 0.95, time);
  ctx.fillStyle = "#26334a";
  ctx.beginPath();
  ctx.moveTo(0, 548); ctx.lineTo(0, 462);
  ctx.quadraticCurveTo(380, 420, 760, 452);
  ctx.lineTo(1280, 470); ctx.lineTo(1280, 548); ctx.closePath(); ctx.fill();
  const litState = { ...state, flags: { ...state.flags, lampLit: true } };
  drawLighthouseTower(ctx, litState, time);
  drawGull(ctx, 330, 150 + Math.sin(time * 1.6) * 8, time);
  drawGull(ctx, 430, 110 + Math.cos(time * 1.3) * 8, time);
  ctx.textAlign = "center";
  ctx.fillStyle = "rgba(13,22,38,0.78)";
  ctx.beginPath(); ctx.roundRect(392, 52, 600, 132, 22); ctx.fill();
  ctx.strokeStyle = "#ffd76a"; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.fillStyle = "#ffe9a3";
  ctx.font = "700 44px Georgia, serif";
  ctx.fillText("EMBERWICK BURNS AGAIN", 692, 106);
  ctx.fillStyle = "#eef2f8";
  ctx.font = "italic 21px Georgia, serif";
  ctx.fillText("The ship is safe past the rocks. Dawn, and tea, and Bram's gratitude.", 692, 142);
  ctx.font = "600 18px Georgia, serif";
  ctx.fillStyle = "#ffd76a";
  ctx.fillText("Click anywhere — or press R — to keep the light another night", 692, 170);
}
