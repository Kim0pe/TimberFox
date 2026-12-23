# packs models -> one binary (int16 positions, deduped verts per model) + json manifest
import sys,json;sys.path.insert(0,'/tmp/tools')
import numpy as np
from mdl import load
from PIL import Image
OUT='/tmp/web/out/assets/';import os;os.makedirs(OUT,exist_ok=True)
spec={'fox':('fox.mdl',list(range(21))+list(range(26,56,2))+[64]+list(range(71,96,2)),512),
'chix':('white_chix.MDL',list(range(0,60,3))+list(range(61,101,2)),256),'crate':('crate.MDL',[0],512),'tree':('tree.MDL',[0],256),'orb':('blue_orb.mdl',list(range(0,60,3)),512)}
man={};buf=bytearray()
def put(a):
    while len(buf)%4: buf.append(0)
    o=len(buf);buf.extend(a.tobytes());return o
for k,(f,fr,_) in spec.items():
    R=load(f);tv,tt=R['tv'].astype(int),R['tt'].astype(int)
    F=R['frames'][fr].copy()
    if k=='blackfox': F+=np.array([3.0,3.0655781,.48862336])
    # position groups: verts coincident in all frames -> shared normal
    q=np.round(F,2).transpose(1,0,2).reshape(F.shape[1],-1);_,g=np.unique(q,axis=0,return_inverse=True);g=g.reshape(-1)
    sets=[(R['uv'],tt)]
    if k=='chix':
        for n in('red_chix.MDL','golden_chix.MDL','black_chix.MDL'):
            X=load(n);sets.append((X['uv'],X['tt'].astype(int)))
    corners=np.stack([g[tv.reshape(-1)]]+[c for a,t in sets for c in np.round(a[t.reshape(-1)]*2048).astype(int).T],1)
    u,ix=np.unique(corners,axis=0,return_inverse=True);ix=ix.reshape(-1,3)[:,[0,2,1]]
    first=np.zeros(g.max()+1,int);first[g[::-1]]=np.arange(len(g))[::-1]
    lo=F.reshape(-1,3).min(0);hi=F.reshape(-1,3).max(0);sc=(hi-lo)/65535
    P=np.round((F[:,first]-lo)/sc).astype('<u2')
    # delta over time compresses better
    man[k]=dict(frames=len(fr),pts=len(first),verts=len(u),idx=ix.size,lo=lo.tolist(),sc=sc.tolist(),
      oP=put(P),oG=put(u[:,0].astype('<u2')),oUV=put((u[:,1:]).T.reshape(len(sets),2,-1).transpose(0,2,1).astype('<i2')),oI=put(ix.astype('<u2')))
    if 'fox' in k: man[k]['weapon']=np.round(F[:,[529,6787]],2).tolist()
    print(k,man[k]['pts'],len(u),ix.size//3,len(buf))
import struct
h=open('/tmp/game2/3Dgame/home18.cd/terrain.hmp','rb').read()
z=np.frombuffer(h,'<u2',1089*2,261216+36).reshape(-1,2)[:,0]
man['terrain']=dict(oZ=put(z.astype('<u2')))
import base64;json.dump({'base64':base64.b64encode(buf).decode()},open(OUT+'models-data.json','w'));json.dump(man,open(OUT+'models.json','w'),separators=(',',':'))
import gzip;print(len(buf),len(gzip.compress(bytes(buf))))
A='/tmp/assets/'
for n in ['fox','blackfox','white_chix','red_chix','golden_chix','black_chix','crate','blue_orb','red_orb','green_orb','yellow_orb','white_orb']:
    im=Image.open(A+n+'_skin0.png').convert('RGB')
    if 'orb' in n: im=im.resize((256,256))
    im.save(OUT+n+'.jpg',quality=88)
Image.open(A+'terrain.png').convert('RGB').save(OUT+'terrain.jpg',quality=92)
Image.open(A+'tree_skin0.png').save(OUT+'tree.png')
