(() => {
  // Natural hydrangea color stages with velvety shadows, midtones, marbled tint & sunlit glow
  const HYDRANGEA_STAGES = [
    {
      // Acidic Sky & Cobalt Blue
      shadow: [22, 30, 96],
      deep: [46, 72, 188],
      mid: [84, 124, 236],
      tint: [124, 102, 228],
      light: [186, 214, 255],
      center: [242, 248, 255],
      glow: "rgba(84, 124, 236, 0.36)",
    },
    {
      // Twilight Lavender & Periwinkle
      shadow: [44, 26, 98],
      deep: [90, 64, 182],
      mid: [138, 112, 228],
      tint: [178, 108, 218],
      light: [218, 200, 255],
      center: [250, 242, 255],
      glow: "rgba(138, 112, 228, 0.36)",
    },
    {
      // Romantic Blush & Rose Pink
      shadow: [114, 30, 66],
      deep: [198, 80, 128],
      mid: [242, 138, 178],
      tint: [252, 174, 204],
      light: [255, 224, 236],
      center: [255, 248, 252],
      glow: "rgba(242, 138, 178, 0.38)",
    },
    {
      // Creamy Pearl Ivory
      shadow: [138, 130, 112],
      deep: [208, 200, 182],
      mid: [245, 240, 228],
      tint: [230, 238, 214],
      light: [255, 254, 250],
      center: [222, 234, 198],
      glow: "rgba(222, 212, 190, 0.38)",
    },
    {
      // Antique Sage & Dusty Mauve
      shadow: [58, 66, 58],
      deep: [116, 132, 112],
      mid: [160, 184, 152],
      tint: [184, 134, 154],
      light: [222, 232, 212],
      center: [244, 234, 226],
      glow: "rgba(160, 184, 152, 0.35)",
    },
  ];

  // Lush, generously sized 6-dome hydrangea bouquet with natural watercolor stagger
  const HEAD_LAYOUTS = [
    { x: 0, y: -92, z: -4, r: 53, count: 52, stageOffset: 0.0 },
    { x: -64, y: -50, z: -10, r: 50, count: 50, stageOffset: 0.25 },
    { x: 64, y: -50, z: -10, r: 50, count: 50, stageOffset: 0.55 },
    { x: -45, y: 2, z: 16, r: 49, count: 48, stageOffset: 0.15 },
    { x: 45, y: 2, z: 16, r: 49, count: 48, stageOffset: 0.42 },
    { x: 0, y: -32, z: 36, r: 55, count: 56, stageOffset: 0.1 },
  ];

  const canvas = document.getElementById("bouquet-canvas");
  const ctx = canvas.getContext("2d");
  const bouquetGlowEl = document.getElementById("bouquet-glow");

  const btnYes = document.getElementById("btn-yes");
  const btnNo = document.getElementById("btn-no");
  const shyNote = document.getElementById("shy-note");
  const ctaSection = document.getElementById("cta-section");
  const celebrationCard = document.getElementById("celebration-card");
  const vibeButtons = Array.from(document.querySelectorAll(".vibe-btn"));
  const selectedSummary = document.getElementById("selected-summary");
  const whatsappBtn = document.getElementById("whatsapp-btn");
  const petalLayer = document.getElementById("petal-layer");

  // WhatsApp target number (0766899735 -> Sri Lanka +94766899735)
  const WHATSAPP_NUMBER = "94766899735";
  let selectedVibe = "Candlelit dinner & a late walk";

  function updateWhatsappLink(vibe) {
    const message = `Yes, date night! 💐\nMy pick: ${vibe} ✨`;
    whatsappBtn.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
  }

  function seededRandom(seed) {
    const x = Math.sin(seed * 9301 + 49297) * 233280;
    return x - Math.floor(x);
  }

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function mixRgb(c1, c2, t) {
    return [
      Math.round(lerp(c1[0], c2[0], t)),
      Math.round(lerp(c1[1], c2[1], t)),
      Math.round(lerp(c1[2], c2[2], t)),
    ];
  }

  function rgbStr(c, alpha = 1) {
    if (alpha >= 0.999) return `rgb(${c[0]}, ${c[1]}, ${c[2]})`;
    return `rgba(${c[0]}, ${c[1]}, ${c[2]}, ${alpha.toFixed(3)})`;
  }

  function normalize3(v) {
    const len = Math.hypot(v[0], v[1], v[2]) || 1;
    return [v[0] / len, v[1] / len, v[2] / len];
  }

  function dot3(a, b) {
    return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  }

  function cross3(a, b) {
    return [
      a[1] * b[2] - a[2] * b[1],
      a[2] * b[0] - a[0] * b[2],
      a[0] * b[1] - a[1] * b[0],
    ];
  }

  function rotateXY(p, rotX, rotY) {
    const cy = Math.cos(rotY);
    const sy = Math.sin(rotY);
    const x1 = p[0] * cy + p[2] * sy;
    const z1 = -p[0] * sy + p[2] * cy;

    const cx = Math.cos(rotX);
    const sx = Math.sin(rotX);
    const y2 = p[1] * cx - z1 * sx;
    const z2 = p[1] * sx + z1 * cx;

    return [x1, y2, z2];
  }

  // Generate 3D florets across all 7 hydrangea domes
  const allFlorets = [];
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));

  HEAD_LAYOUTS.forEach((head, hIdx) => {
    for (let i = 0; i < head.count; i++) {
      const r1 = seededRandom(hIdx * 313 + i * 7 + 1);
      const r2 = seededRandom(hIdx * 521 + i * 13 + 3);
      const r3 = seededRandom(hIdx * 719 + i * 19 + 5);
      const r4 = seededRandom(hIdx * 911 + i * 29 + 11);

      const nz = 1 - ((i + 0.3) / head.count) * 1.24;
      const rad = Math.sqrt(Math.max(0, 1 - nz * nz));
      const theta = i * goldenAngle + (r1 - 0.5) * 0.3;

      const nx = Math.cos(theta) * rad;
      const ny = Math.sin(theta) * rad;

      const radiusScale = 0.88 + r2 * 0.18;
      const px = head.x + nx * head.r * radiusScale;
      const py = head.y + ny * head.r * radiusScale;
      const pz = head.z + nz * head.r * radiusScale;

      const normal = normalize3([
        nx + (r3 - 0.5) * 0.28,
        ny + (r4 - 0.5) * 0.28,
        nz + 0.14,
      ]);

      const upRef = Math.abs(normal[1]) > 0.85 ? [1, 0, 0] : [0, 1, 0];
      const tangent = normalize3(cross3(upRef, normal));
      const bitangent = normalize3(cross3(normal, tangent));

      // Generous, fuller 3D hydrangea florets
      const floretSize = (15.0 + r1 * 4.8) * (0.9 + Math.max(0, nz) * 0.12);
      const twist = r2 * Math.PI * 2;
      const tintMix = r3 * 0.92;
      const brightJitter = (r4 - 0.5) * 0.22;
      const cupping = 0.22 + r1 * 0.16;
      const hasDewdrop = nz > 0.62 && r4 > 0.86;

      const sepals = [0, 1, 2, 3].map((sIdx) => {
        const rs = seededRandom(hIdx * 1000 + i * 17 + sIdx * 31);
        return {
          angle: twist + sIdx * (Math.PI / 2) + (rs - 0.5) * 0.16,
          lenMul: 0.93 + rs * 0.18,
          widMul: 1.02 + (1 - rs) * 0.22,
          ruffle: (rs - 0.5) * 0.14,
        };
      });

      allFlorets.push({
        pos: [px, py, pz],
        normal,
        tangent,
        bitangent,
        size: floretSize,
        tintMix,
        brightJitter,
        cupping,
        sepals,
        hasDewdrop,
        dewSepal: Math.floor(r2 * 4),
        stageOffset: head.stageOffset,
        tapBoost: 0,
      });
    }
  });

  // Delicate baby's breath tucked cleanly along the soft rim & collar
  const BABYS_BREATH = [
    { x: -104, y: -34, z: -8, count: 7, spread: 18 },
    { x: 104, y: -36, z: -8, count: 7, spread: 18 },
    { x: -82, y: 20, z: 22, count: 7, spread: 16 },
    { x: 82, y: 20, z: 22, count: 7, spread: 16 },
  ];

  // Asymmetric arching eucalyptus sprigs framing the larger blooms
  const EUCALYPTUS_SPRIGS = [
    { x: -80, y: -68, z: -24, angle: -0.74, len: 68, flip: -1 },
    { x: 88, y: -26, z: -22, angle: 0.96, len: 64, flip: 1 },
    { x: 56, y: -102, z: -28, angle: 0.44, len: 54, flip: 1 },
  ];

  // Softly tucked hydrangea leaves framing the collar
  const HYDRANGEA_LEAVES = [
    { x: -82, y: 6, z: -18, angle: -0.98, scale: 0.98, light: false },
    { x: 82, y: 6, z: -18, angle: 0.98, scale: 0.98, light: false },
    { x: -58, y: -92, z: -28, angle: -0.5, scale: 0.88, light: true },
    { x: 58, y: -92, z: -28, angle: 0.5, scale: 0.88, light: true },
    { x: -66, y: 26, z: 28, angle: -1.12, scale: 0.84, light: true },
    { x: 66, y: 26, z: 28, angle: 1.12, scale: 0.84, light: true },
  ];

  // Ambient floating stardust motes & tiny rising petals
  const MOTES = Array.from({ length: 22 }, (_, idx) => ({
    angle: (idx / 22) * Math.PI * 2,
    radiusX: 82 + seededRandom(idx + 50) * 72,
    radiusY: 75 + seededRandom(idx + 90) * 80,
    yOffset: -45 + (seededRandom(idx + 120) - 0.5) * 70,
    speed: 0.22 + seededRandom(idx + 150) * 0.34,
    size: 1.3 + seededRandom(idx + 180) * 2.2,
    phase: seededRandom(idx + 210) * Math.PI * 2,
    isSparkle: idx % 3 === 0,
  }));

  // Interactive tap/swipe sparkle particles
  const touchParticles = [];

  function spawnTouchSparkles(canvasX, canvasY, count = 10) {
    const pal = getStageColors(currentStage);
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 28 + Math.random() * 62;
      touchParticles.push({
        x: canvasX,
        y: canvasY,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 24,
        life: 1,
        size: 2.8 + Math.random() * 3.5,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 5,
        color: i % 2 === 0 ? pal.light : pal.center,
        isMiniPetal: i % 3 === 0,
      });
    }
  }

  let currentStage = 0;
  let autoPhase = 0;
  let lastFrameTime = performance.now();

  let rotX = 0.05;
  let rotY = 0;
  let targetRotX = 0.05;
  let targetRotY = 0;
  let isDragging = false;
  let dragStartX = 0;
  let dragStartY = 0;
  let dragMoved = false;

  function getStageColors(stageFloat) {
    const maxIdx = HYDRANGEA_STAGES.length - 1;
    const clamped = clamp(stageFloat, 0, maxIdx);
    const idx = Math.floor(clamped);
    const nextIdx = Math.min(maxIdx, idx + 1);
    const t = clamped - idx;
    const a = HYDRANGEA_STAGES[idx];
    const b = HYDRANGEA_STAGES[nextIdx];

    return {
      shadow: mixRgb(a.shadow, b.shadow, t),
      deep: mixRgb(a.deep, b.deep, t),
      mid: mixRgb(a.mid, b.mid, t),
      tint: mixRgb(a.tint, b.tint, t),
      light: mixRgb(a.light, b.light, t),
      center: mixRgb(a.center, b.center, t),
      glow: t < 0.5 ? a.glow : b.glow,
    };
  }

  let cssW = 390;
  let cssH = 415;
  function resizeCanvas() {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    cssW = rect.width;
    cssH = rect.height;
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    canvas.width = Math.round(cssW * dpr);
    canvas.height = Math.round(cssH * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  window.addEventListener("resize", resizeCanvas);
  resizeCanvas();

  const CAMERA_DIST = 480;
  function project(p3) {
    const scale = CAMERA_DIST / (CAMERA_DIST - p3[2]);
    const centerX = cssW * 0.5;
    const centerY = cssH * 0.465;
    const globalScale = Math.min(cssW / 382, cssH / 404);
    return {
      x: centerX + p3[0] * scale * globalScale,
      y: centerY + p3[1] * scale * globalScale,
      scale: scale * globalScale,
      z: p3[2],
    };
  }

  // Multi-layered Korean/Parisian pleated florist paper collar
  function drawBoutiqueWrapBack(rX, rY) {
    const s = Math.min(cssW / 382, cssH / 404);
    const pBotL = project(rotateXY([-34, 172, -14], rX * 0.35, rY * 0.35));
    const pBotR = project(rotateXY([34, 172, -14], rX * 0.35, rY * 0.35));
    const pBotM = project(rotateXY([0, 180, -12], rX * 0.35, rY * 0.35));

    // 5 scalloped pleated lobes rising softly behind the bouquet
    const lobes = [
      { x: -116, y: -44, z: -34, ctrlX: -142, ctrlY: -86, shade: 0 },
      { x: -64, y: -108, z: -42, ctrlX: -94, ctrlY: -152, shade: 1 },
      { x: 0, y: -136, z: -46, ctrlX: 0, ctrlY: -168, shade: 2 },
      { x: 64, y: -108, z: -42, ctrlX: 94, ctrlY: -152, shade: 1 },
      { x: 116, y: -44, z: -34, ctrlX: 142, ctrlY: -86, shade: 0 },
    ];

    ctx.save();
    ctx.shadowColor = "rgba(62, 42, 46, 0.14)";
    ctx.shadowBlur = 22;
    ctx.shadowOffsetY = 10;

    // Outer dusty-champagne matte wrapper lobes
    const outerGrad = ctx.createLinearGradient(pBotM.x, pBotM.y - 310 * s, pBotM.x, pBotM.y);
    outerGrad.addColorStop(0, "#f5e4d6");
    outerGrad.addColorStop(0.55, "#e6cdbc");
    outerGrad.addColorStop(1, "#ceb09b");

    ctx.beginPath();
    const startOuter = project(rotateXY([-120, 26, -22], rX * 0.35, rY * 0.35));
    ctx.moveTo(startOuter.x, startOuter.y);
    lobes.forEach((lb) => {
      const pTop = project(rotateXY([lb.x, lb.y, lb.z], rX * 0.35, rY * 0.35));
      const pCtrl = project(rotateXY([lb.ctrlX, lb.ctrlY, lb.z - 6], rX * 0.35, rY * 0.35));
      ctx.quadraticCurveTo(pCtrl.x, pCtrl.y, pTop.x, pTop.y);
    });
    const endOuter = project(rotateXY([120, 26, -22], rX * 0.35, rY * 0.35));
    ctx.lineTo(endOuter.x, endOuter.y);
    ctx.lineTo(pBotR.x, pBotR.y);
    ctx.quadraticCurveTo(pBotM.x, pBotM.y, pBotL.x, pBotL.y);
    ctx.closePath();
    ctx.fillStyle = outerGrad;
    ctx.fill();

    // Inner pearl-ivory sheer pleated tissue layer
    ctx.shadowColor = "transparent";
    const tissueGrad = ctx.createLinearGradient(pBotM.x, pBotM.y - 290 * s, pBotM.x, pBotM.y);
    tissueGrad.addColorStop(0, "#fffefb");
    tissueGrad.addColorStop(0.65, "#faf1e5");
    tissueGrad.addColorStop(1, "#ecdcc8");

    ctx.beginPath();
    ctx.moveTo(startOuter.x + 12 * s, startOuter.y);
    lobes.forEach((lb, idx) => {
      const pTop = project(rotateXY([lb.x * 0.88, lb.y + 8, lb.z + 4], rX * 0.35, rY * 0.35));
      const pCtrl = project(rotateXY([lb.ctrlX * 0.84, lb.ctrlY + 12, lb.z], rX * 0.35, rY * 0.35));
      ctx.quadraticCurveTo(pCtrl.x, pCtrl.y, pTop.x + (idx - 2) * 2 * s, pTop.y);
    });
    ctx.lineTo(endOuter.x - 12 * s, endOuter.y);
    ctx.lineTo(pBotR.x - 5 * s, pBotR.y - 5 * s);
    ctx.lineTo(pBotL.x + 5 * s, pBotL.y - 5 * s);
    ctx.closePath();
    ctx.fillStyle = tissueGrad;
    ctx.fill();

    // Soft pleat crease lines for realistic folded paper volume
    ctx.strokeStyle = "rgba(186, 158, 138, 0.22)";
    ctx.lineWidth = 1;
    [-68, -26, 26, 68].forEach((px) => {
      const pTop = project(rotateXY([px, -85, -36], rX * 0.35, rY * 0.35));
      ctx.beginPath();
      ctx.moveTo(pTop.x, pTop.y);
      ctx.lineTo(pBotM.x + px * 0.16 * s, pBotM.y - 12 * s);
      ctx.stroke();
    });

    ctx.restore();
  }

  function drawBoutiqueWrapFront(rX, rY, now) {
    const s = Math.min(cssW / 382, cssH / 404);
    const leftTop = project(rotateXY([-98, 28, 22], rX * 0.42, rY * 0.42));
    const rightTop = project(rotateXY([98, 28, 22], rX * 0.42, rY * 0.42));
    const leftShoulder = project(rotateXY([-106, 46, 20], rX * 0.42, rY * 0.42));
    const rightShoulder = project(rotateXY([106, 46, 20], rX * 0.42, rY * 0.42));
    const centerDip = project(rotateXY([0, 62, 42], rX * 0.42, rY * 0.42));
    const botL = project(rotateXY([-34, 170, 12], rX * 0.42, rY * 0.42));
    const botR = project(rotateXY([34, 170, 12], rX * 0.42, rY * 0.42));
    const botMid = project(rotateXY([0, 180, 16], rX * 0.42, rY * 0.42));

    ctx.save();

    // Soft pearl-ivory ruffled front tissue cuff (rounded, tucked smoothly inside collar)
    ctx.beginPath();
    ctx.moveTo(leftTop.x + 4 * s, leftTop.y - 4 * s);
    ctx.quadraticCurveTo(lerp(leftTop.x, centerDip.x, 0.5), centerDip.y - 20 * s, centerDip.x, centerDip.y - 10 * s);
    ctx.quadraticCurveTo(lerp(centerDip.x, rightTop.x, 0.5), centerDip.y - 20 * s, rightTop.x - 4 * s, rightTop.y - 4 * s);
    ctx.lineTo(botR.x, botR.y);
    ctx.lineTo(botL.x, botL.y);
    ctx.closePath();
    ctx.fillStyle = "rgba(255, 252, 247, 0.94)";
    ctx.fill();

    // Left softly rounded florist wrap fold
    const gradL = ctx.createLinearGradient(leftTop.x, leftTop.y, botMid.x, botMid.y);
    gradL.addColorStop(0, "#f7e9dd");
    gradL.addColorStop(0.55, "#e8d2c0");
    gradL.addColorStop(1, "#cfb09f");

    ctx.shadowColor = "rgba(74, 48, 46, 0.14)";
    ctx.shadowBlur = 12;
    ctx.shadowOffsetX = 3;

    ctx.beginPath();
    ctx.moveTo(leftTop.x + 4 * s, leftTop.y);
    ctx.quadraticCurveTo(lerp(leftTop.x, centerDip.x, 0.55), centerDip.y + 2 * s, centerDip.x + 18 * s, centerDip.y + 18 * s);
    ctx.lineTo(lerp(botMid.x, botR.x, 0.35), botMid.y);
    ctx.quadraticCurveTo(botL.x, botL.y + 4 * s, botL.x, botL.y);
    ctx.quadraticCurveTo(leftShoulder.x, leftShoulder.y, leftTop.x + 4 * s, leftTop.y);
    ctx.closePath();
    ctx.fillStyle = gradL;
    ctx.fill();

    // Right softly rounded florist wrap fold
    ctx.shadowColor = "rgba(74, 48, 46, 0.18)";
    ctx.shadowBlur = 14;
    ctx.shadowOffsetX = -4;

    const gradR = ctx.createLinearGradient(rightTop.x, rightTop.y, botL.x, botMid.y);
    gradR.addColorStop(0, "#f9eee3");
    gradR.addColorStop(0.55, "#ead4c2");
    gradR.addColorStop(1, "#d3b5a3");

    ctx.beginPath();
    ctx.moveTo(rightTop.x - 4 * s, rightTop.y);
    ctx.quadraticCurveTo(lerp(rightTop.x, centerDip.x, 0.55), centerDip.y + 4 * s, centerDip.x - 10 * s, centerDip.y + 22 * s);
    ctx.lineTo(lerp(botMid.x, botL.x, 0.35), botMid.y);
    ctx.quadraticCurveTo(botMid.x, botMid.y + 4 * s, botR.x, botR.y);
    ctx.quadraticCurveTo(rightShoulder.x, rightShoulder.y, rightTop.x - 4 * s, rightTop.y);
    ctx.closePath();
    ctx.fillStyle = gradR;
    ctx.fill();

    ctx.shadowColor = "transparent";
    ctx.strokeStyle = "rgba(255, 250, 244, 0.6)";
    ctx.lineWidth = 1.1;
    ctx.stroke();
    ctx.restore();

    // Silk satin ribbon, double bow & swaying "For you ♡" gift tag
    const bowCenter = project(rotateXY([0, 110, 38], rX * 0.42, rY * 0.42));
    const bs = bowCenter.scale;

    ctx.save();
    ctx.translate(bowCenter.x, bowCenter.y);
    ctx.scale(bs, bs);

    ctx.shadowColor = "rgba(68, 30, 38, 0.24)";
    ctx.shadowBlur = 8;
    ctx.shadowOffsetY = 3;

    // Waist band
    const bandGrad = ctx.createLinearGradient(-46, 0, 46, 0);
    bandGrad.addColorStop(0, "#a85260");
    bandGrad.addColorStop(0.35, "#d88894");
    bandGrad.addColorStop(0.55, "#eba7b0");
    bandGrad.addColorStop(1, "#9f4956");

    ctx.beginPath();
    ctx.moveTo(-45, -5);
    ctx.quadraticCurveTo(0, 10, 45, -5);
    ctx.lineTo(42, 11);
    ctx.quadraticCurveTo(0, 25, -42, 11);
    ctx.closePath();
    ctx.fillStyle = bandGrad;
    ctx.fill();

    // Flowing silk tails
    const drawTail = (dir, curveX, lenY) => {
      const tGrad = ctx.createLinearGradient(0, 6, curveX, lenY);
      tGrad.addColorStop(0, dir < 0 ? "#c8717d" : "#b8606c");
      tGrad.addColorStop(0.6, "#de8e99");
      tGrad.addColorStop(1, "#b45d69");
      ctx.beginPath();
      ctx.moveTo(dir * 4, 8);
      ctx.bezierCurveTo(dir * 16, 26, curveX - dir * 8, lenY - 14, curveX, lenY);
      ctx.lineTo(curveX + dir * 11, lenY - 5);
      ctx.bezierCurveTo(curveX + dir * 2, lenY - 18, dir * 22, 28, dir * 9, 9);
      ctx.closePath();
      ctx.fillStyle = tGrad;
      ctx.fill();
    };
    drawTail(-1, -35, 68);
    drawTail(1, 33, 64);

    // Double silk loops
    const drawLoop = (dir, w, h, tiltY, cLight, cMid, cDark) => {
      const lGrad = ctx.createRadialGradient(dir * w * 0.45, tiltY - 3, 2, dir * w * 0.45, tiltY, w * 0.72);
      lGrad.addColorStop(0, cLight);
      lGrad.addColorStop(0.6, cMid);
      lGrad.addColorStop(1, cDark);
      ctx.beginPath();
      ctx.moveTo(dir * 4, 2);
      ctx.bezierCurveTo(dir * w, tiltY - h, dir * (w + 6), tiltY + h * 0.75, dir * 5, 9);
      ctx.closePath();
      ctx.fillStyle = lGrad;
      ctx.fill();
    };

    drawLoop(-1, 35, 25, -8, "#e6a4ad", "#c56f7b", "#9b4753");
    drawLoop(1, 35, 25, -8, "#e6a4ad", "#c56f7b", "#9b4753");
    drawLoop(-1, 39, 19, 3, "#f2bcc3", "#d47f8a", "#a7505c");
    drawLoop(1, 39, 19, 3, "#f2bcc3", "#d47f8a", "#a7505c");

    // Swaying delicate cream gift tag tied to bow
    const tagSway = Math.sin(now * 0.0022) * 0.08 - rY * 0.35;
    ctx.save();
    ctx.translate(14, 10);
    ctx.rotate(tagSway);

    // Fine gold cord
    ctx.shadowColor = "transparent";
    ctx.beginPath();
    ctx.moveTo(-4, -2);
    ctx.quadraticCurveTo(2, 8, 4, 15);
    ctx.strokeStyle = "#d9b97e";
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Ivory parchment card tag
    ctx.shadowColor = "rgba(56, 36, 40, 0.16)";
    ctx.shadowBlur = 6;
    ctx.shadowOffsetY = 2;
    ctx.beginPath();
    ctx.roundRect(-14, 13, 38, 20, 6);
    ctx.fillStyle = "#fffcf6";
    ctx.fill();
    ctx.shadowColor = "transparent";
    ctx.strokeStyle = "rgba(206, 174, 128, 0.7)";
    ctx.lineWidth = 0.9;
    ctx.stroke();

    // Tiny gold eyelet & script note
    ctx.beginPath();
    ctx.arc(4, 16.5, 1.5, 0, Math.PI * 2);
    ctx.fillStyle = "#d4af6e";
    ctx.fill();

    ctx.fillStyle = "#9d505c";
    ctx.font = 'italic 600 8.5px "Cormorant Garamond", Georgia, serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("For you ♡", 5, 25.5);
    ctx.restore();

    // Ribbon knot on top
    const knotGrad = ctx.createRadialGradient(-2, 1, 1, 0, 4, 12);
    knotGrad.addColorStop(0, "#f5c5cb");
    knotGrad.addColorStop(1, "#b45c68");
    ctx.beginPath();
    ctx.roundRect(-9, -3, 18, 15, 6);
    ctx.fillStyle = knotGrad;
    ctx.fill();

    ctx.restore();
  }

  function drawEucalyptusSprig(sprig, rX, rY) {
    const base = project(rotateXY([sprig.x, sprig.y, sprig.z], rX * 0.7, rY * 0.7));
    ctx.save();
    ctx.translate(base.x, base.y);
    ctx.rotate(sprig.angle + rY * 0.25);
    ctx.scale(base.scale, base.scale);

    ctx.beginPath();
    ctx.moveTo(0, 18);
    ctx.quadraticCurveTo(sprig.flip * 6, -sprig.len * 0.45, sprig.flip * 10, -sprig.len);
    ctx.strokeStyle = "#6c8671";
    ctx.lineWidth = 1.6;
    ctx.stroke();

    const pairs = [0.22, 0.44, 0.66, 0.86, 1.0];
    pairs.forEach((t, idx) => {
      const sy = lerp(10, -sprig.len, t);
      const sx = sprig.flip * 10 * t * t;
      const leafR = 8.8 - idx * 0.9;
      [-1, 1].forEach((side) => {
        if (idx === pairs.length - 1 && side === 1) return;
        const lx = sx + side * (leafR * 0.88);
        const ly = sy - 2;
        const g = ctx.createRadialGradient(lx - 2, ly - 2, 1, lx, ly, leafR);
        g.addColorStop(0, "#b0c9b6");
        g.addColorStop(0.7, "#7c9b84");
        g.addColorStop(1, "#5c7a64");
        ctx.beginPath();
        ctx.ellipse(lx, ly, leafR, leafR * 0.84, side * 0.35, 0, Math.PI * 2);
        ctx.fillStyle = g;
        ctx.fill();
      });
    });

    ctx.restore();
  }

  function drawBabysBreath(cluster, rX, rY, idxSeed) {
    const p3 = rotateXY([cluster.x, cluster.y, cluster.z], rX * 0.8, rY * 0.8);
    const base = project(p3);
    ctx.save();
    ctx.translate(base.x, base.y);
    ctx.scale(base.scale, base.scale);

    for (let i = 0; i < cluster.count; i++) {
      const rx = (seededRandom(idxSeed * 70 + i * 11) - 0.5) * cluster.spread * 2;
      const ry = (seededRandom(idxSeed * 90 + i * 17) - 0.5) * cluster.spread * 1.8;

      ctx.beginPath();
      ctx.moveTo(0, 14);
      ctx.quadraticCurveTo(rx * 0.4, ry * 0.6 + 6, rx, ry);
      ctx.strokeStyle = "rgba(116, 138, 108, 0.46)";
      ctx.lineWidth = 0.85;
      ctx.stroke();

      const rPet = 2.7 + seededRandom(idxSeed * 40 + i) * 1.5;
      for (let p = 0; p < 5; p++) {
        const ang = (p / 5) * Math.PI * 2;
        ctx.beginPath();
        ctx.arc(rx + Math.cos(ang) * rPet * 0.72, ry + Math.sin(ang) * rPet * 0.72, rPet * 0.58, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(255, 253, 249, 0.96)";
        ctx.fill();
      }
      ctx.beginPath();
      ctx.arc(rx, ry, rPet * 0.36, 0, Math.PI * 2);
      ctx.fillStyle = "#f2df9f";
      ctx.fill();
    }

    ctx.restore();
  }

  function drawHydrangeaLeaf(leaf, rX, rY) {
    const p3 = rotateXY([leaf.x, leaf.y, leaf.z], rX * 0.75, rY * 0.75);
    const proj = project(p3);

    ctx.save();
    ctx.translate(proj.x, proj.y);
    ctx.rotate(leaf.angle + rY * 0.25);
    const s = leaf.scale * proj.scale;
    ctx.scale(s, s);

    ctx.shadowColor = "rgba(32, 42, 28, 0.22)";
    ctx.shadowBlur = 9;
    ctx.shadowOffsetY = 4;

    const grad = ctx.createLinearGradient(-18, -76, 18, 0);
    if (leaf.light) {
      grad.addColorStop(0, "#9ab98c");
      grad.addColorStop(0.55, "#6b8f5f");
      grad.addColorStop(1, "#45643e");
    } else {
      grad.addColorStop(0, "#7c9f71");
      grad.addColorStop(0.55, "#52754a");
      grad.addColorStop(1, "#355030");
    }

    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-15, -10, -24, -24, -22, -36);
    ctx.lineTo(-24, -40);
    ctx.lineTo(-20, -44);
    ctx.lineTo(-21, -50);
    ctx.lineTo(-16, -54);
    ctx.bezierCurveTo(-12, -66, -4, -74, 0, -78);
    ctx.bezierCurveTo(4, -74, 12, -66, 16, -54);
    ctx.lineTo(21, -50);
    ctx.lineTo(20, -44);
    ctx.lineTo(24, -40);
    ctx.lineTo(22, -36);
    ctx.bezierCurveTo(24, -24, 15, -10, 0, 0);
    ctx.closePath();

    ctx.fillStyle = grad;
    ctx.fill();

    ctx.shadowColor = "transparent";
    ctx.beginPath();
    ctx.moveTo(0, -3);
    ctx.lineTo(0, -72);
    ctx.moveTo(0, -18);
    ctx.quadraticCurveTo(-8, -24, -15, -31);
    ctx.moveTo(0, -22);
    ctx.quadraticCurveTo(8, -28, 15, -35);
    ctx.moveTo(0, -36);
    ctx.quadraticCurveTo(-7, -42, -14, -48);
    ctx.moveTo(0, -40);
    ctx.quadraticCurveTo(7, -46, 13, -52);
    ctx.strokeStyle = "rgba(232, 244, 220, 0.36)";
    ctx.lineWidth = 1.05;
    ctx.lineCap = "round";
    ctx.stroke();

    ctx.restore();
  }

  function drawHeadShadowCores(rX, rY, stageFloat) {
    HEAD_LAYOUTS.forEach((head) => {
      const pal = getStageColors(stageFloat + head.stageOffset * 0.55);
      const p3 = rotateXY([head.x, head.y, head.z], rX, rY);
      const proj = project(p3);
      const rad = head.r * 0.94 * proj.scale;
      const g = ctx.createRadialGradient(proj.x, proj.y, rad * 0.1, proj.x, proj.y, rad);
      g.addColorStop(0, rgbStr(pal.shadow, 0.95));
      g.addColorStop(0.62, rgbStr(pal.shadow, 0.7));
      g.addColorStop(1, rgbStr(pal.shadow, 0));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(proj.x, proj.y, rad, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  const LIGHT_DIR = normalize3([-0.42, -0.66, 0.62]);

  // Draw a broad, ruffled, cupped 3D hydrangea floret with velvety shading and optional morning dewdrop
  function draw3DFloret(floret, p3, n3, t3, b3, stageFloat) {
    if (n3[2] < -0.32) return;

    // Staggered color transition per head creates natural watercolor multi-tone shifting!
    const pal = getStageColors(stageFloat + floret.stageOffset * 0.55);
    const ndotl = clamp(dot3(n3, LIGHT_DIR), -0.4, 1.0);
    const wrapLight = clamp(ndotl * 0.58 + 0.58 + floret.brightJitter, 0.14, 1.18);
    const depthAO = clamp((n3[2] + 0.36) / 1.25, 0.16, 1.0);
    const illum = clamp(wrapLight * (0.48 + 0.52 * depthAO) + floret.tapBoost * 0.24, 0.12, 1.22);

    const petalMid = mixRgb(pal.mid, pal.tint, floret.tintMix);
    const petalDark = mixRgb(pal.shadow, pal.deep, clamp(depthAO * 0.85, 0, 1));
    const petalBright = mixRgb(petalMid, pal.light, clamp((illum - 0.5) * 1.48, 0.22, 0.98));

    const centerProj = project(p3);

    ctx.save();
    ctx.fillStyle = rgbStr(pal.shadow, clamp(0.32 * depthAO, 0.1, 0.38));

    // Broad rounded-fan hydrangea sepals with softly curved upper lobes
    const sepalPolys = floret.sepals.map((sep) => {
      const ca = Math.cos(sep.angle);
      const sa = Math.sin(sep.angle);

      const dir3 = [
        t3[0] * ca + b3[0] * sa,
        t3[1] * ca + b3[1] * sa,
        t3[2] * ca + b3[2] * sa,
      ];
      const side3 = [
        -t3[0] * sa + b3[0] * ca,
        -t3[1] * sa + b3[1] * ca,
        -t3[2] * sa + b3[2] * ca,
      ];

      const L = floret.size * sep.lenMul;
      const W = floret.size * 0.95 * sep.widMul;
      const cup = floret.size * floret.cupping;

      const tip3 = [
        p3[0] + dir3[0] * L + n3[0] * cup * 0.62,
        p3[1] + dir3[1] * L + n3[1] * cup * 0.62,
        p3[2] + dir3[2] * L + n3[2] * cup * 0.62,
      ];
      const leftShoulder3 = [
        p3[0] + dir3[0] * (L * (0.86 + sep.ruffle)) - side3[0] * (W * 0.56) + n3[0] * cup * 0.9,
        p3[1] + dir3[1] * (L * (0.86 + sep.ruffle)) - side3[1] * (W * 0.56) + n3[1] * cup * 0.9,
        p3[2] + dir3[2] * (L * (0.86 + sep.ruffle)) - side3[2] * (W * 0.56) + n3[2] * cup * 0.9,
      ];
      const rightShoulder3 = [
        p3[0] + dir3[0] * (L * (0.86 - sep.ruffle)) + side3[0] * (W * 0.56) + n3[0] * cup * 0.9,
        p3[1] + dir3[1] * (L * (0.86 - sep.ruffle)) + side3[1] * (W * 0.56) + n3[1] * cup * 0.9,
        p3[2] + dir3[2] * (L * (0.86 - sep.ruffle)) + side3[2] * (W * 0.56) + n3[2] * cup * 0.9,
      ];
      const leftBase3 = [
        p3[0] + dir3[0] * (L * 0.24) - side3[0] * (W * 0.52) + n3[0] * cup * 0.3,
        p3[1] + dir3[1] * (L * 0.24) - side3[1] * (W * 0.52) + n3[1] * cup * 0.3,
        p3[2] + dir3[2] * (L * 0.24) - side3[2] * (W * 0.52) + n3[2] * cup * 0.3,
      ];
      const rightBase3 = [
        p3[0] + dir3[0] * (L * 0.24) + side3[0] * (W * 0.52) + n3[0] * cup * 0.3,
        p3[1] + dir3[1] * (L * 0.24) + side3[1] * (W * 0.52) + n3[1] * cup * 0.3,
        p3[2] + dir3[2] * (L * 0.24) + side3[2] * (W * 0.52) + n3[2] * cup * 0.3,
      ];

      return {
        tip: project(tip3),
        leftSh: project(leftShoulder3),
        rightSh: project(rightShoulder3),
        leftBase: project(leftBase3),
        rightBase: project(rightBase3),
        depth: tip3[2],
      };
    });

    // Soft cast shadow behind floret
    ctx.beginPath();
    sepalPolys.forEach((sp) => {
      ctx.moveTo(centerProj.x + 1.2, centerProj.y + 2.5);
      ctx.quadraticCurveTo(sp.leftSh.x + 1.2, sp.leftSh.y + 2.6, sp.tip.x + 1.2, sp.tip.y + 2.6);
      ctx.quadraticCurveTo(sp.rightSh.x + 1.2, sp.rightSh.y + 2.6, centerProj.x + 1.2, centerProj.y + 2.5);
    });
    ctx.fill();

    sepalPolys.sort((a, b) => a.depth - b.depth);

    sepalPolys.forEach((sp, spIdx) => {
      const grad = ctx.createLinearGradient(centerProj.x, centerProj.y, sp.tip.x, sp.tip.y);
      const centerGlow = mixRgb(petalMid, pal.center, 0.22 * depthAO);
      const baseColor = mixRgb(petalDark, centerGlow, clamp(illum * 0.82, 0.16, 0.94));
      const midColor = mixRgb(petalDark, petalMid, clamp(illum * 1.02, 0.26, 1.0));
      const rimColor = mixRgb(midColor, petalBright, clamp(illum * 0.9, 0.22, 1.0));

      grad.addColorStop(0, rgbStr(baseColor));
      grad.addColorStop(0.52, rgbStr(midColor));
      grad.addColorStop(1, rgbStr(rimColor));

      ctx.beginPath();
      ctx.moveTo(centerProj.x, centerProj.y);
      ctx.bezierCurveTo(sp.leftBase.x, sp.leftBase.y, sp.leftSh.x, sp.leftSh.y, sp.tip.x, sp.tip.y);
      ctx.bezierCurveTo(sp.rightSh.x, sp.rightSh.y, sp.rightBase.x, sp.rightBase.y, centerProj.x, centerProj.y);
      ctx.closePath();

      ctx.fillStyle = grad;
      ctx.fill();

      // Soft natural petal edge (no chalky cutout border)
      ctx.lineWidth = 0.5;
      ctx.strokeStyle =
        illum > 0.62
          ? rgbStr(pal.light, 0.28)
          : rgbStr(pal.shadow, 0.22);
      ctx.stroke();

      // Botanical veins
      ctx.beginPath();
      const midX = (centerProj.x + sp.tip.x) * 0.5;
      const midY = (centerProj.y + sp.tip.y) * 0.5;
      ctx.moveTo(centerProj.x, centerProj.y);
      ctx.lineTo(lerp(centerProj.x, sp.tip.x, 0.78), lerp(centerProj.y, sp.tip.y, 0.78));
      ctx.moveTo(lerp(centerProj.x, midX, 0.4), lerp(centerProj.y, midY, 0.4));
      ctx.lineTo(lerp(centerProj.x, sp.leftSh.x, 0.68), lerp(centerProj.y, sp.leftSh.y, 0.68));
      ctx.moveTo(lerp(centerProj.x, midX, 0.4), lerp(centerProj.y, midY, 0.4));
      ctx.lineTo(lerp(centerProj.x, sp.rightSh.x, 0.68), lerp(centerProj.y, sp.rightSh.y, 0.68));
      ctx.strokeStyle = rgbStr(pal.shadow, 0.12);
      ctx.lineWidth = 0.5;
      ctx.stroke();

      // Glistening morning dewdrop on select sunlit front petals
      if (floret.hasDewdrop && spIdx === floret.dewSepal % sepalPolys.length && illum > 0.6) {
        const dx = lerp(centerProj.x, sp.tip.x, 0.56);
        const dy = lerp(centerProj.y, sp.tip.y, 0.56);
        const dr = 2.1 * centerProj.scale;
        ctx.beginPath();
        ctx.arc(dx, dy + 0.7, dr, 0, Math.PI * 2);
        ctx.fillStyle = rgbStr(pal.shadow, 0.25);
        ctx.fill();

        const dewGrad = ctx.createRadialGradient(dx - dr * 0.35, dy - dr * 0.35, dr * 0.1, dx, dy, dr);
        dewGrad.addColorStop(0, "rgba(255, 255, 255, 0.95)");
        dewGrad.addColorStop(0.55, "rgba(255, 255, 255, 0.35)");
        dewGrad.addColorStop(1, rgbStr(pal.light, 0.55));
        ctx.beginPath();
        ctx.arc(dx, dy, dr, 0, Math.PI * 2);
        ctx.fillStyle = dewGrad;
        ctx.fill();
      }
    });

    // Pearl stamen center cluster
    const dotR = Math.max(1.2, 2.25 * centerProj.scale * (0.72 + 0.28 * depthAO));
    ctx.beginPath();
    ctx.arc(centerProj.x, centerProj.y, dotR * 1.45, 0, Math.PI * 2);
    ctx.fillStyle = rgbStr(pal.shadow, 0.46);
    ctx.fill();

    const centerTone = mixRgb(pal.mid, pal.center, clamp(0.52 + illum * 0.48, 0.42, 1));
    ctx.beginPath();
    ctx.arc(centerProj.x - dotR * 0.18, centerProj.y - dotR * 0.18, dotR * 0.86, 0, Math.PI * 2);
    ctx.fillStyle = rgbStr(centerTone);
    ctx.fill();

    if (depthAO > 0.4) {
      const antherOffsets = [
        [dotR * 0.98, -dotR * 0.4],
        [-dotR * 0.94, dotR * 0.42],
        [dotR * 0.25, dotR * 0.98],
        [-dotR * 0.42, -dotR * 0.92],
      ];
      ctx.fillStyle = rgbStr(pal.center, 0.92);
      antherOffsets.forEach(([ox, oy]) => {
        ctx.beginPath();
        ctx.arc(centerProj.x + ox, centerProj.y + oy, dotR * 0.36, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    ctx.restore();
  }

  function drawAmbientMotesAndParticles(now, dt, stageFloat) {
    const pal = getStageColors(stageFloat);
    const t = now * 0.001;
    const centerX = cssW * 0.5;
    const centerY = cssH * 0.46;
    const s = cssW / 360;

    ctx.save();
    MOTES.forEach((m) => {
      const ang = m.angle + t * m.speed;
      const mx = centerX + Math.cos(ang) * m.radiusX * s;
      const my = centerY + (m.yOffset + Math.sin(ang * 1.3 + m.phase) * 30) * s;
      const alpha = 0.24 + 0.42 * (0.5 + 0.5 * Math.sin(t * 2.1 + m.phase));

      if (m.isSparkle) {
        // Soft 4-point star sparkle
        const r = m.size * 1.75 * s;
        ctx.save();
        ctx.translate(mx, my);
        ctx.fillStyle = `rgba(255, 249, 232, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(0, -r);
        ctx.quadraticCurveTo(0, 0, r, 0);
        ctx.quadraticCurveTo(0, 0, 0, r);
        ctx.quadraticCurveTo(0, 0, -r, 0);
        ctx.quadraticCurveTo(0, 0, 0, -r);
        ctx.fill();
        ctx.restore();
      } else {
        ctx.beginPath();
        ctx.arc(mx, my, m.size * s, 0, Math.PI * 2);
        ctx.fillStyle = rgbStr(pal.light, alpha);
        ctx.fill();
      }
    });

    // Update & render interactive touch sparkles
    for (let i = touchParticles.length - 1; i >= 0; i--) {
      const p = touchParticles[i];
      p.life -= dt * 1.35;
      if (p.life <= 0) {
        touchParticles.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 38 * dt;
      p.rot += p.vRot * dt;

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.globalAlpha = clamp(p.life, 0, 1);
      ctx.fillStyle = rgbStr(p.color);
      if (p.isMiniPetal) {
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size * 1.1, p.size * 0.72, 0, 0, Math.PI * 2);
        ctx.fill();
      } else {
        const r = p.size * 1.3;
        ctx.beginPath();
        ctx.moveTo(0, -r);
        ctx.quadraticCurveTo(0, 0, r, 0);
        ctx.quadraticCurveTo(0, 0, 0, r);
        ctx.quadraticCurveTo(0, 0, -r, 0);
        ctx.quadraticCurveTo(0, 0, 0, -r);
        ctx.fill();
      }
      ctx.restore();
    }

    ctx.restore();
  }

  let lastGlowStage = -1;
  function renderFrame(now) {
    const dt = Math.min(0.05, (now - lastFrameTime) / 1000);
    lastFrameTime = now;

    const idleYaw = Math.sin(now * 0.00072) * 0.08;
    const idlePitch = Math.cos(now * 0.0009) * 0.035;

    if (!isDragging) {
      targetRotY = idleYaw;
      targetRotX = 0.05 + idlePitch;
    }
    rotX = lerp(rotX, targetRotX, 0.09);
    rotY = lerp(rotY, targetRotY, 0.09);

    // Smooth continuous natural color shift over time
    autoPhase += dt * 0.27;
    const cycleMax = HYDRANGEA_STAGES.length - 1;
    const pingPong = (1 - Math.cos(Math.max(0, autoPhase - 0.3) * 0.88)) * 0.5;
    currentStage = clamp(pingPong * cycleMax, 0, cycleMax);

    const roundedStage = Math.round(currentStage * 4);
    if (roundedStage !== lastGlowStage) {
      lastGlowStage = roundedStage;
      bouquetGlowEl.style.background = `radial-gradient(circle, ${getStageColors(currentStage).glow} 0%, transparent 72%)`;
    }

    ctx.clearRect(0, 0, cssW, cssH);

    // 1. Pleated florist wrap + eucalyptus + hydrangea leaves + outer baby's breath
    drawBoutiqueWrapBack(rotX, rotY);
    EUCALYPTUS_SPRIGS.forEach((sprig) => drawEucalyptusSprig(sprig, rotX, rotY));
    HYDRANGEA_LEAVES.slice(0, 4).forEach((leaf) => drawHydrangeaLeaf(leaf, rotX, rotY));
    BABYS_BREATH.slice(0, 2).forEach((c, idx) => drawBabysBreath(c, rotX, rotY, idx + 1));

    // 2. Soft internal shadow cores
    drawHeadShadowCores(rotX, rotY, currentStage);

    // 3. Transform & depth-sort all 3D florets
    const transformed = allFlorets.map((floret) => {
      if (floret.tapBoost > 0.005) {
        floret.tapBoost *= 0.92;
      } else {
        floret.tapBoost = 0;
      }
      return {
        floret,
        p3: rotateXY(floret.pos, rotX, rotY),
        n3: rotateXY(floret.normal, rotX, rotY),
        t3: rotateXY(floret.tangent, rotX, rotY),
        b3: rotateXY(floret.bitangent, rotX, rotY),
      };
    });
    transformed.sort((a, b) => a.p3[2] - b.p3[2]);

    for (let i = 0; i < transformed.length; i++) {
      const item = transformed[i];
      draw3DFloret(item.floret, item.p3, item.n3, item.t3, item.b3, currentStage);
    }

    // 4. Pocket & side baby's breath, front leaves, wrap, silk bow + gift tag + ambient sparkles
    BABYS_BREATH.slice(2).forEach((c, idx) => drawBabysBreath(c, rotX, rotY, idx + 20));
    HYDRANGEA_LEAVES.slice(4).forEach((leaf) => drawHydrangeaLeaf(leaf, rotX, rotY));
    drawBoutiqueWrapFront(rotX, rotY, now);
    drawAmbientMotesAndParticles(now, dt, currentStage);

    requestAnimationFrame(renderFrame);
  }

  // Interactive 3D touch/pointer drag + tap sparkles
  canvas.addEventListener("pointerdown", (e) => {
    isDragging = true;
    dragMoved = false;
    dragStartX = e.clientX;
    dragStartY = e.clientY;
    canvas.setPointerCapture(e.pointerId);
  });

  canvas.addEventListener("pointermove", (e) => {
    if (!isDragging) return;
    const dx = e.clientX - dragStartX;
    const dy = e.clientY - dragStartY;
    if (Math.hypot(dx, dy) > 5) dragMoved = true;

    targetRotY = clamp(dx * 0.0065, -0.5, 0.5);
    targetRotX = clamp(0.05 + dy * 0.0045, -0.24, 0.34);
  });

  function endDrag(e) {
    if (!isDragging) return;
    isDragging = false;
    try {
      canvas.releasePointerCapture(e.pointerId);
    } catch (_) { }

    if (!dragMoved) {
      const rect = canvas.getBoundingClientRect();
      spawnTouchSparkles(e.clientX - rect.left, e.clientY - rect.top, 12);
      allFlorets.forEach((f) => {
        f.tapBoost = 1;
      });
      autoPhase += 1.05;
    }
  }

  canvas.addEventListener("pointerup", endDrag);
  canvas.addEventListener("pointercancel", endDrag);

  // Playful "Maybe later" button dodge
  const SHY_MESSAGES = [
    "Wait, look how the flowers are blooming for you!",
    "Even the hydrangeas are rooting for us 🌸",
    "Are you sure? I promise it'll be magical!",
    "The bouquet says it's definitely a yes ✨",
  ];
  let shyCount = 0;

  btnNo.addEventListener("click", () => {
    shyCount += 1;
    shyNote.textContent = SHY_MESSAGES[(shyCount - 1) % SHY_MESSAGES.length];

    const dirX = shyCount % 2 === 0 ? 1 : -1;
    const shiftX = dirX * Math.min(48, 16 + shyCount * 8);
    const shiftY = -Math.min(18, 6 + shyCount * 3);
    const scale = Math.max(0.82, 1 - shyCount * 0.04);

    btnNo.style.transform = `translate(${shiftX}px, ${shiftY}px) scale(${scale})`;
    btnYes.style.transform = `scale(${Math.min(1.08, 1 + shyCount * 0.02)})`;
  });

  // Celebratory floating hydrangea petals
  function launchPetalBurst() {
    const pal = getStageColors(currentStage);
    const colors = [
      rgbStr(pal.mid),
      rgbStr(pal.light),
      rgbStr(HYDRANGEA_STAGES[0].light),
      rgbStr(HYDRANGEA_STAGES[2].light),
      rgbStr(HYDRANGEA_STAGES[1].light),
    ];

    for (let i = 0; i < 34; i++) {
      const wrap = document.createElement("div");
      wrap.className = "floating-petal";
      const left = Math.random() * 96;
      const delay = Math.random() * 0.9;
      const dur = 3.2 + Math.random() * 2.2;
      const drift = (Math.random() - 0.5) * 120;
      const spin = (Math.random() > 0.5 ? 1 : -1) * (180 + Math.random() * 240);
      const size = 18 + Math.random() * 14;
      const color = colors[i % colors.length];

      wrap.style.left = `${left}vw`;
      wrap.style.animationDelay = `${delay}s`;
      wrap.style.setProperty("--fall-dur", `${dur}s`);
      wrap.style.setProperty("--drift-x", `${drift}px`);
      wrap.style.setProperty("--spin", `${spin}deg`);

      wrap.innerHTML = `
        <svg width="${size}" height="${size}" viewBox="0 0 24 24">
          <g transform="translate(12,12)">
            <path d="M0 0 C-6 -4 -6 -10 0 -11 C6 -10 6 -4 0 0 Z" fill="${color}" />
            <path d="M0 0 C-6 -4 -6 -10 0 -11 C6 -10 6 -4 0 0 Z" fill="${color}" transform="rotate(90)" />
            <path d="M0 0 C-6 -4 -6 -10 0 -11 C6 -10 6 -4 0 0 Z" fill="${color}" transform="rotate(180)" />
            <path d="M0 0 C-6 -4 -6 -10 0 -11 C6 -10 6 -4 0 0 Z" fill="${color}" transform="rotate(270)" />
            <circle cx="0" cy="0" r="1.6" fill="#fff8f0" />
          </g>
        </svg>
      `;

      petalLayer.appendChild(wrap);
      setTimeout(() => wrap.remove(), (dur + delay + 0.3) * 1000);
    }
  }

  btnYes.addEventListener("click", () => {
    ctaSection.classList.add("hidden");
    celebrationCard.classList.remove("hidden");
    updateWhatsappLink(selectedVibe);
    launchPetalBurst();
    celebrationCard.scrollIntoView({ behavior: "smooth", block: "nearest" });
  });

  vibeButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      vibeButtons.forEach((b) => b.classList.remove("is-selected"));
      btn.classList.add("is-selected");
      selectedVibe = btn.dataset.vibe;
      selectedSummary.innerHTML = `Locked in: <strong>${selectedVibe}</strong> ✨`;
      updateWhatsappLink(selectedVibe);
    });
  });

  updateWhatsappLink(selectedVibe);

  requestAnimationFrame(renderFrame);
})();
