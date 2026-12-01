// Procedural Pixel-Art Sprite Renderer (with Hammer for Boss)
class PixelSprites {
  constructor() {
    this.cache = new Map();
  }

  buildSprite(key, grid, palette, scale = 3) {
    if (this.cache.has(key)) return this.cache.get(key);
    const h = grid.length;
    const w = grid[0].length;
    const c = document.createElement("canvas");
    c.width = w * scale;
    c.height = h * scale;
    const ctx = c.getContext("2d");
    ctx.imageSmoothingEnabled = false;

    for (let y = 0; y < h; y++) {
      const row = grid[y];
      for (let x = 0; x < w; x++) {
        const ch = row[x];
        if (ch === "." || !palette[ch]) continue;
        ctx.fillStyle = palette[ch];
        ctx.fillRect(x * scale, y * scale, scale, scale);
      }
    }
    this.cache.set(key, c);
    return c;
  }

  getPlayerSprite(suitLevel, frame = 0) {
    const key = `player_${suitLevel}_${frame}`;
    if (this.cache.has(key)) return this.cache.get(key);

    const palettes = {
      1: { H: "#4a3525", S: "#f1c27d", E: "#111111", T: "#2f4f4f", V: "#1f2937", P: "#374151", B: "#111827", G: "#9ca3af" },
      2: { H: "#263238", S: "#f1c27d", E: "#38bdf8", T: "#1e3a5f", V: "#0f172a", P: "#1e293b", B: "#090d16", G: "#f59e0b" },
      3: { H: "#0f172a", S: "#e2e8f0", E: "#22d3ee", T: "#065f46", V: "#10b981", P: "#064e3b", B: "#022c22", G: "#34d399" },
    };

    const walkA = [
      "....HHHH....",
      "...HHHHHH...",
      "...SSSSSE...",
      "...SSSSSS...",
      "....TTTT....",
      "..TTVVVVTT..",
      "..TTVVGVTT..",
      "...TVVVVT...",
      "....PPPP....",
      "...PP..PP...",
      "...PP..PP...",
      "..BB....BB..",
    ];

    const walkB = [
      "....HHHH....",
      "...HHHHHH...",
      "...SSSSSE...",
      "...SSSSSS...",
      "....TTTT....",
      "..TTVVVVTT..",
      "..TTVVGVTT..",
      "...TVVVVT...",
      "....PPPP....",
      "....PPPP....",
      "...PP..PP...",
      "...BB..BB..",
    ];

    return this.buildSprite(key, frame % 2 === 0 ? walkA : walkB, palettes[suitLevel] || palettes[1], 3);
  }

  getDogSprite(frame = 0, sniffing = false) {
    const key = `dog_${frame}_${sniffing ? "s" : "n"}`;
    if (this.cache.has(key)) return this.cache.get(key);

    const palette = { B: "#8d5524", D: "#3b2314", L: "#c68642", N: "#111111", C: "#dc2626", G: "#facc15" };

    const runA = [
      "..........DD...",
      ".........DBBD..",
      "....DDDD.DBBN..",
      "..DDBBBBBCLLL..",
      ".DBBBBBBBBG....",
      ".DBBBBBBBB.....",
      "..LL....LL.....",
      ".LL......LL....",
    ];
    const runB = [
      "..........DD...",
      ".........DBBD..",
      "....DDDD.DBBN..",
      "..DDBBBBBCLLL..",
      ".DBBBBBBBBG....",
      ".DBBBBBBBB.....",
      "...LL..LL......",
      "....LL..LL.....",
    ];
    const sniffGrid = [
      "...............",
      "....DDDD.......",
      "..DDBBBBC..DD..",
      ".DBBBBBBBDBBD..",
      ".DBBBBBBBGBBN..",
      "..LL....LLLL...",
      "..LL......LL...",
      "...............",
    ];

    const grid = sniffing ? sniffGrid : frame % 2 === 0 ? runA : runB;
    return this.buildSprite(key, grid, palette, 3);
  }

