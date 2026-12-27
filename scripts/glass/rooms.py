# Seven windows, seven days (Genesis 1:1-2:3). Each region is one solid colour, cut by lead.
import numpy as np, cv2, math
from scipy.spatial import cKDTree
W,H=520,2600
yy,xx=np.mgrid[0:H,0:W].astype('f4'); U=xx/W; V=yy/H
def hexc(h): h=h.lstrip('#'); return np.array([int(h[i:i+2],16) for i in (0,2,4)],'f4')
def poly(pts,close=True):
    m=np.zeros((H,W),'u1'); cv2.fillPoly(m,[np.round(np.array(pts)*[W,H]).astype('i4')],1); return m.astype(bool)
def disc(cx,cy,r,ry=None): return ((xx-cx*W)/(r*W))**2+((yy-cy*H)/((ry or r)*W))**2<1
def cells(seed,n,sx=1.,sy=1.):
    r=np.random.default_rng(seed); p=np.c_[r.uniform(-.1,1.1,n)*W,r.uniform(-.03,1.03,n)*H]
    for _ in range(2): # even them out a little
        g=np.c_[r.uniform(-.1,1.1,n*12)*W,r.uniform(-.03,1.03,n*12)*H]; _,i=cKDTree(p*[sx,sy]).query(g*[sx,sy]); p=np.array([g[i==k].mean(0) if (i==k).any() else p[k] for k in range(n)])
    return cKDTree(p*[sx,sy]).query(np.c_[xx.ravel()*sx,yy.ravel()*sy])[1].reshape(H,W)
def rays(cx,cy,n,rings,ph=0.):
    a=np.arctan2(yy-cy*H,xx-cx*W)+ph; r=np.hypot(yy-cy*H,xx-cx*W)/W; return (np.floor(a/(2*np.pi)*n).astype(int)%n)*50+np.digitize(r,rings)
class Win:
    all=[]
    def __init__(s,seed): s.id=np.zeros((H,W),'i8'); s.col=np.zeros((H,W,3),'f4'); s.k=0; s.seed=seed; Win.all.append(s)
    def add(s,mask,pal,cell=None,seed=0,jit=9):
        s.k+=1; c=np.zeros((H,W),int) if cell is None else cell; pal=[hexc(p) for p in pal]; r=np.random.default_rng(s.seed*100+s.k+seed); n=int(c.max())+1; ch=r.integers(0,len(pal),n); T=np.array([pal[q] for q in ch])+r.normal(0,jit,(n,1)); s.col[mask]=T[c[mask]]; s.id[mask]=s.k*100000+c[mask]
    def done(s,lead=5):
        i=s.id; e=np.zeros((H,W),'u1'); e[:-1]|=(i[:-1]!=i[1:]); e[:,:-1]|=(i[:,:-1]!=i[:,1:]); e[:4]=e[-4:]=1; e[:,:4]=e[:,-4:]=1; e=cv2.dilate(e,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(lead,lead)))
        for q in np.linspace(0,H,9)[1:-1]: e[int(q)-4:int(q)+4]=1   # iron bars
        c=np.clip(s.col,0,255); c[e>0]=(6,6,9); return c.astype('u1')
