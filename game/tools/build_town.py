# Builds game/town_data.js from /tmp/nuvema/flat.json (produced by parse_town.py)
import json, math, collections
d = json.load(open('/tmp/nuvema/flat.json'))
N = 32
def tid(m):
    t = m['tex'] or ''
    return t.split('_')[-1].replace('.png', '')
def bbox(m):
    P = m['pos']; xs=P[0::3]; ys=P[1::3]; zs=P[2::3]
    return min(xs),max(xs),min(ys),max(ys),min(zs),max(zs)
def tiles_of(x0,x1,z0,z1,shrink=0.5):
    out=[]
    for tx in range(int((x0+256+shrink)//16), int((x1+256-shrink)//16)+1):
        for tz in range(int((z0+256+shrink)//16), int((z1+256-shrink)//16)+1):
            if 0<=tx<N and 0<=tz<N: out.append((tx,tz))
    return out
def tri_tiles(m):
    P=m['pos']; I=m['idx']; s=set()
    for k in range(0,len(I),3):
        pts=[P[I[k+j]*3:I[k+j]*3+3] for j in range(3)]
        xs=[p[0] for p in pts]; zs=[p[2] for p in pts]
        for t in tiles_of(min(xs),max(xs),min(zs),max(zs),0.01): s.add(t)
    return s
BLEND = {'0012','0015','0029','0074'}
groups = collections.OrderedDict(); doors = []; houses = collections.defaultdict(list)
for m in d:
    t = tid(m); obj = m['obj']
    is_house = obj.startswith('object_') and ('house' in obj or 'labo' in obj)
    if is_house:
        nm = len(m['idx'])//3
        if t in ('0049','0073') or (t=='0042' and nm<=2):
            doors.append((obj,t,m)); continue
    groups.setdefault(t, []).append(m)
    if obj!='terrain' and t!='0029' and t!='0074': houses[obj].append(m)
def interleave(ms):
    v=[]; idx=[]; base=0
    for m in ms:
        n=len(m['pos'])//3
        for i in range(n): v += m['pos'][i*3:i*3+3]+m['uv'][i*2:i*2+2]+m['nor'][i*3:i*3+3]
        idx += [base+i for i in m['idx']]; base+=n
    return v, idx
out_groups=[]
for t,ms in groups.items():
    v,i = interleave(ms)
    assert len(v)//8 < 65536, t
    out_groups.append(dict(t=t, blend=t in BLEND, v=[round(x,3) for x in v], i=i))
# doors, grouped per object
dd = collections.OrderedDict()
for obj,t,m in doors: dd.setdefault(obj,[]).append((t,m))
out_doors=[]
for obj,parts in dd.items():
    main = [m for t,m in parts if t in ('0049','0073')][0]
    x0,x1,y0,y1,z0,z1 = bbox(main)
    cx=(x0+x1)/2; cz=(z0+z1)/2
    ps=[]
    for t,m in parts:
        v,i=interleave([m]); ps.append(dict(t=t,v=[round(x,3) for x in v],i=i))
    out_doors.append(dict(obj=obj, hinge=[x1,cz], x=[x0,x1], z=cz, y=[y0,y1], parts=ps))
# ---- collision grid ----
def raster(ids):
    s=set()
    for g in groups:
        if g in ids:
            for m in groups[g]:
                if m['obj']=='terrain' or True: s |= tri_tiles(m)
    return s
land = raster({'0027','0020','0007','0025','0028','0004','0005','0006','0001','0010'})
blocked=set()
for tx in range(N):
    for tz in range(N):
        if (tx,tz) not in land or tz>=24: blocked.add((tx,tz))
# tree cards (tex 26): block the tiles the card line passes through, on both sides of boundaries
for m in groups['0026']:
    P=m['pos']; I=m['idx']
    for k in range(0,len(I),6):
        pts=[P[v*3:v*3+3] for v in set(I[k:k+6])]
        xs=[p[0] for p in pts]; zs=[p[2] for p in pts]
        for t in tiles_of(min(xs)-0.02, max(xs)+0.02, min(zs)-0.02, max(zs)+0.02, 0.0): blocked.add(t)
for g in ('0014','0016'):
    for m in groups[g]:
        for t in tri_tiles(m): blocked.add(t)
# houses, labs, plants, signs
for obj,ms in houses.items():
    x0=min(bbox(m)[0] for m in ms); x1=max(bbox(m)[1] for m in ms)
    z0=min(bbox(m)[4] for m in ms); z1=max(bbox(m)[5] for m in ms)
    for t in tiles_of(x0,x1,z0,z1,1.0): blocked.add(t)
door_tiles=[]
for dd_ in out_doors:
    tx=int((sum(dd_['x'])/2+256)//16); tz=int((dd_['z']+256)//16)
    dd_['tile']=[tx,tz]
    blocked.discard((tx,tz)); blocked.discard((tx,tz+1)); door_tiles.append((tx,tz))
rows=[]
for tz in range(N):
    rows.append(''.join('D' if (tx,tz) in door_tiles else ('#' if (tx,tz) in blocked else '.') for tx in range(N)))
open('/tmp/grid.txt','w').write('\n'.join('%2d %s'%(i,r) for i,r in enumerate(rows)))
js='const TOWN = '+json.dumps(dict(groups=out_groups,doors=out_doors,grid=rows),separators=(',',':'))+';\n'
open('/home/claude/astera-assets/game/town_data.js','w').write(js)
print(len(js)//1024,'KB', [ (x['obj'],x['tile'],x['hinge']) for x in out_doors])

# ---- show grass-only tiles (free and not dirt path) so wild-grass patches can be placed ----
paths = raster({'0025','0028','0004','0005','0006'})
for tz in range(N):
    print('%2d '%tz + ''.join('P' if (tx,tz) in paths and (tx,tz) not in blocked else ('#' if (tx,tz) in blocked else 'o') for tx in range(N)))