  getZombieSprite(type = "walker", frame = 0) {
    const key = `zombie_${type}_${frame}`;
    if (this.cache.has(key)) return this.cache.get(key);

    const palettes = {
      walker: { Z: "#65a30d", D: "#365314", R: "#dc2626", C: "#4b5563", P: "#1f2937" },
      runner: { Z: "#84cc16", D: "#3f6212", R: "#ef4444", C: "#7f1d1d", P: "#18181b" },
      brute: { Z: "#4d7c0f", D: "#1a2e05", R: "#f97316", C: "#334155", P: "#0f172a" },
      boss: { Z: "#7e22ce", D: "#3b0764", R: "#ff2a2a", C: "#1e1b4b", P: "#09090b" },
    };

    const walkerA = [
      "....ZZZZ....",
      "...ZZDZZZ...",
      "...RZZZZZ...",
      "....ZZZZ....",
      "..CCCCCCCC..",
      ".ZZCCCCCC...",
      ".ZZ.CCCC....",
      "....PPPP....",
      "...PP..PP...",
      "...PP..PP...",
      "..DD....DD..",
    ];
    const walkerB = [
      "....ZZZZ....",
      "...ZZDZZZ...",
      "...RZZZZZ...",
      "....ZZZZ....",
      "..CCCCCCCC..",
      "..ZZCCCCCC..",
      "...ZZCCCC...",
      "....PPPP....",
      "....PPPP....",
      "...PP..PP...",
      "...DD..DD...",
    ];

    const scale = type === "boss" ? 5 : type === "brute" ? 4 : 3;
    return this.buildSprite(key, frame % 2 === 0 ? walkerA : walkerB, palettes[type] || palettes.walker, scale);
  }

  getCarSprite(color = "#dc2626") {
    const key = `car_${color}`;
    if (this.cache.has(key)) return this.cache.get(key);
    const grid = [
      "....BBBBBBBB......",
      "...BGGGGGGGGB.....",
      ".BBBBBBBBBBBBBBB..",
      "RBBBBBBBBBBBBBBBY.",
      "BBBBBBBBBBBBBBBBY.",
      "..WWW........WWW..",
      "..WKW........WKW..",
    ];
    const palette = { B: color, G: "#38bdf8", R: "#ef4444", Y: "#fef08a", W: "#111827", K: "#9ca3af" };
    return this.buildSprite(key, grid, palette, 4);
  }

  getHammerSprite() {
    const key = "boss_hammer";
    if (this.cache.has(key)) return this.cache.get(key);
    const grid = [
      ".MMMMMM.",
      "MMMMMMMM",
      "MMMMMMMM",
      "...WW...",
      "...WW...",
      "...WW...",
      "...WW...",
      "...WW...",
    ];
    return this.buildSprite(key, grid, { M: "#94a3b8", W: "#78350f" }, 3);
  }

  getItemSprite(kind) {
    const key = `item_${kind}`;
    if (this.cache.has(key)) return this.cache.get(key);

    const sprites = {
      medkit: {
        grid: ["........", ".GGGGGG.", "GGWWWWGG", "GWWGGWWG", "GWGGGGWG", "GWWGGWWG", "GGWWWWGG", ".GGGGGG."],
        palette: { G: "#16a34a", W: "#f8fafc" },
      },
      suit: {
        grid: ["..BBBB..", ".BCCCCB.", "BCCWWCCB", "BCCWWCCB", ".BCCCCB.", ".BCCCCB.", ".BB..BB.", "........"],
        palette: { B: "#0284c7", C: "#38bdf8", W: "#e0f2fe" },
      },
      weapon: {
        grid: ["........", "........", ".YYYYYY.", "YYYYYYYY", "YY..YY..", "YY......", "........", "........"],
        palette: { Y: "#f59e0b" },
      },
      sample: {
        grid: ["...WW...", "...GG...", "..GCCC..", ".GCCCCG.", ".GCCCCG.", ".GCCCCG.", "..GGGG..", "........"],
        palette: { W: "#e2e8f0", G: "#10b981", C: "#6ee7b7" },
      },
      crate: {
        grid: ["MMMMMMMM", "MDDDDDDM", "MDYDDYDM", "MDDDDDDM", "MDDDDDDM", "MDYDDYDM", "MDDDDDDM", "MMMMMMMM"],
        palette: { M: "#78350f", D: "#92400e", Y: "#fbbf24" },
      },
    };

    const def = sprites[kind] || sprites.medkit;
    return this.buildSprite(key, def.grid, def.palette, 3);
  }
}

window.pixelSprites = new PixelSprites();
