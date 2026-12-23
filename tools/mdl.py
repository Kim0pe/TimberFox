import struct,os,re
import numpy as np
D='/tmp/game2/3Dgame/home18.cd/'
def skin(b,o,typ,w,h):
    t=typ&7;n=w*h
    bpp={0:1,2:2,3:2,4:3,5:4}[t]
    raw=np.frombuffer(b,np.uint8,n*bpp,o)
    if t==2:
        v=raw.view(np.uint16).astype(np.uint32) if o%2==0 else np.frombuffer(raw.tobytes(),np.uint16).astype(np.uint32)
        im=np.stack([(v>>11)*255//31,((v>>5)&63)*255//63,(v&31)*255//31],1).astype(np.uint8).reshape(h,w,3)
    elif t==3:
        v=np.frombuffer(raw.tobytes(),np.uint16).astype(np.uint32)
        im=np.stack([((v>>8)&15)*17,((v>>4)&15)*17,(v&15)*17,(v>>12)*17],1).astype(np.uint8).reshape(h,w,4)
    elif t==4: im=raw.reshape(h,w,3)[:,:,::-1].copy()
    elif t==5: im=raw.reshape(h,w,4)[:,:,[2,1,0,3]].copy()
    size=n*bpp
    if typ&8: size+=(n//4+n//16+n//64)*bpp
    return im,o+size
def load(f):
    b=open(D+f,'rb').read(); v=b[:4]
    R={'name':f,'skins':[],'fmt':v.decode()}
    if v in(b'MDL5',b'MDL4'):
        sc=np.array(struct.unpack_from('<3f',b,8));of=np.array(struct.unpack_from('<3f',b,20))
        ns,sw,sh,nv,nt,nf,nst,fl,sy=struct.unpack_from('<9i',b,48);o=84
        for i in range(ns):
            typ,=struct.unpack_from('<i',b,o);o+=4
            w,h=sw,sh
            if v==b'MDL5': w,h=struct.unpack_from('<ii',b,o);o+=8
            im,o=skin(b,o,typ,w,h);R['skins'].append(im)
        h,w=R['skins'][0].shape[:2]
        R['uv']=np.frombuffer(b,'<i2',nst*2,o).reshape(-1,2)/np.array([w,h]);o+=nst*4
        t=np.frombuffer(b,'<i2',nt*6,o).reshape(-1,6);o+=nt*12
        R['tv'],R['tt']=t[:,:3],t[:,3:]
        F=[];N=[]
        for i in range(nf):
            typ,=struct.unpack_from('<i',b,o);o+=4
            if typ==2:
                N.append(b[o+16:o+32].split(b'\0')[0].decode('latin1'));o+=32
                p=np.frombuffer(b,'<u2',nv*4,o).reshape(-1,4)[:,:3];o+=nv*8
            else:
                N.append(b[o+8:o+24].split(b'\0')[0].decode('latin1'));o+=24
                p=np.frombuffer(b,'u1',nv*4,o).reshape(-1,4)[:,:3];o+=nv*4
            F.append(p*sc+of)
        R['frames']=np.array(F);R['fn']=N
    else:
        ver,nb,ng,ds,el,ml=struct.unpack_from('<6i',b,4);S=struct.unpack_from('<10H',b,28);o=48
        assert ng==1 and nb==0,(ng,nb)
        typ,df,mw,_,gs=struct.unpack_from('<4Bi',b,o)
        ns,nst,nt,nv,nf=struct.unpack_from('<5i',b,o+24);o+=44
        for i in range(ns):
            typ=b[o];w,h=struct.unpack_from('<ii',b,o+4);nm=b[o+12:o+28];o+=28
            print(f,'skin',typ,w,h,nm)
            if typ&7: im,o=skin(b,o,typ&15,w,h);R['skins'].append(im)
            if typ&0x10: o+=S[3]
            if typ&0x20: l,=struct.unpack_from('<i',b,o);o+=4+l
        R['uv']=np.frombuffer(b,'<f4',nst*2,o).reshape(-1,2);o+=nst*S[4]
        a=np.frombuffer(b,'u1',nt*S[5],o).reshape(nt,S[5]);o+=nt*S[5]
        t=np.frombuffer(a[:,:12].tobytes(),'<u2').reshape(-1,6);R['tv'],R['tt']=t[:,:3],t[:,3:]
        if S[5]>=16: R['mat']=np.frombuffer(a[:,12:16].tobytes(),'<i4')
        def verts(o,n,s):
            a=np.frombuffer(b,'u1',n*s,o).reshape(n,s)
            return np.frombuffer(a[:,:12].tobytes(),'<f4').reshape(-1,3).astype(float),np.frombuffer(a[:,12:14].tobytes(),'<u2')
        base,_=verts(o,nv,S[6]);o+=nv*S[6]
        F=[];N=[]
        for i in range(nf):
            N.append(b[o:o+16].split(b'\0')[0].decode('latin1'));c,tm=struct.unpack_from('<ii',b,o+16);o+=S[9]
            p=base.copy()
            if c: q,ix=verts(o,c,S[7]);p[ix]=q
            o+=c*S[7]+tm*S[8];F.append(p)
        R['frames']=np.array(F);R['fn']=N
    R['left']=len(b)-o
    return R
if __name__=='__main__':
    from PIL import Image
    for f in ['fox.mdl','blackfox.mdl','white_chix.MDL','red_chix.MDL','golden_chix.MDL','black_chix.MDL','crate.MDL','tree.MDL','blue_orb.mdl','red_orb.mdl','green_orb.mdl','yellow_orb.mdl','white_orb.mdl']:
        R=load(f);fr=R['frames'];g={}
        for n in R['fn']:
            k=re.sub(r'\s*\d+$','',n);g[k]=g.get(k,0)+1
        print(f,R['fmt'],'left',R['left'],'frames',fr.shape,'tris',len(R['tv']),'uv',R['uv'].min(0),R['uv'].max(0),g,'bbox',fr[0].min(0).round(1),fr[0].max(0).round(1),'mats',set(R.get('mat',[])))
        for i,s in enumerate(R['skins']): Image.fromarray(s).save('/tmp/assets/'+f.split('.')[0]+f'_skin{i}.png')
