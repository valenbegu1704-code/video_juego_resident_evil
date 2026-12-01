// BIOHAZARD 2.5D: OPERACIÓN MAX - 3 Distinct 2.5D Worlds, Tunnels, Moving Cars & Hammer Boss
(() => {
  const canvas = document.getElementById("game-canvas");
  const ctx = canvas.getContext("2d");
  ctx.imageSmoothingEnabled = false;

  const ecgCanvas = document.getElementById("ecg-canvas");
  const ecgCtx = ecgCanvas.getContext("2d");
  const promptBanner = document.getElementById("prompt-banner");

  // HUD
  const hudStatus = document.getElementById("hud-status");
  const hpBar = document.getElementById("hp-bar");
  const hudSuit = document.getElementById("hud-suit");
  const hudWeapon = document.getElementById("hud-weapon");
  const hudDmg = document.getElementById("hud-dmg");
  const hudMaxState = document.getElementById("hud-max-state");
  const hudPrizes = document.getElementById("hud-prizes");
  const hudZone = document.getElementById("hud-zone");
  const hudSamples = document.getElementById("hud-samples");
  const hudKills = document.getElementById("hud-kills");
  const hudScore = document.getElementById("hud-score");

  const overlays = {
    start: document.getElementById("overlay-start"),
    pause: document.getElementById("overlay-pause"),
    level: document.getElementById("overlay-level"),
    gameover: document.getElementById("overlay-gameover"),
    victory: document.getElementById("overlay-victory"),
  };

  const WEAPONS = {
    1: { name: "PISTOLA 9MM", damage: 22, cooldown: 0.24, speed: 690, spread: 0, pellets: 1, color: "#fde047" },
    2: { name: "ESCOPETA TÁCTICA", damage: 18, cooldown: 0.44, speed: 620, spread: 0.16, pellets: 3, color: "#fb923c" },
    3: { name: "RIFLE BIO-PLASMA", damage: 35, cooldown: 0.18, speed: 840, spread: 0.03, pellets: 1, color: "#22d3ee" },
  };

  const SUITS = {
    1: { name: "NV.1 TÁCTICO", maxHp: 100, defense: 1.0 },
    2: { name: "NV.2 SPEC-OPS", maxHp: 140, defense: 0.75 },
    3: { name: "NV.3 BIO-EXO", maxHp: 185, defense: 0.55 },
  };

  // 3 Distinct Worlds with different color palettes & visuals
  const WORLDS = [
    {
      id: 1,
      name: "MUNDO 1: SUBURBIOS NOCTURNOS",
      skyTop: "#0a0e17",
      skyBottom: "#1b2436",
      buildingColor: "#131926",
      windowColor: "rgba(250, 204, 21, 0.24)",
      sidewalkTop: "#334155",
      curbColor: "#475569",
      streetColor: "#1a1f27",
      sidewalkBottom: "#2b3442",
      laneLine: "#facc15",
      tunnelBg: "#090c10",
      tunnelPillar: "#1c242e",
      tunnelFloor: "#1a2029",
      tunnelEdge: "#0f3828",
      hasBoss: false,
    },
    {
      id: 2,
      name: "MUNDO 2: DISTRITO CARMESÍ",
      skyTop: "#1c0812",
      skyBottom: "#3d1224",
      buildingColor: "#26101b",
      windowColor: "rgba(249, 115, 22, 0.28)",
      sidewalkTop: "#4a2535",
      curbColor: "#6b3349",
      streetColor: "#1f141a",
      sidewalkBottom: "#3b1d2a",
      laneLine: "#fb923c",
      tunnelBg: "#12080d",
      tunnelPillar: "#2b1622",
      tunnelFloor: "#24131c",
      tunnelEdge: "#5c1d31",
      hasBoss: false,
    },
    {
      id: 3,
      name: "MUNDO 3: ZONA CERO BIOHAZARD",
      skyTop: "#041714",
      skyBottom: "#0c352d",
      buildingColor: "#09211d",
      windowColor: "rgba(52, 211, 153, 0.3)",
      sidewalkTop: "#1f4037",
      curbColor: "#2d5e50",
      streetColor: "#111f1c",
      sidewalkBottom: "#18332c",
      laneLine: "#34d399",
      tunnelBg: "#04100e",
      tunnelPillar: "#112b26",
      tunnelFloor: "#0d211d",
      tunnelEdge: "#10b981",
      hasBoss: true,
    },
  ];

  const WORLD_WIDTH = 3000;
  const Z_MIN_SURFACE = 315;
  const Z_MAX_SURFACE = 515;
  const Z_MIN_TUNNEL = 340;
  const Z_MAX_TUNNEL = 505;
  const GRAVITY = 1550;
  const JUMP_VEL = -540;
  const SAMPLES_PER_WORLD = 2;

  const SHORTCUTS = [
    { id: 1, name: "METRO OESTE", x: 320, z: 340 },
    { id: 2, name: "ALCANTARILLA CENTRAL", x: 1380, z: 340 },
    { id: 3, name: "ACCESO ESTE", x: 2420, z: 340 },
  ];

  const LAB_GOAL = { x: 2860, z: 355 };

  const state = {
    mode: "start",
    worldIndex: 0,
    layer: "surface",
    score: 0,
    kills: 0,
    samplesCollected: 0,
    cameraX: 0,
    ecgPhase: 0,
    keys: {},
    mouse: { x: 480, y: 270, down: false },
    player: null,
    dog: null,
    zombies: [],
    cars: [],
    caches: [],
    samples: [],
    pickups: [],
    bullets: [],
    hammers: [],
    particles: [],
    floatingTexts: [],
    lastTime: 0,
  };

  function showOverlay(name) {
    Object.entries(overlays).forEach(([k, el]) => el.classList.toggle("active", k === name));
  }

  function initWorld(worldIndex, preservePlayer = false) {
    state.worldIndex = worldIndex;
    const wTheme = WORLDS[worldIndex];
    state.layer = "surface";
    state.samplesCollected = 0;
    state.cameraX = 0;
    state.bullets = [];
    state.hammers = [];
    state.pickups = [];
    state.particles = [];
    state.floatingTexts = [];

    const prevSuit = preservePlayer && state.player ? state.player.suitLevel : 1;
    const prevWeapon = preservePlayer && state.player ? state.player.weaponLevel : 1;
    const maxHp = SUITS[prevSuit].maxHp;
    const hp = preservePlayer && state.player ? Math.min(maxHp, Math.max(state.player.hp, maxHp * 0.65)) : maxHp;

    state.player = {
      x: 90, z: 345, y: 0, w: 36, h: 36, vx: 0, vz: 0, vy: 0,
      facing: 1, onGround: true, hp, maxHp, suitLevel: prevSuit, weaponLevel: prevWeapon,
      shootTimer: 0, invulnTimer: 0, animTimer: 0, animFrame: 0, muzzleFlash: 0,
    };

    state.dog = {
      x: 42, z: 350, y: 0, w: 45, h: 24, vx: 0, vz: 0, vy: 0,
      facing: 1, animTimer: 0, animFrame: 0, sniffing: false,
      targetCache: null, barkCooldown: 0, pulseTimer: 0,
    };

    const carColors = worldIndex === 0
      ? ["#dc2626", "#f59e0b", "#2563eb", "#10b981"]
      : worldIndex === 1
      ? ["#fb7185", "#f97316", "#a855f7", "#eab308"]
      : ["#22d3ee", "#34d399", "#3b82f6", "#a3e635"];

    state.cars = [
      { x: 500, z: 405, y: 0, w: 72, h: 28, dir: 1, speed: 230 + worldIndex * 18, color: carColors[0], hornCooldown: 0 },
      { x: 1700, z: 405, y: 0, w: 72, h: 28, dir: 1, speed: 245 + worldIndex * 18, color: carColors[1], hornCooldown: 0 },
      { x: 1100, z: 465, y: 0, w: 72, h: 28, dir: -1, speed: 260 + worldIndex * 18, color: carColors[2], hornCooldown: 0 },
      { x: 2350, z: 465, y: 0, w: 72, h: 28, dir: -1, speed: 250 + worldIndex * 18, color: carColors[3], hornCooldown: 0 },
    ];

    state.caches = [
      { x: 610, z: 335, w: 24, h: 24, layer: "surface", reward: worldIndex === 0 ? "weapon" : "medkit", revealed: false, opened: false },
      { x: 880, z: 440, w: 24, h: 24, layer: "tunnel", reward: "suit", revealed: false, opened: false },
      { x: 1680, z: 380, w: 24, h: 24, layer: "tunnel", reward: "weapon", revealed: false, opened: false },
      { x: 2150, z: 335, w: 24, h: 24, layer: "surface", reward: "medkit", revealed: false, opened: false },
    ];

    // 2 Antidote Samples per world inside the underground tunnels
    state.samples = [
      { x: 620, z: 420, w: 24, h: 24, layer: "tunnel", collected: false, bob: 0 },
      { x: 1980, z: 455, w: 24, h: 24, layer: "tunnel", collected: false, bob: 2.1 },
    ];

    const zDefs = [
      { x: 480, z: 380, type: "walker", patrol: 120, layer: "surface" },
      { x: 960, z: 450, type: "runner", patrol: 100, layer: "surface" },
      { x: 1320, z: 410, type: "brute", patrol: 140, layer: "surface" },
      { x: 1860, z: 470, type: "runner", patrol: 150, layer: "surface" },
      { x: 2240, z: 360, type: "walker", patrol: 110, layer: "surface" },
      // Underground tunnel zombies
      { x: 740, z: 410, type: "walker", patrol: 130, layer: "tunnel" },
      { x: 1200, z: 460, type: "runner", patrol: 140, layer: "tunnel" },
      { x: 1750, z: 400, type: "brute", patrol: 130, layer: "tunnel" },
      { x: 2220, z: 440, type: "runner", patrol: 150, layer: "tunnel" },
    ];

    if (wTheme.hasBoss) {
      zDefs.push({ x: 2660, z: 410, type: "boss", patrol: 160, layer: "surface" });
    }

    const zStats = {
      walker: { w: 36, h: 33, hp: 45, speed: 62, dmg: 12, score: 100 },
      runner: { w: 36, h: 33, hp: 35, speed: 125, dmg: 15, score: 150 },
      brute: { w: 48, h: 44, hp: 115, speed: 52, dmg: 22, score: 260 },
      boss: { w: 60, h: 55, hp: 420, speed: 72, dmg: 28, score: 1500 },
    };

    state.zombies = zDefs.map((z) => {
      const st = zStats[z.type];
      return {
        ...z, ...st, y: 0, maxHp: st.hp, originX: z.x, vx: st.speed, vz: 0,
        facing: -1, animTimer: Math.random(), animFrame: 0, hitFlash: 0,
        hammerTimer: 1.8,
      };
    });

    updateHUD();
  }

  function startNewGame() {
    state.score = 0;
    state.kills = 0;
    initWorld(0, false);
    state.mode = "playing";
    showOverlay(null);
    window.retroAudio.init();
    window.retroAudio.startBGM();
  }

  function addFloatingText(x, y, text, color = "#6ee7b7") {
    state.floatingTexts.push({ x, y, text, color, life: 1.4 });
  }

  function spawnParticles(x, y, color, count = 8, speed = 130) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const mag = (0.3 + Math.random() * 0.7) * speed;
      state.particles.push({
        x, y, vx: Math.cos(angle) * mag, vy: Math.sin(angle) * mag - 40,
        size: 2 + Math.floor(Math.random() * 3), color, life: 0.35 + Math.random() * 0.35,
      });
    }
  }

  function getNearestShortcut() {
    const p = state.player;
    return SHORTCUTS.find((s) => Math.abs(p.x + p.w / 2 - s.x) < 46 && Math.abs(p.z - s.z) < 42) || null;
  }

  function toggleTunnelShortcut() {
    const sc = getNearestShortcut();
    if (!sc) return;
    state.layer = state.layer === "surface" ? "tunnel" : "surface";
    state.player.z = 365;
    state.player.y = 0;
    state.player.vy = 0;
    state.dog.x = state.player.x - 42;
    state.dog.z = 370;
    state.bullets = [];
    state.hammers = [];
    window.retroAudio.tunnelShift();
    addFloatingText(state.player.x, state.player.z - 45, state.layer === "tunnel" ? "TÚNEL SUBTERRÁNEO" : "SUPERFICIE", "#34d399");
    updateHUD();
  }

  function fireWeapon() {
    const p = state.player;
    if (p.shootTimer > 0) return;
    const w = WEAPONS[p.weaponLevel];
    p.shootTimer = w.cooldown;
    p.muzzleFlash = 0.08;

    const worldMouseX = state.mouse.x + state.cameraX;
    const worldMouseY = state.mouse.y;
    const originX = p.x + p.w / 2;
    const originZ = p.z;
    const originScreenY = p.z + p.y - p.h * 0.58;

    const baseAngle = Math.atan2(worldMouseY - originScreenY, worldMouseX - originX);
    p.facing = Math.cos(baseAngle) >= 0 ? 1 : -1;

    for (let i = 0; i < w.pellets; i++) {
      const offset = (i - (w.pellets - 1) / 2) * w.spread;
      const angle = baseAngle + offset;
      state.bullets.push({
        x: originX + Math.cos(angle) * 14,
        z: originZ,
        y: p.y - p.h * 0.58,
        vx: Math.cos(angle) * w.speed,
        vz: Math.sin(angle) * w.speed,
        w: p.weaponLevel === 3 ? 10 : 7,
        h: p.weaponLevel === 3 ? 4 : 3,
        damage: w.damage,
        color: w.color,
        life: 0.95,
      });
    }
    window.retroAudio.shoot(p.weaponLevel);
  }

  function openCache(cache) {
    if (cache.opened) return;
    cache.opened = true;
    cache.revealed = true;
    spawnParticles(cache.x + 12, cache.z - 12, "#f59e0b", 14, 170);
    state.pickups.push({ x: cache.x, z: cache.z, w: 24, h: 24, kind: cache.reward, layer: cache.layer, bob: 0 });
  }

  function collectPickup(item) {
    const p = state.player;
    if (item.kind === "medkit") {
      p.hp = Math.min(p.maxHp, p.hp + 50);
      addFloatingText(p.x, p.z - 46, "+50 SALUD", "#40c057");
      window.retroAudio.pickup(false);
    } else if (item.kind === "suit") {
      p.suitLevel = Math.min(3, p.suitLevel + 1);
      p.maxHp = SUITS[p.suitLevel].maxHp;
      p.hp = Math.min(p.maxHp, p.hp + 35);
      addFloatingText(p.x, p.z - 48, `MEJORA: ${SUITS[p.suitLevel].name}`, "#38bdf8");
      window.retroAudio.pickup(true);
    } else if (item.kind === "weapon") {
      p.weaponLevel = Math.min(3, p.weaponLevel + 1);
      addFloatingText(p.x, p.z - 48, `ARMA: ${WEAPONS[p.weaponLevel].name}`, "#f59e0b");
      window.retroAudio.pickup(true);
    }
    state.score += 200;
    updateHUD();
  }

  function damagePlayer(rawDmg) {
    const p = state.player;
    if (p.invulnTimer > 0) return;
    p.hp = Math.max(0, Math.round(p.hp - rawDmg * SUITS[p.suitLevel].defense));
    p.invulnTimer = 0.85;
    window.retroAudio.playerHurt();
    spawnParticles(p.x + p.w / 2, p.z + p.y - 18, "#ef4444", 10, 150);
    if (p.hp <= 0) {
      state.mode = "gameover";
      window.retroAudio.stopBGM();
      window.retroAudio.gameOver();
      document.getElementById("gameover-stats").textContent = `Zombis eliminados: ${state.kills} | Puntuación: ${state.score}`;
      showOverlay("gameover");
    }
    updateHUD();
  }

  function updatePlayer(dt) {
    const p = state.player;
    let mx = 0, mz = 0;
    if (state.keys["ArrowLeft"]) mx -= 1;
    if (state.keys["ArrowRight"]) mx += 1;
    if (state.keys["ArrowUp"]) mz -= 1;
    if (state.keys["ArrowDown"]) mz += 1;

    if (mx !== 0 && mz !== 0) { mx *= 0.7071; mz *= 0.7071; }
    p.vx = mx * 245;
    p.vz = mz * 155;
    if (mx !== 0) p.facing = mx > 0 ? 1 : -1;

    p.x = Math.max(0, Math.min(WORLD_WIDTH - p.w, p.x + p.vx * dt));
    const zMin = state.layer === "surface" ? Z_MIN_SURFACE : Z_MIN_TUNNEL;
    const zMax = state.layer === "surface" ? Z_MAX_SURFACE : Z_MAX_TUNNEL;
    p.z = Math.max(zMin, Math.min(zMax, p.z + p.vz * dt));

    p.vy += GRAVITY * dt;
    p.y += p.vy * dt;
    if (p.y >= 0) { p.y = 0; p.vy = 0; p.onGround = true; }

    if (p.shootTimer > 0) p.shootTimer -= dt;
    if (p.invulnTimer > 0) p.invulnTimer -= dt;
    if (p.muzzleFlash > 0) p.muzzleFlash -= dt;
    if (state.mouse.down) fireWeapon();

    if ((Math.abs(p.vx) > 10 || Math.abs(p.vz) > 10) && p.onGround) {
      p.animTimer += dt;
      if (p.animTimer > 0.13) { p.animTimer = 0; p.animFrame = (p.animFrame + 1) % 2; }
    } else {
      p.animFrame = 0;
    }

    // Clean single-line prompt banner (never stacks yellow lines!)
    const sc = getNearestShortcut();
    const nearGoal = state.layer === "surface" && Math.abs(p.x - LAB_GOAL.x) < 55 && Math.abs(p.z - LAB_GOAL.z) < 48;
    const bossAlive = state.zombies.some((z) => z.type === "boss");

    if (sc) {
      promptBanner.textContent = state.layer === "surface"
        ? `[E] BAJAR AL TÚNEL SUBTERRÁNEO (${sc.name})`
        : `[E] SUBIR A LA CIUDAD (${sc.name})`;
      promptBanner.classList.add("visible");
    } else if (nearGoal && state.samplesCollected < SAMPLES_PER_WORLD) {
      promptBanner.textContent = `RECOGE LAS MUESTRAS EN LOS TÚNELES (${state.samplesCollected}/${SAMPLES_PER_WORLD})`;
      promptBanner.classList.add("visible");
    } else if (nearGoal && bossAlive) {
      promptBanner.textContent = "¡DESTRUYE AL ZOMBI DEL MARTILLO PARA CONTINUAR!";
      promptBanner.classList.add("visible");
    } else {
      promptBanner.classList.remove("visible");
    }

    const targetCam = Math.max(0, Math.min(WORLD_WIDTH - canvas.width, p.x - canvas.width * 0.36));
    state.cameraX += (targetCam - state.cameraX) * Math.min(1, dt * 8);
  }

  function updateDog(dt) {
    const dog = state.dog;
    const p = state.player;
    if (dog.barkCooldown > 0) dog.barkCooldown -= dt;
    dog.pulseTimer += dt;

    let nearest = null;
    let minDist = 340;
    for (const c of state.caches) {
      if (c.opened || c.layer !== state.layer) continue;
      const dist = Math.hypot(c.x - p.x, c.z - p.z);
      if (dist < minDist) { minDist = dist; nearest = c; }
    }
    dog.targetCache = nearest;

    const tx = nearest ? nearest.x : p.x - p.facing * 52;
    const tz = nearest ? nearest.z : p.z + 10;
    const dx = tx - dog.x;
    const dz = tz - dog.z;
    const dist = Math.hypot(dx, dz);

    if (dist > 22) {
      const spd = nearest ? 230 : 250;
      dog.x += (dx / dist) * spd * dt;
      dog.z += (dz / dist) * spd * 0.7 * dt;
      dog.facing = dx >= 0 ? 1 : -1;
      dog.sniffing = false;
      dog.animTimer += dt;
      if (dog.animTimer > 0.11) { dog.animTimer = 0; dog.animFrame = (dog.animFrame + 1) % 2; }
    } else if (nearest) {
      dog.sniffing = true;
      if (!nearest.revealed) {
        nearest.revealed = true;
        window.retroAudio.revealPrize();
        addFloatingText(nearest.x, nearest.z - 40, "¡MAX DETECTÓ UN PREMIO!", "#fbbf24");
      }
      if (dog.barkCooldown <= 0) {
        dog.barkCooldown = 2.6;
        window.retroAudio.maxBark();
      }
    } else {
      dog.sniffing = false;
      dog.facing = p.facing;
    }
  }

  function updateCars(dt) {
    const p = state.player;
    for (const car of state.cars) {
      car.x += car.dir * car.speed * dt;
      if (car.dir > 0 && car.x > WORLD_WIDTH + 90) car.x = -110;
      if (car.dir < 0 && car.x < -110) car.x = WORLD_WIDTH + 90;
      if (car.hornCooldown > 0) car.hornCooldown -= dt;

      if (state.layer === "surface") {
        if (Math.abs(car.x - p.x) < 160 && Math.abs(car.z - p.z) < 30 && car.hornCooldown <= 0) {
          car.hornCooldown = 2.8;
          window.retroAudio.carHorn();
        }
        if (p.y > -24 && Math.abs(p.x + p.w / 2 - (car.x + car.w / 2)) < 42 && Math.abs(p.z - car.z) < 20) {
          damagePlayer(26);
        }
      }
    }
  }

  function updateBullets(dt) {
    for (let i = state.bullets.length - 1; i >= 0; i--) {
      const b = state.bullets[i];
      b.x += b.vx * dt;
      b.z += b.vz * dt;
      b.life -= dt;
      let remove = b.life <= 0 || b.x < 0 || b.x > WORLD_WIDTH;

      if (!remove) {
        for (const c of state.caches) {
          if (!c.opened && c.layer === state.layer && Math.abs(b.x - (c.x + 12)) < 18 && Math.abs(b.z - c.z) < 28) {
            openCache(c);
            remove = true;
            break;
          }
        }
      }

      if (!remove) {
        for (let j = state.zombies.length - 1; j >= 0; j--) {
          const z = state.zombies[j];
          if (z.layer !== state.layer) continue;
          if (Math.abs(b.x - (z.x + z.w / 2)) < z.w * 0.55 && Math.abs(b.z - z.z) < 28) {
            z.hp -= b.damage;
            z.hitFlash = 0.1;
            spawnParticles(b.x, b.z - 20, "#dc2626", 6, 120);
            remove = true;
            if (z.hp <= 0) {
              state.kills += 1;
              state.score += z.score;
              window.retroAudio.zombieDie();
              spawnParticles(z.x + z.w / 2, z.z - 20, "#84cc16", 14, 160);
              if (z.type === "boss") {
                addFloatingText(z.x, z.z - 60, "¡JEFE DEL MARTILLO DESTRUIDO!", "#c084fc");
              }
              state.zombies.splice(j, 1);
            } else {
              window.retroAudio.hitZombie();
            }
            break;
          }
        }
      }

      if (remove) state.bullets.splice(i, 1);
    }
  }

  function updateHammers(dt) {
    const p = state.player;
    for (let i = state.hammers.length - 1; i >= 0; i--) {
      const h = state.hammers[i];
      h.x += h.vx * dt;
      h.z += h.vz * dt;
      h.rot += dt * 14;
      h.life -= dt;

      let remove = h.life <= 0 || h.x < 0 || h.x > WORLD_WIDTH;
      if (!remove && state.layer === "surface" && p.y > -28) {
        if (Math.abs(h.x - (p.x + p.w / 2)) < 22 && Math.abs(h.z - p.z) < 20) {
          damagePlayer(20);
          remove = true;
        }
      }
      if (remove) state.hammers.splice(i, 1);
    }
  }

  function updateZombies(dt) {
    const p = state.player;
    for (const z of state.zombies) {
      if (z.layer !== state.layer) continue;
      if (z.hitFlash > 0) z.hitFlash -= dt;

      const dist = Math.hypot(p.x - z.x, p.z - z.z);
      if (dist < 420) {
        const dx = p.x - z.x;
        const dz = p.z - z.z;
        const len = Math.max(1, Math.hypot(dx, dz));
        z.vx = (dx / len) * z.speed;
        z.vz = (dz / len) * z.speed * 0.65;
        z.facing = dx >= 0 ? 1 : -1;

        if (z.type === "boss") {
          z.hammerTimer -= dt;
          if (z.hammerTimer <= 0 && dist > 65) {
            z.hammerTimer = 1.65;
            const spd = 310;
            state.hammers.push({
              x: z.x + z.w / 2,
              z: z.z,
              vx: (dx / len) * spd,
              vz: (dz / len) * spd * 0.65,
              rot: 0,
              life: 2.2,
            });
            window.retroAudio.hammerThrow();
          }
        }
      } else {
        if (Math.abs(z.x - z.originX) > z.patrol) z.vx = Math.sign(z.originX - z.x) * z.speed * 0.7;
        z.vz = 0;
        z.facing = z.vx >= 0 ? 1 : -1;
      }

      z.x += z.vx * dt;
      z.z = Math.max(state.layer === "surface" ? Z_MIN_SURFACE : Z_MIN_TUNNEL, Math.min(state.layer === "surface" ? Z_MAX_SURFACE : Z_MAX_TUNNEL, z.z + z.vz * dt));
      z.animTimer += dt;
      if (z.animTimer > 0.2) { z.animTimer = 0; z.animFrame = (z.animFrame + 1) % 2; }

      if (p.y > -24 && Math.abs(p.x + p.w / 2 - (z.x + z.w / 2)) < z.w * 0.55 && Math.abs(p.z - z.z) < 18) {
        damagePlayer(z.dmg);
      }
    }
  }

  function updateItemsAndGoal(dt) {
    const p = state.player;
    for (const c of state.caches) {
      if (!c.opened && c.revealed && c.layer === state.layer && Math.abs(p.x - c.x) < 28 && Math.abs(p.z - c.z) < 24) {
        openCache(c);
      }
    }
    for (let i = state.pickups.length - 1; i >= 0; i--) {
      const item = state.pickups[i];
      item.bob += dt * 4;
      if (item.layer === state.layer && Math.abs(p.x - item.x) < 28 && Math.abs(p.z - item.z) < 24) {
        collectPickup(item);
        state.pickups.splice(i, 1);
      }
    }

    for (const s of state.samples) {
      if (s.collected) continue;
      s.bob += dt * 4;
      if (s.layer === state.layer && Math.abs(p.x - s.x) < 28 && Math.abs(p.z - s.z) < 24) {
        s.collected = true;
        state.samplesCollected += 1;
        state.score += 350;
        window.retroAudio.samplePickup();
        spawnParticles(s.x + 12, s.z - 16, "#34d399", 14, 160);
        addFloatingText(s.x - 25, s.z - 42,
          state.samplesCollected >= SAMPLES_PER_WORLD ? "¡MUESTRAS LISTAS! VE A LA SALIDA" : `MUESTRA ${state.samplesCollected}/${SAMPLES_PER_WORLD}`,
          "#6ee7b7"
        );
        updateHUD();
      }
    }

    if (state.layer === "surface" && Math.abs(p.x - LAB_GOAL.x) < 42 && Math.abs(p.z - LAB_GOAL.z) < 36) {
      const bossAlive = state.zombies.some((z) => z.type === "boss");
      if (state.samplesCollected < SAMPLES_PER_WORLD || bossAlive) {
        return; // Banner already informs player cleanly without yellow lines
      }

      if (state.worldIndex < WORLDS.length - 1) {
        state.mode = "level";
        window.retroAudio.pickup(true);
        document.getElementById("level-clear-title").textContent = `¡${WORLDS[state.worldIndex].name} COMPLETADO!`;
        document.getElementById("level-clear-desc").textContent =
          `Avanzas hacia ${WORLDS[state.worldIndex + 1].name}.`;
        showOverlay("level");
      } else {
        state.mode = "victory";
        state.score += 2500;
        window.retroAudio.stopBGM();
        window.retroAudio.victory();
        document.getElementById("victory-stats").textContent =
          `PUNTUACIÓN FINAL: ${state.score} | ZOMBIS ELIMINADOS: ${state.kills}`;
        showOverlay("victory");
      }
    }
  }

  function updateParticles(dt) {
    for (let i = state.particles.length - 1; i >= 0; i--) {
      const pt = state.particles[i];
      pt.vy += 420 * dt; pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.life -= dt;
      if (pt.life <= 0) state.particles.splice(i, 1);
    }
    for (let i = state.floatingTexts.length - 1; i >= 0; i--) {
      const ft = state.floatingTexts[i];
      ft.y -= 28 * dt; ft.life -= dt;
      if (ft.life <= 0) state.floatingTexts.splice(i, 1);
    }
  }

  function updateHUD() {
    if (!state.player) return;
    const p = state.player;
    const pct = Math.max(0, Math.round((p.hp / p.maxHp) * 100));
    hpBar.style.width = `${pct}%`;
    if (pct > 55) { hpBar.style.backgroundColor = "#40c057"; hudStatus.textContent = "FINE"; hudStatus.className = "status-fine"; }
    else if (pct > 25) { hpBar.style.backgroundColor = "#fab005"; hudStatus.textContent = "CAUTION"; hudStatus.className = "status-caution"; }
    else { hpBar.style.backgroundColor = "#fa5252"; hudStatus.textContent = "DANGER"; hudStatus.className = "status-danger"; }

    hudSuit.textContent = SUITS[p.suitLevel].name;
    hudWeapon.textContent = WEAPONS[p.weaponLevel].name;
    hudDmg.textContent = `${p.weaponLevel}x`;
    const openedCount = state.caches.filter((c) => c.opened).length;
    hudPrizes.textContent = `${openedCount}/${state.caches.length}`;
    hudMaxState.textContent = state.dog && state.dog.targetCache ? "🐾 ¡PREMIO CERCA!" : "🐾 PATRULLANDO";

    hudZone.textContent = state.layer === "tunnel" ? "TÚNEL" : `MUNDO ${state.worldIndex + 1}`;
    hudZone.className = state.layer === "tunnel" ? "zone-tag tunnel" : "zone-tag";

    if (state.samplesCollected >= SAMPLES_PER_WORLD) {
      hudSamples.textContent = "MUESTRAS: ¡LISTO!";
      hudSamples.className = "samples-name complete";
    } else {
      hudSamples.textContent = `MUESTRAS: ${state.samplesCollected}/${SAMPLES_PER_WORLD}`;
      hudSamples.className = "samples-name";
    }
    hudKills.textContent = state.kills;
    hudScore.textContent = String(state.score).padStart(5, "0");
  }

  function drawECG(dt) {
    state.ecgPhase += dt * (state.player && state.player.hp < 35 ? 110 : 65);
    const w = ecgCanvas.width, h = ecgCanvas.height;
    ecgCtx.fillStyle = "#050a07";
    ecgCtx.fillRect(0, 0, w, h);
    const hpPct = state.player ? state.player.hp / state.player.maxHp : 1;
    ecgCtx.strokeStyle = hpPct > 0.55 ? "#40c057" : hpPct > 0.25 ? "#fab005" : "#fa5252";
    ecgCtx.lineWidth = 2;
    ecgCtx.beginPath();
    for (let x = 0; x < w; x++) {
      const t = (x + state.ecgPhase) % 44;
      let y = h / 2;
      if (t > 14 && t < 18) y -= 5;
      else if (t >= 18 && t < 22) y += 8;
      else if (t >= 22 && t < 26) y -= 11;
      else if (t >= 26 && t < 30) y += 4;
      if (x === 0) ecgCtx.moveTo(x, y); else ecgCtx.lineTo(x, y);
    }
    ecgCtx.stroke();
  }

  function drawBackground25D() {
    const wTheme = WORLDS[state.worldIndex];
    if (state.layer === "surface") {
      const grad = ctx.createLinearGradient(0, 0, 0, 310);
      grad.addColorStop(0, wTheme.skyTop);
      grad.addColorStop(1, wTheme.skyBottom);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, canvas.width, 310);

      const parallax = state.cameraX * 0.4;
      for (let i = 0; i < 24; i++) {
        const bx = i * 160 - (parallax % 160) - 160;
        const bh = 120 + ((i * 73 + state.worldIndex * 31) % 130);
        const by = 310 - bh;
        ctx.fillStyle = wTheme.buildingColor;
        ctx.fillRect(bx, by, 134, bh);
        ctx.fillStyle = wTheme.windowColor;
        for (let wy = by + 14; wy < 290; wy += 24) {
          for (let wx = bx + 16; wx < bx + 114; wx += 26) {
            if ((wx + wy + i) % 5 !== 0) ctx.fillRect(wx, wy, 12, 12);
          }
        }
      }

      ctx.fillStyle = wTheme.sidewalkTop;
      ctx.fillRect(0, 305, canvas.width, 60);
      ctx.fillStyle = wTheme.curbColor;
      ctx.fillRect(0, 362, canvas.width, 5);
      ctx.fillStyle = wTheme.streetColor;
      ctx.fillRect(0, 367, canvas.width, 135);
      ctx.fillStyle = wTheme.sidewalkBottom;
      ctx.fillRect(0, 502, canvas.width, 38);

      ctx.fillStyle = wTheme.laneLine;
      const dashOff = state.cameraX % 110;
      for (let dx = -dashOff; dx < canvas.width + 110; dx += 110) {
        ctx.fillRect(dx, 430, 56, 5);
      }
    } else {
      ctx.fillStyle = wTheme.tunnelBg;
      ctx.fillRect(0, 0, canvas.width, 330);
      const parallax = state.cameraX * 0.65;
      for (let i = 0; i < 20; i++) {
        const px = i * 180 - (parallax % 180) - 180;
        ctx.fillStyle = wTheme.tunnelPillar;
        ctx.fillRect(px, 60, 28, 270);
        ctx.fillStyle = i % 2 === 0 ? "rgba(34, 197, 94, 0.4)" : "rgba(239, 68, 68, 0.4)";
        ctx.fillRect(px + 8, 66, 12, 8);
      }
      ctx.fillStyle = wTheme.tunnelFloor;
      ctx.fillRect(0, 330, canvas.width, 210);
      ctx.fillStyle = wTheme.tunnelEdge;
      ctx.fillRect(0, 330, canvas.width, 8);
    }
  }

  function drawShadow(x, z, rx = 16) {
    ctx.fillStyle = "rgba(0, 0, 0, 0.42)";
    ctx.beginPath();
    ctx.ellipse(x, z, rx, 6, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawSpriteFlipped(sprite, x, y, facing) {
    ctx.save();
    ctx.translate(x + sprite.width / 2, y + sprite.height);
    ctx.scale(facing, 1);
    ctx.drawImage(sprite, -sprite.width / 2, -sprite.height);
    ctx.restore();
  }

  function render() {
    drawBackground25D();
    ctx.save();
    ctx.translate(-Math.round(state.cameraX), 0);

    for (const sc of SHORTCUTS) {
      ctx.fillStyle = state.layer === "surface" ? "#064e3b" : "#1e3a8a";
      ctx.fillRect(sc.x - 24, sc.z - 55, 48, 55);
      ctx.strokeStyle = state.layer === "surface" ? "#34d399" : "#38bdf8";
      ctx.lineWidth = 3;
      ctx.strokeRect(sc.x - 24, sc.z - 55, 48, 55);
      ctx.fillStyle = "#f8fafc";
      ctx.font = "bold 10px Courier New";
      ctx.fillText(state.layer === "surface" ? "TÚNEL [E]" : "SALIR [E]", sc.x - 26, sc.z - 62);
    }

    if (state.layer === "surface") {
      ctx.fillStyle = "#064e3b";
      ctx.fillRect(LAB_GOAL.x - 32, LAB_GOAL.z - 80, 64, 80);
      ctx.strokeStyle = state.samplesCollected >= SAMPLES_PER_WORLD ? "#34d399" : "#38bdf8";
      ctx.lineWidth = 3;
      ctx.strokeRect(LAB_GOAL.x - 32, LAB_GOAL.z - 80, 64, 80);
      ctx.fillStyle = "#e2e8f0";
      ctx.font = "bold 10px Courier New";
      ctx.fillText(WORLDS[state.worldIndex].hasBoss ? "LAB ANTÍDOTO" : "SALIDA SECTOR", LAB_GOAL.x - 36, LAB_GOAL.z - 88);
    }

    const drawList = [];

    if (state.layer === "surface") {
      for (const car of state.cars) {
        drawList.push({
          z: car.z,
          draw: () => {
            drawShadow(car.x + car.w / 2, car.z, 34);
            drawSpriteFlipped(window.pixelSprites.getCarSprite(car.color), car.x, car.z - car.h, car.dir);
          },
        });
      }
    }

    for (const s of state.samples) {
      if (s.collected || s.layer !== state.layer) continue;
      drawList.push({
        z: s.z,
        draw: () => {
          drawShadow(s.x + 12, s.z, 10);
          ctx.drawImage(window.pixelSprites.getItemSprite("sample"), s.x, s.z - 26 + Math.sin(s.bob) * 5);
        },
      });
    }

    for (const c of state.caches) {
      if (c.opened || c.layer !== state.layer) continue;
      drawList.push({
        z: c.z,
        draw: () => {
          if (c.revealed) {
            drawShadow(c.x + 12, c.z, 12);
            ctx.drawImage(window.pixelSprites.getItemSprite("crate"), c.x, c.z - 24);
          } else {
            ctx.fillStyle = "rgba(251, 191, 36, 0.35)";
            ctx.fillRect(c.x + 4, c.z - 6, 16, 6);
          }
        },
      });
    }

    for (const item of state.pickups) {
      if (item.layer !== state.layer) continue;
      drawList.push({
        z: item.z,
        draw: () => {
          drawShadow(item.x + 12, item.z, 10);
          ctx.drawImage(window.pixelSprites.getItemSprite(item.kind), item.x, item.z - 26 + Math.sin(item.bob) * 4);
        },
      });
    }

    const dog = state.dog;
    drawList.push({
      z: dog.z,
      draw: () => {
        if (dog.targetCache && !dog.targetCache.opened) {
          ctx.strokeStyle = "rgba(250, 204, 21, 0.55)";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.ellipse(dog.x + dog.w / 2, dog.z, 16 + ((dog.pulseTimer * 28) % 22), 8 + ((dog.pulseTimer * 14) % 10), 0, 0, Math.PI * 2);
          ctx.stroke();
        }
        drawShadow(dog.x + dog.w / 2, dog.z, 16);
        drawSpriteFlipped(window.pixelSprites.getDogSprite(dog.animFrame, dog.sniffing), dog.x, dog.z - dog.h, dog.facing);
      },
    });

    for (const z of state.zombies) {
      if (z.layer !== state.layer) continue;
      drawList.push({
        z: z.z,
        draw: () => {
          drawShadow(z.x + z.w / 2, z.z, z.w * 0.45);
          if (z.hitFlash > 0) ctx.globalAlpha = 0.65;
          drawSpriteFlipped(window.pixelSprites.getZombieSprite(z.type, z.animFrame), z.x, z.z - z.h, z.facing);
          ctx.globalAlpha = 1;
          if (z.hp < z.maxHp || z.type === "boss") {
            ctx.fillStyle = "#111827"; ctx.fillRect(z.x, z.z - z.h - 10, z.w, 5);
            ctx.fillStyle = z.type === "boss" ? "#c084fc" : "#ef4444";
            ctx.fillRect(z.x, z.z - z.h - 10, (z.hp / z.maxHp) * z.w, 5);
            if (z.type === "boss") {
              ctx.fillStyle = "#e9d5ff";
              ctx.font = "bold 10px Courier New";
              ctx.fillText("JEFE DEL MARTILLO", z.x - 16, z.z - z.h - 14);
            }
          }
        },
      });
    }

    const p = state.player;
    drawList.push({
      z: p.z,
      draw: () => {
        drawShadow(p.x + p.w / 2, p.z, 15);
        if (p.invulnTimer <= 0 || Math.floor(p.invulnTimer * 16) % 2 === 0) {
          drawSpriteFlipped(window.pixelSprites.getPlayerSprite(p.suitLevel, p.animFrame), p.x, p.z + p.y - p.h, p.facing);
        }
        if (p.muzzleFlash > 0) {
          ctx.fillStyle = "#fde047";
          ctx.beginPath();
          ctx.arc(p.x + p.w / 2 + p.facing * 20, p.z + p.y - p.h * 0.58, 7, 0, Math.PI * 2);
          ctx.fill();
        }
      },
    });

    drawList.sort((a, b) => a.z - b.z);
    for (const item of drawList) item.draw();

    for (const b of state.bullets) {
      ctx.fillStyle = b.color;
      ctx.fillRect(b.x, b.z + b.y, b.w, b.h);
    }

    const hammerSpr = window.pixelSprites.getHammerSprite();
    for (const h of state.hammers) {
      ctx.save();
      ctx.translate(h.x, h.z - 22);
      ctx.rotate(h.rot);
      ctx.drawImage(hammerSpr, -hammerSpr.width / 2, -hammerSpr.height / 2);
      ctx.restore();
    }

    for (const pt of state.particles) { ctx.fillStyle = pt.color; ctx.fillRect(pt.x, pt.y, pt.size, pt.size); }
    ctx.font = "bold 12px Courier New";
    for (const ft of state.floatingTexts) { ctx.fillStyle = ft.color; ctx.fillText(ft.text, ft.x, ft.y); }

    ctx.restore();
  }

  function loop(ts) {
    const dt = Math.min(0.04, (ts - state.lastTime) / 1000 || 0.016);
    state.lastTime = ts;
    if (state.mode === "playing") {
      updatePlayer(dt);
      updateDog(dt);
      updateCars(dt);
      updateBullets(dt);
      updateHammers(dt);
      updateZombies(dt);
      updateItemsAndGoal(dt);
      updateParticles(dt);
      updateHUD();
    }
    drawECG(dt);
    render();
    requestAnimationFrame(loop);
  }

  window.addEventListener("keydown", (e) => {
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(e.code)) e.preventDefault();
    state.keys[e.code] = true;
    if (e.code === "Space" && state.mode === "playing" && state.player.onGround) {
      state.player.vy = JUMP_VEL;
      state.player.onGround = false;
      window.retroAudio.jump();
    }
    if (e.code === "KeyE" && state.mode === "playing") toggleTunnelShortcut();
    if (e.code === "KeyP") {
      if (state.mode === "playing") {
        state.mode = "paused";
        window.retroAudio.stopBGM();
        showOverlay("pause");
      } else if (state.mode === "paused") {
        state.mode = "playing";
        window.retroAudio.startBGM();
        showOverlay(null);
      }
    }
  });
  window.addEventListener("keyup", (e) => { state.keys[e.code] = false; });

  canvas.addEventListener("mousemove", (e) => {
    const rect = canvas.getBoundingClientRect();
    state.mouse.x = ((e.clientX - rect.left) / rect.width) * canvas.width;
    state.mouse.y = ((e.clientY - rect.top) / rect.height) * canvas.height;
  });
  canvas.addEventListener("mousedown", (e) => {
    if (e.button === 0 && state.mode === "playing") { state.mouse.down = true; fireWeapon(); }
  });
  window.addEventListener("mouseup", (e) => { if (e.button === 0) state.mouse.down = false; });

  document.getElementById("btn-start").addEventListener("click", startNewGame);
  document.getElementById("btn-retry").addEventListener("click", startNewGame);
  document.getElementById("btn-play-again").addEventListener("click", startNewGame);
  document.getElementById("btn-restart-pause").addEventListener("click", startNewGame);
  document.getElementById("btn-next-level").addEventListener("click", () => {
    initWorld(state.worldIndex + 1, true);
    state.mode = "playing";
    showOverlay(null);
  });
  document.getElementById("btn-resume").addEventListener("click", () => {
    state.mode = "playing";
    window.retroAudio.startBGM();
    showOverlay(null);
  });
  document.getElementById("btn-pause").addEventListener("click", () => {
    if (state.mode === "playing") {
      state.mode = "paused";
      window.retroAudio.stopBGM();
      showOverlay("pause");
    } else if (state.mode === "paused") {
      state.mode = "playing";
      window.retroAudio.startBGM();
      showOverlay(null);
    }
  });
  document.getElementById("btn-sound").addEventListener("click", (e) => {
    e.target.textContent = window.retroAudio.toggle() ? "🔊 AUDIO: ON" : "🔇 AUDIO: OFF";
  });
  document.getElementById("btn-crt").addEventListener("click", (e) => {
    const crt = document.getElementById("crt-overlay");
    crt.classList.toggle("off");
    e.target.textContent = !crt.classList.contains("off") ? "📺 CRT: ON" : "📺 CRT: OFF";
  });

  initWorld(0, false);
  requestAnimationFrame(loop);
})();
