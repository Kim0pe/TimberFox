import struct,sys
sys.path.insert(0,'/tmp/tools')
import numpy as np
from PIL import Image
from mdl import skin
b=open('/tmp/game2/3Dgame/home18.cd/levelmap.wmb','rb').read()
L=[struct.unpack_from('<ii',b,4+8*i) for i in range(16)]
o=L[2][0];n,=struct.unpack_from('<i',b,o);offs=struct.unpack_from(f'<{n}i',b,o+4);print('tex',n,offs)
for k in offs:
    p=o+k;print(b[p:p+16],struct.unpack_from('<6i',b,p+16))
o,l=L[15];print(b[o:o+l].hex(' ',4));print(b[o:o+l])
n,=struct.unpack_from('<i',b,o)
for k in struct.unpack_from(f'<{n}i',b,o+4):
    p=o+k;print('obj type',struct.unpack_from('<i',b,p)[0]); print(struct.unpack_from('<20f',b,p+4)); print(struct.unpack_from('<20i',b,p+4))
V=np.frombuffer(b,'<f4',L[3][1]//4,L[3][0]).reshape(-1,3)
P=np.frombuffer(b,'<f4',L[1][1]//4,L[1][0]).reshape(-1,5)
print('planes');print(P[:,:4].round(2))
T=[ (np.frombuffer(b,'<f4',8,L[6][0]+64*i),struct.unpack_from('<8i',b,L[6][0]+64*i+32)) for i in range(4)]
print(T)
E=np.frombuffer(b,'<i4',L[12][1]//4,L[12][0]).reshape(-1,2);S=np.frombuffer(b,'<i4',L[13][1]//4,L[13][0])
F={}
for i in range(1120):
    pl,sd,fe,ne,ti,a,c,d=struct.unpack_from('<HHiHHiii',b,L[7][0]+24*i)
    vs=[V[E[s][0]] if s>=0 else V[E[-s][1]] for s in S[fe:fe+ne]]
    F.setdefault((pl,ti),[]).append(np.array(vs))
for k,v in F.items():
    a=np.concatenate(v);print(k,len(v),a.min(0),a.max(0))
