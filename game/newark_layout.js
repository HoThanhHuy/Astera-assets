// NEWARK - the starting town of Astera & Seliana (original layout).
// This file only describes the MAP (no drawing). It runs in the browser and in node,
// so the layout rules can be checked by a script (see tools/check_newark.js).
(function (root) {
  function buildLayout() {
    const W = 48, H = 36;
    const PLATEAU = 5;                 // rows 0..4 are the high forest ledge north of the town
    const RAMP_X = 23, RAMP_ROWS = [5, 6];   // the one stair/path up through the cliff (cols 23-24)
    const LHT = 1.75;                  // height of the cliff
    let seed = 20260101;
    const rnd = () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

    // --- the coast: sea to the south and east, with a wobbly shoreline ---
    const S = (x) => 30 + Math.round(1.0 * Math.sin(x * 0.45) + 0.9 * Math.sin(x * 0.19 + 1.3));
    const E = (y) => 45 + Math.round(Math.sin(y * 0.5 + 0.7) + 0.8 * Math.sin(y * 0.21));
    const isSea = (x, y) => x >= 0 && y >= 0 && x < W && y < H && (y >= S(x) || x >= E(y));
    const inMap = (x, y) => x >= 0 && y >= 0 && x < W && y < H;

    const kind = [];                   // S sea, G grass, U plateau grass, B beach, P path, W plaza, K pier, R ramp
    for (let y = 0; y < H; y++) { kind.push([]); for (let x = 0; x < W; x++) kind[y].push(isSea(x, y) ? "S" : y < PLATEAU ? "U" : "G"); }
    for (let y = PLATEAU; y < H; y++) for (let x = 0; x < W; x++) if (kind[y][x] === "G") {
      let near = false;
      for (let j = -2; j <= 2 && !near; j++) for (let i = -2; i <= 2; i++) if (isSea(x + i, y + j)) { near = true; break; }
      if (near) kind[y][x] = "B";
    }
    const setK = (x, y, k) => { if (inMap(x, y) && kind[y][x] !== "S" && kind[y][x] !== "R") kind[y][x] = k; };
    const rect = (x0, y0, x1, y1, k) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) setK(x, y, k); };

    // --- roads (2 tiles wide) ---
    rect(23, 0, 24, 4, "P");                                  // path up on the high ledge (the way out, north)
    RAMP_ROWS.forEach((y) => { kind[y][23] = "R"; kind[y][24] = "R"; });
    rect(23, 7, 24, 27, "P");                                 // main street, ramp -> harbour
    rect(4, 13, 41, 14, "P");                                 // the avenue
    rect(4, 14, 5, 27, "P");                                  // west lane
    rect(5, 26, 41, 27, "P");                                 // south road (house doors face it)
    rect(18, 16, 29, 21, "W");                                // the plaza

    // --- buildings: a house has its door tile at (dx,dy), body = cols dx-1..dx+2, rows dy-2..dy ---
    const HOUSES = [[6, 10], [12, 10], [18, 10], [37, 10], [7, 18], [13, 19], [33, 18], [39, 19], [7, 25], [12, 25], [18, 25], [28, 25], [34, 25], [39, 25]];
    const LAB = [30, 12];                                     // lab body = cols dx-4..dx+3, rows dy-4..dy
    const buildings = [];
    HOUSES.forEach(([dx, dy], i) => buildings.push({ type: "house", id: i, dx, dy, x0: dx - 1, x1: dx + 2, y0: dy - 2, y1: dy, roof: i % 5 }));
    buildings.push({ type: "lab", id: HOUSES.length, dx: LAB[0], dy: LAB[1], x0: LAB[0] - 4, x1: LAB[0] + 3, y0: LAB[1] - 4, y1: LAB[1], roof: 0 });

    // short spurs / connectors from each door to a road
    const spur = (x0, x1, y0, y1) => rect(x0, y0, x1, y1, "P");
    [[6, 10], [12, 10], [18, 10], [37, 10]].forEach(([dx, dy]) => spur(dx, dx + 1, dy + 1, 12));   // north row -> avenue
    spur(4, 8, 19, 20);                    // house (7,18) -> west lane
    spur(13, 17, 20, 21);                  // house (13,19) -> plaza
    spur(30, 33, 19, 20);                  // house (33,18) -> plaza
    spur(30, 39, 20, 21);                  // house (39,19) -> plaza

    // --- pier and harbour ---
    const pierRect = (x0, y0, x1, y1) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) kind[y][x] = "K"; };
    pierRect(23, 28, 24, 34);              // main pier (built out over the water)
    pierRect(20, 33, 27, 34);              // cross jetty
    const pier = { x0: 20, x1: 27, y0: 28, y1: 34 };
    const boat = { x: 29.4, z: 33.5 };     // a fishing boat tied up beside the jetty
    const lhx = E(15) - 3;
    const lighthouse = { x0: lhx - 1, x1: lhx, y0: 15, y1: 16 };   // on the east beach

    // --- blocked tiles ---
    const occ = []; for (let y = 0; y < H; y++) occ.push(new Array(W).fill(false));
    const block = (x, y) => { if (inMap(x, y)) occ[y][x] = true; };
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (kind[y][x] === "S") occ[y][x] = true;
    buildings.forEach((b) => { for (let y = b.y0; y <= b.y1; y++) for (let x = b.x0; x <= b.x1; x++) if (!(x === b.dx && y === b.dy)) block(x, y); });
    for (let y = lighthouse.y0; y <= lighthouse.y1; y++) for (let x = lighthouse.x0; x <= lighthouse.x1; x++) block(x, y);
    const fountain = { x0: 23, y0: 18, x1: 24, y1: 19 };
    for (let y = fountain.y0; y <= fountain.y1; y++) for (let x = fountain.x0; x <= fountain.x1; x++) block(x, y);
    const signs = [{ x: 22, y: 8, kind: "town" }, { x: 27, y: 13, kind: "lab" }];
    signs.forEach((s) => block(s.x, s.y));
    // pier is walkable (the sea around it is not)
    for (let y = pier.y0; y <= pier.y1; y++) for (let x = pier.x0; x <= pier.x1; x++) if (kind[y][x] === "K") occ[y][x] = false;

    // --- forest: trees block their tile ---
    const trees = []; const treeAt = new Set();
    const nearInfo = (x, y, r) => {                          // is there a road, building or sign within r tiles?
      for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
        const a = x + i, b = y + j; if (!inMap(a, b)) continue;
        const k = kind[b][a];
        if (k === "P" || k === "W" || k === "K" || k === "R") return true;
      }
      return false;
    };
    const nearBuilding = (x, y) => buildings.some((b) => x >= b.x0 - 1 && x <= b.x1 + 1 && y >= b.y0 - 1 && y <= b.y1 + 4) || (x >= lighthouse.x0 - 2 && x <= lighthouse.x1 + 2 && y >= lighthouse.y0 - 2 && y <= lighthouse.y1 + 3);
    const plant = (x, y, s) => { if (!inMap(x, y) || occ[y][x] || treeAt.has(x + "," + y)) return; trees.push({ x, y, s: s || 1 }); treeAt.add(x + "," + y); block(x, y); };
    for (let y = 0; y < PLATEAU; y++) for (let x = 0; x < W; x++) if (kind[y][x] === "U" && !(x >= 23 && x <= 24)) plant(x, y, 1.05 + rnd() * 0.15);   // the high forest
    for (let y = PLATEAU; y < H; y++) for (let x = 0; x <= 2; x++) if (kind[y][x] === "G" || kind[y][x] === "B") plant(x, y, 1 + rnd() * 0.15);   // west forest
    for (let y = PLATEAU; y <= 6; y++) for (let x = 3; x < W; x++) if (kind[y][x] === "G" && !(x >= 20 && x <= 27) && (x % 2 === 0 || rnd() < 0.35) && rnd() < 0.8) plant(x, y, 0.95 + rnd() * 0.15);   // foot of the cliff
    for (let n = 0; n < 220; n++) {                                                         // a few scattered trees
      const x = 3 + Math.floor(rnd() * (W - 3)), y = PLATEAU + 2 + Math.floor(rnd() * (H - PLATEAU - 8));
      if (kind[y][x] !== "G" || nearInfo(x, y, 1) || nearBuilding(x, y) || (x >= 18 && x <= 29 && y >= 14 && y <= 23)) continue;
      plant(x, y, 0.9 + rnd() * 0.2);
    }

    // --- tall grass (wild encounters) ---
    const ground = []; for (let y = 0; y < H; y++) ground.push(new Array(W).fill("."));
    const GRASS = [[3, 15, 3, 4], [3, 21, 2, 4], [34, 5, 6, 2], [4, 5, 7, 2], [14, 15, 3, 2]];
    GRASS.forEach(([gx, gy, gw, gh]) => { for (let y = gy; y < gy + gh; y++) for (let x = gx; x < gx + gw; x++) if (inMap(x, y) && kind[y][x] === "G" && !occ[y][x]) ground[y][x] = "g"; });
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (ground[y][x] === "g" && treeAt.has(x + "," + y)) ground[y][x] = ".";

    // --- little decorations on the grass (drawn into the ground picture) ---
    const decor = [];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if ((kind[y][x] === "G" || kind[y][x] === "U") && !occ[y][x] && ground[y][x] === ".") { const r = rnd(); if (r < 0.05) decor.push({ x, y, t: "flower" }); else if (r < 0.12) decor.push({ x, y, t: "tuft" }); }
      else if (kind[y][x] === "B" && !occ[y][x] && rnd() < 0.03) decor.push({ x, y, t: "rock" });

    // --- the moving rules ---
    // level 0 = ground, 1 = the ramp, 2 = the high ledge
    const lvl = (x, y) => kind[y][x] === "R" ? 1 : (y < PLATEAU ? 2 : 0);
    const blockedTile = (x, y) => !inMap(x, y) || occ[y][x];
    const canStep = (x, y, nx, ny) => {
      if (blockedTile(nx, ny)) return false;
      const a = lvl(x, y), b = lvl(nx, ny);
      if (Math.abs(a - b) > 1) return false;
      if ((a === 1 || b === 1) && a !== b && nx !== x) return false;   // the ramp can only be entered from its ends
      if (a === 1 && b === 1 && nx !== x) return false;
      return true;
    };
    const START = { x: 23, y: 21 };
    return { W, H, LHT, PLATEAU, RAMP_X, RAMP_ROWS, kind, occ, ground, buildings, trees, decor, pier, boat, lighthouse, fountain, signs, START, lvl, canStep, inMap, blockedTile, S, E, exits: [{ x: 23, y: 0 }, { x: 24, y: 0 }] };
  }
  const api = { buildLayout };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.NewarkLayout = api;
})(typeof self !== "undefined" ? self : this);
