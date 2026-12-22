# Builds game/aspertia_data.js from /tmp/asp/flat.json (made by parse_aspertia.py from the Aspertia City model).
# Walkable tiles come from the model itself: a tile is floor if the highest terrain surface above it is city-floor height.
import json, math, collections, os, shutil
from PIL import Image
f = [m for m in json.load(open('/tmp/asp/flat.json')) if (m['tex'] or '')]   # drop untextured pieces
X0, Z0, NW, NH = -384, -296, 48, 75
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
# --- which textures are see-through (blend) and which belong to objects (lit) ---
TEXD = '/tmp/asp/x/Aspertia City_texture_%s.png'
blend = set(); lit = set()
for m in f:
    t = tid(m)
    if t == '': continue
    if 'terrain' not in m['obj'] and t != '00100': lit.add(t)
for t in set(tid(m) for m in f):
    if not t: continue
    im = Image.open(TEXD % t).convert('RGBA'); a = [p[3] for p in im.getdata()]
    if sum(1 for v in a if 5 < v < 250) > 0.02 * len(a) or t == '00100': blend.add(t)
lit -= blend
# --- split off doors ---
groups = collections.OrderedDict(); doors = collections.OrderedDict(); objs = collections.defaultdict(list)
for m in f:
    if '#door' in m['obj']: doors.setdefault(m['obj'].replace('#door', ''), []).append(m); continue
    groups.setdefault(tid(m), []).append(m)
    if 'terrain' not in m['obj'] and tid(m) != '00100': objs[m['obj']].append(m)
def interleave(ms):
    v = []; idx = []; base = 0
    for m in ms:
        n = len(m['pos']) // 3
        for i in range(n): v += m['pos'][i*3:i*3+3] + m['uv'][i*2:i*2+2] + m['nor'][i*3:i*3+3]
        idx += [base + i for i in m['idx']]; base += n
    return v, idx
out_groups = []
for t, ms in groups.items():
    # keep each piece under 65k vertices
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
    cz = (z0 + z1) / 2
    ps = []
    for m in parts:
        v, i = interleave([m]); b = bbox(m)
        ps.append(dict(t=tid(m), v=[round(x, 3) for x in v], i=i, cx=round((b[0] + b[1]) / 2, 2)))
    out_doors.append(dict(obj=obj, kind='slide' if 'pc_01' in obj else 'swing', hinge=[x1, cz], x=[x0, x1], y=[y0, y1], z=cz, parts=ps,
                          tile=[int(((x0 + x1) / 2 - X0) // 16), int((cz - Z0) // 16)]))
# --- the floor: sample the terrain height above each tile ---
hits = json.load(open('/tmp/asp/hits.json'))
blocked = set(); land = set()
for tz in range(NH):
    for tx in range(NW):
        h = hits.get('%d,%d' % (tx, tz), [])
        if not h: blocked.add((tx, tz)); continue
        top = max(y for y, t in h)
        if 8 <= top <= 24: land.add((tx, tz))
        else: blocked.add((tx, tz))
# objects block the tiles they stand on
for obj, ms in objs.items():
    if 'dust' in obj: continue
    x0 = min(bbox(m)[0] for m in ms); x1 = max(bbox(m)[1] for m in ms); z0 = min(bbox(m)[4] for m in ms); z1 = max(bbox(m)[5] for m in ms)
    sh = 1.0 if ('house' in obj or 'build' in obj or 'pc_' in obj or 'gym' in obj or 'gate' in obj) else 4.0
    for t in tiles_of(x0, x1, z0, z1, sh): blocked.add(t)
door_tiles = []
for d in out_doors:
    tx, tz = d['tile']
    blocked.discard((tx, tz)); blocked.discard((tx, tz + 1)); door_tiles.append((tx, tz))
rows = [''.join('D' if (tx, tz) in door_tiles else ('#' if (tx, tz) in blocked else '.') for tx in range(NW)) for tz in range(NH)]
js = 'const TOWN = ' + json.dumps(dict(W=NW, H=NH, x0=X0, z0=Z0, groups=out_groups, doors=out_doors, grid=rows, lit=sorted(lit)), separators=(',', ':')) + ';\n'
open('/home/claude/astera-assets/game/aspertia_data.js', 'w').write(js)
used = set(g['t'] for g in out_groups) | set(p['t'] for d in out_doors for p in d['parts'])
os.makedirs('/home/claude/astera-assets/game/aspertia', exist_ok=True)
for t in used:
    if t: shutil.copy(TEXD % t, '/home/claude/astera-assets/game/aspertia/t_%s.png' % t)
print(len(js) // 1024, 'KB', 'doors', [(d['obj'].split('/')[1], d['tile'], d['kind']) for d in out_doors], 'blend', sorted(blend), 'tex', len(used))
print('\n'.join('%2d %s' % (i, r) for i, r in enumerate(rows)))
