# One big window: the whole armour of God (Ephesians 6), every piece its own group.
import json; from engine import *; from motifs import *
s=Scene(7)
s.add(ALL,NIGHT+BLUE[:2],rays(300,300,20,[250,380],9)); s.add(P((250,-20),(350,-20),(520,800),(80,800)),['3b3fb2','2f35a0','4a50c4'],strips(90,64)); horizon(s,730,EARTH,8)
g='prayer'
_add=s.add; s.add=lambda q,pal,cut=one,group=None,lead=None: _add(q,pal,cut,'prayer')
s.add(C(300,86,82),GOLD+ORNG[:1],rays(300,86,18)); s.add(C(300,86,58),SKY[:2]+PALE[:1],rays(300,86,12)); dove(s,300,88,96)
F0=s; s=Scene(11)
# legs, arms and tunic (always lit)
for q in (-1,1): f=lambda z:z if q<0 else flip(z)
sk=['7a3b18','8e4a1e']
for q in (0,1):
    F=(lambda z:z) if q==0 else (lambda z:flip(z)); s.add(F(P((232,520),(288,520),(282,690),(240,690))),sk,strips(0,70))
s.add(P((206,430),(394,430),(420,560),(180,560)),WINE+RED[:2],strips(90,32))
s.add(L([(224,262),(150,340),(176,430)],46),sk,strips(0,60)); s.add(L([(376,262),(450,330),(446,420)],46),sk,strips(0,60))
s.add(R(278,196,44,44),sk)
g='feet'
for q in (0,1):
    F=(lambda z:z) if q==0 else (lambda z:flip(z)); s.add(F(P((236,640),(286,640),(288,700),(288,724),(196,724),(204,700),(236,692))),ORNG+['c98a2a'],strips(0,24),g); s.add(F(R(190,722,100,16)),['c98a2a'],one,g)
g='breastplate'
s.add(blob((214,238),(300,224),(386,238),(398,330),(384,424),(300,440),(216,424),(202,330)),STONE+SLATE[1:2]+['b9c6d8'],both(0,46,90,48,300,232),g); s.add(U(C(212,252,40),C(388,252,40)),['b9c6d8','cfd8e4']+STONE[:1],cells(4),g); s.add(U(R(290,270,20,120),R(256,304,88,20)),GOLD,one,g)
g='belt'
s.add(R(200,418,200,36),GOLD+['c98a2a'],strips(90,34),g); s.add(C(300,436,26),RED[:1]+['ffffff'],rays(300,436,6),g)
g='helmet'
s.add(blob((236,170),(232,96),(300,58),(368,96),(364,170),(350,212),(330,214),(326,170),(274,170),(270,214),(250,212)),SLATE+['b9c6d8']+STONE[:1],strips(90,28),g)
s.add(E(300,166,38,46),sk[1:],one); s.add(blob((236,150),(232,96),(300,58),(368,96),(364,150),(300,138)),['b9c6d8','cfd8e4','a9b8cc'],strips(90,28),g); s.add(blob((292,64),(220,40),(214,-2),(300,18),(386,-2),(380,40),(308,64)),RED,rays(300,70,14),g); s.add(U(P((236,146),(262,146),(268,212),(248,206)),P((364,146),(338,146),(332,212),(352,206))),['b9c6d8','a9b8cc'],one,g)
g='shield'
sh=blob((40,330),(130,290),(220,330),(226,470),(190,600),(130,640),(70,600),(34,470)); s.add(sh.buffer(12),GOLD,rays(130,460,18),g); s.add(sh,RED+WINE[:1],rays(130,460,14,[86]),g); s.add(U(R(116,330,28,270),R(56,434,148,28)).intersection(sh),CREAM+['ffffff'],cells(6),g); s.add(C(130,448,30),GOLD,rays(130,448,8),g)
g='sword'
s.add(P((432,400),(462,400),(466,130),(447,86),(428,130)),['ffffff','e4e6ee','cfd8e4'],strips(0,54),g); s.add(P((432,400),(447,400),(447,86),(428,130)),['b9c6d8','cfd8e4'],strips(0,54),g); s.add(R(398,398,98,22),GOLD,strips(90,34),g); s.add(R(438,420,18,58),EARTH,one,g); s.add(C(447,486,17),GOLD,one,g); s.add(C(447,440,25),sk,one,g)
T=lambda z: scale(z,.84,.84,origin=(300,742))
top=[(T(z),c,k) for z,c,k in s.panes()]; cover=T(U(*[l[0] for l in s.L])); allp=[]
for z,c,k in F0.panes():
    d=z.difference(cover)
    for q in (d.geoms if hasattr(d,'geoms') else [d]):
        if q.geom_type=='Polygon' and q.area>14: allp.append((q,c,k))
allp+=top; out=[(k or ('body' if i>=len(allp)-len(top) else None),c,path(z)) for i,(z,c,k) in enumerate(allp)]
G={}
for k,c,d in out: G.setdefault(k or 'field',{}).setdefault(c,[]).append(d)
json.dump({k:[[c,''.join(d)] for c,d in v.items()] for k,v in G.items()},open('soldier.json','w'),separators=(',',':'))
open('out/soldier.svg','w').write(svg(allp,anim=False)); import os; print(os.path.getsize('soldier.json')//1024,'KB',list(G))
open('out/soldier.a.svg','w').write(svg(allp))
