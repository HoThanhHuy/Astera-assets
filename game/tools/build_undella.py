# Builds game/undella_data.js (+ game/undella/ textures) from the Undella Town model.
# Newark = Undella Town with a few changes (see MODS below and docs/NEWARK_COPY_BRIEF.md).
import json, math, collections, os, shutil, sys
from PIL import Image
SRC = '/tmp/und'; OUT = '/home/claude/astera-assets/game'
f = json.load(open(SRC + '/flat.json')); hits = json.load(open(SRC + '/hits.json'))
X0, Z0, NW, NH = -272, -288, 66, 35
WATER = '0001'
tid = lambda m: (m['tex'] or '').split('_')[-1][:-4]
def bbox(m):
    P = m['pos']; xs = P[0::3]; ys = P[1::3]; zs = P[2::3]
    return min(xs), max(xs), min(ys), max(ys), min(zs), max(zs)
def tiles_of(x0, x1, z0, z1, shrink=0.5):
    out = []
    for tx in range(int((x0 - X0 + shrink) // 16), int((x1 - X0 - shrink) // 16) + 1):
        for tz in range(int((z0 - Z0 + shrink) // 16), int((z1 - Z0 - shrink) // 16) + 1):
            if 0 <= tx < NW and 0 <= tz < NH: out.append((tx, tz))
    return out
def shifted(m, dx, dz, obj, dy=0):
    n = dict(m); n['obj'] = obj; P = list(m['pos'])
    for i in range(0, len(P), 3): P[i] += dx; P[i + 1] += dy; P[i + 2] += dz
    n['pos'] = P; return n
# ---------------- MODS: what makes Newark different from Undella ----------------
MODS = json.load(open(OUT + '/undella_mods.json')) if os.path.exists(OUT + '/undella_mods.json') else {}
extra = []
for c in MODS.get('copies', []):          # extra houses: copy an existing house (and its door) to a new spot, whole tiles only
    src = [m for m in f if m['obj'].startswith(c['from'])]
    for m in src: extra.append(shifted(m, c['dx'] * 16, c['dz'] * 16, c['name'] + ('#door' if '#door' in m['obj'] else ''), c.get('dy', 0)))
f = f + extra
# --- swap the Pokemon Center for Professor Juniper's lab model (Nuvema Town zip) = the Research Centre ---
LAB = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'lab_src')
if MODS.get('lab'):
    L = MODS['lab']; s = L['scale']
    f = [m for m in f if not m['obj'].startswith(L['remove'])]
    lab = json.load(open(LAB + '/lab_mesh.json'))
    # lab model: door centre x=-104, front face z=-160, base y=2  ->  door x/front z/base y of the Pokemon Center it replaces
    dx = L['door_x'] + 104 * s; dz = L['front_z'] + 160 * s; dy = L['base_y'] - 2 * s
    for m in lab:
        n = dict(m); P = list(m['pos'])
        for i in range(0, len(P), 3): P[i] = P[i] * s + dx; P[i + 1] = P[i + 1] * s + dy; P[i + 2] = P[i + 2] * s + dz
        n['pos'] = [round(v, 3) for v in P]; n['tex'] = 'lab_L' + m['tex'].split('_')[-1]
        n['obj'] = L['name'] + ('#door' if m['obj'] == 'door_t1_02' else '')
        f.append(n)
# --- see-through textures (by alpha) and object textures (lit) ---
def texpath(t):
    if t.startswith('L'): return LAB + '/Nuvema Town_texture_%s.png' % t[1:]
    p = SRC + '/x/Undella Town_texture_%s.png' % t
    return p
def texim(t):
    if t.startswith('c') and len(t) == 7 and not os.path.exists(texpath(t)):
        r, g, b = int(t[1:3], 16), int(t[3:5], 16), int(t[5:7], 16); return Image.new('RGBA', (4, 4), (r, g, b, 255))
    return Image.open(texpath(t)).convert('RGBA')
blend = set(); lit = set()
for m in f:
    if 'terrain' not in m['obj']: lit.add(tid(m))
for t in set(tid(m) for m in f):
    a = [p[3] for p in texim(t).getdata()]
    if sum(1 for v in a if 5 < v < 250) > 0.02 * len(a): blend.add(t)
lit -= blend
groups = collections.OrderedDict(); doors = collections.OrderedDict(); objs = collections.defaultdict(list)
for m in f:
    if '#door' in m['obj']: doors.setdefault(m['obj'].replace('#door', ''), []).append(m); continue
    groups.setdefault(tid(m), []).append(m)
    if 'terrain' not in m['obj']: objs[m['obj']].append(m)
def interleave(ms):
    v = []; idx = []; base = 0
    for m in ms:
        n = len(m['pos']) // 3
        for i in range(n): v += m['pos'][i*3:i*3+3] + m['uv'][i*2:i*2+2] + m['nor'][i*3:i*3+3]
        idx += [base + i for i in m['idx']]; base += n
    return v, idx
out_groups = []
for t, ms in groups.items():
    chunk = []; cnt = 0
    for m in ms + [None]:
        n = 0 if m is None else len(m['pos']) // 3
        if m is None or cnt + n > 60000:
            if chunk:
                v, i = interleave(chunk); out_groups.append(dict(t=t, blend=t in blend, lit=t in lit, v=[round(x, 3) for x in v], i=i))
            chunk = []; cnt = 0
            if m is None: break
        chunk.append(m); cnt += n
out_doors = []
for obj, parts in doors.items():
    bb = [bbox(m) for m in parts]
    x0 = min(b[0] for b in bb); x1 = max(b[1] for b in bb); y0 = min(b[2] for b in bb); y1 = max(b[3] for b in bb); z0 = min(b[4] for b in bb); z1 = max(b[5] for b in bb)
    cz = (z0 + z1) / 2; ps = []
    for m in parts:
        v, i = interleave([m]); b = bbox(m)
        ps.append(dict(t=tid(m), v=[round(x, 3) for x in v], i=i, cx=round((b[0] + b[1]) / 2, 2)))
    out_doors.append(dict(obj=obj, kind='slide' if 'pc_01' in obj else 'swing', hinge=[x1, cz], x=[x0, x1], y=[y0, y1], z=cz, parts=ps,
                          tile=[int(((x0 + x1) / 2 - X0) // 16), int((cz - Z0) // 16)]))
# --- floor: height of the highest terrain surface above each tile ---
FLOOR = (-81, -56)
blocked = set(); hmap = []
for tz in range(NH):
    row = []
    for tx in range(NW):
        h = hits.get('%d,%d' % (tx, tz), [])
        top = max(h) if h else None
        if top and top[1] != WATER and FLOOR[0] <= top[0] <= FLOOR[1]: row.append(top[0])
        else: row.append(None); blocked.add((tx, tz))
    hmap.append(row)
for obj, ms in objs.items():
    if 'rock' in obj or 'parasol' in obj and False: pass
    x0 = min(bbox(m)[0] for m in ms); x1 = max(bbox(m)[1] for m in ms); z0 = min(bbox(m)[4] for m in ms); z1 = max(bbox(m)[5] for m in ms)
    sh = 1.0 if any(k in obj for k in ('house', 'pc_', 'gate', 'machine')) else 4.0
    for t in tiles_of(x0, x1, z0, z1, sh): blocked.add(t)
door_tiles = []
for d in out_doors:
    tx, tz = d['tile']; blocked.discard((tx, tz)); blocked.discard((tx, tz + 1)); door_tiles.append((tx, tz))
for b in MODS.get('block', []):          # extra blocked tiles: [x0, z0, x1, z1]
    for tz in range(b[1], b[3] + 1):
        for tx in range(b[0], b[2] + 1): blocked.add((tx, tz))
for b in MODS.get('open', []):
    for tz in range(b[1], b[3] + 1):
        for tx in range(b[0], b[2] + 1):
            if hmap[tz][tx] is not None and (tx, tz) not in set(door_tiles): blocked.discard((tx, tz))
for px, pz in MODS.get('pier_tiles', []):          # the harbour pier is walkable deck over the water
    hmap[pz][px] = MODS['page']['pier']['deck']; blocked.discard((px, pz))
rows = [''.join('D' if (tx, tz) in door_tiles else ('#' if (tx, tz) in blocked else '.') for tx in range(NW)) for tz in range(NH)]
js = 'const TOWN = ' + json.dumps(dict(W=NW, H=NH, x0=X0, z0=Z0, groups=out_groups, doors=out_doors, grid=rows, lit=sorted(lit), hmap=hmap, mods=MODS.get('page', {})), separators=(',', ':')) + ';\n'
open(OUT + '/undella_data.js', 'w').write(js)
used = set(g['t'] for g in out_groups) | set(p['t'] for d in out_doors for p in d['parts'])
os.makedirs(OUT + '/undella', exist_ok=True)
for t in used: texim(t).save(OUT + '/undella/t_%s.png' % t)
print(len(js) // 1024, 'KB', [(d['obj'].split('/')[-1], d['tile'], d['kind']) for d in out_doors], 'tex', len(used))
print('\n'.join('%2d %s' % (i, r) for i, r in enumerate(rows)))
