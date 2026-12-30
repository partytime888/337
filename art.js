(function () {
  const G = (window.Game337 = window.Game337 || {});

  const INK = '#271528';
  const FONT = '"Yuanti SC", "Hiragino Maru Gothic ProN", "PingFang SC", "Microsoft YaHei UI", "Microsoft YaHei", sans-serif';

  // Load real 337 sticker sprites from offline base64 bundle (safe for file:// Poster PNG export!)
  const sprites = {
    headImg: null,
    headReady: false,
    bustImg: null,
    bustReady: false,
  };
  if (window.Game337Sprites) {
    if (window.Game337Sprites.head) {
      const im = new Image();
      im.onload = () => { sprites.headReady = true; };
      im.src = window.Game337Sprites.head;
      sprites.headImg = im;
    }
    if (window.Game337Sprites.bust) {
      const im = new Image();
      im.onload = () => { sprites.bustReady = true; };
      im.src = window.Game337Sprites.bust;
      sprites.bustImg = im;
    }
  }

  // Exact normalized landmark positions inside 337_head_sticker.png (336x409)
  const HEAD_LM = {
    aspect: 409 / 336,
    leftEye: [0.518, 0.534],
    rightEye: [0.751, 0.571],
    nose: [0.638, 0.677],
    lips: [0.607, 0.791],
    chin: [0.560, 0.932],
    crown: [0.565, 0.093],
  };

  function drawReal337Head(ctx, hw, opts = {}) {
    const hh = hw * HEAD_LM.aspect;
    const t = opts.time || 0;
    const tipsy = opts.tipsy || 0;
    const state = opts.state || 'idle';
    const hurtFlash = opts.hurtFlash || 0;
    const tipsyFactor = tipsy / 100;

    // Anchor chin bottom slightly above origin (0, 6) so head sits naturally on black collar!
    const hx = -hw * HEAD_LM.chin[0];
    const hy = -hh * 0.90;

    const pt = (lm) => [hx + lm[0] * hw, hy + lm[1] * hh];
    const le = pt(HEAD_LM.leftEye);
    const re = pt(HEAD_LM.rightEye);
    const nose = pt(HEAD_LM.nose);
    const lips = pt(HEAD_LM.lips);
    const eyeMid = [(le[0] + re[0]) / 2, (le[1] + re[1]) / 2];
    const eyeAng = Math.atan2(re[1] - le[1], re[0] - le[0]);
    const eyeSpan = Math.hypot(re[0] - le[0], re[1] - le[1]);
    const crownPt = pt(HEAD_LM.crown);

    // Draw the crisp die-cut real 337 sticker head!
    ctx.save();
    if (sprites.headReady) {
      ctx.drawImage(sprites.headImg, hx, hy, hw, hh);
    }

    // Dynamic rosy blushing cheeks mapped onto real face!
    const blushA = Math.min(0.68, 0.14 + tipsyFactor * 0.56 + (state === 'chug' ? 0.2 : 0));
    if (blushA > 0.16) {
      const lCheek = [hx + hw * 0.43, hy + hh * 0.67];
      const rCheek = [hx + hw * 0.78, hy + hh * 0.69];
      [lCheek, rCheek].forEach(([cx, cy], idx) => {
        const rg = ctx.createRadialGradient(cx, cy, 2, cx, cy, hw * 0.12);
        rg.addColorStop(0, `rgba(255, 68, 118, ${blushA})`);
        rg.addColorStop(1, 'rgba(255, 68, 118, 0)');
        ctx.fillStyle = rg;
        ctx.beginPath();
        ctx.arc(cx, cy, hw * 0.12, 0, Math.PI * 2);
        ctx.fill();
        if (tipsy > 42 && idx < 2) {
          ctx.strokeStyle = 'rgba(220, 38, 82, 0.65)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(cx - 5, cy - 3); ctx.lineTo(cx - 2, cy + 4);
          ctx.moveTo(cx + 2, cy - 3); ctx.lineTo(cx + 5, cy + 4);
          ctx.stroke();
        }
      });
    }

    // Slight hurt pink flash overlay
    if (hurtFlash > 0.2) {
      ctx.strokeStyle = '#ff4d6d';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(eyeMid[0], eyeMid[1], hw * 0.34, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Blue comic sweat drop when tipsy > 60 or chugging hard
    if ((tipsy > 60 || state === 'dizzy' || state === 'boss') && state !== 'victory') {
      const dropY = hy + hh * 0.38 + ((t * 28) % 14);
      const dropX = hx + hw * 0.28;
      ctx.save();
      ctx.translate(dropX, dropY);
      ctx.beginPath();
      ctx.moveTo(0, -10);
      ctx.quadraticCurveTo(9, 2, 0, 10);
      ctx.quadraticCurveTo(-9, 2, 0, -10);
      ctx.closePath();
      strokeFill(ctx, '#60a5fa', INK, 2.2);
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.arc(-2, 2, 2, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    // Fever Golden Sunglasses aligned precisely over 337's real eyes!
    if (state === 'fever') {
      ctx.save();
      ctx.translate(eyeMid[0], eyeMid[1] - 4);
      ctx.rotate(eyeAng);
      const lensW = eyeSpan * 0.80;
      const lensH = eyeSpan * 0.56;
      const gap = eyeSpan * 0.14;
      roundRect(ctx, -gap / 2 - lensW, -lensH / 2, lensW, lensH, 8);
      strokeFill(ctx, '#161124', '#fde047', 4);
      roundRect(ctx, gap / 2, -lensH / 2, lensW, lensH, 8);
      strokeFill(ctx, '#161124', '#fde047', 4);
      // Bridge
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 4.5;
      ctx.beginPath(); ctx.moveTo(-gap / 2, -3); ctx.lineTo(gap / 2, -3); ctx.stroke();
      // Gleam slash
      ctx.strokeStyle = 'rgba(255,255,255,0.88)';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(-gap / 2 - lensW + 6, -lensH / 2 + 4); ctx.lineTo(-gap / 2 - 10, lensH / 2 - 4);
      ctx.moveTo(gap / 2 + 6, -lensH / 2 + 4); ctx.lineTo(gap / 2 + lensW - 10, lensH / 2 - 4);
      ctx.stroke();
      ctx.restore();
    } else if (state === 'gameover') {
      // Cute comic X X stickers over eyes!
      [le, re].forEach(([ex, ey]) => {
        ctx.save();
        ctx.translate(ex, ey);
        ctx.rotate(eyeAng);
        ctx.fillStyle = 'rgba(255, 240, 200, 0.85)';
        ctx.beginPath(); ctx.arc(0, 0, hw * 0.08, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = INK;
        ctx.lineWidth = 4;
        ctx.lineCap = 'round';
        const r = hw * 0.048;
        ctx.beginPath();
        ctx.moveTo(-r, -r); ctx.lineTo(r, r);
        ctx.moveTo(r, -r); ctx.lineTo(-r, r);
        ctx.stroke();
        ctx.restore();
      });
      // Expanding glossy blue sleeping snot bubble straight from 337's nose!
      const bSize = hw * 0.14 + Math.sin(t * 2.5) * 5;
      const bx = nose[0] + bSize * 0.65;
      const by = nose[1] + bSize * 0.3;
      const bg = ctx.createRadialGradient(bx - bSize * 0.3, by - bSize * 0.3, 2, bx, by, bSize);
      bg.addColorStop(0, 'rgba(255,255,255,0.96)');
      bg.addColorStop(1, 'rgba(96,165,250,0.62)');
      ctx.fillStyle = bg;
      ctx.strokeStyle = '#3b82f6';
      ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(bx, by, bSize, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (hurtFlash > 0.2) {
      // > < cute bonk eyes
      [le, re].forEach(([ex, ey], i) => {
        ctx.save(); ctx.translate(ex, ey); ctx.rotate(eyeAng);
        ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.lineCap = 'round';
        const dir = i === 0 ? -1 : 1;
        ctx.beginPath();
        ctx.moveTo(dir * 9, -6); ctx.lineTo(-dir * 5, 0); ctx.lineTo(dir * 9, 6);
        ctx.stroke(); ctx.restore();
      });
    } else if (tipsy >= 84 && state !== 'victory') {
      // Tiny twinkling dizzy rings beside eyes (keeping real hilarious cross-eyed face visible!)
      for (let i = 0; i < 3; i++) {
        const a = t * 4.5 + (i * Math.PI * 2) / 3;
        drawStar(ctx, crownPt[0] + Math.cos(a) * hw * 0.44, crownPt[1] - 4 + Math.sin(a) * 12, 9, 4, 5, '#fde047', INK, 2);
      }
    }

    // Victory Golden Jeweled Crown seated jauntily on 337's fluffy hair!
    if (state === 'victory') {
      ctx.save();
      ctx.translate(crownPt[0] - 4, crownPt[1] + 2);
      ctx.rotate(-0.1 + Math.sin(t * 4) * 0.04);
      const cw = hw * 0.52;
      const ch = hw * 0.31;
      ctx.beginPath();
      ctx.moveTo(-cw / 2, ch * 0.28);
      ctx.lineTo(-cw * 0.56, -ch * 0.55);
      ctx.lineTo(-cw * 0.22, -ch * 0.08);
      ctx.lineTo(0, -ch * 0.85);
      ctx.lineTo(cw * 0.22, -ch * 0.08);
      ctx.lineTo(cw * 0.56, -ch * 0.55);
      ctx.lineTo(cw / 2, ch * 0.28);
      ctx.closePath();
      const cg = ctx.createLinearGradient(0, -ch * 0.85, 0, ch * 0.3);
      cg.addColorStop(0, '#fff5a5');
      cg.addColorStop(0.55, '#fbbf24');
      cg.addColorStop(1, '#d97706');
      strokeFill(ctx, cg, INK, 4);
      ctx.beginPath(); ctx.arc(0, -ch * 0.22, 5.5, 0, Math.PI * 2); strokeFill(ctx, '#ef4444', INK, 2);
      ctx.beginPath(); ctx.arc(-cw * 0.26, -ch * 0.05, 4, 0, Math.PI * 2); strokeFill(ctx, '#22d3ee', INK, 2);
      ctx.beginPath(); ctx.arc(cw * 0.26, -ch * 0.05, 4, 0, Math.PI * 2); strokeFill(ctx, '#22d3ee', INK, 2);
      ctx.restore();
      drawSparkle4(ctx, re[0] + hw * 0.22, re[1] - 10, 11 + Math.sin(t * 7) * 3, '#fff5a5');
    }

    ctx.restore();
    return { lips, nose, le, re, hw, hh };
  }

  function roundRect(ctx, x, y, w, h, r) {
    const rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
  }

  function strokeFill(ctx, fill, stroke = INK, lw = 3.5) {
    ctx.fillStyle = fill;
    ctx.fill();
    if (lw > 0) {
      ctx.lineWidth = lw;
      ctx.strokeStyle = stroke;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.stroke();
    }
  }

  function drawStar(ctx, cx, cy, outerR, innerR, points, fill, stroke = null, lw = 2) {
    ctx.beginPath();
    for (let i = 0; i < points * 2; i++) {
      const r = i % 2 === 0 ? outerR : innerR;
      const a = (i * Math.PI) / points - Math.PI / 2;
      const x = cx + Math.cos(a) * r;
      const y = cy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.lineWidth = lw;
      ctx.strokeStyle = stroke;
      ctx.stroke();
    }
  }

  function drawSparkle4(ctx, cx, cy, r, color) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const rad = i % 2 === 0 ? r : r * 0.28;
      const a = (i * Math.PI) / 4;
      if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
      else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
    }
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
    ctx.restore();
  }

  /* ------------------------------------------------
   *  DRINK BOTTLE ILLUSTRATIONS (Centered at bottom-middle or center)
   *  Each draw function draws centered horizontally at (0,0) with bottle base at y = 0.
   * ------------------------------------------------ */

  function drawBeerBottle(ctx, opts = {}) {
    const scale = opts.scale || 1;
    const empty = !!opts.empty;
    const t = opts.time || 0;
    const foam = opts.foam !== false && !empty;

    ctx.save();
    ctx.scale(scale, scale);

    // Subtle golden aura when active
    if (opts.glow) {
      const g = ctx.createRadialGradient(0, -54, 8, 0, -54, 70);
      g.addColorStop(0, 'rgba(255, 224, 90, 0.55)');
      g.addColorStop(1, 'rgba(255, 224, 90, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, -54, 70, 0, Math.PI * 2);
      ctx.fill();
    }

    // Bottle silhouette (classic emerald-green chilled beer bottle)
    ctx.beginPath();
    ctx.moveTo(-22, -4);
    ctx.quadraticCurveTo(-24, -10, -24, -22);
    ctx.lineTo(-24, -62);
    ctx.quadraticCurveTo(-24, -79, -11, -88);
    ctx.lineTo(-9, -116);
    ctx.lineTo(9, -116);
    ctx.lineTo(11, -88);
    ctx.quadraticCurveTo(24, -79, 24, -62);
    ctx.lineTo(24, -22);
    ctx.quadraticCurveTo(24, -10, 22, -4);
    ctx.quadraticCurveTo(0, 4, -22, -4);
    ctx.closePath();

    const bodyGrad = ctx.createLinearGradient(-24, 0, 24, 0);
    if (empty) {
      bodyGrad.addColorStop(0, '#0f5132aa');
      bodyGrad.addColorStop(0.35, '#52b788aa');
      bodyGrad.addColorStop(0.65, '#1b4332aa');
      bodyGrad.addColorStop(1, '#081c15aa');
    } else {
      bodyGrad.addColorStop(0, '#0f5132');
      bodyGrad.addColorStop(0.28, '#2d9d61');
      bodyGrad.addColorStop(0.58, '#166534');
      bodyGrad.addColorStop(1, '#0b3822');
    }
    strokeFill(ctx, bodyGrad, INK, opts.outline || 3.5);

    // Golden liquid glow inside lower section when full
    if (!empty) {
      roundRect(ctx, -18, -60, 36, 52, 10);
      const liqGrad = ctx.createLinearGradient(-18, -60, 18, -8);
      liqGrad.addColorStop(0, '#fde047');
      liqGrad.addColorStop(1, '#d97706');
      ctx.fillStyle = liqGrad;
      ctx.globalAlpha = 0.28;
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    // Neck foil band
    roundRect(ctx, -10, -104, 20, 8, 3);
    strokeFill(ctx, '#f59e0b', INK, 2);

    // Crown cap
    if (!empty) {
      roundRect(ctx, -11, -124, 22, 10, 4);
      strokeFill(ctx, '#ef4444', INK, 2.8);
      ctx.fillStyle = '#fde047';
      ctx.fillRect(-7, -121, 14, 3);
    } else {
      ctx.beginPath();
      ctx.ellipse(0, -116, 8, 3, 0, 0, Math.PI * 2);
      strokeFill(ctx, '#1f2937', INK, 2);
    }

    // Cream & amber beer label
    roundRect(ctx, -20, -64, 40, 36, 7);
    const lblGrad = ctx.createLinearGradient(0, -64, 0, -28);
    lblGrad.addColorStop(0, '#fffbeb');
    lblGrad.addColorStop(1, '#fde68a');
    strokeFill(ctx, lblGrad, INK, 2.4);

    // Red banner stripe on label
    roundRect(ctx, -18, -56, 36, 13, 3);
    ctx.fillStyle = '#dc2626';
    ctx.fill();

    ctx.fillStyle = '#fff8dc';
    ctx.font = `900 10.5px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('啤酒', 0, -49.5);

    ctx.fillStyle = '#92400e';
    ctx.font = `800 8px ${FONT}`;
    ctx.fillText('500ml', 0, -35);

    // Tiny foam bubbles puffing above cap when active
    if (foam) {
      const bob = Math.sin(t * 7) * 2;
      ctx.fillStyle = '#fffdf5';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      const puffs = [
        { x: -6, y: -127 + bob, r: 6 },
        { x: 3, y: -130 - bob * 0.7, r: 7 },
        { x: 10, y: -125 + bob * 0.5, r: 4.5 },
      ];
      puffs.forEach((p) => {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });
    }

    // Glossy left specular highlight
    ctx.strokeStyle = 'rgba(255,255,255,0.68)';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-15, -73);
    ctx.quadraticCurveTo(-18, -62, -18, -24);
    ctx.stroke();

    ctx.restore();
  }

  function drawDongliBottle(ctx, opts = {}) {
    const scale = opts.scale || 1;
    const empty = !!opts.empty;
    const variant = opts.variant === 'pink' ? 'pink' : 'cyan';
    const t = opts.time || 0;

    ctx.save();
    ctx.scale(scale, scale);

    const cMain = variant === 'pink' ? '#ff5c9d' : '#06b6d4';
    const cLight = variant === 'pink' ? '#fbcfe8' : '#a5f3fc';
    const cDeep = variant === 'pink' ? '#9d174d' : '#155e75';

    if (opts.glow) {
      const g = ctx.createRadialGradient(0, -58, 8, 0, -58, 72);
      g.addColorStop(0, variant === 'pink' ? 'rgba(255,92,157,0.55)' : 'rgba(34,211,238,0.55)');
      g.addColorStop(1, 'rgba(34,211,238,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, -58, 72, 0, Math.PI * 2);
      ctx.fill();
    }

    // Sleek tall soda-alcohol (动力火车) bottle
    ctx.beginPath();
    ctx.moveTo(-18, -3);
    ctx.quadraticCurveTo(-20, -10, -20, -24);
    ctx.lineTo(-19, -68);
    ctx.quadraticCurveTo(-18, -86, -8, -98);
    ctx.lineTo(-7, -124);
    ctx.lineTo(7, -124);
    ctx.lineTo(8, -98);
    ctx.quadraticCurveTo(18, -86, 19, -68);
    ctx.lineTo(20, -24);
    ctx.quadraticCurveTo(20, -10, 18, -3);
    ctx.quadraticCurveTo(0, 3, -18, -3);
    ctx.closePath();

    const grad = ctx.createLinearGradient(-20, 0, 20, 0);
    if (empty) {
      grad.addColorStop(0, cDeep + '88');
      grad.addColorStop(0.35, cLight + '99');
      grad.addColorStop(1, cDeep + '88');
    } else {
      grad.addColorStop(0, cDeep);
      grad.addColorStop(0.32, cLight);
      grad.addColorStop(0.62, cMain);
      grad.addColorStop(1, cDeep);
    }
    strokeFill(ctx, grad, INK, opts.outline || 3.5);

    // Metallic silver/neon twist cap
    if (!empty) {
      roundRect(ctx, -8.5, -132, 17, 10, 3);
      strokeFill(ctx, '#e2e8f0', INK, 2.6);
      ctx.fillStyle = variant === 'pink' ? '#ff5c9d' : '#22d3ee';
      ctx.fillRect(-6, -129, 12, 3);
    } else {
      ctx.beginPath();
      ctx.ellipse(0, -124, 6.5, 2.8, 0, 0, Math.PI * 2);
      strokeFill(ctx, '#1e293b', INK, 2);
    }

    // Rising fizz bubbles inside
    if (!empty) {
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      for (let i = 0; i < 4; i++) {
        const by = -18 - ((t * 45 + i * 24) % 72);
        const bx = Math.sin(t * 5 + i * 1.9) * 9;
        ctx.beginPath();
        ctx.arc(bx, by, 2 + (i % 2) * 1.4, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Diagonal sleek neon label
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(-18, -68);
    ctx.lineTo(18, -74);
    ctx.lineTo(18, -32);
    ctx.lineTo(-18, -26);
    ctx.closePath();
    strokeFill(ctx, '#1f1633', INK, 2.2);

    // Lightning accent
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.moveTo(2, -69);
    ctx.lineTo(-7, -55);
    ctx.lineTo(-1, -55);
    ctx.lineTo(-5, -42);
    ctx.lineTo(7, -58);
    ctx.lineTo(1, -58);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.font = `900 11.5px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('动力', 0, -49);

    ctx.fillStyle = cLight;
    ctx.font = `800 6.5px ${FONT}`;
    ctx.fillText('SODA', 0, -35);
    ctx.restore();

    // Specular streak
    ctx.strokeStyle = 'rgba(255,255,255,0.78)';
    ctx.lineWidth = 3.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-12, -82);
    ctx.lineTo(-14, -22);
    ctx.stroke();

    ctx.restore();
  }

  function drawHennessyVSOP(ctx, opts = {}) {
    const scale = opts.scale || 1;
    const empty = !!opts.empty;
    const corkPopped = !!opts.corkPopped;
    const t = opts.time || 0;

    ctx.save();
    ctx.scale(scale, scale);

    // Prestige red-gold halo
    if (opts.glow) {
      const g = ctx.createRadialGradient(0, -60, 10, 0, -60, 86);
      g.addColorStop(0, 'rgba(255, 200, 65, 0.72)');
      g.addColorStop(0.55, 'rgba(220, 38, 38, 0.28)');
      g.addColorStop(1, 'rgba(220, 38, 38, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, -60, 86, 0, Math.PI * 2);
      ctx.fill();
    }

    // Iconic Hennessy V.S.O.P flared broad-shouldered cognac bottle silhouette
    ctx.beginPath();
    ctx.moveTo(-25, -4);
    ctx.quadraticCurveTo(-29, -22, -31, -48);
    ctx.quadraticCurveTo(-32, -74, -24, -84);
    ctx.quadraticCurveTo(-14, -93, -11, -104);
    ctx.lineTo(-10, -128);
    ctx.lineTo(10, -128);
    ctx.lineTo(11, -104);
    ctx.quadraticCurveTo(14, -93, 24, -84);
    ctx.quadraticCurveTo(32, -74, 31, -48);
    ctx.quadraticCurveTo(29, -22, 25, -4);
    // Concave base arch curve
    ctx.quadraticCurveTo(0, 4, -25, -4);
    ctx.closePath();

    const bodyGrad = ctx.createLinearGradient(-32, -10, 32, -10);
    if (empty) {
      bodyGrad.addColorStop(0, '#5a2e16aa');
      bodyGrad.addColorStop(0.28, '#f5d08a99');
      bodyGrad.addColorStop(0.65, '#92400e88');
      bodyGrad.addColorStop(1, '#451a03aa');
    } else {
      bodyGrad.addColorStop(0, '#451208');
      bodyGrad.addColorStop(0.22, '#b45309');
      bodyGrad.addColorStop(0.45, '#f59e0b');
      bodyGrad.addColorStop(0.7, '#9a3412');
      bodyGrad.addColorStop(1, '#3b0c06');
    }
    strokeFill(ctx, bodyGrad, INK, opts.outline || 3.8);

    // Signature concave cognac drop reflection at bottle base
    ctx.beginPath();
    ctx.moveTo(-14, -3);
    ctx.quadraticCurveTo(0, -18, 14, -3);
    ctx.quadraticCurveTo(0, 1, -14, -3);
    ctx.closePath();
    ctx.fillStyle = empty ? 'rgba(255,220,150,0.35)' : 'rgba(255,205,90,0.6)';
    ctx.fill();

    // Liquid half-empty visual if cork already popped
    if (corkPopped && !empty) {
      ctx.save();
      ctx.globalCompositeOperation = 'source-atop';
      ctx.fillStyle = 'rgba(255, 240, 200, 0.25)';
      ctx.fillRect(-35, -135, 70, 52);
      ctx.restore();
    }

    // Black & gold neck foil ("黑帽")
    if (!corkPopped && !empty) {
      roundRect(ctx, -11.5, -134, 23, 22, 4);
      strokeFill(ctx, '#181116', INK, 2.8);
      // Gold collar bands
      ctx.fillStyle = '#f6c453';
      ctx.fillRect(-10.5, -120, 21, 3.5);
      ctx.fillRect(-10.5, -131, 21, 2.5);
      // Top red-gold seal dot
      ctx.fillStyle = '#b91c1c';
      ctx.fillRect(-5, -127, 10, 4);
    } else if (corkPopped && !empty) {
      // Open neck showing cork popped away
      ctx.fillStyle = '#181116';
      roundRect(ctx, -11.5, -122, 23, 10, 2);
      strokeFill(ctx, '#181116', INK, 2.5);
      ctx.fillStyle = '#f6c453';
      ctx.fillRect(-10.5, -120, 21, 3);
      ctx.beginPath();
      ctx.ellipse(0, -128, 8.5, 3, 0, 0, Math.PI * 2);
      strokeFill(ctx, '#451a03', INK, 2);
      // Cute golden steam puff!
      const rise = (t * 20) % 10;
      ctx.fillStyle = 'rgba(255, 230, 140, 0.78)';
      ctx.beginPath();
      ctx.arc(-4, -136 - rise, 4, 0, Math.PI * 2);
      ctx.arc(4, -142 - rise * 0.8, 5, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.ellipse(0, -128, 8, 3, 0, 0, Math.PI * 2);
      strokeFill(ctx, '#29150c', INK, 2);
    }

    // Embossed gold crest emblem on upper shoulder (cute Bras Armé halberd homage!)
    ctx.save();
    ctx.translate(0, -86);
    ctx.fillStyle = '#f6c453';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, 0, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Stylized tiny arm + halberd axe silhouette
    ctx.strokeStyle = '#5c140e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-2, 4);
    ctx.lineTo(1, -2);
    ctx.lineTo(4, -4);
    ctx.moveTo(0, -4);
    ctx.lineTo(3, 3);
    ctx.stroke();
    ctx.restore();

    // Prestige Cream & Gold Main Label
    roundRect(ctx, -26, -73, 52, 48, 8);
    const lbl = ctx.createLinearGradient(0, -73, 0, -25);
    lbl.addColorStop(0, '#fffaf0');
    lbl.addColorStop(1, '#f3dfb6');
    strokeFill(ctx, lbl, '#b45309', 2.4);

    // Outer thin crimson pinstripe inside label
    roundRect(ctx, -22.5, -69.5, 45, 41, 5);
    ctx.strokeStyle = '#991b1b';
    ctx.lineWidth = 1.3;
    ctx.stroke();

    // "Hennessy" cursive-ish bold serif
    ctx.fillStyle = '#24110b';
    ctx.font = `italic 900 9.5px Georgia, "Times New Roman", serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Hennessy', 0, -60);

    // Bold crimson ribbon for V.S.O.P
    roundRect(ctx, -20, -52, 40, 14, 3);
    ctx.fillStyle = '#991b1b';
    ctx.fill();
    ctx.fillStyle = '#fde68a';
    ctx.font = `900 10px Georgia, "Times New Roman", serif`;
    ctx.fillText('V.S.O.P', 0, -44.5);

    // "轩尼诗" label caption
    ctx.fillStyle = '#7c2d12';
    ctx.font = `900 8.5px ${FONT}`;
    ctx.fillText('轩尼诗', 0, -32.5);

    // Specular amber glass shine
    ctx.strokeStyle = 'rgba(255, 245, 200, 0.72)';
    ctx.lineWidth = 4.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-21, -78);
    ctx.quadraticCurveTo(-27, -56, -21, -18);
    ctx.stroke();

    // Twinkling sparkle stars around VSOP when active
    if (opts.glow) {
      drawSparkle4(ctx, -28, -104, 6 + Math.sin(t * 6) * 2, '#fff5a5');
      drawSparkle4(ctx, 29, -92, 5 + Math.cos(t * 7) * 1.8, '#fde047');
    }

    ctx.restore();
  }

  function drawLemonSnack(ctx, opts = {}) {
    const scale = opts.scale || 1;
    const t = opts.time || 0;
    ctx.save();
    ctx.scale(scale, scale);

    if (opts.glow) {
      const g = ctx.createRadialGradient(0, -38, 6, 0, -38, 56);
      g.addColorStop(0, 'rgba(52, 211, 153, 0.6)');
      g.addColorStop(1, 'rgba(52, 211, 153, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, -38, 56, 0, Math.PI * 2);
      ctx.fill();
    }

    // Little saucer plate
    ctx.beginPath();
    ctx.ellipse(0, -8, 30, 10, 0, 0, Math.PI * 2);
    strokeFill(ctx, '#ecfdf5', INK, 3);

    // Bouncing bright lemon slice
    ctx.save();
    ctx.translate(0, -34 + Math.sin(t * 6) * 3);
    ctx.rotate(Math.sin(t * 3) * 0.12);
    ctx.beginPath();
    ctx.arc(0, 0, 24, 0, Math.PI * 2);
    strokeFill(ctx, '#facc15', INK, 3.2);
    ctx.beginPath();
    ctx.arc(0, 0, 18.5, 0, Math.PI * 2);
    ctx.fillStyle = '#fef9c3';
    ctx.fill();
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, 16, a + 0.12, a + Math.PI / 3 - 0.12);
      ctx.closePath();
      ctx.fillStyle = '#fde047';
      ctx.fill();
    }
    // Mint leaf on top
    ctx.beginPath();
    ctx.ellipse(12, -20, 10, 5, -0.5, 0, Math.PI * 2);
    strokeFill(ctx, '#10b981', INK, 2.2);
    ctx.restore();

    ctx.fillStyle = '#065f46';
    ctx.font = `900 10px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText('醒酒柠檬', 0, -5);

    ctx.restore();
  }

  function drawDrinkByType(ctx, type, opts = {}) {
    if (type === 'beer') drawBeerBottle(ctx, opts);
    else if (type === 'dongli') drawDongliBottle(ctx, opts);
    else if (type === 'vsop') drawHennessyVSOP(ctx, opts);
    else if (type === 'lemon') drawLemonSnack(ctx, opts);
  }

  /* ------------------------------------------------
   *  GIANT BOSS CHUG DRINK (End of each round!)
   * ------------------------------------------------ */
  function drawBossDrink(ctx, boss, t) {
    if (!boss) return;
    const progress = Math.max(0, Math.min(1, boss.hp / boss.maxHp)); // 1 = full, 0 = empty
    const shake = boss.hitFlash > 0 ? Math.sin(t * 90) * 10 * boss.hitFlash : Math.sin(t * 5) * 3;
    const scalePop = 1 + boss.hitFlash * 0.12;

    ctx.save();
    ctx.translate(680 + shake, 470);
    ctx.scale(scalePop, scalePop);

    // Huge spotlight glow
    const g = ctx.createRadialGradient(0, -140, 20, 0, -140, 210);
    if (boss.type === 'beer') {
      g.addColorStop(0, 'rgba(255, 224, 90, 0.55)');
      g.addColorStop(1, 'rgba(255, 224, 90, 0)');
    } else if (boss.type === 'dongli') {
      g.addColorStop(0, 'rgba(34, 211, 238, 0.55)');
      g.addColorStop(1, 'rgba(255, 92, 157, 0)');
    } else {
      g.addColorStop(0, 'rgba(255, 200, 60, 0.72)');
      g.addColorStop(0.55, 'rgba(185, 28, 28, 0.35)');
      g.addColorStop(1, 'rgba(185, 28, 28, 0)');
    }
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, -140, 210, 0, Math.PI * 2);
    ctx.fill();

    if (boss.type === 'beer') {
      // Giant wooden-hoop foamy beer keg mug!
      roundRect(ctx, -88, -245, 176, 235, 32);
      strokeFill(ctx, 'rgba(255,255,255,0.22)', INK, 6);

      // Mug handle
      ctx.beginPath();
      ctx.arc(92, -130, 50, -Math.PI * 0.5, Math.PI * 0.5);
      ctx.lineWidth = 22;
      ctx.strokeStyle = INK;
      ctx.stroke();
      ctx.lineWidth = 12;
      ctx.strokeStyle = '#fff5dc';
      ctx.stroke();

      // Liquid draining vertically inside
      const lh = Math.max(12, 200 * progress);
      ctx.save();
      roundRect(ctx, -78, -235, 156, 216, 24);
      ctx.clip();
      const lg = ctx.createLinearGradient(0, -235, 0, -20);
      lg.addColorStop(0, '#fde047');
      lg.addColorStop(1, '#d97706');
      ctx.fillStyle = lg;
      ctx.fillRect(-80, -20 - lh, 160, lh);
      // Bubbling foam top wave
      ctx.fillStyle = '#fffdf5';
      for (let i = -72; i <= 72; i += 28) {
        ctx.beginPath();
        ctx.arc(i, -20 - lh + Math.sin(t * 9 + i) * 4, 20, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // Label
      roundRect(ctx, -64, -155, 128, 60, 14);
      strokeFill(ctx, '#fffbeb', INK, 4);
      ctx.fillStyle = '#b91c1c';
      ctx.font = `900 24px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.fillText('超级扎啤桶', 0, -126);
      ctx.fillStyle = '#92400e';
      ctx.font = `800 15px ${FONT}`;
      ctx.fillText('= 4 瓶啤酒', 0, -104);
    } else if (boss.type === 'dongli') {
      // Giant 5-pack Power Train soda array!
      for (let i = -2; i <= 2; i++) {
        ctx.save();
        ctx.translate(i * 58, Math.abs(i) * 8);
        const bottleDone = progress < (i + 2.5) / 5;
        drawDongliBottle(ctx, {
          scale: 1.52,
          variant: i % 2 === 0 ? 'cyan' : 'pink',
          empty: bottleDone,
          glow: !bottleDone,
          time: t + i,
          outline: 3.2,
        });
        ctx.restore();
      }
      roundRect(ctx, -135, -80, 270, 50, 16);
      strokeFill(ctx, '#1f1633', '#22d3ee', 4);
      ctx.fillStyle = '#fde047';
      ctx.font = `900 24px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.fillText('⚡ 动力五连车 · 狂飙吹瓶！', 0, -48);
    } else {
    // Grand至尊轩尼诗 VSOP giant decanter bottle!
      drawHennessyVSOP(ctx, {
        scale: 2.08,
        corkPopped: true,
        glow: true,
        empty: progress < 0.05,
        time: t,
        outline: 2.8,
      });

      roundRect(ctx, -128, -32, 256, 36, 12);
      strokeFill(ctx, '#7f1d1d', '#f6c453', 3.5);
      ctx.fillStyle = '#fff5cc';
      ctx.font = `900 18px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.fillText('至尊轩尼诗 VSOP · 折合5瓶', 0, -9);

      // Clean amber liquid progress meter tucked nicely beneath label ribbon!
      roundRect(ctx, -96, 12, 192, 18, 9);
      strokeFill(ctx, '#181116', '#f6c453', 3);
      roundRect(ctx, -92, 15, Math.max(8, 184 * progress), 12, 6);
      const pg = ctx.createLinearGradient(-92, 0, 92, 0);
      pg.addColorStop(0, '#fde047');
      pg.addColorStop(1, '#dc2626');
      ctx.fillStyle = pg;
      ctx.fill();
    }

    // Floating mash callout cleanly positioned above the cork!
    const pulse = 1 + Math.sin(t * 16) * 0.07;
    ctx.save();
    ctx.translate(0, -322);
    ctx.scale(pulse, pulse);
    roundRect(ctx, -110, -24, 220, 44, 22);
    strokeFill(ctx, '#ffcf4a', INK, 4);
    ctx.fillStyle = INK;
    ctx.font = `900 22px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`狂按吹瓶! ${boss.hp} 口`, 0, -1);
    ctx.restore();

    ctx.restore();
  }

  /* ------------------------------------------------
   *  EXPRESSIVE CARTOON CHARACTER: 337
   * ------------------------------------------------ */
  function draw337(ctx, x, y, opts = {}) {
    const scale = opts.scale || 1;
    const t = opts.time || 0;
    const tipsy = opts.tipsy || 0; // 0..100
    const state = opts.state || 'idle'; // idle | chug | happy | fever | dizzy | boss | gameover | victory
    const chugAmt = opts.chugAmt || 0; // 0..1
    const drinkType = opts.drinkType || 'beer';
    const beatPulse = opts.beatPulse || 0;
    const hurtFlash = opts.hurtFlash || 0;

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    // Fever Golden Aura
    if (state === 'fever' || state === 'victory') {
      ctx.save();
      const auraR = state === 'victory' ? 175 : 145;
      const g = ctx.createRadialGradient(0, -90, 20, 0, -90, auraR);
      g.addColorStop(0, 'rgba(255, 225, 90, 0.72)');
      g.addColorStop(0.55, state === 'victory' ? 'rgba(255, 92, 157, 0.34)' : 'rgba(34, 211, 238, 0.30)');
      g.addColorStop(1, 'rgba(255, 225, 90, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, -90, auraR + Math.sin(t * 9) * 10, 0, Math.PI * 2);
      ctx.fill();

      // Rotating sunbeams behind 337
      ctx.translate(0, -90);
      ctx.rotate(t * (state === 'victory' ? 0.65 : 1.2));
      const rays = 12;
      ctx.fillStyle = 'rgba(255, 235, 130, 0.22)';
      for (let i = 0; i < rays; i++) {
        ctx.beginPath();
        ctx.moveTo(0, 0);
        const a = (i * Math.PI * 2) / rays;
        ctx.arc(0, 0, auraR + 24, a, a + Math.PI / rays * 0.6);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }

    // Royal red velvet cape flowing dramatically BEHIND 337's shoulders & legs!
    if (state === 'victory') {
      ctx.save();
      const wave = Math.sin(t * 5) * 10;
      ctx.beginPath();
      ctx.moveTo(-46, -42);
      ctx.quadraticCurveTo(-116, 8 + wave, -124, 96);
      ctx.quadraticCurveTo(-60, 108 + wave * 0.3, 0, 102);
      ctx.quadraticCurveTo(60, 108 - wave * 0.3, 124, 96);
      ctx.quadraticCurveTo(116, 8 - wave, 46, -42);
      ctx.closePath();
      const cg = ctx.createLinearGradient(0, -42, 0, 106);
      cg.addColorStop(0, '#dc2626');
      cg.addColorStop(1, '#7f1d1d');
      strokeFill(ctx, cg, INK, 4.5);

      // Fluffy white ermine trim along bottom cloak hem
      ctx.strokeStyle = '#fff8eb';
      ctx.lineWidth = 10;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-118, 93);
      ctx.quadraticCurveTo(-58, 104 + wave * 0.3, 0, 98);
      ctx.quadraticCurveTo(58, 104 - wave * 0.3, 118, 93);
      ctx.stroke();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3.2;
      ctx.stroke();
      ctx.restore();
    }

    // Game Over table slump
    if (state === 'gameover') {
      ctx.save();
      ctx.translate(0, 48);
      // Folded resting arms underneath head
      roundRect(ctx, -104, -22, 208, 48, 24);
      strokeFill(ctx, '#2b2b34', INK, 4.5);
      // Little chubby hands peeking from folded sleeves
      ctx.beginPath(); ctx.arc(-92, 4, 15, 0, Math.PI * 2); strokeFill(ctx, '#ffe0c2', INK, 3.8);
      ctx.beginPath(); ctx.arc(92, 4, 15, 0, Math.PI * 2); strokeFill(ctx, '#ffe0c2', INK, 3.8);

      // Slumped black half-zip sweatshirt body matching real 337 photo!
      roundRect(ctx, -84, -46, 168, 72, 34);
      strokeFill(ctx, '#222229', INK, 4.5);
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(-4, -42); ctx.lineTo(-4, -8); ctx.stroke();
      ctx.fillStyle = '#ffcf4a';
      ctx.font = `900 18px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.fillText('337', 38, -2);

      // Slumped real 337 sticker head tilted sideways with XX eyes & sleeping bubble!
      ctx.save();
      ctx.translate(4, -36);
      ctx.rotate(0.24);
      if (sprites.headReady) {
        drawReal337Head(ctx, 168, { time: t, tipsy: 100, state: 'gameover' });
      }
      ctx.restore();

      // Orbiting dizzy stars cleanly ABOVE fluffy hair!
      for (let i = 0; i < 4; i++) {
        const a = t * 2.6 + (i * Math.PI) / 2;
        const sx = Math.cos(a) * 84;
        const sy = -205 + Math.sin(a) * 14;
        drawStar(ctx, sx, sy, 11, 4.5, 5, '#fde047', INK, 2);
      }
      ctx.fillStyle = '#fff5dc';
      ctx.font = `900 24px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.fillText('Zzz...', 104, -148 + Math.sin(t * 3) * 6);

      ctx.restore();
      ctx.restore();
      return;
    }

    // Dynamic body sway & squash-and-stretch
    const tipsyFactor = tipsy / 100;
    const sway = Math.sin(t * (2.6 + tipsyFactor * 2.4)) * (3 + tipsyFactor * 11);
    const bob =
      state === 'victory'
        ? -Math.abs(Math.sin(t * 6)) * 16
        : -beatPulse * 8 - chugAmt * 4;
    const tilt =
      (state === 'chug' ? -0.16 * chugAmt : 0) +
      Math.sin(t * (2.1 + tipsyFactor * 2)) * (0.03 + tipsyFactor * 0.085) +
      (hurtFlash > 0 ? Math.sin(t * 65) * 0.14 : 0);

    ctx.translate(sway, bob);
    ctx.rotate(tilt);

    // Legs/feet if standing on victory pyramid
    if (state === 'victory') {
      roundRect(ctx, -38, 62, 28, 36, 12);
      strokeFill(ctx, '#1e293b', INK, 4);
      roundRect(ctx, 10, 62, 28, 36, 12);
      strokeFill(ctx, '#1e293b', INK, 4);
      // Red chunky sneakers
      roundRect(ctx, -46, 86, 40, 20, 10);
      strokeFill(ctx, '#ef4444', INK, 4);
      roundRect(ctx, 6, 86, 40, 20, 10);
      strokeFill(ctx, '#ef4444', INK, 4);
    }

    // Torso — Signature BLACK HALF-ZIP PULLOVER SWEATSHIRT matching 337's real photo!
    ctx.beginPath();
    ctx.moveTo(-70, 84);
    ctx.quadraticCurveTo(-78, -14, -44, -40);
    ctx.lineTo(44, -40);
    ctx.quadraticCurveTo(78, -14, 70, 84);
    ctx.closePath();
    const shirtGrad = ctx.createLinearGradient(-68, -40, 68, 84);
    shirtGrad.addColorStop(0, '#3a3a44');
    shirtGrad.addColorStop(0.42, '#222229');
    shirtGrad.addColorStop(1, '#14141a');
    strokeFill(ctx, shirtGrad, INK, 4.5);

    // Subtle soft sleeve highlight fold lines
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-48, -22); ctx.quadraticCurveTo(-56, 18, -50, 56);
    ctx.moveTo(48, -22); ctx.quadraticCurveTo(56, 18, 50, 56);
    ctx.stroke();

    // Raised half-zip standing collar!
    roundRect(ctx, -32, -52, 64, 24, 9);
    strokeFill(ctx, '#2b2b34', INK, 3.8);
    // Silver half-zipper placket + pull tab!
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(0, -48); ctx.lineTo(0, -4); ctx.stroke();
    roundRect(ctx, -5, -24, 10, 12, 3);
    strokeFill(ctx, '#e2e8f0', INK, 2);

    // Cute varsity chest badge "337" (mirroring the white chest logo position in real photo!)
    roundRect(ctx, 11, -1, 44, 28, 8);
    strokeFill(ctx, state === 'victory' ? '#7f1d1d' : '#18181f', '#ffcf4a', 2.8);
    ctx.fillStyle = '#ffcf4a';
    ctx.font = `900 17px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('337', 33, 13.5);

    // HEAD — Mount REAL 337 cut-out sticker head with dynamic accessories!
    ctx.save();
    ctx.translate(0, -34);
    const headTilt = state === 'chug' ? -0.3 * chugAmt : Math.sin(t * 3.1) * 0.045;
    ctx.rotate(headTilt);

    if (sprites.headReady) {
      drawReal337Head(ctx, state === 'victory' ? 168 : 162, {
        time: t,
        tipsy,
        state,
        hurtFlash,
      });
    } else {
      // Fallback cute vector head while image loads
      ctx.beginPath();
      ctx.ellipse(0, -60, 62, 56, 0, 0, Math.PI * 2);
      strokeFill(ctx, '#ffe0c2', INK, 4.5);
    }

    ctx.restore(); // end head

    // Arms & Held Bottle!
    if (state === 'victory') {
      // Cute short dark sleeves connected cleanly from shoulders
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(-58, -12); ctx.quadraticCurveTo(-84, 6, -72, 26);
      ctx.lineWidth = 24; ctx.strokeStyle = '#222229'; ctx.lineCap = 'round'; ctx.stroke();
      ctx.beginPath(); ctx.arc(-70, 26, 15, 0, Math.PI * 2); strokeFill(ctx, '#ffe0c2', INK, 3.8);

      // Right raised arm holding a gleaming Hennessy VSOP bottle by its BLACK NECK (label 100% readable!)
      ctx.beginPath();
      ctx.moveTo(58, -14); ctx.quadraticCurveTo(96, -24, 108, -68);
      ctx.lineWidth = 24; ctx.strokeStyle = '#222229'; ctx.lineCap = 'round'; ctx.stroke();

      ctx.save();
      ctx.translate(116, -34 + Math.sin(t * 6) * 5);
      ctx.rotate(0.24 + Math.sin(t * 4) * 0.06);
      drawHennessyVSOP(ctx, { scale: 0.78, glow: true, corkPopped: true, time: t, outline: 3.4 });
      // Hand gripping cleanly around the narrow dark neck above the label!
      ctx.beginPath();
      ctx.arc(0, -82, 13.5, 0, Math.PI * 2);
      strokeFill(ctx, '#ffe0c2', INK, 3.6);
      ctx.restore();
      ctx.restore();
    } else if (state === 'chug' && chugAmt > 0.02) {
      // Tilting bottle right up to real 337's cheeky tongue & mouth!
      ctx.save();
      ctx.translate(48 + chugAmt * 4, -84 - chugAmt * 4);
      ctx.rotate(-1.08 * chugAmt - 0.55);
      drawDrinkByType(ctx, drinkType, { scale: 0.78, glow: true, corkPopped: true, time: t, outline: 3.5 });
      ctx.restore();

      // Both chubby hands lifting the bottle!
      ctx.beginPath();
      ctx.arc(62, -62, 16, 0, Math.PI * 2);
      strokeFill(ctx, '#ffe0c2', INK, 4);
      ctx.beginPath();
      ctx.arc(-58, 18, 15, 0, Math.PI * 2);
      strokeFill(ctx, '#ffe0c2', INK, 4);
    } else if (state === 'boss') {
      // Excited flailing double hands waving toward the giant bottle!
      const w = Math.sin(t * 28) * 14;
      ctx.beginPath();
      ctx.arc(-74, -4 + w, 17, 0, Math.PI * 2);
      strokeFill(ctx, '#ffe0c2', INK, 4);
      ctx.beginPath();
      ctx.arc(76, -8 - w, 17, 0, Math.PI * 2);
      strokeFill(ctx, '#ffe0c2', INK, 4);
    } else {
      // Resting cheerful hands on the bar edge
      const tap = beatPulse * 6;
      ctx.beginPath();
      ctx.arc(-66, 48 - tap, 16, 0, Math.PI * 2);
      strokeFill(ctx, '#ffe0c2', INK, 4);
      ctx.beginPath();
      ctx.arc(66, 48 + tap, 16, 0, Math.PI * 2);
      strokeFill(ctx, '#ffe0c2', INK, 4);
    }

    ctx.restore();
  }

  /* ------------------------------------------------
   *  EMPTY BOTTLE PYRAMID (Victory Showcase + Poster!)
   * ------------------------------------------------ */
  function drawBottlePyramid(ctx, cx, baseY, counts, t, scale = 1, revealProgress = 1) {
    ctx.save();
    ctx.translate(cx, baseY);
    ctx.scale(scale, scale);

    // Pedestal velvet stage riser under the mountain
    const pw = 560;
    roundRect(ctx, -pw / 2, -6, pw, 40, 16);
    const pg = ctx.createLinearGradient(0, -6, 0, 34);
    pg.addColorStop(0, '#dc2626');
    pg.addColorStop(1, '#581c2c');
    strokeFill(ctx, pg, '#ffcf4a', 4);

    // Gold base nameplate
    roundRect(ctx, -190, 4, 380, 26, 13);
    strokeFill(ctx, '#271528', '#ffcf4a', 2.5);
    ctx.fillStyle = '#ffe8a3';
    ctx.font = `900 13.5px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const tot = counts.beer + counts.dongli + counts.vsop;
    ctx.fillText(`战果山 · 共 ${tot} 瓶 · ${(counts.totalMl / 1000).toFixed(1)} 升`, 0, 17);

    // Build rows bottom-to-top using actual drink counts (beer base, dongli mid, VSOP crown!)
    const pool = [];
    for (let i = 0; i < counts.beer; i++) pool.push({ type: 'beer', variant: 'cyan' });
    for (let i = 0; i < counts.dongli; i++) pool.push({ type: 'dongli', variant: i % 2 === 0 ? 'cyan' : 'pink' });
    for (let i = 0; i < counts.vsop; i++) pool.push({ type: 'vsop', variant: 'gold' });

    const rowCounts = [16, 14, 12, 10, 8, 7, 5]; // Sum = 72!
    const items = [];
    let idx = 0;
    for (let r = 0; r < rowCounts.length && idx < pool.length; r++) {
      const n = Math.min(rowCounts[r], pool.length - idx);
      const spacing = 31;
      const y = -6 - r * 39;
      for (let c = 0; c < n; c++) {
        const x = (c - (n - 1) / 2) * spacing;
        const item = pool[idx++];
        items.push({ ...item, x, y, r, c, order: idx });
      }
    }

    const maxVisible = Math.ceil(items.length * Math.max(0, Math.min(1, revealProgress)));
    for (let i = 0; i < maxVisible; i++) {
      const it = items[i];
      ctx.save();
      const popT = revealProgress < 1 ? Math.min(1, (revealProgress * items.length - i) * 1.6) : 1;
      const dropY = (1 - popT) * -120;
      ctx.translate(it.x, it.y + dropY);
      ctx.rotate(Math.sin(it.order * 3.1) * 0.05);
      drawDrinkByType(ctx, it.type, {
        scale: it.type === 'vsop' ? 0.52 : 0.48,
        empty: true,
        variant: it.variant,
        outline: 2.8,
        foam: false,
        time: t,
      });
      ctx.restore();
    }

    // Sparkles dancing along the pyramid
    for (let i = 0; i < 6; i++) {
      const sx = Math.sin(t * 1.4 + i * 2.1) * 200;
      const sy = -40 - ((i * 42) % 210);
      drawSparkle4(ctx, sx, sy, 6 + Math.sin(t * 5 + i) * 2.5, '#fff5a5');
    }

    ctx.restore();
  }

  /* ------------------------------------------------
   *  BACKGROUND BAR SCENE (Warm cozy neon KTV izakaya!)
   * ------------------------------------------------ */
  function drawBarScene(ctx, w, h, state) {
    const t = state.time || 0;
    const isFever = state.fever;
    const beatPulse = state.beatPulse || 0;
    const tipsy = state.tipsy || 0;

    // Wall gradient (shifts richer & livelier during Fever!)
    const wall = ctx.createLinearGradient(0, 0, 0, h * 0.68);
    if (isFever) {
      wall.addColorStop(0, '#3a1052');
      wall.addColorStop(0.5, '#7e1e62');
      wall.addColorStop(1, '#4c1d4c');
    } else {
      wall.addColorStop(0, '#2a163b');
      wall.addColorStop(0.55, '#47214d');
      wall.addColorStop(1, '#361a3b');
    }
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, w, h);

    // Subtle warm wood-slat paneling stripes
    ctx.fillStyle = 'rgba(255, 195, 120, 0.035)';
    for (let sx = 0; sx < w; sx += 52) {
      ctx.fillRect(sx, 0, 22, 470);
    }

    // Rotating disco beams in Fever mode
    if (isFever) {
      ctx.save();
      const colors = ['rgba(34,211,238,0.22)', 'rgba(255,92,157,0.22)', 'rgba(253,224,71,0.22)'];
      for (let i = 0; i < 6; i++) {
        ctx.save();
        ctx.translate(w / 2, 20);
        const ang = Math.sin(t * 2.2 + i * 1.1) * 0.95 + (i - 2.5) * 0.28;
        ctx.rotate(ang);
        ctx.fillStyle = colors[i % 3];
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(-55, 620);
        ctx.lineTo(55, 620);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    }

    // Overhead warm pendant lamps swaying slightly
    const lampXs = [210, 640, 1070];
    lampXs.forEach((lx, i) => {
      const sway = Math.sin(t * 1.6 + i * 1.3) * 0.04;
      ctx.save();
      ctx.translate(lx, 0);
      ctx.rotate(sway);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 74); ctx.stroke();

      // Warm cone of light
      const cone = ctx.createRadialGradient(0, 110, 10, 0, 175, 220);
      cone.addColorStop(0, isFever ? 'rgba(255, 235, 130, 0.34)' : 'rgba(255, 206, 120, 0.24)');
      cone.addColorStop(1, 'rgba(255, 206, 120, 0)');
      ctx.fillStyle = cone;
      ctx.beginPath();
      ctx.moveTo(-28, 86);
      ctx.lineTo(28, 86);
      ctx.lineTo(155, 360);
      ctx.lineTo(-155, 360);
      ctx.closePath();
      ctx.fill();

      // Lampshade
      ctx.beginPath();
      ctx.moveTo(-36, 94);
      ctx.quadraticCurveTo(0, 56, 36, 94);
      ctx.closePath();
      strokeFill(ctx, '#f59e0b', INK, 3.5);
      // Glowing bulb
      ctx.beginPath();
      ctx.arc(0, 96, 9, 0, Math.PI * 2);
      ctx.fillStyle = '#fff9db';
      ctx.fill();
      ctx.restore();
    });

    // Cute festive bunting pennant flags along top
    const flagColors = ['#ff5c9d', '#ffcf4a', '#22d3ee', '#34d399', '#fb7185'];
    ctx.strokeStyle = '#ffd59a';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(0, 32);
    ctx.quadraticCurveTo(w / 2, 74, w, 32);
    ctx.stroke();
    for (let i = 0; i < 16; i++) {
      const fx = 42 + i * 80;
      const u = fx / w;
      const fy = (1 - u) * (1 - u) * 32 + 2 * (1 - u) * u * 74 + u * u * 32;
      ctx.beginPath();
      ctx.moveTo(fx - 18, fy);
      ctx.lineTo(fx + 18, fy);
      ctx.lineTo(fx, fy + 28);
      ctx.closePath();
      strokeFill(ctx, flagColors[i % flagColors.length], INK, 2.2);
    }

    // Center Neon Sign: "337 小酒馆 · 干杯!"
    ctx.save();
    ctx.translate(770, 165);
    const flicker = Math.sin(t * 2.5) > -0.96 ? 1 : 0.7;
    roundRect(ctx, -185, -48, 370, 96, 22);
    strokeFill(ctx, '#22102c', isFever ? '#fde047' : '#ff6b9e', 5);
    ctx.shadowColor = isFever ? '#fde047' : '#ff5c9d';
    ctx.shadowBlur = 22 * flicker;
    ctx.strokeStyle = isFever ? '#fde047' : '#ff85b3';
    ctx.lineWidth = 3;
    roundRect(ctx, -176, -39, 352, 78, 16);
    ctx.stroke();
    ctx.shadowBlur = 0;

    ctx.fillStyle = '#fff5cc';
    ctx.font = `900 32px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = '#f59e0b';
    ctx.shadowBlur = 14;
    ctx.fillText(isFever ? '★ 千杯无双 FEVER ★' : '337 小酒馆 · 干杯!', 0, -6);
    ctx.shadowBlur = 0;
    ctx.fillStyle = isFever ? '#67e8f9' : '#fde68a';
    ctx.font = `800 13.5px ${FONT}`;
    ctx.fillText(isFever ? '积分 ×2 · 上头值急速降温中!' : '啤酒 · 动力 · 轩尼诗 V.S.O.P', 0, 24);
    ctx.restore();

    // Decorative framed Polaroid "镇店酒神 337" hanging on left-center wall!
    if (sprites.bustReady) {
      ctx.save();
      ctx.translate(465, 198);
      ctx.rotate(-0.07 + Math.sin(t * 1.4) * 0.015);
      // Push pin at top
      roundRect(ctx, -56, -68, 112, 134, 8);
      strokeFill(ctx, '#fff8eb', INK, 3.5);
      roundRect(ctx, -46, -58, 92, 92, 5);
      strokeFill(ctx, '#3b1d4a', INK, 2);
      ctx.save();
      roundRect(ctx, -46, -58, 92, 92, 5);
      ctx.clip();
      ctx.drawImage(sprites.bustImg, -42, -56, 84, 98);
      ctx.restore();
      ctx.fillStyle = '#991b1b';
      ctx.font = `900 11px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.fillText('镇店酒神 337', 0, 52);
      ctx.beginPath(); ctx.arc(0, -64, 6, 0, Math.PI * 2); strokeFill(ctx, '#ef4444', INK, 2);
      ctx.restore();
    }

    // Decorative back-wall shelves (right side) with glowing bottles & cute 招财猫!
    ctx.save();
    // Shelf planks
    [290, 392].forEach((sy) => {
      roundRect(ctx, 540, sy, 660, 16, 6);
      strokeFill(ctx, '#8b4a2b', INK, 3.5);
    });
    // Shelf row 1: iconic trio display
    const shelfItems = [
      { x: 590, y: 290, type: 'beer' },
      { x: 635, y: 290, type: 'beer' },
      { x: 685, y: 290, type: 'dongli', variant: 'cyan' },
      { x: 725, y: 290, type: 'dongli', variant: 'pink' },
      { x: 780, y: 290, type: 'vsop' },
      { x: 840, y: 290, type: 'vsop' },
      { x: 960, y: 290, type: 'dongli', variant: 'cyan' },
      { x: 1005, y: 290, type: 'beer' },
      { x: 1055, y: 290, type: 'vsop' },
      { x: 1125, y: 290, type: 'dongli', variant: 'pink' },
    ];
    shelfItems.forEach((it) => {
      ctx.save();
      ctx.translate(it.x, it.y);
      drawDrinkByType(ctx, it.type, {
        scale: it.type === 'vsop' ? 0.56 : 0.52,
        variant: it.variant,
        foam: false,
        outline: 2.4,
      });
      ctx.restore();
    });

    // Cute waving golden Maneki-Neko (招财猫) on shelf!
    ctx.save();
    ctx.translate(902, 260);
    ctx.beginPath(); ctx.ellipse(0, 0, 22, 26, 0, 0, Math.PI * 2); strokeFill(ctx, '#ffcf4a', INK, 3);
    ctx.beginPath(); ctx.arc(0, -24, 18, 0, Math.PI * 2); strokeFill(ctx, '#ffcf4a', INK, 3);
    // Ears
    ctx.beginPath(); ctx.moveTo(-14, -36); ctx.lineTo(-10, -50); ctx.lineTo(-2, -39); ctx.closePath(); strokeFill(ctx, '#ef4444', INK, 2.5);
    ctx.beginPath(); ctx.moveTo(14, -36); ctx.lineTo(10, -50); ctx.lineTo(2, -39); ctx.closePath(); strokeFill(ctx, '#ef4444', INK, 2.5);
    // Waving paw!
    const pw = Math.sin(t * 5) * 0.35;
    ctx.save(); ctx.translate(18, -12); ctx.rotate(-0.5 + pw);
    roundRect(ctx, -6, -24, 12, 24, 6); strokeFill(ctx, '#ffcf4a', INK, 2.5);
    ctx.restore();
    // Face
    ctx.fillStyle = INK;
    ctx.beginPath(); ctx.arc(-6, -25, 2.2, 0, Math.PI * 2); ctx.arc(6, -25, 2.2, 0, Math.PI * 2); ctx.fill();
    roundRect(ctx, -9, -8, 18, 18, 4); strokeFill(ctx, '#dc2626', INK, 2);
    ctx.fillStyle = '#fef08a'; ctx.font = `900 10px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText('干', 0, 5);
    ctx.restore();

    // KTV Speakers bumping to the beat on bottom-left/far-right wall!
    [1175].forEach((sx) => {
      const bump = 1 + beatPulse * 0.08;
      ctx.save();
      ctx.translate(sx, 392);
      roundRect(ctx, -46, -120, 92, 120, 14);
      strokeFill(ctx, '#241430', INK, 4);
      ctx.save(); ctx.translate(0, -82); ctx.scale(bump, bump);
      ctx.beginPath(); ctx.arc(0, 0, 24, 0, Math.PI * 2); strokeFill(ctx, '#4c2c63', '#22d3ee', 3);
      ctx.beginPath(); ctx.arc(0, 0, 10, 0, Math.PI * 2); strokeFill(ctx, '#ff5c9d', INK, 2);
      ctx.restore();
      ctx.save(); ctx.translate(0, -32); ctx.scale(bump, bump);
      ctx.beginPath(); ctx.arc(0, 0, 20, 0, Math.PI * 2); strokeFill(ctx, '#4c2c63', '#ffcf4a', 3);
      ctx.beginPath(); ctx.arc(0, 0, 8, 0, Math.PI * 2); strokeFill(ctx, '#ffcf4a', INK, 2);
      ctx.restore();
      ctx.restore();
    });
    ctx.restore();

    // Stacked empty bottles piling up behind 337 as they drink!
    if (state.stack && state.stack.length > 0) {
      ctx.save();
      const show = state.stack;
      for (let i = 0; i < show.length; i++) {
        const b = show[i];
        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.rotate(b.rot);
        drawDrinkByType(ctx, b.type, {
          scale: b.type === 'vsop' ? 0.56 : 0.52,
          empty: true,
          variant: b.variant,
          foam: false,
          outline: 2.5,
        });
        ctx.restore();
      }
      ctx.restore();
    }

    // Back edge shadow above counter
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.fillRect(0, 456, w, 26);

    // Warm glossy walnut bar counter (foreground!)
    const counter = ctx.createLinearGradient(0, 470, 0, h);
    counter.addColorStop(0, '#e39a58');
    counter.addColorStop(0.18, '#c9783c');
    counter.addColorStop(0.55, '#a15326');
    counter.addColorStop(1, '#632c14');
    ctx.fillStyle = counter;
    ctx.fillRect(0, 470, w, h - 470);

    // Top thick counter rim + glossy sheen
    ctx.fillStyle = '#f8c27d';
    ctx.fillRect(0, 466, w, 12);
    ctx.fillStyle = INK;
    ctx.fillRect(0, 464, w, 4);
    ctx.fillRect(0, 478, w, 4);

    // Wood conveyor track stripe where bottles glide!
    roundRect(ctx, 430, 502, w - 410, 128, 22);
    const trackGrad = ctx.createLinearGradient(0, 502, 0, 630);
    trackGrad.addColorStop(0, 'rgba(38, 16, 40, 0.36)');
    trackGrad.addColorStop(0.5, 'rgba(72, 28, 48, 0.22)');
    trackGrad.addColorStop(1, 'rgba(38, 16, 40, 0.44)');
    ctx.fillStyle = trackGrad;
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 226, 150, 0.35)';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Moving lane chevron ticks scrolling smoothly right-to-left
    ctx.save();
    roundRect(ctx, 430, 502, w - 410, 128, 22);
    ctx.clip();
    ctx.strokeStyle = isFever ? 'rgba(253, 224, 71, 0.32)' : 'rgba(255, 232, 180, 0.16)';
    ctx.lineWidth = 4;
    const offset = (t * (isFever ? 190 : 120)) % 68;
    for (let cx = 420 - offset; cx < w + 80; cx += 68) {
      ctx.beginPath();
      ctx.moveTo(cx + 22, 520);
      ctx.lineTo(cx, 566);
      ctx.lineTo(cx + 22, 612);
      ctx.stroke();
    }
    ctx.restore();

    // Golden brass rail along front of bar
    const rail = ctx.createLinearGradient(0, 668, 0, 690);
    rail.addColorStop(0, '#fff3b0');
    rail.addColorStop(0.5, '#f59e0b');
    rail.addColorStop(1, '#92400e');
    ctx.fillStyle = rail;
    ctx.fillRect(0, 670, w, 16);
    ctx.fillStyle = INK;
    ctx.fillRect(0, 668, w, 3);
    ctx.fillRect(0, 686, w, 3);

    // Tipsy rosy vignette wobble when tipsy > 55
    if (tipsy > 55) {
      const a = Math.min(0.45, ((tipsy - 55) / 45) * 0.42);
      const pulse = 0.85 + Math.sin(t * 7) * 0.15;
      const vg = ctx.createRadialGradient(w / 2, h / 2, 260, w / 2, h / 2, 740);
      vg.addColorStop(0, 'rgba(255, 92, 157, 0)');
      vg.addColorStop(1, `rgba(255, 65, 118, ${a * pulse})`);
      ctx.fillStyle = vg;
      ctx.fillRect(0, 0, w, h);
    }
  }

  /* ------------------------------------------------
   *  COASTER TARGET RING ("干杯圈")
   * ------------------------------------------------ */
  function drawCoaster(ctx, x, y, t, beatPulse, isFever, flashType) {
    ctx.save();
    ctx.translate(x, y);

    // Outer pulsing hit halo
    const pr = 64 + beatPulse * 10;
    const g = ctx.createRadialGradient(0, 0, 18, 0, 0, pr + 18);
    if (flashType === 'perfect') {
      g.addColorStop(0, 'rgba(255, 240, 120, 0.8)');
      g.addColorStop(1, 'rgba(255, 240, 120, 0)');
    } else if (isFever) {
      g.addColorStop(0, 'rgba(34, 211, 238, 0.55)');
      g.addColorStop(1, 'rgba(255, 92, 157, 0)');
    } else {
      g.addColorStop(0, 'rgba(255, 214, 102, 0.48)');
      g.addColorStop(1, 'rgba(255, 214, 102, 0)');
    }
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(0, 0, pr + 20, (pr + 20) * 0.48, 0, 0, Math.PI * 2);
    ctx.fill();

    // Main circular wooden-gold coaster in perspective
    ctx.beginPath();
    ctx.ellipse(0, 0, 62, 28, 0, 0, Math.PI * 2);
    strokeFill(ctx, isFever ? '#fde047' : '#fff5d6', INK, 4);

    ctx.beginPath();
    ctx.ellipse(0, 0, 48, 20, 0, 0, Math.PI * 2);
    ctx.strokeStyle = isFever ? '#ff5c9d' : '#d97706';
    ctx.lineWidth = 4;
    ctx.setLineDash([10, 6]);
    ctx.lineDashOffset = -t * 36;
    ctx.stroke();
    ctx.setLineDash([]);

    // "干杯圈" label tucked cleanly in front
    roundRect(ctx, -40, 32, 80, 24, 12);
    strokeFill(ctx, '#271528', '#ffcf4a', 2.5);
    ctx.fillStyle = '#ffe8a3';
    ctx.font = `900 12px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('干杯圈', 0, 44);

    ctx.restore();
  }

  /* ------------------------------------------------
   *  TIPSY THERMOMETER ("上头表") on Left Edge
   * ------------------------------------------------ */
  function drawTipsyGauge(ctx, x, y, tipsy, t) {
    const h = 250;
    const pct = Math.max(0, Math.min(1, tipsy / 100));
    const danger = tipsy >= 78;
    const shake = danger ? Math.sin(t * 42) * 3 : 0;

    ctx.save();
    ctx.translate(x + shake, y);

    // Backing badge card
    roundRect(ctx, -38, -22, 76, h + 96, 26);
    strokeFill(ctx, 'rgba(39, 21, 40, 0.85)', danger ? '#fb7185' : '#f7d88b', 3.5);

    ctx.fillStyle = '#fff5dc';
    ctx.font = `900 13.5px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText('上头度', 0, -2);

    // Glass tube
    roundRect(ctx, -16, 14, 32, h, 16);
    strokeFill(ctx, '#1b0d21', '#fff5dc', 3);

    // Liquid fill rising from bottom
    ctx.save();
    roundRect(ctx, -12, 18, 24, h - 8, 12);
    ctx.clip();
    const fillH = Math.max(8, (h - 8) * pct);
    const lg = ctx.createLinearGradient(0, 18 + h, 0, 18);
    lg.addColorStop(0, '#34d399');
    lg.addColorStop(0.45, '#fbbf24');
    lg.addColorStop(0.76, '#ff5c9d');
    lg.addColorStop(1, '#ef4444');
    ctx.fillStyle = lg;
    ctx.fillRect(-14, 10 + h - fillH, 28, fillH + 4);
    // Bubbling meniscus
    ctx.fillStyle = 'rgba(255,255,255,0.65)';
    ctx.beginPath();
    ctx.arc(-4, 12 + h - fillH + Math.sin(t * 8) * 2, 4, 0, Math.PI * 2);
    ctx.arc(5, 14 + h - fillH - Math.sin(t * 7) * 2, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Tick marks
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    for (let i = 1; i <= 3; i++) {
      ctx.fillRect(10, 14 + (h * i) / 4, 8, 2);
    }

    // Bottom percentage + mood indicator
    let mood = '清醒';
    let moodColor = '#6ee7b7';
    if (tipsy >= 82) { mood = '危!!'; moodColor = '#fb7185'; }
    else if (tipsy >= 58) { mood = '上头'; moodColor = '#f9a8d4'; }
    else if (tipsy >= 28) { mood = '微醺'; moodColor = '#fde047'; }

    ctx.fillStyle = moodColor;
    ctx.font = `900 18px ${FONT}`;
    ctx.fillText(`${Math.round(tipsy)}%`, 0, h + 38);
    ctx.font = `800 12px ${FONT}`;
    ctx.fillText(mood, 0, h + 58);

    ctx.restore();
  }

  /* ------------------------------------------------
   *  VICTORY SHOWCASE STAGE (Grand celebratory spotlight & 72-bottle throne!)
   * ------------------------------------------------ */
  function drawVictoryStage(ctx, w, h, data, t, vicTime) {
    // Rich velvet starlit concert backdrop
    const bg = ctx.createRadialGradient(440, 260, 40, 440, 320, 820);
    bg.addColorStop(0, '#6e215e');
    bg.addColorStop(0.5, '#341342');
    bg.addColorStop(1, '#14081d');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Sweeping golden & neon spotlights
    ctx.save();
    const beams = [
      { x: 120, color: 'rgba(255, 224, 90, 0.22)', speed: 1.1, phase: 0 },
      { x: 440, color: 'rgba(255, 92, 157, 0.18)', speed: 0.9, phase: 2 },
      { x: 760, color: 'rgba(34, 211, 238, 0.18)', speed: 1.3, phase: 4 },
    ];
    beams.forEach((b) => {
      ctx.save();
      ctx.translate(b.x, -20);
      ctx.rotate(Math.sin(t * b.speed + b.phase) * 0.42);
      const lg = ctx.createLinearGradient(0, 0, 0, 760);
      lg.addColorStop(0, b.color);
      lg.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(-150, 780);
      ctx.lineTo(150, 780);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    });
    ctx.restore();

    // Glowing marquee arch behind 337 (left-center stage, leaving right side for stats plaque!)
    const stageCx = 445;
    ctx.save();
    ctx.translate(stageCx, 365);
    ctx.beginPath();
    ctx.arc(0, 0, 310, Math.PI, Math.PI * 2);
    ctx.strokeStyle = '#f6c453';
    ctx.lineWidth = 8;
    ctx.stroke();
    // Chase marquee bulbs along arch!
    for (let i = 0; i <= 16; i++) {
      const a = Math.PI + (i / 16) * Math.PI;
      const bx = Math.cos(a) * 310;
      const by = Math.sin(a) * 310;
      const lit = (Math.floor(t * 8) + i) % 3 === 0;
      ctx.beginPath();
      ctx.arc(bx, by, lit ? 9 : 6, 0, Math.PI * 2);
      ctx.fillStyle = lit ? '#fff8bd' : '#d97706';
      ctx.fill();
    }
    ctx.restore();

    // Golden floor stage reflection
    const floor = ctx.createLinearGradient(0, 560, 0, h);
    floor.addColorStop(0, '#5a1e47');
    floor.addColorStop(0.3, '#2d0f2f');
    floor.addColorStop(1, '#120616');
    ctx.fillStyle = floor;
    ctx.fillRect(0, 610, w, h - 610);
    ctx.fillStyle = '#ffcf4a';
    ctx.fillRect(0, 608, w, 4);

    // Towering pyramid assembling all 72 drunk bottles (lowered slightly so ALL 19 VSOPs shine below 337!)
    const reveal = Math.min(1, vicTime / 1.45);
    drawBottlePyramid(ctx, stageCx, 650, data.counts, t, 0.90, reveal);

    // Royal golden standing platform atop the pyramid
    if (reveal > 0.72) {
      roundRect(ctx, stageCx - 98, 376, 196, 20, 10);
      strokeFill(ctx, '#fbbf24', INK, 3.5);
    }

    // Heroic Crowned & Caped 337 standing triumphantly on top — crown cleanly BELOW top banner!
    const heroDrop = reveal < 0.7 ? -180 * (1 - reveal / 0.7) : 0;
    draw337(ctx, stageCx, 294 + heroDrop, {
      scale: 0.78,
      state: 'victory',
      time: t,
      tipsy: 25,
    });

    // Cute celebratory speech ribbon floating cleanly on the LEFT (never hitting crown or panel!)
    if (data.victoryQuip) {
      ctx.save();
      ctx.translate(155, 344 + Math.sin(t * 3) * 5);
      ctx.font = `900 13px ${FONT}`;
      const bw = Math.min(248, Math.max(170, ctx.measureText(data.victoryQuip).width + 32));
      roundRect(ctx, -bw / 2, -22, bw, 44, 18);
      strokeFill(ctx, '#fff8eb', INK, 3.5);
      ctx.beginPath();
      ctx.moveTo(bw / 2 - 22, -6);
      ctx.lineTo(bw / 2 + 12, -18);
      ctx.lineTo(bw / 2 - 12, 8);
      ctx.closePath();
      strokeFill(ctx, '#fff8eb', INK, 3);
      ctx.fillStyle = '#991b1b';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(data.victoryQuip, 0, 0);
      ctx.restore();
    }

    // Left badge showcasing Hennessy VSOP legend stamp
    ctx.save();
    ctx.translate(115, 210);
    ctx.rotate(-0.12 + Math.sin(t * 2) * 0.03);
    roundRect(ctx, -78, -56, 156, 112, 20);
    strokeFill(ctx, 'rgba(127, 29, 29, 0.9)', '#ffcf4a', 4);
    ctx.fillStyle = '#fde68a';
    ctx.font = `900 14px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText('🏆 通关战绩', 0, -30);
    ctx.fillStyle = '#ffffff';
    ctx.font = `900 32px ${FONT}`;
    ctx.fillText(`${data.counts.totalBottles} 瓶`, 0, 6);
    ctx.fillStyle = '#ffcf4a';
    ctx.font = `900 16px ${FONT}`;
    ctx.fillText(`${(data.counts.totalMl / 1000).toFixed(1)} 升酒神!`, 0, 34);
    ctx.restore();
  }

  /* ------------------------------------------------
   *  SHAREABLE 1080×1440 VICTORY POSTER GENERATOR
   * ------------------------------------------------ */
  function renderVictoryPoster(data) {
    const pw = 1080;
    const ph = 1440;
    const c = document.createElement('canvas');
    c.width = pw;
    c.height = ph;
    const ctx = c.getContext('2d');

    // Rich crimson-plum-gold celebratory backdrop
    const bg = ctx.createRadialGradient(pw / 2, 460, 80, pw / 2, 700, 980);
    bg.addColorStop(0, '#7c1d59');
    bg.addColorStop(0.55, '#36133f');
    bg.addColorStop(1, '#16081f');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, pw, ph);

    // Sunburst rays
    ctx.save();
    ctx.translate(pw / 2, 500);
    ctx.fillStyle = 'rgba(255, 224, 120, 0.09)';
    for (let i = 0; i < 16; i++) {
      const a = (i * Math.PI * 2) / 16;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, 920, a, a + Math.PI / 16 * 0.55);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // Ornamental gold frame
    roundRect(ctx, 34, 34, pw - 68, ph - 68, 42);
    ctx.lineWidth = 10;
    ctx.strokeStyle = '#ffcf4a';
    ctx.stroke();
    roundRect(ctx, 54, 54, pw - 108, ph - 108, 30);
    ctx.lineWidth = 3;
    ctx.strokeStyle = 'rgba(255, 232, 163, 0.55)';
    ctx.stroke();

    // Header ribbon
    roundRect(ctx, 250, 86, 580, 62, 31);
    strokeFill(ctx, '#b91c1c', '#ffcf4a', 5);
    ctx.fillStyle = '#fff5cc';
    ctx.font = `900 28px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('★ 深夜小酒馆 · 封神荣誉海报 ★', pw / 2, 117);

    // Giant Title (generous headroom above 337's golden crown!)
    ctx.fillStyle = '#fff7e0';
    ctx.font = `900 80px ${FONT}`;
    ctx.shadowColor = '#000';
    ctx.shadowBlur = 18;
    ctx.fillText('爱喝酒的 337', pw / 2, 198);
    ctx.shadowBlur = 0;

    ctx.fillStyle = '#ffcf4a';
    ctx.font = `900 32px ${FONT}`;
    ctx.fillText(data.epithet, pw / 2, 254);

    // Heroic 337 standing atop the ENTIRE 72-bottle mountain (clean gap below subtitle!)
    drawBottlePyramid(ctx, pw / 2, 955, data.counts, 0, 1.18, 1);
    roundRect(ctx, pw / 2 - 120, 610, 240, 24, 12);
    strokeFill(ctx, '#fbbf24', INK, 4.5);
    draw337(ctx, pw / 2, 524, { scale: 0.90, state: 'victory', time: 0.4, tipsy: 25 });

    // Rank stamp rotated top-right
    ctx.save();
    ctx.translate(895, 340);
    ctx.rotate(0.18);
    ctx.beginPath();
    ctx.arc(0, 0, 84, 0, Math.PI * 2);
    strokeFill(ctx, '#fbbf24', '#271528', 8);
    ctx.beginPath();
    ctx.arc(0, 0, 68, 0, Math.PI * 2);
    ctx.strokeStyle = '#991b1b';
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.fillStyle = '#7f1d1d';
    ctx.font = `900 54px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(data.rank, 0, 2);
    ctx.restore();

    // Stats card at bottom
    roundRect(ctx, 90, 995, pw - 180, 310, 28);
    strokeFill(ctx, 'rgba(30, 12, 38, 0.9)', '#ffcf4a', 5);

    ctx.fillStyle = '#ffcf4a';
    ctx.font = `900 44px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText(`通关总酒量：${data.counts.totalBottles} 瓶 · ${(data.counts.totalMl / 1000).toFixed(1)} 升`, pw / 2, 1058);

    // 3 Drink cards
    const cards = [
      { label: '啤酒', qty: `${data.counts.beer} 瓶`, vol: '13.00 L', color: '#fde047', type: 'beer' },
      { label: '动力', qty: `${data.counts.dongli} 瓶`, vol: '7.43 L', color: '#67e8f9', type: 'dongli' },
      { label: '轩尼诗 VSOP', qty: `${data.counts.vsop} 瓶`, vol: '13.30 L', color: '#fda4af', type: 'vsop' },
    ];
    cards.forEach((card, i) => {
      const cx = 250 + i * 290;
      roundRect(ctx, cx - 125, 1105, 250, 110, 18);
      strokeFill(ctx, 'rgba(255,255,255,0.08)', card.color, 3);
      ctx.save();
      ctx.translate(cx - 80, 1200);
      drawDrinkByType(ctx, card.type, { scale: 0.56, foam: false, outline: 2.5 });
      ctx.restore();
      ctx.textAlign = 'left';
      ctx.fillStyle = card.color;
      ctx.font = `900 24px ${FONT}`;
      ctx.fillText(card.label, cx - 44, 1138);
      ctx.fillStyle = '#fff';
      ctx.font = `900 30px ${FONT}`;
      ctx.fillText(card.qty, cx - 44, 1172);
      ctx.fillStyle = '#fde68a';
      ctx.font = `800 20px ${FONT}`;
      ctx.fillText(card.vol, cx - 44, 1199);
    });

    ctx.textAlign = 'center';
    ctx.fillStyle = '#fff';
    ctx.font = `800 26px ${FONT}`;
    ctx.fillText(
      `总分 ${data.score.toLocaleString()}  ·  最高连击 ${data.maxCombo}  ·  完美率 ${data.perfectPct}%  ·  耗时 ${data.elapsedSec}s`,
      pw / 2,
      1264
    );

    // Footer stamp
    ctx.fillStyle = 'rgba(255, 235, 180, 0.72)';
    ctx.font = `700 22px ${FONT}`;
    const today = new Date().toISOString().slice(0, 10);
    ctx.fillText(`“我没醉，服务员再来一箱轩尼诗 VSOP！”  |  ${today}  ·  ${data.hell ? '地狱巅峰 1.3×' : '经典酒局'}`, pw / 2, 1358);

    return c.toDataURL('image/png');
  }

  G.Art = {
    INK,
    FONT,
    roundRect,
    strokeFill,
    drawStar,
    drawSparkle4,
    drawBeerBottle,
    drawDongliBottle,
    drawHennessyVSOP,
    drawLemonSnack,
    drawDrinkByType,
    drawBossDrink,
    draw337,
    drawBottlePyramid,
    drawBarScene,
    drawCoaster,
    drawTipsyGauge,
    drawVictoryStage,
    renderVictoryPoster,
  };
})();
