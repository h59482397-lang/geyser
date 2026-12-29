/**
 * G1217: Geyser Bimetallic
 * Phase 1 - Project Initialization & Canvas Rendering System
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
    maxDeltaSeconds: 0.05,
    gridSize: 40,
    colors: {
      skyTop: "#0e1a24",
      skyBottom: "#182935",
      gridLine: "rgba(122, 166, 194, 0.09)",
      ground: "#1d2730",
      groundEdge: "#354959",
      brass: "#e09f3e",
      brassLight: "#f4c97a",
      steel: "#7aa6c2",
      steelLight: "#a7cde4",
      steam: "rgba(111, 227, 232, ",
      text: "#e6eef5",
      muted: "#8ea3b5",
    },
  });

  // ---------------------------------------------------------------------------
  // DOM & Canvas Context
  // ---------------------------------------------------------------------------
  const canvas = document.getElementById("game-canvas");
  const ctx = canvas.getContext("2d");
  const fpsDisplay = document.getElementById("fps-display");

  // ---------------------------------------------------------------------------
  // Game State
  // ---------------------------------------------------------------------------
  const state = {
    elapsed: 0,
    lastTimestamp: 0,
    fpsTimer: 0,
    frameCount: 0,
    currentFps: 0,
    showGrid: true,
    steamPulse: 0,
    particles: [],
    pointer: { x: CONFIG.virtualWidth / 2, y: CONFIG.virtualHeight / 2, active: false },
  };

  // ---------------------------------------------------------------------------
  // Viewport & High-DPI Canvas Setup
  // ---------------------------------------------------------------------------
  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();

    const displayWidth = Math.max(1, Math.round(rect.width));
    const displayHeight = Math.max(1, Math.round(rect.height));

    canvas.width = Math.round(displayWidth * dpr);
    canvas.height = Math.round(displayHeight * dpr);

    // Map virtual coordinate space (1280x720) onto the actual canvas size
    const scaleX = canvas.width / CONFIG.virtualWidth;
    const scaleY = canvas.height / CONFIG.virtualHeight;
    ctx.setTransform(scaleX, 0, 0, scaleY, 0, 0);
  }

  // ---------------------------------------------------------------------------
  // Input Handling
  // ---------------------------------------------------------------------------
  function triggerSteamPulse() {
    state.steamPulse = 1;
    const ventX = CONFIG.virtualWidth * 0.5;
    const ventY = CONFIG.virtualHeight - 132;
    for (let i = 0; i < 18; i++) {
      spawnSteamParticle(ventX, ventY, 1.9);
    }
  }

  function setupInput() {
    window.addEventListener("resize", resizeCanvas);

    window.addEventListener("keydown", (event) => {
      if (event.code === "Space") {
        event.preventDefault();
        triggerSteamPulse();
      } else if (event.code === "KeyG") {
        state.showGrid = !state.showGrid;
      }
    });

    canvas.addEventListener("pointermove", (event) => {
      const rect = canvas.getBoundingClientRect();
      state.pointer.x = ((event.clientX - rect.left) / rect.width) * CONFIG.virtualWidth;
      state.pointer.y = ((event.clientY - rect.top) / rect.height) * CONFIG.virtualHeight;
      state.pointer.active = true;
    });

    canvas.addEventListener("pointerdown", () => {
      triggerSteamPulse();
    });

    canvas.addEventListener("pointerleave", () => {
      state.pointer.active = false;
    });
  }

  // ---------------------------------------------------------------------------
  // Steam Particles (Phase 1 visual heartbeat)
  // ---------------------------------------------------------------------------
  function spawnSteamParticle(x, y, power = 1) {
    state.particles.push({
      x: x + (Math.random() - 0.5) * 44,
      y,
      vx: (Math.random() - 0.5) * 38 * power,
      vy: -(65 + Math.random() * 90) * power,
      radius: 8 + Math.random() * 14,
      life: 0,
      maxLife: 1.4 + Math.random() * 1.1,
    });
  }

  // ---------------------------------------------------------------------------
  // Update Loop
  // ---------------------------------------------------------------------------
  function update(dt) {
    state.elapsed += dt;
    state.steamPulse = Math.max(0, state.steamPulse - dt * 1.4);

    // Ambient geyser steam emission
    if (Math.random() < (0.35 + state.steamPulse * 0.6)) {
      spawnSteamParticle(CONFIG.virtualWidth * 0.5, CONFIG.virtualHeight - 132, 0.85 + state.steamPulse * 0.8);
    }

    // Update particles
    for (let i = state.particles.length - 1; i >= 0; i--) {
      const p = state.particles[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        state.particles.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.radius += 16 * dt;
    }

    // Update FPS readout twice per second
    state.fpsTimer += dt;
    state.frameCount += 1;
    if (state.fpsTimer >= 0.5) {
      state.currentFps = Math.round(state.frameCount / state.fpsTimer);
      state.fpsTimer = 0;
      state.frameCount = 0;
      if (fpsDisplay) {
        fpsDisplay.textContent = `FPS: ${state.currentFps}`;
      }
    }
  }

  // ---------------------------------------------------------------------------
  // Rendering Helpers
  // ---------------------------------------------------------------------------
  function drawBackground() {
    const { virtualWidth: w, virtualHeight: h, colors } = CONFIG;
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, colors.skyTop);
    grad.addColorStop(1, colors.skyBottom);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    if (state.showGrid) {
      ctx.strokeStyle = colors.gridLine;
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = 0; x <= w; x += CONFIG.gridSize) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
      }
      for (let y = 0; y <= h; y += CONFIG.gridSize) {
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
      }
      ctx.stroke();
    }
  }

  function drawTerrainAndVent() {
    const { virtualWidth: w, virtualHeight: h, colors } = CONFIG;
    const groundY = h - 120;

    // Ground platform
    ctx.fillStyle = colors.ground;
    ctx.fillRect(0, groundY, w, 120);

    ctx.strokeStyle = colors.groundEdge;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, groundY);
    ctx.lineTo(w, groundY);
    ctx.stroke();

    // Central geyser vent collar
    const cx = w * 0.5;
    ctx.fillStyle = "#263643";
    ctx.strokeStyle = colors.brass;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(cx - 56, groundY - 18, 112, 26, 6);
    ctx.fill();
    ctx.stroke();

    // Glowing vent aperture
    const glowAlpha = 0.25 + 0.15 * Math.sin(state.elapsed * 3.2) + state.steamPulse * 0.4;
    ctx.fillStyle = `${colors.steam}${glowAlpha.toFixed(3)})`;
    ctx.fillRect(cx - 40, groundY - 18, 80, 7);
  }

  function drawSteamParticles() {
    for (const p of state.particles) {
      const progress = p.life / p.maxLife;
      const alpha = (1 - progress) * 0.34;
      ctx.fillStyle = `${CONFIG.colors.steam}${alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawBimetallicEmblem() {
    const cx = CONFIG.virtualWidth * 0.5;
    const baseY = CONFIG.virtualHeight - 280;
    const bend = Math.sin(state.elapsed * 1.9) * 34 + state.steamPulse * 48;

    ctx.save();
    ctx.lineCap = "round";

    // Steel layer (upper arc)
    ctx.strokeStyle = CONFIG.colors.steel;
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(cx - 120, baseY);
    ctx.quadraticCurveTo(cx, baseY - 22 - bend, cx + 120, baseY);
    ctx.stroke();

    // Brass layer (lower arc)
    ctx.strokeStyle = CONFIG.colors.brass;
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(cx - 120, baseY + 11);
    ctx.quadraticCurveTo(cx, baseY - 11 - bend, cx + 120, baseY + 11);
    ctx.stroke();

    // Pivot rivets
    ctx.fillStyle = "#dce7ef";
    ctx.beginPath();
    ctx.arc(cx - 120, baseY + 5.5, 6, 0, Math.PI * 2);
    ctx.arc(cx + 120, baseY + 5.5, 6, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function drawTitleOverlay() {
    const cx = CONFIG.virtualWidth * 0.5;
    ctx.save();
    ctx.textAlign = "center";

    ctx.fillStyle = CONFIG.colors.brassLight;
    ctx.font = "700 18px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
    ctx.fillText("PHASE 1 — RENDER ENGINE INITIALIZED", cx, 148);

    ctx.fillStyle = CONFIG.colors.text;
    ctx.font = "700 54px 'Segoe UI', system-ui, sans-serif";
    ctx.fillText("G1217: Geyser Bimetallic", cx, 212);

    ctx.fillStyle = CONFIG.colors.muted;
    ctx.font = "400 20px 'Segoe UI', system-ui, sans-serif";
    ctx.fillText("1280×720 Logical Canvas • High-DPI Scaling • Fixed-Clamp Loop", cx, 252);

    ctx.restore();
  }

  // ---------------------------------------------------------------------------
  // Main Render Function
  // ---------------------------------------------------------------------------
  function render() {
    drawBackground();
    drawSteamParticles();
    drawBimetallicEmblem();
    drawTerrainAndVent();
    drawTitleOverlay();
  }

  // ---------------------------------------------------------------------------
  // Animation Loop
  // ---------------------------------------------------------------------------
  function frame(timestamp) {
    if (!state.lastTimestamp) {
      state.lastTimestamp = timestamp;
    }
    const rawDelta = (timestamp - state.lastTimestamp) / 1000;
    const dt = Math.min(rawDelta, CONFIG.maxDeltaSeconds);
    state.lastTimestamp = timestamp;

    update(dt);
    render();
    requestAnimationFrame(frame);
  }

  // ---------------------------------------------------------------------------
  // Boot
  // ---------------------------------------------------------------------------
  function init() {
    resizeCanvas();
    setupInput();
    requestAnimationFrame(frame);
  }

  init();
})();
