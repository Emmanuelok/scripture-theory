import json,os,engine; from engine import *; from motifs import *; import story
def export(s,name,frame):
    G={}
    for z,c,k in s.panes():
        z=z.intersection(frame)
        for q in (z.geoms if hasattr(z,'geoms') else [z]):
            if q.geom_type=='Polygon' and q.area>10: G.setdefault(k or 'field',{}).setdefault(c,[]).append(path(q))
    json.dump({k:[[c,''.join(d)] for c,d in v.items()] for k,v in G.items()},open(name+'.json','w'),separators=(',',':')); print(name,os.path.getsize(name+'.json')//1024,'KB',list(G))
def grp(s,name): s._g=name
class GS(Scene):
    _g=None
    def add(s,g,pal,cut=one,group=None,lead=None): return Scene.add(s,g,pal,cut,group or s._g)
# ---- the bridge
engine.FULL=box(-20,-20,1220,620); fr=box(0,0,1200,600)
s=GS(5); s._g='field'; s.add(box(0,0,1200,600),NIGHT+BLUE[:2],rays(1000,150,30,[190,330,480,640,820]))
s._g='chasm'; s.add(P((250,330),(950,330),(950,620),(250,620)),['1c1714','2a2320','241d1a','3a1a10'],cells(34,1,1.2)); 
s._g='humanity'; s.add(P((-20,360),(120,340),(290,352),(262,430),(300,500),(250,620),(-20,620)),SLATE+STONE[2:3]+['57514a'],cells(18)); 
for x,p,sk in ((90,PURP,1),(160,TEAL,2),(222,RED,0)): person(s,x,212+(x%3)*6,150,p,SK[sk])
s._g='god'; s.add(P((1220,330),(1060,340),(905,352),(945,430),(900,510),(960,620),(1220,620)),GREEN+LIME,cells(18)); s.add(C(1040,170,132),ORNG+GOLD[:1],rays(1040,170,24)); s.add(C(1040,170,98),GOLD+CREAM[:1],rays(1040,170,20)); s.add(C(1040,170,58),['ffffff']+CREAM[:1],rays(1040,170,12)); tree(s,1130,352,.42,True,5,18); tree(s,960,356,.34,True,8,14); 
s._g='cross'; s.add(U(R(566,70,68,560),R(236,330,728,54)),EARTH+['8e4a1e','a5601f'],lambda g,r: strips(0,72,0,600,350)(g,r) if False else both(0,58,90,96,600,330)(g,r)); 
s.add(C(600,200,0.1),EARTH)
export(s,'bridge',fr)
open('out/bridge.svg','w').write(svg(s.panes(),1200,600,anim=False))
# ---- the shield of the Trinity
engine.FULL=box(-20,-20,640,640); s=GS(3)
A={'father':(118,122),'son':(482,122),'spirit':(300,506)}; O=(300,256)
sh=Polygon(curve([(12,16),(300,16),(588,16)])+curve([(588,16),(588,260),(490,490),(300,640)])+curve([(300,640),(110,490),(12,260),(12,16)])).buffer(0)
s._g='field'; s.add(sh.buffer(9),GOLD+ORNG[:1],rays(300,280,44)); s.add(sh,BLUE+NIGHT[:2],rays(300,243,24,[120,230,330]))
bd=lambda a,b,w: L([a,b],w,'flat')
for k,(a,b) in {'father-son':('father','son'),'son-spirit':('son','spirit'),'father-spirit':('father','spirit')}.items(): s._g=k; an=math.degrees(math.atan2(A[b][1]-A[a][1],A[b][0]-A[a][0])); m=((A[a][0]+A[b][0])/2,(A[a][1]+A[b][1])/2); s.add(bd(A[a],A[b],46),CREAM+['ffffff'],strips(an+90,86,-43,*m))
for k in A: s._g=k+'-god'; an=math.degrees(math.atan2(O[1]-A[k][1],O[0]-A[k][0])); m=(A[k][0]*.46+O[0]*.54,A[k][1]*.46+O[1]*.54); s.add(bd(A[k],O,44),GOLD,strips(an+90,120,-60,*m))
for k,p in (('father',RED),('son',PURP),('spirit',TEAL+TURQ[:1])): s._g=k; x,y=A[k]; s.add(C(x,y,88),GOLD+CREAM[:1],rays(x,y,20)); s.add(C(x,y,70),p,rays(x,y,14)); s.add(C(x,y,50),p[:1])
s._g='god'; s.add(C(*O,70),ORNG+GOLD[:1],rays(*O,18)); s.add(C(*O,50),['fff8e6'])
export(s,'trinity',box(-5,-5,605,655)); open('out/trinity.svg','w').write(svg(s.panes(),600,655,anim=False,bg=False))
