# Cuts the house, lab and sign models out of the Nuvema Town model (flat.json from parse_town.py)
# and re-centres them so Newark can place copies anywhere. Output: game/newark_models.js
import json, collections
d = json.load(open('/tmp/nuvema/flat.json'))
tid = lambda m: (m['tex'] or '').split('_')[-1].replace('.png', '')
def bbox(m):
    P = m['pos']; xs=P[0::3]; ys=P[1::3]; zs=P[2::3]
    return min(xs),max(xs),min(ys),max(ys),min(zs),max(zs)
def inter(ms, ox, oy, oz):
    v=[]; idx=[]; base=0
    for m in ms:
        n=len(m['pos'])//3
        for i in range(n):
            p=m['pos'][i*3:i*3+3]
            v += [round(p[0]-ox,3), round(p[1]-oy,3), round(p[2]-oz,3)] + m['uv'][i*2:i*2+2] + m['nor'][i*3:i*3+3]
        idx += [base+i for i in m['idx']]; base+=n
    return v, idx
def template(obj, with_door=True):
    ms=[m for m in d if m['obj']==obj]
    doorms=[m for m in ms if with_door and (tid(m) in ('0049','0073') or (tid(m)=='0042' and len(m['idx'])//3<=2))]
    body=[m for m in ms if m not in doorms]
    if doorms:
        main=[m for m in doorms if tid(m) in ('0049','0073')][0]
        x0,x1,y0,y1,z0,z1=bbox(main); ox=(x0+x1)/2; oz=(z0+z1)/2
    else:
        xs=[bbox(m) for m in ms if tid(m)!='0029']; ox=sum((b[0]+b[1])/2 for b in xs)/len(xs); oz=sum((b[4]+b[5])/2 for b in xs)/len(xs)
    oy=2.0
    groups=collections.OrderedDict()
    for m in body: groups.setdefault(tid(m),[]).append(m)
    out=dict(groups=[dict(t=t, v=inter(g,ox,oy,oz)[0], i=inter(g,ox,oy,oz)[1]) for t,g in groups.items()])
    if doorms:
        out['door']=dict(parts=[dict(t=tid(m), v=inter([m],ox,oy,oz)[0], i=inter([m],ox,oy,oz)[1]) for m in doorms],
                         hinge=[round(x1-ox,3), 0], x=[round(x0-ox,3), round(x1-ox,3)], y=[round(y0-oy,3), round(y1-oy,3)], z=round(0,3))
    return out
M=dict(house=template('object_05_t1_house_02'), lab=template('object_08_t1_labo_01'),
       sign_town=template('object_03_sign02', False), sign_lab=template('object_04_sign03', False))
open('newark_models.js','w').write('const MODELS = '+json.dumps(M, separators=(',',':'))+';\n')
import os; print(os.path.getsize('newark_models.js'))
for k,v in M.items(): print(k,[g['t'] for g in v['groups']], v.get('door',{}).get('hinge'))
