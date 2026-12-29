/**
 * G1217: Geyser Bimetallic
 * Phase 3 - Main Menu & Screen Transitions over Animated Geothermal Basin
 */

(() => {
  "use strict";

  // ---------------------------------------------------------------------------
  // Configuration
  // ---------------------------------------------------------------------------
  const CONFIG = Object.freeze({
    title: "G1217: Geyser Bimetallic",
    virtualWidth: 1280,
    virtualHeight: 720,
    worldWidth: 2048,
    maxDeltaSeconds: 0.05,
    gridSize: 40,
    colors: {
      skyTop: "#101a28",
      skyMid: "#1e2e40",
      skyHorizon: "#4b3838",
      sunGlow: "rgba(244, 174, 92, 0.35)",
      mountainFar: "#1c2836",
      mountainMid: "#263342",
      mountainNear: "#202b36",
      basalt: "#1a222b",
      basaltTop: "#3d4e5e",
      mineralRim: "#d99b43",
      brass: "#e09f3e",
      brassDark: "#8f6122",
      steel: "#7aa6c2",
      steelDark: "#456378",
      springDeep: "#106f7d",
      springSurface: "#4ee0e8",
      thermalCore: "#ffd166",
      obsidian: "#161b24",
    },
  });

  const LEVELS = [
    { id: 0, code: "ZONE 01", name: "Basalt Shelf", startCamX: 0 },
    { id: 1, code: "ZONE 02", name: "Thermal Rift", startCamX: 384 },
    { id: 2, code: "ZONE 03", name: "Brass Spire", startCamX: 768 },
  ];

  // ---------------------------------------------------------------------------
  // DOM References
  // ---------------------------------------------------------------------------
  const canvas = document.getElementById("game-canvas");
  const ctx = canvas.getContext("2d");
  const fpsDisplay = document.getElementById("fps-display");
  const levelDisplay = document.getElementById("level-display");
  const phaseDisplay = document.getElementById("phase-display");
  const footerHint = document.getElementById("footer-hint");
  const hudMenuBtn = document.getElementById("btn-hud-menu");

  const screens = {
    menu: document.getElementById("screen-menu"),
    levels: document.getElementById("screen-levels"),
    instructions: document.getElementById("screen-instructions"),
    settings: document.getElementById("screen-settings"),
  };

  // ---------------------------------------------------------------------------
  // Environment Layout Data
  // ---------------------------------------------------------------------------
  const WORLD = {
    hotSprings: [
      { x: 180, y: 612, w: 300, h: 48 },
      { x: 860, y: 618, w: 360, h: 52 },
      { x: 1520, y: 612, w: 320, h: 48 },
    ],
    fissures: [
      { x: 540, y: 616, w: 120 },
      { x: 1270, y: 616, w: 140 },
      { x: 740, y: 454, w: 84 },
      { x: 1410, y: 394, w: 72 },
    ],
    platforms: [
      { x: 60, y: 500, w: 220, h: 28, style: "rock" },
      { x: 240, y: 410, w: 190, h: 26, style: "rock" },
      { x: 470, y: 330, w: 210, h: 24, style: "bridge" },
      { x: 710, y: 450, w: 250, h: 30, style: "rock" },
      { x: 990, y: 355, w: 200, h: 24, style: "bridge" },
      { x: 1120, y: 500, w: 180, h: 28, style: "rock" },
      { x: 1240, y: 285, w: 240, h: 24, style: "bridge" },
      { x: 1380, y: 390, w: 260, h: 30, style: "rock" },
      { x: 1680, y: 485, w: 260, h: 28, style: "rock" },
      { x: 1710, y: 320, w: 200, h: 26, style: "rock" },
    ],
    pathways: [
      { x1: 280, y1: 600, x2: 200, y2: 514 },
      { x1: 820, y1: 600, x2: 760, y2: 470 },
      { x1: 1470, y1: 600, x2: 1420, y2: 410 },
      { x1: 1640, y1: 600, x2: 1730, y2: 500 },
    ],
    vents: [
      { x: 135, y: 602, size: 1.0, phase: 0.2 },
      { x: 640, y: 602, size: 1.35, phase: 1.4 },
      { x: 1030, y: 602, size: 0.9, phase: 2.7 },
      { x: 1330, y: 602, size: 1.25, phase: 0.8 },
      { x: 1890, y: 602, size: 1.1, phase: 3.1 },
    ],
    spires: [
      { x: 400, y: 602, w: 42, h: 74, tilt: -0.1 },
      { x: 790, y: 450, w: 34, h: 64, tilt: 0.14 },
      { x: 1210, y: 602, w: 48, h: 86, tilt: 0.08 },
      { x: 1580, y: 390, w: 38, h: 68, tilt: -0.12 },
      { x: 1820, y: 320, w: 30, h: 54, tilt: 0.1 },
    ],
    pipeArches: [
      { x: 505, y: 330, w: 140, h: 68 },
      { x: 1280, y: 285, w: 160, h: 72 },
    ],
  };

  const FAR_MOUNTAINS = [
    [0, 440], [160, 310], [320, 380], [500, 250], [680, 340], [860, 220],
    [1040, 330], [1220, 260], [1400, 360], [1580, 240], [1760, 330], [1920, 280], [2048, 420],
  ];
  const MID_MOUNTAINS = [
    [0, 500], [140, 390], [290, 450], [450, 330], [620, 420], [790, 310],
    [980, 430], [1160, 340], [1340, 450], [1520, 320], [1700, 410], [1880, 350], [2048, 480],
  ];
  const NEAR_CLIFFS = [
    [0, 540], [180, 470], [360, 520], [560, 440], [760, 510], [960, 455],
    [1180, 520], [1390, 445], [1610, 515], [1820, 460], [2048, 535],
  ];

  // ---------------------------------------------------------------------------
  // State
  // ---------------------------------------------------------------------------
  const state = {
    screen: "menu", // "menu" | "levels" | "instructions" | "settings" | "playing"
    selectedLevel: 0,
    elapsed: 0,
    lastTimestamp: 0,
    fpsTimer: 0,
    frameCount: 0,
    showGrid: false,
    steamDensity: 1,
    cameraSpeed: 360,
    cameraX: 280,
    steamPulse: 0,
    keys: { left: false, right: false },
    particles: [],
    embers: [],
    clouds: [
      { x: 180, y: 110, w: 220, h: 36, speed: 12 },
      { x: 640, y: 145, w: 280, h: 42, speed: 9 },
      { x: 1160, y: 95, w: 240, h: 34, speed: 14 },
      { x: 1620, y: 155, w: 260, h: 38, speed: 10 },
    ],
  };

  for (let i = 0; i < 42; i++) {
    state.embers.push({
      x: Math.random() * CONFIG.worldWidth,
      y: 260 + Math.random() * 340,
      vy: -(12 + Math.random() * 22),
      vx: (Math.random() - 0.5) * 14,
      r: 1.5 + Math.random() * 2.4,
      alpha: 0.3 + Math.random() * 0.55,
      color: Math.random() > 0.45 ? CONFIG.colors.thermalCore : CONFIG.colors.springSurface,
    });
  }

  // ---------------------------------------------------------------------------
  // Screen Navigation
  // ---------------------------------------------------------------------------
  function showScreen(target) {
    state.screen = target;

    for (const [name, el] of Object.entries(screens)) {
      el.classList.toggle("is-active", name === target);
    }

    const isPlaying = target === "playing";
    hudMenuBtn.hidden = !isPlaying;

    if (isPlaying) {
      const level = LEVELS[state.selectedLevel];
      phaseDisplay.textContent = level.name.toUpperCase();
      footerHint.innerHTML =
        "Exploring Basin &mdash; <kbd>A</kbd>/<kbd>D</kbd> or <kbd>&larr;</kbd>/<kbd>&rarr;</kbd> to pan &bull; <kbd>Space</kbd> to erupt geysers &bull; <kbd>G</kbd> grid &bull; <kbd>Esc</kbd> menu";
    } else {
      phaseDisplay.textContent = "PHASE 3: MENU";
      footerHint.textContent = "Main Menu — Choose a mode to begin exploring the geothermal basin";
    }
  }

  function startLevel(levelIndex) {
    state.selectedLevel = levelIndex;
    const level = LEVELS[levelIndex];
    state.cameraX = level.startCamX;
    levelDisplay.textContent = level.code;
    triggerGeyserEruption();
    showScreen("playing");
  }

  function setupUI() {
    document.getElementById("btn-play").addEventListener("click", () => {
      startLevel(state.selectedLevel);
    });
    document.getElementById("btn-levels").addEventListener("click", () => {
      showScreen("levels");
    });
    document.getElementById("btn-instructions").addEventListener("click", () => {
      showScreen("instructions");
    });
    document.getElementById("btn-settings").addEventListener("click", () => {
      showScreen("settings");
    });
    hudMenuBtn.addEventListener("click", () => {
      showScreen("menu");
    });

    // Generic back buttons
    document.querySelectorAll("[data-nav='menu']").forEach((btn) => {
      btn.addEventListener("click", () => showScreen("menu"));
    });

    // Level selection cards
    const levelCards = document.querySelectorAll(".level-card");
    levelCards.forEach((card) => {
      card.addEventListener("click", () => {
        const idx = Number(card.dataset.level);
        state.selectedLevel = idx;
        levelDisplay.textContent = LEVELS[idx].code;
        levelCards.forEach((c) => c.classList.toggle("is-selected", c === card));
      });
    });

    document.getElementById("btn-launch-level").addEventListener("click", () => {
      startLevel(state.selectedLevel);
    });

    // Settings controls
    const gridToggle = document.getElementById("setting-grid");
    gridToggle.checked = state.showGrid;
    gridToggle.addEventListener("change", () => {
      state.showGrid = gridToggle.checked;
    });

    const steamSelect = document.getElementById("setting-steam");
    steamSelect.addEventListener("change", () => {
      state.steamDensity = Number(steamSelect.value);
    });

    const speedSlider = document.getElementById("setting-speed");
    const speedValue = document.getElementById("speed-value");
    speedSlider.addEventListener("input", () => {
      state.cameraSpeed = Number(speedSlider.value);
      speedValue.textContent = speedSlider.value;
    });
  }

  // ---------------------------------------------------------------------------
  // Viewport & High-DPI Setup
  // ---------------------------------------------------------------------------
  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    const displayWidth = Math.max(1, Math.round(rect.width));
    const displayHeight = Math.max(1, Math.round(rect.height));

    canvas.width = Math.round(displayWidth * dpr);
    canvas.height = Math.round(displayHeight * dpr);

    const scaleX = canvas.width / CONFIG.virtualWidth;
    const scaleY = canvas.height / CONFIG.virtualHeight;
    ctx.setTransform(scaleX, 0, 0, scaleY, 0, 0);
  }

  // ---------------------------------------------------------------------------
  // Input Handling
  // ---------------------------------------------------------------------------
  function triggerGeyserEruption() {
    state.steamPulse = 1;
    for (const vent of WORLD.vents) {
      const count = Math.round(10 * state.steamDensity);
      for (let i = 0; i < count; i++) {
        spawnSteam(vent.x, vent.y - 16, vent.size * 1.9);
      }
    }
  }

  function setupInput() {
    window.addEventListener("resize", resizeCanvas);

    window.addEventListener("keydown", (event) => {
      if (event.code === "Escape" && state.screen !== "menu") {
        showScreen("menu");
        return;
      }
      if (event.code === "ArrowLeft" || event.code === "KeyA") {
        state.keys.left = true;
      } else if (event.code === "ArrowRight" || event.code === "KeyD") {
        state.keys.right = true;
      } else if (event.code === "Space" && state.screen === "playing") {
        event.preventDefault();
        triggerGeyserEruption();
      } else if (event.code === "KeyG") {
        state.showGrid = !state.showGrid;
        const gridToggle = document.getElementById("setting-grid");
        if (gridToggle) gridToggle.checked = state.showGrid;
      }
    });

    window.addEventListener("keyup", (event) => {
      if (event.code === "ArrowLeft" || event.code === "KeyA") {
        state.keys.left = false;
      } else if (event.code === "ArrowRight" || event.code === "KeyD") {
        state.keys.right = false;
      }
    });

    canvas.addEventListener("pointerdown", () => {
      if (state.screen === "playing") {
        triggerGeyserEruption();
      }
    });
  }

  // ---------------------------------------------------------------------------
  // Particles
  // ---------------------------------------------------------------------------
  function spawnSteam(x, y, power = 1) {
    state.particles.push({
      x: x + (Math.random() - 0.5) * 28 * power,
      y,
      vx: (Math.random() - 0.5) * 28 * power,
      vy: -(60 + Math.random() * 75) * power,
      radius: (7 + Math.random() * 11) * Math.min(power, 1.4),
      life: 0,
      maxLife: 1.4 + Math.random() * 1.2,
    });
  }

  // ---------------------------------------------------------------------------
  // Update Loop
  // ---------------------------------------------------------------------------
  function update(dt) {
    state.elapsed += dt;
    state.steamPulse = Math.max(0, state.steamPulse - dt * 1.15);

    const maxCamX = CONFIG.worldWidth - CONFIG.virtualWidth;
    if (state.screen === "playing") {
      if (state.keys.left) {
        state.cameraX = Math.max(0, state.cameraX - state.cameraSpeed * dt);
      }
      if (state.keys.right) {
        state.cameraX = Math.min(maxCamX, state.cameraX + state.cameraSpeed * dt);
      }
    } else {
      // Gentle cinematic pan while browsing menu screens
      state.cameraX = maxCamX * (0.5 + 0.38 * Math.sin(state.elapsed * 0.14));
    }

    for (const c of state.clouds) {
      c.x += c.speed * dt;
      if (c.x - c.w > CONFIG.worldWidth) c.x = -c.w;
    }

    for (const vent of WORLD.vents) {
      const cycle = Math.max(0, Math.sin(state.elapsed * 0.9 + vent.phase));
      const chance = (0.14 + cycle * 0.16 + state.steamPulse * 0.45) * state.steamDensity * dt * 60;
      if (Math.random() < chance * 0.35) {
        spawnSteam(vent.x, vent.y - 16, vent.size * (0.75 + cycle * 0.45 + state.steamPulse * 0.6));
      }
    }

    for (let i = state.particles.length - 1; i >= 0; i--) {
      const p = state.particles[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        state.particles.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.radius += 14 * dt;
    }

    for (const e of state.embers) {
      e.x += (e.vx + Math.sin(state.elapsed * 1.5 + e.y * 0.02) * 6) * dt;
      e.y += e.vy * dt;
      if (e.y < 140) {
        e.y = 600;
        e.x = Math.random() * CONFIG.worldWidth;
      }
      if (e.x < 0) e.x = CONFIG.worldWidth;
      if (e.x > CONFIG.worldWidth) e.x = 0;
    }

    state.fpsTimer += dt;
    state.frameCount += 1;
    if (state.fpsTimer >= 0.5) {
      const fps = Math.round(state.frameCount / state.fpsTimer);
      state.fpsTimer = 0;
      state.frameCount = 0;
      if (fpsDisplay) fpsDisplay.textContent = `FPS: ${fps}`;
    }
  }

  // ---------------------------------------------------------------------------
  // Rendering
  // ---------------------------------------------------------------------------
  function drawSkyAndSun() {
    const { virtualWidth: w, virtualHeight: h, colors } = CONFIG;
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, colors.skyTop);
    grad.addColorStop(0.55, colors.skyMid);
    grad.addColorStop(0.85, colors.skyHorizon);
    grad.addColorStop(1, "#2a1f24");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    const sunX = 920 - state.cameraX * 0.08;
    const sunY = 230;
    const halo = ctx.createRadialGradient(sunX, sunY, 16, sunX, sunY, 260);
    halo.addColorStop(0, "rgba(255, 209, 122, 0.55)");
    halo.addColorStop(0.35, colors.sunGlow);
    halo.addColorStop(1, "rgba(244, 174, 92, 0)");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(sunX, sunY, 260, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "rgba(218, 228, 240, 0.08)";
    for (const c of state.clouds) {
      const cx = c.x - state.cameraX * 0.15;
      ctx.beginPath();
      ctx.ellipse(cx, c.y, c.w * 0.5, c.h * 0.5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawMountainLayer(points, parallax, fillColor, mistColor) {
    const offsetX = -state.cameraX * parallax;
    ctx.save();
    ctx.fillStyle = fillColor;
    ctx.beginPath();
    ctx.moveTo(points[0][0] + offsetX, CONFIG.virtualHeight);
    for (const [x, y] of points) ctx.lineTo(x + offsetX, y);
    ctx.lineTo(points[points.length - 1][0] + offsetX, CONFIG.virtualHeight);
    ctx.closePath();
    ctx.fill();

    if (mistColor) {
      const mist = ctx.createLinearGradient(0, 380, 0, 620);
      mist.addColorStop(0, "rgba(111, 227, 232, 0)");
      mist.addColorStop(1, mistColor);
      ctx.fillStyle = mist;
      ctx.fillRect(0, 380, CONFIG.virtualWidth, 240);
    }
    ctx.restore();
  }

  function drawGroundAndFissures() {
    const groundY = 602;
    const { colors } = CONFIG;
    ctx.fillStyle = colors.basalt;
    ctx.fillRect(0, groundY, CONFIG.worldWidth, CONFIG.virtualHeight - groundY);
    ctx.fillStyle = colors.basaltTop;
    ctx.fillRect(0, groundY, CONFIG.worldWidth, 10);

    for (const f of WORLD.fissures) {
      const pulse = 0.55 + 0.3 * Math.sin(state.elapsed * 2.8 + f.x * 0.01) + state.steamPulse * 0.25;
      const glow = ctx.createRadialGradient(
        f.x + f.w * 0.5, f.y, 4,
        f.x + f.w * 0.5, f.y, f.w * 0.85
      );
      glow.addColorStop(0, `rgba(255, 190, 92, ${(0.45 * pulse).toFixed(3)})`);
      glow.addColorStop(0.5, `rgba(255, 118, 42, ${(0.22 * pulse).toFixed(3)})`);
      glow.addColorStop(1, "rgba(255, 118, 42, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(f.x + f.w * 0.5, f.y, f.w * 0.85, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = colors.thermalCore;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(f.x, f.y - 10);
      ctx.lineTo(f.x + f.w * 0.35, f.y - 4);
      ctx.lineTo(f.x + f.w * 0.7, f.y - 9);
      ctx.lineTo(f.x + f.w, f.y - 5);
      ctx.stroke();
    }
  }

  function drawHotSprings() {
    const { colors } = CONFIG;
    for (const s of WORLD.hotSprings) {
      const glow = ctx.createRadialGradient(
        s.x + s.w * 0.5, s.y, 18,
        s.x + s.w * 0.5, s.y, s.w * 0.62
      );
      glow.addColorStop(0, "rgba(78, 224, 232, 0.30)");
      glow.addColorStop(1, "rgba(78, 224, 232, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(s.x + s.w * 0.5, s.y, s.w * 0.62, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = colors.mineralRim;
      ctx.beginPath();
      ctx.roundRect(s.x - 10, s.y - 14, s.w + 20, s.h + 12, 14);
      ctx.fill();

      const poolGrad = ctx.createLinearGradient(s.x, s.y - 10, s.x, s.y + s.h);
      poolGrad.addColorStop(0, colors.springSurface);
      poolGrad.addColorStop(1, colors.springDeep);
      ctx.fillStyle = poolGrad;
      ctx.beginPath();
      ctx.roundRect(s.x, s.y - 10, s.w, s.h, 10);
      ctx.fill();

      ctx.strokeStyle = "rgba(255, 255, 255, 0.4)";
      ctx.lineWidth = 2;
      for (let i = 0; i < 3; i++) {
        const rx = s.x + 36 + i * (s.w * 0.31) + Math.sin(state.elapsed * 2 + i) * 10;
        const ry = s.y + 4 + (i % 2) * 10;
        ctx.beginPath();
        ctx.moveTo(rx - 22, ry);
        ctx.lineTo(rx + 22, ry);
        ctx.stroke();
      }
    }
  }

  function drawPathways() {
    ctx.save();
    ctx.lineCap = "round";
    for (const p of WORLD.pathways) {
      ctx.strokeStyle = "#4d5f70";
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(p.x1, p.y1);
      ctx.lineTo(p.x2, p.y2);
      ctx.stroke();

      ctx.strokeStyle = "#9e7c44";
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 8]);
      ctx.beginPath();
      ctx.moveTo(p.x1, p.y1 - 3);
      ctx.lineTo(p.x2, p.y2 - 3);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.restore();
  }

  function drawPipeArches() {
    const { colors } = CONFIG;
    for (const a of WORLD.pipeArches) {
      ctx.save();
      ctx.strokeStyle = colors.brassDark;
      ctx.lineWidth = 12;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(a.x, a.y - a.h);
      ctx.lineTo(a.x + a.w, a.y - a.h);
      ctx.lineTo(a.x + a.w, a.y);
      ctx.stroke();

      ctx.strokeStyle = colors.brass;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(a.x + 2, a.y);
      ctx.lineTo(a.x + 2, a.y - a.h + 2);
      ctx.lineTo(a.x + a.w - 2, a.y - a.h + 2);
      ctx.lineTo(a.x + a.w - 2, a.y);
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawPlatforms() {
    const { colors } = CONFIG;
    for (const p of WORLD.platforms) {
      if (p.style === "rock") {
        ctx.fillStyle = colors.basalt;
        ctx.beginPath();
        ctx.roundRect(p.x, p.y, p.w, p.h, 8);
        ctx.fill();

        ctx.fillStyle = colors.basaltTop;
        ctx.beginPath();
        ctx.roundRect(p.x, p.y, p.w, 8, [8, 8, 2, 2]);
        ctx.fill();

        ctx.fillStyle = "rgba(217, 155, 67, 0.35)";
        ctx.fillRect(p.x + 12, p.y + 8, p.w - 24, 2);
      } else {
        ctx.fillStyle = colors.steelDark;
        ctx.fillRect(p.x, p.y + 6, p.w, p.h - 6);
        ctx.fillStyle = colors.steel;
        ctx.fillRect(p.x, p.y, p.w, 8);

        ctx.strokeStyle = colors.brass;
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let tx = p.x + 16; tx < p.x + p.w - 16; tx += 28) {
          ctx.moveTo(tx, p.y + 8);
          ctx.lineTo(tx + 14, p.y + p.h);
          ctx.lineTo(tx + 28, p.y + 8);
        }
        ctx.stroke();

        ctx.fillStyle = colors.brass;
        ctx.beginPath();
        ctx.arc(p.x + 8, p.y + p.h * 0.5, 4, 0, Math.PI * 2);
        ctx.arc(p.x + p.w - 8, p.y + p.h * 0.5, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  function drawObstaclesAndVents() {
    const { colors } = CONFIG;
    for (const sp of WORLD.spires) {
      ctx.save();
      ctx.translate(sp.x, sp.y);
      ctx.rotate(sp.tilt);
      ctx.fillStyle = colors.obsidian;
      ctx.beginPath();
      ctx.moveTo(-sp.w * 0.5, 0);
      ctx.lineTo(0, -sp.h);
      ctx.lineTo(sp.w * 0.5, 0);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = "rgba(122, 166, 194, 0.45)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-sp.w * 0.15, -6);
      ctx.lineTo(0, -sp.h + 4);
      ctx.stroke();
      ctx.restore();
    }

    for (const v of WORLD.vents) {
      const w = 48 * v.size;
      const h = 24 * v.size;
      ctx.fillStyle = "#2b3946";
      ctx.strokeStyle = colors.brass;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(v.x - w * 0.5, v.y - h, w, h + 6, 6);
      ctx.fill();
      ctx.stroke();

      const glowAlpha = 0.35 + 0.25 * Math.sin(state.elapsed * 3.5 + v.phase) + state.steamPulse * 0.35;
      ctx.fillStyle = `rgba(111, 227, 232, ${glowAlpha.toFixed(3)})`;
      ctx.fillRect(v.x - w * 0.34, v.y - h, w * 0.68, 6);
    }
  }

  function drawParticlesAndEmbers() {
    for (const p of state.particles) {
      const progress = p.life / p.maxLife;
      const alpha = (1 - progress) * 0.32;
      ctx.fillStyle = `rgba(195, 240, 245, ${alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fill();
    }

    for (const e of state.embers) {
      ctx.globalAlpha = e.alpha;
      ctx.fillStyle = e.color;
      ctx.beginPath();
      ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function drawOptionalGrid() {
    if (!state.showGrid) return;
    ctx.strokeStyle = "rgba(122, 166, 194, 0.12)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = 0; x <= CONFIG.worldWidth; x += CONFIG.gridSize) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, CONFIG.virtualHeight);
    }
    for (let y = 0; y <= CONFIG.virtualHeight; y += CONFIG.gridSize) {
      ctx.moveTo(0, y);
      ctx.lineTo(CONFIG.worldWidth, y);
    }
    ctx.stroke();
  }

  function drawScreenOverlay() {
    const vig = ctx.createRadialGradient(
      CONFIG.virtualWidth * 0.5, CONFIG.virtualHeight * 0.45, 280,
      CONFIG.virtualWidth * 0.5, CONFIG.virtualHeight * 0.5, 760
    );
    vig.addColorStop(0, "rgba(0, 0, 0, 0)");
    vig.addColorStop(1, "rgba(6, 10, 14, 0.45)");
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, CONFIG.virtualWidth, CONFIG.virtualHeight);

    if (state.screen === "playing") {
      ctx.fillStyle = "rgba(230, 238, 245, 0.78)";
      ctx.font = "600 13px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
      const camPct = Math.round((state.cameraX / (CONFIG.worldWidth - CONFIG.virtualWidth)) * 100);
      ctx.fillText(`BASIN CAM: ${camPct}%`, 20, 30);
    }
  }

  function render() {
    drawSkyAndSun();
    drawMountainLayer(FAR_MOUNTAINS, 0.22, CONFIG.colors.mountainFar, "rgba(111, 227, 232, 0.08)");
    drawMountainLayer(MID_MOUNTAINS, 0.45, CONFIG.colors.mountainMid, "rgba(244, 174, 92, 0.09)");
    drawMountainLayer(NEAR_CLIFFS, 0.72, CONFIG.colors.mountainNear, null);

    ctx.save();
    ctx.translate(-state.cameraX, 0);
    drawPathways();
    drawPipeArches();
    drawGroundAndFissures();
    drawHotSprings();
    drawPlatforms();
    drawObstaclesAndVents();
    drawParticlesAndEmbers();
    drawOptionalGrid();
    ctx.restore();

    drawScreenOverlay();
  }

  // ---------------------------------------------------------------------------
  // Loop & Boot
  // ---------------------------------------------------------------------------
  function frame(timestamp) {
    if (!state.lastTimestamp) state.lastTimestamp = timestamp;
    const dt = Math.min((timestamp - state.lastTimestamp) / 1000, CONFIG.maxDeltaSeconds);
    state.lastTimestamp = timestamp;

    update(dt);
    render();
    requestAnimationFrame(frame);
  }

  function init() {
    resizeCanvas();
    setupUI();
    setupInput();
    requestAnimationFrame(frame);
  }

  init();
})();
