import xml.etree.ElementTree as ET, json, sys
ns={'c':'http://www.collada.org/2005/11/COLLADASchema'}
C=lambda t:'{http://www.collada.org/2005/11/COLLADASchema}'+t
r=ET.parse('/tmp/und/x/Undella Town.dae').getroot()
# images
img={}
for im in r.find('c:library_images',ns):
    img[im.get('id')]=im.find('c:init_from',ns).text.replace('%20',' ')
# effects -> image
eff={}
for e in r.find('c:library_effects',ns):
    tx=None
    for t in e.iter(C('texture')): tx=t.get('texture')
    # sampler -> surface -> image
    surf={}
    for np_ in e.iter(C('newparam')):
        sid=np_.get('sid')
        s=np_.find('c:surface',ns)
        if s is not None: surf[sid]=s.find('c:init_from',ns).text
        sm=np_.find('c:sampler2D',ns)
        if sm is not None: surf[sid]=('S',sm.find('c:source',ns).text)
    v=tx
    seen=0
    while v in surf and seen<5:
        v=surf[v]; 
        if isinstance(v,tuple): v=v[1]
        seen+=1
    if v is None or img.get(v,v) is None:
        c=e.find('.//c:diffuse/c:color',ns)
        if c is not None:
            rgb=[float(x) for x in c.text.split()[:3]]
            eff[e.get('id')]='_c%02x%02x%02x.png'%tuple(int(round(max(0,min(1,x))**(1/2.2)*255)) for x in rgb)
            continue
    eff[e.get('id')]=img.get(v,v)
    # alpha / double sided hints
mat={}
for m in r.find('c:library_materials',ns):
    ie=m.find('c:instance_effect',ns).get('url')[1:]
    mat[m.get('id')]=eff.get(ie)
geo={}
for g in r.find('c:library_geometries',ns):
    me=g.find('c:mesh',ns)
    srcs={s.get('id'):s for s in me.findall('c:source',ns)}
    def farr(sid,srcs=srcs):
        s=srcs[sid]; return [float(x) for x in s.find('c:float_array',ns).text.split()]
    vtx=me.find('c:vertices',ns)
    vin={i.get('semantic'):i.get('source')[1:] for i in vtx.findall('c:input',ns)}
    prims=[]
    for p in list(me.findall('c:triangles',ns))+list(me.findall('c:polylist',ns)):
        inputs=[(i.get('semantic'),i.get('source')[1:],int(i.get('offset'))) for i in p.findall('c:input',ns)]
        stride=max(o for _,_,o in inputs)+1
        idx=[int(x) for x in p.find('c:p',ns).text.split()]
        if p.tag==C('polylist'):
            vc=[int(x) for x in p.find('c:vcount',ns).text.split()]
        else:
            vc=[3]*int(p.get('count'))
        prims.append((p.get('material'),inputs,stride,idx,vc))
    geo[g.get('id')]=(srcs,vin,prims,farr)
json.dump({'img':img,'mat':mat},open('/tmp/und/mats.json','w'))
print(len(geo),'geoms', len(mat),'materials')
# controllers -> geometry
ctrl={}
for c in r.find('c:library_controllers',ns):
    sk=c.find('c:skin',ns); ctrl[c.get('id')]=sk.get('source')[1:]

# ---- flatten the scene ----
import math
def mmul(a,b):
    return [sum(a[i*4+k]*b[k*4+j] for k in range(4)) for i in range(4) for j in range(4)]
def parse_m(n):
    m=n.find('c:matrix',ns)
    if m is None: return [1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]
    return [float(x) for x in m.text.split()]
def xf(m,p): return [m[0]*p[0]+m[1]*p[1]+m[2]*p[2]+m[3], m[4]*p[0]+m[5]*p[1]+m[6]*p[2]+m[7], m[8]*p[0]+m[9]*p[1]+m[10]*p[2]+m[11]]
def xfn(m,p):
    v=[m[0]*p[0]+m[1]*p[1]+m[2]*p[2], m[4]*p[0]+m[5]*p[1]+m[6]*p[2], m[8]*p[0]+m[9]*p[1]+m[10]*p[2]]
    l=math.sqrt(sum(c*c for c in v)) or 1; return [c/l for c in v]
out=[]   # entries: dict(obj=name, tex=, pos=[], uv=[], nor=[], idx=[])
bind={}
for c in r.find('c:library_controllers',ns):
    sk=c.find('c:skin',ns); b=sk.find('c:bind_shape_matrix',ns)
    bind[c.get('id')]=[float(x) for x in b.text.split()] if b is not None else [1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]
def emit(objname,gid,matbind,world,bsm):
    srcs,vin,prims,farr=geo[gid]
    M=mmul(world,bsm)
    P=farr(vin['POSITION'])
    for (mname,inputs,stride,idx,vc) in prims:
        sem={s:(src,off) for s,src,off in inputs}
        tex=mat.get(matbind.get(mname,mname))
        pos=[];uv=[];nor=[];ind=[]
        cache={}
        vsrc=sem['VERTEX'][0]
        # UV / NORMAL may be direct or through vertices
        tsrc=sem.get('TEXCOORD'); nsrc=sem.get('NORMAL')
        T=farr(tsrc[0]) if tsrc else None
        N=farr(nsrc[0]) if nsrc else (farr(vin['NORMAL']) if 'NORMAL' in vin else None)
        if T is None and 'TEXCOORD' in vin: T=farr(vin['TEXCOORD'])
        p=0
        for cnt in vc:
            face=[]
            for k in range(cnt):
                row=idx[p*stride:(p+1)*stride]; p+=1
                vi=row[sem['VERTEX'][1]]
                ti=row[tsrc[1]] if tsrc else vi
                ni=row[nsrc[1]] if nsrc else vi
                key=(vi,ti,ni)
                if key not in cache:
                    cache[key]=len(pos)//3
                    pos+= [round(c,3) for c in xf(M,P[vi*3:vi*3+3])]
                    uv+= [round(T[ti*2],4),round(T[ti*2+1],4)] if T else [0,0]
                    nor+= [round(c,3) for c in xfn(M,N[ni*3:ni*3+3])] if N else [0,1,0]
                face.append(cache[key])
            for k in range(1,cnt-1): ind+=[face[0],face[k],face[k+1]]
        out.append(dict(obj=objname,tex=tex,pos=pos,uv=uv,nor=nor,idx=ind))
def visit(n,world,objname):
    m=mmul(world,parse_m(n))
    nm=objname or n.get('id')
    if (n.get('name') or '').startswith('door_door'): nm=nm+'#door'
    for ch in n:
        t=ch.tag.split('}')[1]
        if t=='instance_controller':
            cid=ch.get('url')[1:]
            mb={}
            for im in ch.iter(C('instance_material')): mb[im.get('symbol')]=im.get('target')[1:]
            emit(nm,ctrl[cid],mb,m,bind[cid])
        elif t=='instance_geometry':
            mb={}
            for im in ch.iter(C('instance_material')): mb[im.get('symbol')]=im.get('target')[1:]
            emit(nm,ch.get('url')[1:],mb,m,[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1])
        elif t=='node' and ch.get('type')!='JOINT':
            visit(ch,m,(nm if objname else (CHUNK+'/'+ch.get('name') if ch.get('name','').startswith('object_') or ch.get('name')=='terrain' else None)))
vs=r.find('c:library_visual_scenes',ns)
for sc in vs:
    for n in sc.findall('c:node',ns):
        CHUNK=n.get('id')
        visit(n,[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],None)
json.dump(out,open('/tmp/und/flat.json','w'))
print(len(out),'meshes')