def wave(y0,amp,f,ph): return V>y0+amp*np.sin(U*2*np.pi*f+ph)+amp*.4*np.sin(U*2*np.pi*f*2.3+ph*1.7)
D=[]
# 1 light
w=Win(1); w.add(V>-1,['0B1238','111B52','0A0F2B','16246B'],cells(11,90,1,.7)); 
w.add(disc(.5,.30,1.5),['1C3AA8','23309A','2C1F86'],rays(.5,.30,14,[.9,1.2])); w.add(disc(.5,.30,.92),['E8541E','F0761A','D93A1C'],rays(.5,.30,18,[.72],.1)); w.add(disc(.5,.30,.68),['F9B21A','FCC53A','F59A12'],rays(.5,.30,18,[.5],.25)); w.add(disc(.5,.30,.40),['FFF3CF','FFE9A6','FFF9E8'],rays(.5,.30,10,[.2])); D.append(w.done())
# 2 waters
w=Win(2); w.add(V>-1,['9ED8EA','C9ECF2','7CC6E2'],cells(21,46,.6,1.5)); 
for j,(y,p) in enumerate([(.10,['4FB3DB','2F9BD0']),(.20,['1F7FC4','2B8ED0']),(.30,['E9F6F6','D5EEF2'])]): w.add(wave(y,.018,1.2,j*1.3),p,cells(22+j,60,.5,2.2))
w.add(V>.40,['F4F9F7','E3F2F3'],cells(27,40,.6,1.6))
for j,y in enumerate(np.linspace(.52,.95,8)): w.add(wave(y,.016,1.3 if j%2 else 1.0,j*1.9),[['0E5FA8','1470B8'],['0A4A92','0F57A2'],['11A0B0','17B0B8'],['0B3C80','0E4790']][j%4],cells(40+j,70,.45,2.4))
D.append(w.done())
# 3 tree and fruit
w=Win(3); w.add(V>-1,['F6D978','F3C94F','F9E6A4','EFB93A'],cells(31,60)); w.add(V>.80,['7A3B18','8E4A1E','6A2F14'],cells(32,50,.6,2.)); w.add(wave(.76,.012,.8,.4)&(V<.83),['2E7D32','3B8F3A'],cells(33,40,.8,1.5))
tr=[(.44,.80),(.47,.55),(.45,.36),(.55,.36),(.53,.55),(.58,.80)]; w.add(poly(tr),['5A2A12','6B3416'],cells(34,40,1.,.5))
r=np.random.default_rng(3)
for k in range(30):
    a=r.uniform(0,2*np.pi); q=math.sqrt(r.uniform(0,1)); cx=.5+q*.46*math.cos(a); cy=.30+q*.17*math.sin(a); an=r.uniform(0,np.pi); L=r.uniform(.17,.27); X=(xx-cx*W)*math.cos(an)+(yy-cy*H)*math.sin(an); Y=-(xx-cx*W)*math.sin(an)+(yy-cy*H)*math.cos(an); m=(np.abs(Y)<.42*L*W*np.clip(1-(X/(L*W))**2,0,1)); w.add(m,['1E7A34','2F9A3F','0F5C2A','6FB52E','137046','98C93C'],(Y>0).astype(int))
for k in range(9):
    a=r.uniform(0,2*np.pi); q=math.sqrt(r.uniform(.05,1)); w.add(disc(.5+q*.38*math.cos(a),.31+q*.14*math.sin(a),.062),['D7261E','E23B22'])
D.append(w.done())
# 4 sun moon stars
w=Win(4); w.add(V>-1,['151A5E','1B2478','10144A','232E92'],cells(41,80)); w.add(V>.52,['F08A1C','F5A02A','EC7016'],cells(42,40,1,1)); w.add(disc(.5,.73,.80),['F9C22E','FBD255'],rays(.5,.73,20,[.6])); w.add(disc(.5,.73,.46),['E5341C','EF4A1E','D92A1A'],rays(.5,.73,8,[.2])); w.add(disc(.48,.22,.36),['F3F1E4','E4E6EE'],cells(43,120)); w.add(disc(.62,.205,.31),['1B2478','151A5E'],cells(44,90))
for k in range(16):
    cx,cy=r.uniform(.06,.94),r.uniform(.03,.50); R=r.uniform(.035,.085)
    if math.hypot(cx-.5,(cy-.22)*5)<.42: continue
    p=[]; 
    for q in range(8): a=q*np.pi/4-np.pi/2; rr=R if q%2==0 else R*.36; p.append((cx+rr*math.cos(a),cy+rr*math.sin(a)*W/H))
    w.add(poly(p),['FFE27A','FFF4CC','F9C22E'])
D.append(w.done())
# 5 fish and birds
w=Win(5); w.add(V>-1,['8FD3E8','B9E5EE','F7D9C4','A7DDEB'],cells(51,60)); w.add(wave(.46,.015,1.1,.5),['0F8C96','12A0A4','0B7683'],cells(52,90,.5,2.)); w.add(wave(.74,.015,1.,2.1),['0B4F7A','0E5F8C','083E66'],cells(53,70,.5,2.))
def fish(cx,cy,L,fl,pal):
    X=(xx-cx*W)*fl/(L*W); Y=(yy-cy*H)/(L*W); b=np.abs(Y)<.44*np.clip(1-X**2,0,1)**.8; t=(X>-1.5)&(X<-.80)&(np.abs(Y)<(-X-.70)*.62); w.add(t,pal); w.add(b,pal,np.digitize(X,[-.55,-.2,.15,.5])); w.add((X-.68)**2+(Y+.08)**2<.006,['FFFFFF'])
for a in [(.40,.55,.30,1,['F26A1B','F9A11B']),(.62,.63,.27,-1,['E5341C','F26A1B']),(.36,.71,.24,1,['F9C22E','FBE08A']),(.60,.80,.32,-1,['F26A1B','F9C22E','E5341C']),(.38,.90,.26,1,['F4F1E2','F9C22E'])]: fish(*a)
def bird(cx,cy,s,fl,pal):
    P=np.array([(-1,-.1),(-.35,-.18),(-.15,-1.1),(.15,-.22),(.75,-.28),(1.1,-.1),(.7,.05),(.2,.30),(-.4,.22),(-1.15,.32)]); w.add(poly([(cx+x*fl*s,cy+y*s*W/H) for x,y in P]),pal,(xx>cx*W+fl*.12*s*W).astype(int))
