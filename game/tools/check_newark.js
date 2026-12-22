// Checks the Newark layout: every door reachable, exactly ONE way out of town (north), no overlaps.
const { buildLayout } = require("../newark_layout.js");
const L = buildLayout();
const { W, H, kind, occ, buildings, canStep } = L;
let bad = 0; const fail = (m) => { bad++; console.log("FAIL:", m); };
// 1. no building overlaps, none on sea
const owner = {};
buildings.forEach((b) => { for (let y = b.y0; y <= b.y1; y++) for (let x = b.x0; x <= b.x1; x++) { const k = x + "," + y; if (owner[k] !== undefined) fail(`buildings ${owner[k]} and ${b.id} overlap at ${k}`); owner[k] = b.id; if (kind[y][x] === "S") fail(`building ${b.id} on the sea at ${k}`); if (["P","W","K","R"].includes(kind[y][x]) && !(x === b.dx && y === b.dy)) fail(`building ${b.id} sits on a road at ${k}`); } });
// 2. flood fill from the start
const seen = new Set(); const q = [[L.START.x, L.START.y]]; seen.add(L.START.x + "," + L.START.y);
while (q.length) { const [x, y] = q.shift(); for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]) { const nx = x + dx, ny = y + dy; if (seen.has(nx + "," + ny)) continue; if (!canStep(x, y, nx, ny)) continue; seen.add(nx + "," + ny); q.push([nx, ny]); } }
buildings.forEach((b) => { if (!seen.has(b.dx + "," + b.dy)) fail(`door of building ${b.id} not reachable`); if (!seen.has(b.dx + "," + (b.dy + 1))) fail(`entry of building ${b.id} not reachable`); });
// 3. exits: walkable reachable tiles on the map edge
const edge = [...seen].map((s) => s.split(",").map(Number)).filter(([x, y]) => x === 0 || y === 0 || x === W - 1 || y === H - 1);
console.log("edge tiles you can reach:", JSON.stringify(edge));
if (edge.length !== 2 || !edge.every(([x, y]) => y === 0 && (x === 23 || x === 24))) fail("exit must be only the two north path tiles");
// 4. the pier must not lead anywhere
const pierEdge = [...seen].map((s) => s.split(",").map(Number)).filter(([x, y]) => kind[y][x] === "K" && (y === H - 1));
if (pierEdge.length) fail("pier reaches map edge");
// 5. sand / sea sanity
let land = 0; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (kind[y][x] !== "S") land++;
console.log("houses:", buildings.filter((b) => b.type === "house").length, "lab:", buildings.filter((b) => b.type === "lab").length, "trees:", L.trees.length, "reachable tiles:", seen.size, "land tiles:", land);
// ascii
const rows = [];
for (let y = 0; y < H; y++) { let s = ""; for (let x = 0; x < W; x++) { let c = { S: "~", G: ".", U: ",", B: ":", P: "=", W: "+", K: "#", R: "/" }[kind[y][x]]; if (L.ground[y][x] === "g") c = "g"; if (occ[y][x] && kind[y][x] !== "S" && kind[y][x] !== "K") c = "X"; buildings.forEach((b) => { if (b.dx === x && b.dy === y) c = "D"; }); if (L.trees.some((t) => t.x === x && t.y === y)) c = "T"; L.signs.forEach((sg) => { if (sg.x === x && sg.y === y) c = "s"; }); if (L.fountain.x0 <= x && x <= L.fountain.x1 && L.fountain.y0 <= y && y <= L.fountain.y1) c = "o"; if (L.lighthouse.x0 <= x && x <= L.lighthouse.x1 && L.lighthouse.y0 <= y && y <= L.lighthouse.y1) c = "L"; s += c; } rows.push(s); }
console.log(rows.join("\n"));
console.log(bad ? `\n${bad} PROBLEM(S)` : "\nALL CHECKS PASSED");
process.exit(bad ? 1 : 0);
