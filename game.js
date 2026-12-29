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
    { id: 0, code: "ZONE 01", name: "Basalt Shelf", startCamX: 0, spawnX: 200, spawnY: 540 },
    { id: 1, code: "ZONE 02", name: "Thermal Rift", startCamX: 384, spawnX: 820, spawnY: 388 },
    { id: 2, code: "ZONE 03", name: "Brass Spire", startCamX: 768, spawnX: 1500, spawnY: 328 },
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
  const hudFrictionBtn = document.getElementById("btn-hud-friction");
  const hudAudioBtn = document.getElementById("btn-hud-audio");
  const tempHud = document.getElementById("temp-hud");
  const circuitsHud = document.getElementById("circuits-hud");

  const screens = {
    menu: document.getElementById("screen-menu"),
    levels: document.getElementById("screen-levels"),
    instructions: document.getElementById("screen-instructions"),
    settings: document.getElementById("screen-settings"),
    machine: document.getElementById("screen-machine"),
    complete: document.getElementById("screen-complete"),
    failure: document.getElementById("screen-failure"),
  };

  const machineUI = {
    temp: document.getElementById("mp-temp"),
    flex: document.getElementById("mp-flex"),
    status: document.getElementById("mp-status"),
    fill: document.getElementById("mp-temp-fill"),
    slider: document.getElementById("mp-target-slider"),
    targetVal: document.getElementById("mp-target-val"),
    latches: [
      { id: "a", threshold: 45, el: document.getElementById("latch-a"), warning: false },
      { id: "b", threshold: 65, el: document.getElementById("latch-b"), warning: false },
      { id: "c", threshold: 85, el: document.getElementById("latch-c"), warning: true },
    ],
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
    keys: { left: false, right: false, jump: false },
    player: {
      x: 200,
      y: 540,
      w: 32,
      h: 62,
      vx: 0,
      vy: 0,
      facing: 1,
      grounded: false,
      wasGrounded: false,
      coyoteTimer: 0,
      jumpBufferTimer: 0,
      animState: "idle", // "idle" | "walk" | "jump" | "fall"
      animTime: 0,
    },
    machine: {
      x: 940,
      y: 602,
      w: 220,
      h: 195,
      temp: 40, // starts cool so Level 1 teaches heating up Latch A & B
      targetTemp: 40,
      bendAngle: -2, // smoothed physical deflection in degrees (-12..+28)
      bendPx: -8,    // smoothed quadratic curve midpoint offset in px
      valveAngle: 0,
      ventCooldown: 0,
      latches: { a: false, b: false, c: false },
    },
    auxMachine: {
      x: 1420,
      y: 390,
      w: 140,
      h: 118,
      temp: 42,
      targetTemp: 42,
      latched: false,
      overheated: false,
    },
    level2: {
      completed: false,
      completeTimer: 0,
      completeShown: false,
    },
    overheatTimer: 0,
    failed: false,
    level1: {
      reachedMachine: false,
      latchADone: false,
      latchBDone: false,
      completed: false,
      completeTimer: 0,
      completeShown: false,
      movedOnce: false,
      jumpedOnce: false,
      openedPanelOnce: false,
      warnShown: false,
    },
    toast: {
      text: "",
      color: "#38e58c",
      timer: 0,
    },
    highFrictionZone: { x: 420, y: 440, w: 280, h: 162 },
    zeroFrictionZone: { x: 1200, y: 440, w: 280, h: 162 },
    surfaceOverride: "auto", // "auto" | "high" | "zero"
    lastFrictionState: "normal",
    frictionFlash: 0,
    eruption: {
      pressure: 15, // 0..100
      phase: "calm", // "calm" | "warning" | "erupting"
      activeTimer: 0,
      blockingVentIndices: [1, 3], // x=640 and x=1330 pathways
    },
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
  // Web Audio Synthesizer (Phase 23: Music & SFX, zero external assets)
  // ---------------------------------------------------------------------------
  const audio = {
    ctx: null,
    enabled: true,
    droneStarted: false,
    droneGain: null,
  };

  function ensureAudio() {
    if (!audio.enabled) return null;
    if (!audio.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      audio.ctx = new AudioCtx();
    }
    if (audio.ctx.state === "suspended") {
      audio.ctx.resume().catch(() => {});
    }
    if (!audio.droneStarted) {
      audio.droneStarted = true;
      const osc = audio.ctx.createOscillator();
      const gain = audio.ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = 55; // low ambient geothermal hum
      gain.gain.value = 0.025;
      osc.connect(gain);
      gain.connect(audio.ctx.destination);
      osc.start();
      audio.droneGain = gain;
    }
    return audio.ctx;
  }

  function playSfx(type) {
    const actx = ensureAudio();
    if (!actx) return;
    const now = actx.currentTime;
    const osc = actx.createOscillator();
    const gain = actx.createGain();
    osc.connect(gain);
    gain.connect(actx.destination);

    if (type === "jump") {
      osc.type = "triangle";
      osc.frequency.setValueAtTime(190, now);
      osc.frequency.exponentialRampToValueAtTime(420, now + 0.12);
      gain.gain.setValueAtTime(0.06, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
      osc.start(now);
      osc.stop(now + 0.15);
    } else if (type === "interact") {
      osc.type = "square";
      osc.frequency.setValueAtTime(520, now);
      gain.gain.setValueAtTime(0.03, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
      osc.start(now);
      osc.stop(now + 0.08);
    } else if (type === "latch") {
      osc.type = "sine";
      osc.frequency.setValueAtTime(660, now);
      osc.frequency.setValueAtTime(880, now + 0.07);
      gain.gain.setValueAtTime(0.06, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
      osc.start(now);
      osc.stop(now + 0.26);
    } else if (type === "warning") {
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.setValueAtTime(180, now + 0.1);
      gain.gain.setValueAtTime(0.04, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
      osc.start(now);
      osc.stop(now + 0.25);
    } else if (type === "complete") {
      [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
        const o = actx.createOscillator();
        const g = actx.createGain();
        o.type = "triangle";
        o.frequency.value = freq;
        g.gain.setValueAtTime(0.06, now + i * 0.09);
        g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.09 + 0.35);
        o.connect(g);
        g.connect(actx.destination);
        o.start(now + i * 0.09);
        o.stop(now + i * 0.09 + 0.36);
      });
    }
  }

  // ---------------------------------------------------------------------------
  // Screen Navigation
  // ---------------------------------------------------------------------------
  function showScreen(target) {
    state.screen = target;

    for (const [name, el] of Object.entries(screens)) {
      el.classList.toggle("is-active", name === target);
    }

    const isPlaying = target === "playing" || target === "machine";
    hudMenuBtn.hidden = !isPlaying;
    hudFrictionBtn.hidden = !isPlaying;
    if (tempHud) tempHud.hidden = !isPlaying;
    if (circuitsHud) circuitsHud.hidden = !isPlaying;

    if (target === "playing") {
      const level = LEVELS[state.selectedLevel];
      phaseDisplay.textContent = level.name.toUpperCase();
      footerHint.innerHTML =
        "Exploring Basin &mdash; <kbd>A</kbd>/<kbd>D</kbd> walk &bull; <kbd>Space</kbd>/<kbd>W</kbd> jump &bull; <kbd>F</kbd> machine panel &bull; <kbd>E</kbd>/<kbd>Q</kbd> heat/cool &bull; <kbd>Esc</kbd> menu";
    } else if (target === "machine") {
      state.level1.openedPanelOnce = true;
      phaseDisplay.textContent = "MACHINE PANEL";
      footerHint.innerHTML =
        "G1217 Control Panel &mdash; Adjust thermal load or press <kbd>Esc</kbd> / <kbd>F</kbd> to close";
    } else if (target === "complete") {
      phaseDisplay.textContent = "COMPLETE";
      footerHint.textContent = "Circuit Synchronized — Choose Next Level, Restart, or Main Menu";
    } else if (target === "failure") {
      phaseDisplay.textContent = "FAILURE";
      footerHint.textContent = "Circuit Failure — Restart the level or return to Main Menu";
    } else {
      phaseDisplay.textContent = "PHASE 3: MENU";
      footerHint.textContent = "Main Menu — Choose a mode to begin exploring the geothermal basin";
    }
  }

  function startLevel(levelIndex) {
    state.selectedLevel = levelIndex;
    const level = LEVELS[levelIndex];
    state.player.x = level.spawnX;
    state.player.y = level.spawnY;
    state.player.vx = 0;
    state.player.vy = 0;
    state.player.facing = 1;
    state.player.grounded = false;
    state.player.animState = "idle";
    state.cameraX = level.startCamX;
    levelDisplay.textContent = level.code;

    // Reset machine & Level 1 progress cleanly
    state.machine.temp = 40;
    state.machine.targetTemp = 40;
    state.machine.bendAngle = -2;
    state.machine.bendPx = -8;
    state.machine.latches = { a: false, b: false, c: false };
    state.level1.reachedMachine = false;
    state.level1.latchADone = false;
    state.level1.latchBDone = false;
    state.level1.completed = false;
    state.level1.completeTimer = 0;
    state.level1.completeShown = false;
    state.level1.warnShown = false;

    // Reset Level 2 auxiliary machine & puzzle progress
    state.auxMachine.temp = 42;
    state.auxMachine.targetTemp = 42;
    state.auxMachine.latched = false;
    state.auxMachine.overheated = false;
    state.level2.completed = false;
    state.level2.completeTimer = 0;
    state.level2.completeShown = false;
    state.overheatTimer = 0;
    state.failed = false;
    state.eruption.pressure = 15;
    state.eruption.phase = "calm";
    state.eruption.activeTimer = 0;
    state.surfaceOverride = "auto";
    updateFrictionHudButton("normal");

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
    hudFrictionBtn.addEventListener("click", () => {
      cycleFrictionMode();
    });
    if (hudAudioBtn) {
      hudAudioBtn.addEventListener("click", () => {
        audio.enabled = !audio.enabled;
        hudAudioBtn.textContent = audio.enabled ? "Sound: On" : "Sound: Off";
        if (audio.droneGain) {
          audio.droneGain.gain.value = audio.enabled ? 0.025 : 0;
        }
        if (audio.enabled) playSfx("interact");
      });
    }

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

    // Machine control panel buttons
    document.getElementById("mp-btn-close").addEventListener("click", () => {
      showScreen("playing");
    });
    document.getElementById("mp-btn-heat").addEventListener("click", () => {
      state.machine.targetTemp = Math.min(100, state.machine.targetTemp + 15);
      triggerGeyserEruption();
    });
    document.getElementById("mp-btn-cool").addEventListener("click", () => {
      state.machine.targetTemp = Math.max(20, state.machine.targetTemp - 15);
      spawnSteam(state.machine.x + 34, state.machine.y - 170, 1.3);
      spawnSteam(state.machine.x + state.machine.w - 34, state.machine.y - 170, 1.3);
    });
    document.getElementById("mp-btn-emergency").addEventListener("click", () => {
      state.machine.targetTemp = 25;
      for (let i = 0; i < 12; i++) {
        spawnSteam(state.machine.x + 34, state.machine.y - 170, 1.8);
        spawnSteam(state.machine.x + state.machine.w - 34, state.machine.y - 170, 1.8);
      }
    });
    machineUI.slider.addEventListener("input", () => {
      state.machine.targetTemp = Number(machineUI.slider.value);
      machineUI.targetVal.textContent = machineUI.slider.value;
    });

    // Level complete screen buttons
    document.getElementById("btn-complete-next").addEventListener("click", () => {
      startLevel(Math.min(LEVELS.length - 1, state.selectedLevel + 1));
    });
    document.getElementById("btn-complete-restart").addEventListener("click", () => {
      startLevel(state.selectedLevel);
    });
    document.getElementById("btn-complete-menu").addEventListener("click", () => {
      showScreen("menu");
    });

    // Circuit failure screen buttons
    document.getElementById("btn-fail-restart").addEventListener("click", () => {
      startLevel(state.selectedLevel);
    });
    document.getElementById("btn-fail-menu").addEventListener("click", () => {
      showScreen("menu");
    });
  }

  function isPlayerNearAuxMachine() {
    if (state.selectedLevel !== 1) return false;
    const p = state.player;
    const m = state.auxMachine;
    const pCx = p.x + p.w * 0.5;
    const pCy = p.y + p.h * 0.5;
    return (
      pCx >= m.x - 46 &&
      pCx <= m.x + m.w + 46 &&
      pCy >= m.y - m.h - 40 &&
      pCy <= m.y + 20
    );
  }

  function isPlayerNearMachine() {
    const p = state.player;
    const m = state.machine;
    const pCx = p.x + p.w * 0.5;
    const pCy = p.y + p.h * 0.5;
    return (
      pCx >= m.x - 56 &&
      pCx <= m.x + m.w + 56 &&
      pCy >= m.y - m.h - 40 &&
      pCy <= m.y + 20
    );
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

    window.addEventListener("blur", () => {
      state.keys.left = false;
      state.keys.right = false;
      state.keys.jump = false;
    });

    window.addEventListener("keydown", (event) => {
      if (event.code === "Escape") {
        if (state.screen === "machine") {
          showScreen("playing");
        } else if (state.screen !== "menu") {
          showScreen("menu");
        }
        return;
      }
      if (event.code === "KeyF") {
        if (state.screen === "machine") {
          showScreen("playing");
        } else if (state.screen === "playing" && isPlayerNearMachine()) {
          showScreen("machine");
        }
        return;
      }
      if (event.code === "ArrowLeft" || event.code === "KeyA") {
        if (event.code === "ArrowLeft") event.preventDefault();
        state.keys.left = true;
      } else if (event.code === "ArrowRight" || event.code === "KeyD") {
        if (event.code === "ArrowRight") event.preventDefault();
        state.keys.right = true;
      } else if (
        (event.code === "Space" || event.code === "ArrowUp" || event.code === "KeyW") &&
        state.screen === "playing"
      ) {
        event.preventDefault();
        if (!state.keys.jump) {
          state.player.jumpBufferTimer = 0.12;
        }
        state.keys.jump = true;
      } else if (event.code === "KeyE" && state.screen === "playing") {
        if (isPlayerNearAuxMachine()) {
          state.auxMachine.targetTemp = Math.min(100, state.auxMachine.targetTemp + 12);
          spawnSteam(state.auxMachine.x + state.auxMachine.w * 0.5, state.auxMachine.y - 110, 1.1);
        } else {
          state.machine.targetTemp = Math.min(100, state.machine.targetTemp + 16);
          state.machine.ventCooldown = 0.25;
          triggerGeyserEruption();
        }
      } else if (event.code === "KeyQ" && state.screen === "playing") {
        if (isPlayerNearAuxMachine()) {
          state.auxMachine.targetTemp = Math.max(20, state.auxMachine.targetTemp - 12);
          spawnSteam(state.auxMachine.x + state.auxMachine.w * 0.5, state.auxMachine.y - 110, 1.1);
        } else {
          state.machine.targetTemp = Math.max(20, state.machine.targetTemp - 18);
          spawnSteam(state.machine.x + 34, state.machine.y - 165, 1.3);
          spawnSteam(state.machine.x + state.machine.w - 34, state.machine.y - 165, 1.3);
        }
      } else if (event.code === "KeyG") {
        state.showGrid = !state.showGrid;
        const gridToggle = document.getElementById("setting-grid");
        if (gridToggle) gridToggle.checked = state.showGrid;
      } else if (event.code === "KeyT" && state.screen === "playing") {
        cycleFrictionMode();
      }
    });

    window.addEventListener("keyup", (event) => {
      if (event.code === "ArrowLeft" || event.code === "KeyA") {
        state.keys.left = false;
      } else if (event.code === "ArrowRight" || event.code === "KeyD") {
        state.keys.right = false;
      } else if (event.code === "Space" || event.code === "ArrowUp" || event.code === "KeyW") {
        state.keys.jump = false;
      }
    });

    canvas.addEventListener("pointerdown", (event) => {
      if (state.screen === "playing") {
        const rect = canvas.getBoundingClientRect();
        const worldX = ((event.clientX - rect.left) / rect.width) * CONFIG.virtualWidth + state.cameraX;
        const worldY = ((event.clientY - rect.top) / rect.height) * CONFIG.virtualHeight;
        const m = state.machine;
        const clickedMachine =
          worldX >= m.x && worldX <= m.x + m.w && worldY >= m.y - m.h && worldY <= m.y;

        if (clickedMachine) {
          showScreen("machine");
        } else {
          triggerGeyserEruption();
        }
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
    updateMachine(dt);
    updateEruptionSystem(dt);

    const maxCamX = CONFIG.worldWidth - CONFIG.virtualWidth;
    if (state.screen === "playing") {
      updatePlayer(dt);
      const targetCamX = state.player.x + state.player.w * 0.5 - CONFIG.virtualWidth * 0.5;
      const clampedTarget = Math.max(0, Math.min(maxCamX, targetCamX));
      state.cameraX += (clampedTarget - state.cameraX) * Math.min(1, dt * 6);
    } else {
      // Gentle cinematic pan while browsing menu screens
      state.cameraX = maxCamX * (0.5 + 0.38 * Math.sin(state.elapsed * 0.14));
      state.player.animTime += dt;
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

    // Update embers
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
    const isLevel2 = state.selectedLevel === 1;
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    if (isLevel2) {
      // Advanced volcanic crimson-violet dusk sky for Level 2
      grad.addColorStop(0, "#1a1124");
      grad.addColorStop(0.55, "#2f1b38");
      grad.addColorStop(0.85, "#612c2e");
      grad.addColorStop(1, "#331618");
    } else {
      grad.addColorStop(0, colors.skyTop);
      grad.addColorStop(0.55, colors.skyMid);
      grad.addColorStop(0.85, colors.skyHorizon);
      grad.addColorStop(1, "#2a1f24");
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    const sunX = 920 - state.cameraX * 0.08;
    const sunY = 230;
    const halo = ctx.createRadialGradient(sunX, sunY, 16, sunX, sunY, 260);
    halo.addColorStop(0, isLevel2 ? "rgba(255, 130, 82, 0.58)" : "rgba(255, 209, 122, 0.55)");
    halo.addColorStop(0.35, isLevel2 ? "rgba(255, 95, 69, 0.3)" : colors.sunGlow);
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

    // Update embers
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

  function showToast(text, color = "#38e58c", duration = 2.6) {
    state.toast.text = text;
    state.toast.color = color;
    state.toast.timer = duration;
    if (color === "#ff5f45") playSfx("warning");
    else if (text.includes("COMPLETE") || text.includes("SYNCHRONIZED")) playSfx("complete");
    else if (text.includes("ACTIVATED")) playSfx("latch");
  }

  function cycleFrictionMode() {
    state.surfaceOverride =
      state.surfaceOverride === "auto"
        ? "zero"
        : state.surfaceOverride === "zero"
        ? "high"
        : "auto";
    const label =
      state.surfaceOverride === "zero"
        ? "❄ ZERO FRICTION MODE"
        : state.surfaceOverride === "high"
        ? "▲ HIGH FRICTION MODE"
        : "AUTO SURFACE ZONES";
    showToast(label, state.surfaceOverride === "zero" ? "#6fe3e8" : "#f5c976", 1.8);
    updateFrictionHudButton(
      isPlayerInZeroFriction() ? "zero" : isPlayerInHighFriction() ? "high" : "normal"
    );
  }

  function updateFrictionHudButton(mode) {
    if (!hudFrictionBtn) return;
    if (state.surfaceOverride === "auto") {
      hudFrictionBtn.textContent =
        mode === "zero"
          ? "Surface: Zero (Auto)"
          : mode === "high"
          ? "Surface: High (Auto)"
          : "Surface: Auto";
    } else if (state.surfaceOverride === "zero") {
      hudFrictionBtn.textContent = "Surface: Zero";
    } else {
      hudFrictionBtn.textContent = "Surface: High";
    }
  }

  function isPlayerInHighFriction() {
    if (state.surfaceOverride === "high") return true;
    if (state.surfaceOverride === "zero") return false;
    const p = state.player;
    const z = state.highFrictionZone;
    const pCx = p.x + p.w * 0.5;
    const pCy = p.y + p.h * 0.5;
    return pCx >= z.x && pCx <= z.x + z.w && pCy >= z.y && pCy <= z.y + z.h;
  }

  function isPlayerInZeroFriction() {
    if (state.surfaceOverride === "zero") return true;
    if (state.surfaceOverride === "high") return false;
    const p = state.player;
    const z = state.zeroFrictionZone;
    const pCx = p.x + p.w * 0.5;
    const pCy = p.y + p.h * 0.5;
    return pCx >= z.x && pCx <= z.x + z.w && pCy >= z.y && pCy <= z.y + z.h;
  }

  function drawZeroFrictionZone() {
    const z = state.zeroFrictionZone;
    const active = isPlayerInZeroFriction();
    ctx.save();

    ctx.fillStyle = active ? "rgba(111, 227, 232, 0.16)" : "rgba(111, 227, 232, 0.06)";
    ctx.fillRect(z.x, z.y, z.w, z.h);

    ctx.strokeStyle = active ? "#6fe3e8" : "rgba(111, 227, 232, 0.45)";
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 6]);
    ctx.strokeRect(z.x, z.y, z.w, z.h);
    ctx.setLineDash([]);

    // Sleek icy slick surface bar
    ctx.fillStyle = "#6fe3e8";
    ctx.fillRect(z.x + 6, z.y + z.h - 4, z.w - 12, 4);

    ctx.fillStyle = active ? "#6fe3e8" : "rgba(111, 227, 232, 0.72)";
    ctx.font = "700 11px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
    ctx.textAlign = "center";
    ctx.fillText("ZERO FRICTION CHAMBER", z.x + z.w * 0.5, z.y + 18);
    ctx.restore();
  }

  function drawHighFrictionZone() {
    const z = state.highFrictionZone;
    const active = isPlayerInHighFriction();
    ctx.save();

    // Textured amber chamber backdrop
    ctx.fillStyle = active ? "rgba(224, 159, 62, 0.14)" : "rgba(224, 159, 62, 0.06)";
    ctx.fillRect(z.x, z.y, z.w, z.h);

    ctx.strokeStyle = active ? "#f5c976" : "rgba(224, 159, 62, 0.45)";
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 6]);
    ctx.strokeRect(z.x, z.y, z.w, z.h);
    ctx.setLineDash([]);

    // Abrasive floor tread bars
    ctx.fillStyle = "#e09f3e";
    for (let tx = z.x + 8; tx < z.x + z.w - 10; tx += 22) {
      ctx.fillRect(tx, z.y + z.h - 4, 12, 4);
    }

    ctx.fillStyle = active ? "#f5c976" : "rgba(245, 201, 118, 0.72)";
    ctx.font = "700 11px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
    ctx.textAlign = "center";
    ctx.fillText("HIGH FRICTION CHAMBER", z.x + z.w * 0.5, z.y + 18);
    ctx.restore();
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

      // Smooth screen-edge flash when entering/switching friction zones
      if (state.frictionFlash > 0 && state.lastFrictionState !== "normal") {
        const isZero = state.lastFrictionState === "zero";
        ctx.save();
        ctx.strokeStyle = isZero
          ? `rgba(111, 227, 232, ${state.frictionFlash.toFixed(3)})`
          : `rgba(245, 201, 118, ${state.frictionFlash.toFixed(3)})`;
        ctx.lineWidth = 14;
        ctx.strokeRect(0, 0, CONFIG.virtualWidth, CONFIG.virtualHeight);
        ctx.restore();
      }

      // Clear HIGH FRICTION / ZERO FRICTION indicator badge
      if (isPlayerInHighFriction() || isPlayerInZeroFriction()) {
        const isZero = isPlayerInZeroFriction();
        const bx = CONFIG.virtualWidth - 208;
        const by = 18;
        ctx.fillStyle = isZero ? "rgba(10, 24, 30, 0.92)" : "rgba(26, 20, 12, 0.92)";
        ctx.strokeStyle = isZero ? "#6fe3e8" : "#f5c976";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(bx, by, 188, 34, 8);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = isZero ? "#6fe3e8" : "#f5c976";
        ctx.font = "700 12px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
        ctx.textAlign = "center";
        ctx.fillText(isZero ? "❄ ZERO FRICTION [T]" : "▲ HIGH FRICTION [T]", bx + 94, by + 21);
        ctx.textAlign = "left";
      }

      // Level 1 beginner objective checklist
      if (state.selectedLevel === 0) {
        const l1 = state.level1;
        const bx = 20;
        const by = 46;
        ctx.fillStyle = "rgba(12, 22, 31, 0.82)";
        ctx.strokeStyle = l1.completed ? "#38e58c" : "rgba(224, 159, 62, 0.55)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(bx, by, 286, 102, 10);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = l1.completed ? "#38e58c" : "#f5c976";
        ctx.font = "700 12px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
        const doneCount =
          (l1.reachedMachine ? 1 : 0) + (l1.latchADone ? 1 : 0) + (l1.latchBDone ? 1 : 0);
        ctx.fillText(
          l1.completed ? "LEVEL 1 COMPLETE! (3/3)" : `LEVEL 1 OBJECTIVES (${doneCount}/3)`,
          bx + 12,
          by + 22
        );

        // Progress bar
        ctx.fillStyle = "rgba(30, 44, 56, 0.9)";
        ctx.fillRect(bx + 12, by + 28, 262, 5);
        ctx.fillStyle = l1.completed ? "#38e58c" : "#e09f3e";
        ctx.fillRect(bx + 12, by + 28, (262 * doneCount) / 3, 5);

        const items = [
          { done: l1.reachedMachine, text: "Reach G1217 Machine (Walk right)" },
          { done: l1.latchADone, text: "Activate Latch A: VALVE (≥45°C)" },
          { done: l1.latchBDone, text: "Activate Latch B: RELAY (65–84°C)" },
        ];
        ctx.font = "500 12px 'Segoe UI', system-ui, sans-serif";
        items.forEach((item, i) => {
          const iy = by + 50 + i * 20;
          ctx.fillStyle = item.done ? "#38e58c" : "#98aec0";
          ctx.fillText(`${item.done ? "✓" : "○"} ${item.text}`, bx + 12, iy);
        });

        // Guided Level 1 Tutorial Banner (bottom-center)
        if (!l1.completed) {
          let tipTitle = "TUTORIAL 1/4 • MOVEMENT";
          let tipText = "Use A / D (← / →) to walk and Space / ↑ to jump across platforms.";
          if (l1.latchADone) {
            tipTitle = "TUTORIAL 4/4 • LATCH ACTIVATED";
            tipText = "Latch A (VALVE) is ON at ≥45°C! Heat gently to 65–84°C for Latch B.";
          } else if (l1.openedPanelOnce || l1.reachedMachine) {
            tipTitle = "TUTORIAL 3/4 • THERMAL BENDING";
            tipText = "Press E or use the panel to heat the strip—watch brass & steel bend up to Latch A (45°C).";
          } else if (l1.movedOnce || l1.jumpedOnce) {
            tipTitle = "TUTORIAL 2/4 • MACHINE INTERACTION";
            tipText = "Walk right to the G1217 bimetallic machine and press [F] or click it.";
          }

          const tw = 690;
          const th = 56;
          const tx = (CONFIG.virtualWidth - tw) * 0.5;
          const ty = CONFIG.virtualHeight - 76;

          ctx.fillStyle = "rgba(12, 22, 31, 0.9)";
          ctx.strokeStyle = l1.latchADone ? "#38e58c" : "#e09f3e";
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.roundRect(tx, ty, tw, th, 10);
          ctx.fill();
          ctx.stroke();

          ctx.textAlign = "center";
          ctx.fillStyle = l1.latchADone ? "#38e58c" : "#f5c976";
          ctx.font = "700 11px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
          ctx.fillText(tipTitle, CONFIG.virtualWidth * 0.5, ty + 20);

          ctx.fillStyle = "#e6eef5";
          ctx.font = "500 13px 'Segoe UI', system-ui, sans-serif";
          ctx.fillText(tipText, CONFIG.virtualWidth * 0.5, ty + 40);
          ctx.textAlign = "left";
        }
      }

      // Level 2 combined challenge checklist
      if (state.selectedLevel === 1) {
        const g1Ok = state.machine.latches.a && state.machine.latches.b && !state.machine.latches.c;
        const g2Ok = state.auxMachine.latched;
        const doneCount = (g1Ok ? 1 : 0) + (g2Ok ? 1 : 0);
        const bx = 20;
        const by = 46;

        ctx.fillStyle = "rgba(18, 12, 24, 0.85)";
        ctx.strokeStyle = state.level2.completed ? "#38e58c" : "rgba(255, 130, 82, 0.65)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(bx, by, 300, 102, 10);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = state.level2.completed ? "#38e58c" : "#ff9b70";
        ctx.font = "700 12px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
        ctx.fillText(
          state.level2.completed
            ? "LEVEL 2 COMPLETE! (2/2)"
            : `LEVEL 2: THERMAL RIFT (${doneCount}/2)`,
          bx + 12,
          by + 22
        );

        ctx.fillStyle = "rgba(30, 44, 56, 0.9)";
        ctx.fillRect(bx + 12, by + 28, 276, 5);
        ctx.fillStyle = state.level2.completed ? "#38e58c" : "#ff8c3a";
        ctx.fillRect(bx + 12, by + 28, (276 * doneCount) / 2, 5);

        ctx.font = "500 12px 'Segoe UI', system-ui, sans-serif";
        ctx.fillStyle = g1Ok ? "#38e58c" : "#c8d6e3";
        ctx.fillText(`${g1Ok ? "✓" : "○"} Sync G1217: A+B active (<85°C)`, bx + 12, by + 52);
        ctx.fillStyle = g2Ok ? "#38e58c" : "#c8d6e3";
        ctx.fillText(`${g2Ok ? "✓" : "○"} Sync G1218: Ridge unit (60–79°C)`, bx + 12, by + 72);
        ctx.fillStyle = "#98aec0";
        ctx.fillText("• Time vents & use friction zones [T]", bx + 12, by + 91);
      }

      // Geyser Eruption Pressure Meter (bottom-left)
      const er = state.eruption;
      const pmX = 20;
      const pmY = CONFIG.virtualHeight - 58;
      const pmColor =
        er.phase === "erupting" ? "#ff5f45" : er.phase === "warning" ? "#f5c976" : "#6fe3e8";
      ctx.fillStyle = "rgba(12, 22, 31, 0.88)";
      ctx.strokeStyle = pmColor;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(pmX, pmY, 220, 42, 8);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = pmColor;
      ctx.font = "700 10px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
      ctx.fillText(
        er.phase === "erupting"
          ? `ERUPTING • ${Math.round(er.pressure)}%`
          : er.phase === "warning"
          ? `⚠ WARNING • ${Math.round(er.pressure)}%`
          : `GEYSER PRESSURE • ${Math.round(er.pressure)}%`,
        pmX + 10,
        pmY + 16
      );

      ctx.fillStyle = "rgba(30, 44, 56, 0.95)";
      ctx.fillRect(pmX + 10, pmY + 24, 200, 8);
      ctx.fillStyle = pmColor;
      ctx.fillRect(pmX + 10, pmY + 24, 200 * (er.pressure / 100), 8);

      // Floating activation / warning toast notification
      if (state.toast.timer > 0) {
        const alpha = Math.min(1, state.toast.timer * 2);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = "rgba(12, 22, 31, 0.92)";
        ctx.strokeStyle = state.toast.color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(CONFIG.virtualWidth * 0.5 - 230, 22, 460, 40, 10);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = state.toast.color;
        ctx.font = "700 13px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
        ctx.textAlign = "center";
        ctx.fillText(state.toast.text, CONFIG.virtualWidth * 0.5, 47);
        ctx.restore();
      }
    }
  }

  // ---------------------------------------------------------------------------
  // Player Physics & Animation
  // ---------------------------------------------------------------------------
  function getSolidObstacles() {
    const solids = [];
    // Geyser chimneys (solid base + walkable top rim)
    for (const v of WORLD.vents) {
      const w = 44 * v.size;
      const h = 24 * v.size;
      solids.push({ x: v.x - w * 0.5, y: v.y - h, w, h });
    }
    // Obsidian crystal spires (solid rock obstacles)
    for (const sp of WORLD.spires) {
      const w = sp.w * 0.62;
      const h = sp.h * 0.72;
      solids.push({ x: sp.x - w * 0.5, y: sp.y - h, w, h });
    }
    return solids;
  }

  function rectsOverlap(ax, ay, aw, ah, bx, by, bw, bh) {
    return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
  }

  function updatePlayer(dt) {
    const p = state.player;
    const moveSpeed = Math.max(220, state.cameraSpeed * 0.85);
    const gravity = 1480;
    const jumpVelocity = -610;
    const groundY = 602;
    const solids = getSolidObstacles();
    const inHighFriction = isPlayerInHighFriction();
    const inZeroFriction = isPlayerInZeroFriction();
    const currentFriction = inZeroFriction ? "zero" : inHighFriction ? "high" : "normal";

    // Visual transition flash when friction state changes
    if (currentFriction !== state.lastFrictionState) {
      state.lastFrictionState = currentFriction;
      state.frictionFlash = currentFriction === "normal" ? 0 : 0.45;
      updateFrictionHudButton(currentFriction);
    }
    state.frictionFlash = Math.max(0, state.frictionFlash - dt * 1.4);

    // Horizontal movement: distinct feel for Normal, High Friction, and Zero Friction
    let moveDir = 0;
    if (state.keys.left) moveDir -= 1;
    if (state.keys.right) moveDir += 1;

    if (inZeroFriction) {
      // Smooth low acceleration & continuous sliding after key release
      const maxSlideSpeed = moveSpeed * 1.18;
      if (moveDir !== 0) {
        p.vx = Math.max(-maxSlideSpeed, Math.min(maxSlideSpeed, p.vx + moveDir * 480 * dt));
        p.facing = moveDir;
        state.level1.movedOnce = true;
      } else {
        p.vx *= Math.pow(0.82, dt);
        if (Math.abs(p.vx) < 2) p.vx = 0;
      }
    } else if (inHighFriction) {
      if (moveDir !== 0) {
        p.vx = moveDir * (moveSpeed * 0.72);
        p.facing = moveDir;
        state.level1.movedOnce = true;
        if (p.grounded && Math.random() < 0.25) {
          spawnSteam(p.x + p.w * 0.5, p.y + p.h, 0.28);
        }
      } else {
        p.vx *= Math.pow(0.000001, dt);
        if (Math.abs(p.vx) < 4) p.vx = 0;
      }
    } else {
      if (moveDir !== 0) {
        p.vx = moveDir * moveSpeed;
        p.facing = moveDir;
        state.level1.movedOnce = true;
      } else {
        p.vx *= Math.pow(0.0005, dt);
        if (Math.abs(p.vx) < 4) p.vx = 0;
      }
    }

    // Coyote time & jump buffer timers
    if (p.grounded) {
      p.coyoteTimer = 0.1;
    } else {
      p.coyoteTimer = Math.max(0, p.coyoteTimer - dt);
    }
    p.jumpBufferTimer = Math.max(0, p.jumpBufferTimer - dt);

    // Trigger jump immediately when buffered and within coyote window
    if (p.jumpBufferTimer > 0 && p.coyoteTimer > 0) {
      p.vy = jumpVelocity;
      p.grounded = false;
      p.coyoteTimer = 0;
      p.jumpBufferTimer = 0;
      state.level1.jumpedOnce = true;
      playSfx("jump");
      spawnSteam(p.x + p.w * 0.5, p.y + p.h, 0.55);
    }

    // Variable jump height when jump key is released early
    if (!state.keys.jump && p.vy < -220) {
      p.vy *= 0.88;
    }

    // Gravity
    p.vy = Math.min(920, p.vy + gravity * dt);

    // --- Step 1: Horizontal move & solid obstacle resolution ---
    p.x += p.vx * dt;
    p.x = Math.max(12, Math.min(CONFIG.worldWidth - p.w - 12, p.x));

    for (const s of solids) {
      if (rectsOverlap(p.x, p.y, p.w, p.h, s.x, s.y, s.w, s.h)) {
        if (p.vx > 0) {
          p.x = s.x - p.w;
        } else if (p.vx < 0) {
          p.x = s.x + s.w;
        }
        p.vx = 0;
      }
    }

    // --- Step 2: Vertical move & platform / obstacle / floor resolution ---
    const prevBottom = p.y + p.h;
    const prevTop = p.y;
    p.y += p.vy * dt;

    // Prevent leaving top of playable area
    if (p.y < 12) {
      p.y = 12;
      if (p.vy < 0) p.vy = 0;
    }

    p.wasGrounded = p.grounded;
    p.grounded = false;
    const nextBottom = p.y + p.h;

    // One-way platforms (prevent falling through from above)
    if (p.vy >= 0) {
      for (const plat of WORLD.platforms) {
        const overlapsX = p.x + p.w > plat.x + 4 && p.x < plat.x + plat.w - 4;
        if (overlapsX && prevBottom <= plat.y + 10 && nextBottom >= plat.y) {
          p.y = plat.y - p.h;
          p.vy = 0;
          p.grounded = true;
          break;
        }
      }
    }

    // Solid obstacle top/bottom collision
    for (const s of solids) {
      if (rectsOverlap(p.x, p.y, p.w, p.h, s.x, s.y, s.w, s.h)) {
        if (p.vy >= 0 && prevBottom <= s.y + 14) {
          p.y = s.y - p.h;
          p.vy = 0;
          p.grounded = true;
        } else if (p.vy < 0 && prevTop >= s.y + s.h - 14) {
          p.y = s.y + s.h;
          p.vy = 0;
        }
      }
    }

    // Basin floor clamp
    if (!p.grounded && p.y + p.h >= groundY) {
      p.y = groundY - p.h;
      p.vy = 0;
      p.grounded = true;
    }

    // Active geyser steam columns temporarily block selected pathways
    if (state.eruption.phase === "erupting") {
      for (const idx of state.eruption.blockingVentIndices) {
        const v = WORLD.vents[idx];
        const inColX = p.x + p.w > v.x - 26 && p.x < v.x + 26;
        const inColY = p.y + p.h > 260 && p.y < v.y - 12;
        if (inColX && inColY) {
          const pushDir = p.x + p.w * 0.5 < v.x ? -1 : 1;
          p.x = v.x + pushDir * (26 + p.w * 0.5);
          p.vx = pushDir * 240;
          p.vy = Math.min(p.vy, -120);
        }
      }
    }

    // Landing feedback puff
    if (p.grounded && !p.wasGrounded) {
      spawnSteam(p.x + p.w * 0.5, p.y + p.h, 0.4);
    }

    // Animation state selection
    if (!p.grounded) {
      p.animState = p.vy < 0 ? "jump" : "fall";
    } else if (Math.abs(p.vx) > 20) {
      p.animState = "walk";
    } else {
      p.animState = "idle";
    }

    p.animTime += dt;
  }

  function drawPlayer() {
    const p = state.player;
    const t = p.animTime;
    const cx = p.x + p.w * 0.5;
    const footY = p.y + p.h;

    // Contact shadow on ground/platform
    if (p.grounded) {
      ctx.fillStyle = "rgba(0, 0, 0, 0.35)";
      ctx.beginPath();
      ctx.ellipse(cx, footY + 2, 18, 5, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.save();
    ctx.translate(cx, p.y + 30);
    ctx.scale(p.facing, 1);

    // Pose offsets per animation state
    let bob = 0;
    let legSwing = 0;
    let armSwing = 0;
    let tilt = 0;

    if (p.animState === "idle") {
      bob = Math.sin(t * 2.6) * 2;
      armSwing = Math.sin(t * 2.6) * 0.08;
    } else if (p.animState === "walk") {
      bob = Math.abs(Math.sin(t * 9.5)) * -3.5;
      legSwing = Math.sin(t * 9.5) * 0.55;
      armSwing = -Math.sin(t * 9.5) * 0.45;
      tilt = 0.06;
    } else if (p.animState === "jump") {
      bob = -2;
      legSwing = 0.32;
      armSwing = -0.85;
      tilt = -0.05;
    } else if (p.animState === "fall") {
      bob = 1;
      legSwing = -0.25;
      armSwing = -1.15;
      tilt = 0.08;
    }

    ctx.translate(0, bob);
    ctx.rotate(tilt);

    // Pressurized thermal backpack & safety valve
    ctx.fillStyle = "#5c6f7e";
    ctx.strokeStyle = "#e09f3e";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-20, -10, 12, 24, 4);
    ctx.fill();
    ctx.stroke();
    // Glowing pressure gauge dot
    ctx.fillStyle = "#6fe3e8";
    ctx.beginPath();
    ctx.arc(-14, -2, 2.6, 0, Math.PI * 2);
    ctx.fill();

    // Back leg + insulated boot
    ctx.save();
    ctx.translate(-3, 12);
    ctx.rotate(-legSwing);
    ctx.fillStyle = "#b8c7d4";
    ctx.beginPath();
    ctx.roundRect(-5, 0, 10, 14, 3);
    ctx.fill();
    ctx.fillStyle = "#2b3742";
    ctx.beginPath();
    ctx.roundRect(-6, 12, 14, 8, 3);
    ctx.fill();
    ctx.fillStyle = "#e09f3e";
    ctx.fillRect(4, 15, 4, 4);
    ctx.restore();

    // Back arm
    ctx.save();
    ctx.translate(2, -4);
    ctx.rotate(-armSwing);
    ctx.fillStyle = "#c9d6e0";
    ctx.beginPath();
    ctx.roundRect(-4, 0, 8, 16, 4);
    ctx.fill();
    ctx.fillStyle = "#e09f3e";
    ctx.beginPath();
    ctx.arc(0, 16, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Heat-resistant suit torso
    ctx.fillStyle = "#e8eef2";
    ctx.strokeStyle = "#3a4c5c";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-11, -10, 22, 24, 7);
    ctx.fill();
    ctx.stroke();

    // Safety harness & chest beacon
    ctx.fillStyle = "#e09f3e";
    ctx.fillRect(-10, 1, 20, 4);
    ctx.fillStyle = "#6fe3e8";
    ctx.beginPath();
    ctx.arc(3, -3, 3, 0, Math.PI * 2);
    ctx.fill();

    // Front leg + insulated boot
    ctx.save();
    ctx.translate(4, 12);
    ctx.rotate(legSwing);
    ctx.fillStyle = "#dce6ee";
    ctx.beginPath();
    ctx.roundRect(-5, 0, 10, 14, 3);
    ctx.fill();
    ctx.fillStyle = "#232e38";
    ctx.beginPath();
    ctx.roundRect(-6, 12, 14, 8, 3);
    ctx.fill();
    ctx.fillStyle = "#f4c97a";
    ctx.fillRect(4, 15, 4, 4);
    ctx.restore();

    // Front arm
    ctx.save();
    ctx.translate(-2, -3);
    ctx.rotate(armSwing);
    ctx.fillStyle = "#e8eef2";
    ctx.beginPath();
    ctx.roundRect(-4, 0, 8, 16, 4);
    ctx.fill();
    ctx.fillStyle = "#f4c97a";
    ctx.beginPath();
    ctx.arc(0, 16, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Domed geothermal helmet
    ctx.fillStyle = "#f0f4f7";
    ctx.strokeStyle = "#e09f3e";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, -19, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Glowing cyan thermal visor
    ctx.fillStyle = "#173c4d";
    ctx.beginPath();
    ctx.roundRect(-1, -24, 13, 9, 4);
    ctx.fill();
    ctx.fillStyle = "#6fe3e8";
    ctx.beginPath();
    ctx.roundRect(1, -22, 9, 4, 2);
    ctx.fill();

    // Helmet headlamp
    ctx.fillStyle = "#ffd166";
    ctx.beginPath();
    ctx.arc(7, -30, 3, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  // ---------------------------------------------------------------------------
  // Geyser Eruption Pressure System (Phase 20)
  // ---------------------------------------------------------------------------
  function updateEruptionSystem(dt) {
    const er = state.eruption;
    if (er.phase === "erupting") {
      er.activeTimer -= dt;
      er.pressure = Math.max(0, (er.activeTimer / 2.6) * 100);
      // Blast tall steam columns from blocking vents
      for (const idx of er.blockingVentIndices) {
        const v = WORLD.vents[idx];
        if (Math.random() < 0.75 * state.steamDensity) {
          spawnSteam(v.x, v.y - 24, 1.9);
        }
      }
      if (er.activeTimer <= 0) {
        er.phase = "calm";
        er.pressure = 0;
      }
    } else {
      er.pressure = Math.min(100, er.pressure + dt * 12.5);
      if (er.pressure >= 100) {
        er.phase = "erupting";
        er.activeTimer = 2.6;
        state.steamPulse = 1;
        if (state.screen === "playing") {
          showToast("▲ GEYSER ERUPTING — Steam blocking pathways!", "#ff5f45", 2.2);
        }
      } else if (er.pressure >= 72) {
        if (er.phase !== "warning" && state.screen === "playing") {
          showToast("⚠ PRESSURE HIGH — Eruption imminent!", "#f5c976", 1.8);
        }
        er.phase = "warning";
      } else {
        er.phase = "calm";
      }
    }
  }

  function drawEruptionColumns() {
    const er = state.eruption;
    if (er.phase === "calm") return;

    ctx.save();
    for (const idx of er.blockingVentIndices) {
      const v = WORLD.vents[idx];
      if (er.phase === "warning") {
        // Pulsing amber warning marker above upcoming eruption vent
        const pulse = 0.5 + 0.5 * Math.sin(state.elapsed * 12);
        ctx.strokeStyle = `rgba(245, 201, 118, ${(0.45 + pulse * 0.45).toFixed(3)})`;
        ctx.lineWidth = 2.5;
        ctx.setLineDash([6, 6]);
        ctx.beginPath();
        ctx.moveTo(v.x - 24, v.y - 28);
        ctx.lineTo(v.x - 24, 270);
        ctx.moveTo(v.x + 24, v.y - 28);
        ctx.lineTo(v.x + 24, 270);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = "#f5c976";
        ctx.font = "700 12px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
        ctx.textAlign = "center";
        ctx.fillText("⚠ STEAM", v.x, v.y - 44);
      } else if (er.phase === "erupting") {
        // Tall pressurized steam column temporarily blocking pathway
        const colGrad = ctx.createLinearGradient(v.x, v.y - 20, v.x, 260);
        colGrad.addColorStop(0, "rgba(210, 248, 252, 0.72)");
        colGrad.addColorStop(0.65, "rgba(111, 227, 232, 0.42)");
        colGrad.addColorStop(1, "rgba(111, 227, 232, 0.05)");
        ctx.fillStyle = colGrad;
        ctx.fillRect(v.x - 26, 260, 52, v.y - 280);
      }
    }
    ctx.restore();
  }

  // ---------------------------------------------------------------------------
  // Vent-Steam Bimetallic Machine (Phase 7)
  // ---------------------------------------------------------------------------
  function updateMachine(dt) {
    const m = state.machine;
    // Gentle natural thermal drift toward ambient equilibrium when idle
    const ambient = 50 + Math.sin(state.elapsed * 0.45) * 14;
    m.targetTemp += (ambient - m.targetTemp) * dt * 0.08;
    m.temp += (m.targetTemp - m.temp) * Math.min(1, dt * 2.8);

    // Thermal bending mechanics: temperature -> smooth deflection angle & curve
    const tempNorm = Math.max(0, Math.min(1, (m.temp - 20) / 80));
    const targetAngle = -12 + tempNorm * 40; // -12° (cool) to +28° (hot)
    const targetBendPx = (tempNorm - 0.35) * 68;
    m.bendAngle += (targetAngle - m.bendAngle) * Math.min(1, dt * 5.2);
    m.bendPx += (targetBendPx - m.bendPx) * Math.min(1, dt * 5.2);

    // Circuit latch activation requires BOTH temperature threshold AND strip bending angle
    m.latches.a = m.temp >= 45 && m.bendAngle >= 0.5;   // Steam Valve
    m.latches.b = m.temp >= 65 && m.bendAngle >= 10.5;  // Pressure Relay
    m.latches.c = m.temp >= 85 && m.bendAngle >= 20.5;  // Thermal Cutoff (warning)

    // Track Level 1 objectives & visual feedback toasts
    if (state.toast.timer > 0) {
      state.toast.timer = Math.max(0, state.toast.timer - dt);
    }

    if (state.selectedLevel === 0) {
      const l1 = state.level1;
      if (isPlayerNearMachine()) l1.reachedMachine = true;
      if (m.latches.a && !l1.latchADone) {
        l1.latchADone = true;
        showToast("✓ LATCH A ACTIVATED — Steam Valve Online", "#38e58c", 2.8);
      }
      if (m.latches.b && !m.latches.c && !l1.latchBDone) {
        l1.latchBDone = true;
        showToast("✓ LATCH B ACTIVATED — Pressure Relay Online", "#38e58c", 2.8);
      }
      if (m.latches.c && !l1.warnShown) {
        l1.warnShown = true;
        showToast("⚠ OVERHEAT WARNING — Cool below 85°C!", "#ff5f45", 2.8);
      } else if (!m.latches.c) {
        l1.warnShown = false;
      }

      // Complete Level 1 only when all required latches are activated correctly
      if (!l1.completed && l1.latchADone && l1.latchBDone && !m.latches.c) {
        l1.completed = true;
        l1.completeTimer = 0.9;
        showToast("★ CIRCUIT SYNCHRONIZED — Level 1 Complete!", "#38e58c", 3.5);
        for (let i = 0; i < 20; i++) {
          spawnSteam(m.x + 34, m.y - 170, 1.7);
          spawnSteam(m.x + m.w - 34, m.y - 170, 1.7);
        }
      }

      if (l1.completed && !l1.completeShown) {
        l1.completeTimer -= dt;
        if (l1.completeTimer <= 0) {
          l1.completeShown = true;
          showScreen("complete");
        }
      }
    }

    m.valveAngle += dt * (0.4 + (m.temp / 100) * 2.4);

    // Interactive thermal state for Level 2's auxiliary G1218 machine
    if (state.selectedLevel === 1) {
      const am = state.auxMachine;
      am.temp += (am.targetTemp - am.temp) * Math.min(1, dt * 2.8);
      am.overheated = am.temp >= 80;
      am.latched = am.temp >= 60 && !am.overheated;

      if (Math.random() < (am.overheated ? 0.35 : 0.1) * state.steamDensity) {
        spawnSteam(am.x + am.w * 0.5, am.y - 108, am.overheated ? 1.3 : 0.75);
      }

      const g1Ok = m.latches.a && m.latches.b && !m.latches.c;
      const g2Ok = am.latched;
      if (!state.level2.completed && g1Ok && g2Ok) {
        state.level2.completed = true;
        state.level2.completeTimer = 0.9;
        showToast("★ DUAL CIRCUIT SYNCHRONIZED — Level 2 Complete!", "#38e58c", 3.5);
        for (let i = 0; i < 16; i++) {
          spawnSteam(am.x + am.w * 0.5, am.y - 110, 1.5);
        }
      }
      if (state.level2.completed && !state.level2.completeShown) {
        state.level2.completeTimer -= dt;
        if (state.level2.completeTimer <= 0) {
          state.level2.completeShown = true;
          showScreen("complete");
        }
      }
    }

    // Lose condition: sustained thermal overload for 4 seconds triggers CIRCUIT FAILURE
    if (state.screen === "playing" || state.screen === "machine") {
      const anyOverheat =
        m.latches.c || (state.selectedLevel === 1 && state.auxMachine.overheated);
      if (anyOverheat && !state.failed && !state.level1.completed && !state.level2.completed) {
        state.overheatTimer += dt;
        if (state.overheatTimer >= 4.0) {
          state.failed = true;
          playSfx("warning");
          showScreen("failure");
        }
      } else {
        state.overheatTimer = Math.max(0, state.overheatTimer - dt * 1.5);
      }
    }
    m.ventCooldown = Math.max(0, m.ventCooldown - dt);
    const highHeat = m.latches.b;
    if (Math.random() < (highHeat ? 0.35 : 0.08) * state.steamDensity) {
      const power = m.latches.c ? 1.55 : highHeat ? 1.2 : 0.65;
      spawnSteam(m.x + 34, m.y - 168, power);
      spawnSteam(m.x + m.w - 34, m.y - 168, power);
    }

    // Sync live temperature & activated circuit pills in top HUD
    if (tempHud) tempHud.textContent = `${Math.round(m.temp)}°C`;
    if (circuitsHud) {
      const activeCount = (m.latches.a ? 1 : 0) + (m.latches.b ? 1 : 0);
      circuitsHud.textContent = `CIRCUITS: ${activeCount}/2`;
      circuitsHud.style.color = activeCount === 2 && !m.latches.c ? "#38e58c" : "#6fe3e8";
    }

    // Keep open control panel synced with live machine state
    if (state.screen === "machine") {
      machineUI.temp.textContent = `${Math.round(m.temp)}°C`;
      machineUI.flex.textContent = `${m.bendAngle >= 0 ? "+" : ""}${m.bendAngle.toFixed(1)}°`;
      machineUI.status.textContent = m.latches.c ? "OVERHEAT" : m.latches.b ? "HIGH" : m.latches.a ? "OPTIMAL" : "COOL";
      machineUI.status.style.color = m.latches.c ? "#ff5f45" : m.latches.b ? "#e09f3e" : "#4ee0e8";
      machineUI.fill.style.width = `${Math.round(tempNorm * 100)}%`;
      machineUI.slider.value = Math.round(m.targetTemp);
      machineUI.targetVal.textContent = Math.round(m.targetTemp);

      // Update circuit latch states (green = active, warning = overheat)
      for (const latch of machineUI.latches) {
        const latched = m.latches[latch.id];
        latch.el.classList.toggle("is-latched", latched);
        latch.el.classList.toggle("is-warning", latch.warning);
        const stateEl = latch.el.querySelector(".latch-state");
        if (stateEl) {
          stateEl.textContent = latched ? (latch.warning ? "WARNING" : "ACTIVE") : "OPEN";
        }
      }
    }
  }

  function drawBimetallicMachine() {
    const m = state.machine;
    const x = m.x;
    const baseY = m.y;
    const w = m.w;
    const cx = x + w * 0.5;
    const tempNorm = Math.max(0, Math.min(1, (m.temp - 20) / 80));

    // Status color from cool cyan -> amber -> overheat red
    const statusColor =
      tempNorm < 0.45 ? "#4ee0e8" : tempNorm < 0.78 ? "#e09f3e" : "#ff5f45";

    ctx.save();

    // Ambient thermal glow behind the strip
    const glow = ctx.createRadialGradient(cx, baseY - 102, 12, cx, baseY - 102, 108);
    glow.addColorStop(0, tempNorm > 0.75 ? "rgba(255, 95, 69, 0.28)" : "rgba(224, 159, 62, 0.2)");
    glow.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, baseY - 102, 108, 0, Math.PI * 2);
    ctx.fill();

    // Heavy riveted foundation base
    ctx.fillStyle = "#222e39";
    ctx.strokeStyle = "#8f6122";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(x, baseY - 34, w, 34, [8, 8, 2, 2]);
    ctx.fill();
    ctx.stroke();

    // Side structural columns
    ctx.fillStyle = "#2b3b4a";
    ctx.strokeStyle = "#5c758a";
    ctx.lineWidth = 2;
    ctx.fillRect(x + 14, baseY - 156, 22, 124);
    ctx.strokeRect(x + 14, baseY - 156, 22, 124);
    ctx.fillRect(x + w - 36, baseY - 156, 22, 124);
    ctx.strokeRect(x + w - 36, baseY - 156, 22, 124);

    // Top manifold beam
    ctx.fillStyle = "#24323f";
    ctx.strokeStyle = "#e09f3e";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(x + 8, baseY - 172, w - 16, 22, 6);
    ctx.fill();
    ctx.stroke();

    // Dual steam exhaust nozzles
    for (const nx of [x + 34, x + w - 34]) {
      ctx.fillStyle = "#3a4d5e";
      ctx.strokeStyle = "#e09f3e";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(nx - 14, baseY - 186, 28, 16, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = statusColor;
      ctx.fillRect(nx - 9, baseY - 186, 18, 4);
    }

    // --- Two-Layer Bimetallic Thermal Strip ---
    const stripLeft = x + 36;
    const stripRight = x + w - 36;
    const stripY = baseY - 104;
    // Smoothly driven by m.bendPx (connected directly to temperature & latch logic)
    const bend = m.bendPx;

    // Physical contact pins A, B, C that the bending strip activates
    const contacts = [
      { label: "A", offsetY: 2, active: m.latches.a, color: "#38e58c" },
      { label: "B", offsetY: -12, active: m.latches.b, color: "#38e58c" },
      { label: "C", offsetY: -26, active: m.latches.c, color: "#ff5f45" },
    ];
    for (const c of contacts) {
      const py = stripY + c.offsetY;
      ctx.fillStyle = c.active ? c.color : "#3a4d5e";
      ctx.beginPath();
      ctx.arc(cx, py, c.active ? 5 : 4, 0, Math.PI * 2);
      ctx.fill();
      if (c.active) {
        ctx.strokeStyle = c.color;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(cx, py, 8, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    // Upper layer: Steel (cool blue-silver)
    ctx.strokeStyle = "#9ec3dc";
    ctx.lineWidth = 10;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(stripLeft, stripY - 5);
    ctx.quadraticCurveTo(cx, stripY - 5 - bend, stripRight, stripY - 5);
    ctx.stroke();

    // Lower layer: Brass (warm gold)
    ctx.strokeStyle = "#e09f3e";
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(stripLeft, stripY + 5);
    ctx.quadraticCurveTo(cx, stripY + 5 - bend, stripRight, stripY + 5);
    ctx.stroke();

    // Visible rivets bonding the two metal layers
    ctx.fillStyle = "#16202a";
    for (let i = 0; i <= 4; i++) {
      const t = i / 4;
      const rx = stripLeft + (stripRight - stripLeft) * t;
      // Quadratic bezier midpoint evaluation
      const ry = (1 - t) * (1 - t) * stripY + 2 * (1 - t) * t * (stripY - bend) + t * t * stripY;
      ctx.beginPath();
      ctx.arc(rx, ry, 2.8, 0, Math.PI * 2);
      ctx.fill();
    }

    // Strip anchor clamps
    ctx.fillStyle = "#e09f3e";
    ctx.fillRect(stripLeft - 6, stripY - 14, 12, 28);
    ctx.fillRect(stripRight - 6, stripY - 14, 12, 28);

    // --- Analog Temperature Gauge ---
    const gx = cx;
    const gy = baseY - 46;
    ctx.fillStyle = "#101820";
    ctx.strokeStyle = "#e09f3e";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(gx, gy, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Color arc segments
    ctx.lineWidth = 4;
    ctx.strokeStyle = "#4ee0e8";
    ctx.beginPath();
    ctx.arc(gx, gy, 18, Math.PI * 0.8, Math.PI * 1.3);
    ctx.stroke();
    ctx.strokeStyle = "#e09f3e";
    ctx.beginPath();
    ctx.arc(gx, gy, 18, Math.PI * 1.3, Math.PI * 1.75);
    ctx.stroke();
    ctx.strokeStyle = "#ff5f45";
    ctx.beginPath();
    ctx.arc(gx, gy, 18, Math.PI * 1.75, Math.PI * 2.2);
    ctx.stroke();

    // Sweeping gauge needle
    const needleAngle = Math.PI * 0.8 + tempNorm * (Math.PI * 1.4);
    ctx.strokeStyle = "#f4f8fb";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(gx, gy);
    ctx.lineTo(gx + Math.cos(needleAngle) * 16, gy + Math.sin(needleAngle) * 16);
    ctx.stroke();
    ctx.fillStyle = "#e09f3e";
    ctx.beginPath();
    ctx.arc(gx, gy, 3.5, 0, Math.PI * 2);
    ctx.fill();

    // --- Spinning Valve Wheel (right control) ---
    const vx = x + w - 46;
    const vy = baseY - 18;
    ctx.save();
    ctx.translate(vx, vy);
    ctx.rotate(m.valveAngle);
    ctx.strokeStyle = "#e09f3e";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 12, 0, Math.PI * 2);
    ctx.moveTo(-12, 0);
    ctx.lineTo(12, 0);
    ctx.moveTo(0, -12);
    ctx.lineTo(0, 12);
    ctx.stroke();
    ctx.restore();

    // --- External Circuit Latch Boxes wired to the machine ---
    const latchBoxes = [
      { label: "A", name: "VALVE", bx: x - 62, by: baseY - 122, active: m.latches.a, warn: false },
      { label: "B", name: "RELAY", bx: x + w + 16, by: baseY - 122, active: m.latches.b, warn: false },
      { label: "C", name: "CUTOFF", bx: x + w + 16, by: baseY - 64, active: m.latches.c, warn: true },
    ];
    for (const lb of latchBoxes) {
      const lampColor = lb.active ? (lb.warn ? "#ff5f45" : "#38e58c") : "#4a5c6b";
      // Conduit wire connecting box to machine
      ctx.strokeStyle = lb.active ? lampColor : "#3a4b5a";
      ctx.lineWidth = 3;
      ctx.beginPath();
      if (lb.bx < x) {
        ctx.moveTo(lb.bx + 46, lb.by + 20);
        ctx.lineTo(x + 14, lb.by + 20);
      } else {
        ctx.moveTo(x + w - 14, lb.by + 20);
        ctx.lineTo(lb.bx, lb.by + 20);
      }
      ctx.stroke();

      // Latch enclosure
      ctx.fillStyle = "#182430";
      ctx.strokeStyle = lb.active ? lampColor : "#4a5c6b";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(lb.bx, lb.by, 46, 40, 6);
      ctx.fill();
      ctx.stroke();

      // Status lamp
      ctx.fillStyle = lampColor;
      ctx.beginPath();
      ctx.arc(lb.bx + 23, lb.by + 13, 5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#dce7ef";
      ctx.font = "700 9px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
      ctx.textAlign = "center";
      ctx.fillText(lb.name, lb.bx + 23, lb.by + 31);
    }

    // --- Status Lamp & Digital Readout ---
    ctx.fillStyle = statusColor;
    ctx.beginPath();
    ctx.arc(x + 42, baseY - 18, 6, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#e6eef5";
    ctx.font = "700 11px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
    ctx.textAlign = "center";
    ctx.fillText(`G1217 • ${Math.round(m.temp)}°C`, cx, baseY - 157);

    // Floating interaction prompt when player approaches the machine
    if (state.screen === "playing" && isPlayerNearMachine()) {
      const bob = Math.sin(state.elapsed * 4) * 3;
      const py = baseY - 216 + bob;
      ctx.fillStyle = "rgba(12, 22, 31, 0.9)";
      ctx.strokeStyle = "#e09f3e";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(cx - 104, py - 16, 208, 28, 8);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#f5c976";
      ctx.font = "700 12px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
      ctx.fillText("[F] or Click • Control Panel", cx, py + 2);
    }

    ctx.textAlign = "left";
    ctx.restore();
  }

  function drawAuxMachine() {
    if (state.selectedLevel !== 1) return;
    const m = state.auxMachine;
    const cx = m.x + m.w * 0.5;
    const tempNorm = Math.max(0, Math.min(1, (m.temp - 20) / 80));
    const bend = (tempNorm - 0.35) * 40;
    const active = m.latched;
    const lampColor = m.overheated ? "#ff5f45" : active ? "#38e58c" : "#4a5c6b";

    // Connected power conduit beam linking G1217 <-> G1218
    ctx.save();
    ctx.strokeStyle = active && state.machine.latches.b ? "#38e58c" : "rgba(122, 166, 194, 0.35)";
    ctx.lineWidth = active && state.machine.latches.b ? 4 : 2;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.moveTo(state.machine.x + state.machine.w, state.machine.y - 110);
    ctx.lineTo(m.x, m.y - 54);
    ctx.stroke();
    ctx.setLineDash([]);
    // Compact elevated chassis
    ctx.fillStyle = "#222e39";
    ctx.strokeStyle = "#e09f3e";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(m.x, m.y - m.h, m.w, m.h, 8);
    ctx.fill();
    ctx.stroke();

    // Two-layer bimetallic strip
    ctx.strokeStyle = "#9ec3dc";
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(m.x + 18, m.y - 54);
    ctx.quadraticCurveTo(cx, m.y - 54 - bend, m.x + m.w - 18, m.y - 54);
    ctx.stroke();

    ctx.strokeStyle = "#e09f3e";
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(m.x + 18, m.y - 47);
    ctx.quadraticCurveTo(cx, m.y - 47 - bend, m.x + m.w - 18, m.y - 47);
    ctx.stroke();

    // Status lamp & label
    ctx.fillStyle = lampColor;
    ctx.beginPath();
    ctx.arc(cx, m.y - 96, 6, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#e6eef5";
    ctx.font = "700 10px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
    ctx.textAlign = "center";
    ctx.fillText(`G1218 • ${Math.round(m.temp)}°C`, cx, m.y - 16);

    if (state.screen === "playing" && isPlayerNearAuxMachine()) {
      ctx.fillStyle = "#f5c976";
      ctx.fillText("[E] Heat / [Q] Cool (60–79°C)", cx, m.y - m.h - 10);
    }
    ctx.restore();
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
    drawHighFrictionZone();
    drawZeroFrictionZone();
    drawHotSprings();
    drawPlatforms();
    drawObstaclesAndVents();
    drawEruptionColumns();
    drawBimetallicMachine();
    drawAuxMachine();
    drawPlayer();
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