for a in [(.42,.12,.32,1,['FFFFFF','F1F4F6']),(.62,.23,.27,-1,['D7261E','E5341C']),(.38,.33,.30,1,['F9C22E','FBD255'])]: bird(*a)
D.append(w.done())
# 6 the two, under one arch of light
w=Win(6); w.add(V>-1,['B3181C','C9241F','9A1218','D9352A'],cells(61,70)); w.add(disc(.5,.42,.74,1.7),['F08A1C','F5A02A','E9721A'],rays(.5,.42,16,[.5])); w.add(V>.84,['1E6B3A','2A7F45','155530'],cells(62,40,.7,1.6))
def person(cx,top,s,pal,skin):
    h=s*W/H; w.add(poly([(cx-.07*s,top+.24*h),(cx+.07*s,top+.24*h),(cx+.15*s,top+.31*h),(cx+.20*s,top+.46*h),(cx+.21*s,top+1.2*h),(cx+.17*s,top+1.35*h),(cx+.29*s,top+2.75*h),(cx-.29*s,top+2.75*h),(cx-.17*s,top+1.35*h),(cx-.21*s,top+1.2*h),(cx-.20*s,top+.46*h),(cx-.15*s,top+.31*h)]),pal,np.digitize(V,[top+.62*h,top+1.35*h,top+2.05*h])*2+(xx>cx*W).astype(int)); w.add(disc(cx,top+.10*h,.155*s,.19*s),skin)
person(.30,.40,.92,['1B2478','23309A','151A5E'],['5A2A12']); person(.70,.425,.86,['F3F1E4','FFFFFF','E4E6EE'],['7A3B18'])
D.append(w.done())
# 7 rest
w=Win(7); w.add(V>-1,['F5B7C5','F9D0D3','EE9BB2','FBE3DC'],cells(71,56,.7,1.4)); w.add(disc(.5,.46,.62),['FFF1D6','FFE3B0'],rays(.5,.46,14,[.42])); w.add(disc(.5,.46,.34),['FFFFFF','FFF8EA'],rays(.5,.46,8,[])); 
for j,y in enumerate([.56,.63,.70,.77,.84,.91]): w.add(wave(y,.007,.6,j*2.),[['C2417C','CF5288'],['8E2A78','9C3584'],['6A2182','75298E'],['4B1C7E','552389'],['341A70','3D207C'],['231459','2B1968']][j],cells(80+j,42,.35,2.6))
bird(.5,.20,.42,1,['FFFFFF','F4F6F8']); D.append(w.done())

import sys; sys.path.insert(0,'/home/claude/glass'); import engine; from shapely.geometry import Polygon,Point,box; svg=engine.svg; import os
OUT='/home/claude/glass/out'; names=['today','bible','grow','pray','library','together','me']
for n,w in zip(names,Win.all):
    ids,inv=np.unique(w.id,return_inverse=True); inv=inv.reshape(w.id.shape); P_=[]
    for k in range(len(ids)):
        m=(inv==k).astype('u1'); cs,h=cv2.findContours(m,cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE)
        if h is None: continue
        col='%02x%02x%02x'%tuple(int(v) for v in np.clip(w.col[m>0].mean(0),0,255))
        for c,hh in zip(cs,h[0]):
            if hh[3]>=0 or cv2.contourArea(c)<30: continue
            q=Polygon(c[:,0].astype(float)).buffer(.8).simplify(1.6)
            if hh[2]>=0:
                j=hh[2]
                while j>=0:
                    if cv2.contourArea(cs[j])>60: q=q.difference(Polygon(cs[j][:,0].astype(float)).buffer(.5).simplify(1.6))
                    j=h[0][j][0]
            for z in (q.geoms if hasattr(q,'geoms') else [q]):
                if z.geom_type=='Polygon' and z.area>30: P_.append((z,col,None))
    f=(W/2,H*.30); arch2=Point(W/2,W/2).buffer(W/2-3,quad_segs=24).union(box(3,W/2,W-3,H-3))
    open(f'{OUT}/room-{n}.svg','w').write(svg(P_,W,H,lead=7,focus=f,clip=arch2,anim=False,bars=[int(v) for v in np.linspace(0,H,9)[1:-1]])); print(n,len(P_),os.path.getsize(f'{OUT}/room-{n}.svg')//1024)
