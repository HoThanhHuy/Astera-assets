# Plans the Newark changes to the Undella model and writes game/undella_mods.json.
# Run build_undella.py once WITHOUT mods first (it reads the floor grid), then this, then build_undella.py again.
import json, os
G = '/home/claude/astera-assets/game'
T = json.loads(open(G + '/undella_data.js').read()[len('const TOWN = '):-2])
g, h, W, H = T['grid'], T['hmap'], T['W'], T['H']
START = (57, 16)
# reachable tiles
seen = {START}; q = [START]
while q:
    x, y = q.pop()
    for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        n = (x + dx, y + dy)
        if n in seen or not (0 <= n[0] < W and 0 <= n[1] < H) or g[n[1]][n[0]] == '#': continue
        a, b = h[y][x], h[n[1]][n[0]]
        if a is not None and b is not None and abs(a - b) > 20: continue
        seen.add(n); q.append(n)
mods = dict(copies=[], block=[], open=[], pier_tiles=[], page={})
# 1. extra houses (copies of the beach house with the door at (42,11), footprint cols c-2..c+3, rows r-5..r)
used = set(); houses = []
def free(c, r):
    h0 = h[r][c]
    if h0 is None: return None
    for y in range(r - 5, r + 2):
        for x in range(c - 2, c + 4):
            if not (0 <= x < W and 0 <= y < H) or (x, y) not in seen or (x, y) in used: return None
            if h[y][x] is None or abs(h[y][x] - h0) > 8: return None
    if any(14 <= y <= 16 for y in range(r - 5, r + 1)): return None      # keep the boardwalk clear
    if abs(c - START[0]) < 6 and abs(r - START[1]) < 8: return None
    return h0
for r in range(7, H - 2):
    for c in range(3, W - 4):
        if len(houses) >= 12: break
        h0 = free(c, r)
        if h0 is None: continue
        houses.append((c, r, h0))
        for y in range(r - 6, r + 3):
            for x in range(c - 3, c + 5): used.add((x, y))
for i, (c, r, h0) in enumerate(houses):
    mods['copies'].append(dict({'from': 'map_0094_23_9/object_09_st_house01', 'name': 'map_0094_23_9/new_house_%d' % i, 'dx': c - 42, 'dz': r - 11, 'dy': h0 + 64}))
# 2. one way out: the sandy lane north under the gate. Everything else stays sealed.
mods['open'].append([48, 11, 52, 12])
mods['page']['exit'] = dict(x0=48, x1=52, y=11)
mods['block'].append([0, 0, 1, H - 1])                      # west end of the dunes: sealed (with rocks)
for i, row in enumerate((5, 11, 17, 23, 29)):
    hh = h[row][1] if h[row][1] is not None else h[row][2]
    mods['copies'].append({'from': 'map_0093_22_9/object_00_rock_01', 'name': 'map_0093_22_9/seal_rock_%d' % i, 'dx': -3, 'dz': row - 23, 'dy': (hh if hh is not None else -80) - (h[23][3] or -80)})
# 3. harbour pier, fishing boat, lighthouse (placeholder shapes drawn by the page)
pier = dict(x0=30, x1=31, y0=23, y1=31)
for y in range(pier['y0'], pier['y1'] + 1):
    for x in range(pier['x0'], pier['x1'] + 1): mods['pier_tiles'].append([x, y])
mods['page']['pier'] = dict(pier, deck=-80)
mods['page']['boat'] = dict(x=35.5, z=30.5)
lh = (49, 21)      # 2x2 base on the east beach
mods['block'].append([lh[0], lh[1], lh[0] + 1, lh[1] + 1])
mods['page']['lighthouse'] = dict(x=lh[0] + 1.0, z=lh[1] + 1.0, ground=h[lh[1]][lh[0]])
json.dump(mods, open(G + '/undella_mods.json', 'w'))
print('houses placed:', houses)
print('reachable lighthouse ground', h[lh[1]][lh[0]], 'pier land row', [h[26][x] for x in (30, 31)], [h[27][x] for x in (30, 31)])
