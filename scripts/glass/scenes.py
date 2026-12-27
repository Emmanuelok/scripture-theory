from engine import *
# palettes
NIGHT=['151a5e','1b2478','10144a','232e92','0f1140']; BLUE=['1c3aa8','23309a','1a4fc0','15338f']; SEA=['0e5fa8','1470b8','0a4a92','0f57a2','0b3c80']; TURQ=['11a0b0','17b0b8','0f8c96']; SKY=['8fd3e8','b9e5ee','a7ddeb','7cc6e2']; PALE=['e9f6f6','d5eef2','f4f9f7']; CREAM=['fff3cf','ffe9a6','fff9e8','f9e6a4']; GOLD=['f9b21a','fcc53a','f59a12','fbd255']; ORNG=['f08a1c','f5a02a','ec7016','e8541e']; RED=['d7261e','e23b22','b3181c','c9241f']; WINE=['7a0f22','8f1730','650b1c']; GREEN=['1e7a34','2f9a3f','0f5c2a','137046']; LIME=['6fb52e','98c93c','83c033']; EARTH=['7a3b18','8e4a1e','6a2f14','5a2a12']; SAND=['e8b96a','f0c98a','dca654']; WHITE=['ffffff','f1f4f6','e4e6ee']; PINK=['f5b7c5','f9d0d3','ee9bb2','fbe3dc']; MAG=['c2417c','cf5288','a93a78']; PURP=['6a2182','75298e','4b1c7e','8e2a78']; YEL=['f6d978','f3c94f','f9e6a4','efb93a']; STONE=['b9b2a4','cfc8ba','a49c8d','ded8cb']; SLATE=['4a5a6e','5b6d82','3b4a5c']; BROWN=['5a2a12','7a3b18']; TEAL=['0f8c96','12a0a4','0b7683']; DEEP=['0b4f7a','0e5f8c','083e66']
S={}
def scene(n,seed=None):
    def d(f): S[n]=(f,seed if seed is not None else (sum(map(ord,n))%97)+1); return f
    return d
ALL=box(0,0,W,H); ARCH=arch(0,0,W,H)
def bgrays(s,p1,p2=None,x=CX,y=CY,n=16,r=(210,330),ph=0.): s.add(ALL,p1,rays(x,y,n,r,ph)); return s
def horizon(s,y,pal,amp=14,f=1.,ph=0.,cut=None): 
    g=Polygon([(-20,H+20)]+[(x,y+amp*math.sin(x/W*6.283*f+ph)) for x in range(-20,W+30,12)]+[(W+20,H+20)]); s.add(g,pal,cut or cells(16,.6,1.6)); return g
def stars(s,pts,pal=('ffe27a','fff4cc','f9c22e')):
    for x,y,r in pts: s.add(star(x,y,r),list(pal))
NS=[(80,150,20),(520,120,26),(455,215,14),(130,270,13),(545,300,18),(60,400,17),(520,470,13),(95,540,14)]
def sun(s,x,y,r,outer=True,a=GOLD,b=CREAM,c=ORNG,n=16):
    if outer: s.add(C(x,y,r*1.95),c,rays(x,y,n,[r*1.5],5))
    s.add(C(x,y,r*1.45),a,rays(x,y,n,[],0)); s.add(C(x,y,r),b,rays(x,y,max(8,n//2),[r*.5],8))
def book(s,x,y,w,h=None,cover=RED,page=WHITE):
    h=h or w*.52; k=w/2
    pg=lambda q:P((x,y-h*.40),(x+q*k*.45,y-h*.56),(x+q*k*.95,y-h*.44),(x+q*k*.95,y+h*.40),(x+q*k*.45,y+h*.28),(x,y+h*.44))
    s.add(P((x-k*1.04,y-h*.34),(x+k*1.04,y-h*.34),(x+k*1.04,y+h*.54),(x,y+h*.62),(x-k*1.04,y+h*.54)),cover); 
    for q in (-1,1): s.add(pg(q),page,strips(0,h*.155,0,x,y))
def cross(s,x,y,h,w=None,pal=GOLD,cut=None,arm=.30,span=.62):
    w=w or h*.15; g=U(R(x-w/2,y-h/2,w,h),R(x-h*span/2,y-h/2+h*arm-w/2,h*span,w)); s.add(g,pal,cut or cells(9)); return g
def person(s,x,top,hh,pal,skin,face=1):
    k=hh/3.0; h=lambda q:top+q*k
    s.add(P((x-.09*k,h(.30)),(x+.09*k,h(.30)),(x+.42*k,h(.46)),(x+.50*k,h(.9)),(x+.46*k,h(1.6)),(x+.66*k,h(3)),(x-.66*k,h(3)),(x-.46*k,h(1.6)),(x-.50*k,h(.9)),(x-.42*k,h(.46))),pal,both(0,.62*k,90,k*3,x,top)); s.add(E(x,h(.17),.17*k,.205*k),skin)
SK=['5a2a12'],['7a3b18'],['a5673a'],['d9a27a']
# ---------------- Today
@scene('today')
def f(s): bgrays(s,BLUE+['2c1f86'],n=18,r=(230,)); sun(s,CX,400,118); horizon(s,560,SEA,10,1.4,0,cells(14,.4,2.4)); horizon(s,640,DEEP,9,1.1,2,cells(10,.4,2.4)); s.add(P((250,575),(350,575),(400,800),(200,800)),GOLD+ORNG,strips(0,34))
@scene('hours')
def f(s):
    s.add(ALL,NIGHT,cells(34)); r=225
    for a,p in zip((180,270,0,90),(['f5a02a','f9b21a','ec7016'],['8fd3e8','b9e5ee','7cc6e2'],['e8541e','d7261e','c2417c'],['1b2478','232e92','151a5e'])): s.add(wedge(CX,CY,r,a,a+90),p,rays(CX,CY,16,[150],0))
    s.add(ring(CX,CY,r,26),GOLD,rays(CX,CY,24)); s.add(C(228,292,34),CREAM); s.add(C(372,292,40),['fff9e8']); s.add(C(372,428,32),ORNG+['f9c22e']); s.add(C(228,428,36).difference(C(244,420,31)),WHITE); s.add(C(CX,CY,42),CREAM,rays(CX,CY,8)); stars(s,[(90,90,18),(520,640,20),(80,650,22),(500,80,16)])
@scene('devotional')
def f(s): bgrays(s,BLUE+PURP[:1],y=250,n=18,r=(150,260)); s.add(C(CX,250,150),ORNG,rays(CX,250,18)); s.add(C(CX,250,96),GOLD,rays(CX,250,12)); s.add(flame(CX,330,190,.55),CREAM+['ffffff'],cells(5)); s.add(U(E(CX,410,170,58),P((440,380),(545,335),(552,362),(455,440))),['c98a2a','b87420','dc9c34'],cells(9)); s.add(L([(135,400),(95,380),(95,440),(150,440)],20),['b87420']); s.add(P((250,460),(350,460),(390,530),(210,530)),['8e4a1e','a5601f']); s.add(R(0,530,600,280),WINE+['8f1730'],bricks(150,62,0,530))
@scene('calendar')
def f(s):
    s.add(ALL,SKY+PALE,cells(30)); cols=['4b1c7e','6a2182','f1f4f6','2f9a3f','1e7a34','6a2182','4b1c7e','ffffff','f9c22e','d7261e','2f9a3f','1e7a34']
    for i,c in enumerate(cols): s.add(wedge(CX,CY,232,i*30-90,i*30-60,118),[c],rays(CX,CY,24,[175]))
    s.add(ring(CX,CY,244,18),GOLD,rays(CX,CY,36)); s.add(C(CX,CY,112),BLUE,rays(CX,CY,12)); s.add(star(CX,CY,100,8,.5),GOLD+CREAM,rays(CX,CY,16)); horizon(s,650,GREEN+LIME[:1],14)
@scene('nations')
def f(s):
    s.add(ALL,NIGHT,rays(CX,CY,16,[290])); s.add(C(CX,CY,205),SEA+TURQ[:1],cells(20,.7,1.5)); 
    for b in [((190,250),(240,200),(310,215),(290,275),(330,300),(270,330),(215,310)),((300,330),(370,320),(410,370),(380,450),(330,500),(305,440),(280,380)),((390,220),(450,260),(470,330),(420,300),(380,270)),((150,380),(200,390),(230,450),(200,500),(165,450))]: s.add(blob(*b),GREEN+LIME+GOLD[:1],cells(4))
    s.add(ring(CX,CY,214,18),GOLD,rays(CX,CY,30)); stars(s,NS)
# ---------------- Bible
@scene('bible')
def f(s): bgrays(s,SKY+PALE,y=330,n=18,r=(190,320)); s.add(C(CX,310,150),CREAM+GOLD[:1],rays(CX,310,16,[90])); horizon(s,470,TURQ,12,1.3,1,cells(12,.4,2.4)); horizon(s,560,SEA,12,1.1,3,cells(14,.4,2.4)); horizon(s,670,DEEP,10,1.4,2,cells(12,.4,2.4)); book(s,CX,400,400)
@scene('search')
def f(s): s.add(ALL,SEA,cells(34,.6,1.6)); s.add(ALL.intersection(R(0,90,600,560)),PALE+SKY,strips(0,52)); s.add(L([(385,445),(500,585)],54),['8e4a1e','b87420'],strips(50,60)); s.add(ring(290,335,160,40),GOLD,rays(290,335,20)); s.add(C(290,335,140),CREAM,strips(0,56,0,290,335)); s.add(R(200,308,180,54),RED+ORNG,strips(90,60,0,200,300))
@scene('read')
def f(s): bgrays(s,YEL+SKY[:1],n=16,y=300); s.add(R(150,190,300,350),['fff3cf','ffe9a6','f9e6a4'],strips(0,50,20)); 
@scene('read-build')
def f(s): s.add(ALL,SKY+PALE,cells(26,.7,1.4)); s.add(P((60,800),(60,560),(150,560),(150,480),(250,480),(250,390),(360,390),(360,300),(470,300),(470,210),(600,210),(600,800)),SAND+ORNG[:1]+RED[1:2]+EARTH[1:2],bricks(110,45,0,30)); s.add(C(120,170,62),GOLD,rays(120,170,10,[34])); s.add(R(356,120,104,45),GOLD); s.add(L([(408,60),(408,118)],10),EARTH)
@scene('translations')
def f(s): bgrays(s,NIGHT+PURP[:2],y=720,n=22,r=(260,420,580)); cs=[RED,GOLD,LIME,TURQ,PINK,ORNG,SKY]
@scene('memory')
def f(s): s.add(ALL,TURQ+SEA[:2],cells(36)); g=blob((300,560),(150,420),(100,300),(140,205),(220,190),(300,260),(380,190),(460,205),(500,300),(450,420)); s.add(g.buffer(26),GOLD,rays(CX,350,26)); s.add(g,RED+['e23b22'],rays(CX,350,14,[120])); book(s,CX,350,190,110,GOLD)
@scene('my-bible')
def f(s): s.add(ALL,BLUE+PURP[:1],cells(30)); s.add(R(110,110,380,560),WHITE+CREAM[:1],strips(0,56,14)); s.add(R(150,262,250,56),['fcc53a','f9b21a'],strips(90,84)); s.add(R(150,430,190,56),['98c93c','83c033'],strips(90,70)); s.add(P((392,60),(468,60),(468,420),(430,372),(392,420)),RED,strips(0,80))
@scene('jesus')
def f(s): s.add(ALL,NIGHT,rays(CX,300,22,[180,290,420])); s.add(C(CX,300,168),ORNG,rays(CX,300,22)); s.add(C(CX,300,122),GOLD+CREAM[:1],rays(CX,300,22)); cross(s,CX,390,640,84,WHITE+CREAM,both(0,46,90,42,CX,390),.29,.66)
@scene('timeline')
def f(s): s.add(ALL,SKY+PALE,cells(24)); sun(s,430,150,54,False); horizon(s,300,GREEN,24,1.,0); horizon(s,470,LIME+GREEN[:2],20,.8,2); s.add(Polygon(curve([(270,800),(330,640),(200,520),(360,410),(290,320),(390,250)])+curve([(410,250),(330,325),(420,420),(290,520),(460,640),(430,800)])),SAND+CREAM,strips(8,44)); 
@scene('atlas')
def f(s): s.add(ALL,SKY,cells(22,.7,1.5)); sun(s,150,150,48,False); s.add(P((-20,480),(150,230),(260,390),(370,190),(620,520),(620,560),(-20,560)),SLATE+PURP[1:2]+['7d8fa5'],cells(16)); s.add(P((370,190),(430,270),(395,290),(368,262),(338,290),(318,282)),WHITE); s.add(P((150,230),(196,298),(160,288),(128,310),(108,293)),WHITE); horizon(s,470,YEL+LIME,12,1,0); s.add(Polygon(curve([(210,480),(260,560),(170,660),(230,810)])+curve([(430,810),(330,660),(380,560),(260,480)])),TURQ+SEA[:2],strips(6,38)); horizon(s,730,EARTH,8)
# ---------------- Pray
@scene('pray')
def f(s):
    bgrays(s,NIGHT,y=300,n=20,r=(150,250,380)); s.add(C(CX,280,176),ORNG,rays(CX,280,20)); s.add(C(CX,280,134),GOLD+CREAM[:1],rays(CX,280,20)); T=lambda g:rot(g,17,(300,470))
    s.add(T(U(L([(322,430),(322,186)],50),L([(352,430),(352,206)],46))),['7a3b18','8e4a1e'],strips(17,400)); 
    for x,t,w in ((222,250,40),(258,196,46),(302,170,50),(346,196,48)): s.add(T(L([(x,440),(x,t)],w)),['c98458','b87048','a5673a'])
    s.add(T(blob((198,430),(300,392),(376,430),(372,540),(300,590),(212,540))),['c98458','b87048'],strips(107,96)); s.add(T(L([(236,500),(300,440),(322,356)],44)),['d9a27a','c98458']); 
    s.add(T(P((196,560),(384,560),(410,640),(420,860),(120,860),(168,640))),BLUE,strips(17,74)); s.add(T(P((190,548),(390,548),(394,584),(186,584))),GOLD)
@scene('practices')
def f(s):
    bgrays(s,NIGHT+PURP[:1],y=520,n=18,r=(240,420)); horizon(s,640,WINE,3,1,0,bricks(110,60,0,640))
    for x,y in ((66,440),(144,390),(222,350),(300,320),(378,350),(456,390),(534,440)): s.add(C(x,y-44,58),ORNG,rays(x,y-44,10)); s.add(flame(x,y,100,.58),CREAM+['ffffff'],cells(2)); s.add(P((x-34,y),(x+34,y),(x+18,y+30),(x-18,y+30)),GOLD); s.add(U(R(x-7,y+28,14,640-y),P((x-30,690),(x+30,690),(x+14,656),(x-14,656))),GOLD+['c98a2a'],strips(0,80))
@scene('listen')
def f(s):
    s.add(ALL,SLATE+NIGHT[:2],cells(28))
    for r,p in ((250,NIGHT),(200,BLUE),(150,SEA),(100,TURQ),(54,CREAM)): s.add(C(CX,CY,r),p,rays(CX,CY,14,[],r))
    s.add(flame(CX,400,84,.6),GOLD)
@scene('examen')
def f(s): s.add(ALL,NIGHT,cells(34)); s.add(C(430,160,74).difference(C(462,146,64)),WHITE); stars(s,[(90,120,20),(200,200,13),(530,330,17),(80,390,15)]); s.add(C(CX,330,130),ORNG,rays(CX,330,16)); s.add(C(CX,330,86),GOLD,rays(CX,330,12)); s.add(flame(CX,385,130,.5),['ffffff','fff3cf'],cells(3)); s.add(R(258,390,84,240),CREAM,strips(8,58)); s.add(E(CX,640,150,38),['b87420','c98a2a'],cells(5)); horizon(s,670,WINE,3)
@scene('secret-place')
def f(s): s.add(ALL,NIGHT+SLATE[:1],bricks(120,58)); a=arch(180,150,240,470); s.add(a.buffer(34).intersection(R(0,0,600,620)),STONE,rays(CX,270,20)); s.add(a,CREAM+GOLD[:1],rays(CX,440,16,[130])); s.add(P((180,270),(262,320),(262,620),(180,620)),EARTH,strips(90,40)); s.add(P((262,620),(420,620),(560,800),(200,800)),GOLD+CREAM,rays(340,480,14)); 
@scene('live')
def f(s): S['nations'][0](s); 
@scene('wall')
def f(s):
    s.add(ALL,SAND+STONE,bricks(130,74)); 
    for x,y,p in [(150,200,RED),(330,190,GOLD),(460,300,TURQ),(240,340,WHITE),(400,440,ORNG),(140,470,PINK),(290,540,LIME),(480,590,BLUE)]: g=blob((x,y+42),(x-40,y),(x-38,y-30),(x-14,y-34),(x,y-16),(x+14,y-34),(x+38,y-30),(x+40,y)); s.add(g,p,strips(90,40,0,x,y))
@scene('persecuted')
def f(s): bgrays(s,NIGHT+WINE,n=18); s.add(C(CX,CY,130),GOLD,rays(CX,CY,16)); 
@scene('lament')
def f(s):
    s.add(ALL,SLATE+SEA[:2],cells(34,1.5,.6)); 
    for i,(x,y,r) in enumerate([(300,370,92),(130,250,34),(470,230,40),(110,520,44),(500,540,36),(230,150,24),(400,640,30)]): s.add(drop(x,y,r),(SKY+PALE) if i else (SKY+WHITE),cells(6 if i==0 else 2))
    horizon(s,690,DEEP,8,1.2)
@scene('forgive')
def f(s): bgrays(s,SKY+PALE,y=260,n=16); dove(s,300,250,210); hands(s,300,560,1.)
@scene('heal')
def f(s):
    bgrays(s,GREEN+LIME[:1],n=16,y=340); s.add(C(CX,340,190),GOLD+CREAM[:1],rays(CX,340,16)); jar=blob((262,150),(250,210),(170,300),(160,430),(230,540),(370,540),(440,430),(430,300),(350,210),(338,150)); s.add(jar,['b85c2a','c97a3a','a04a1e','d98a48'],both(0,66,84,112)); s.add(R(100,350,400,64).intersection(jar),TURQ+CREAM[:1],strips(90,46)); s.add(R(238,128,124,34),['8e4a1e','a5601f'],strips(90,44)); s.add(Polygon(curve([(320,140),(368,190),(392,300),(384,430),(404,560)])+curve([(446,560),(430,420),(436,300),(410,180),(350,120)])),['fcc53a','fbe08a'],strips(0,62)); s.add(E(400,580,150,40),['fcc53a','fbe08a','f9b21a'],cells(7)); horizon(s,640,EARTH,6)
@scene('fast')
def f(s): s.add(ALL,NIGHT+PURP[:1],cells(32)); s.add(C(CX,210,96),CREAM+WHITE,rays(CX,210,10,[50])); s.add(wedge(CX,440,190,0,180),['b85c2a','c97a3a','a04a1e','dca654'],both(0,50,90,76,CX,440)); s.add(E(CX,440,192,34),['5a2a12','6a2f14'],cells(4)); s.add(P((240,622),(360,622),(380,662),(220,662)),['a04a1e']); horizon(s,660,SAND,3)
@scene('rule')
def f(s):
    s.add(ALL,YEL+CREAM[:1],cells(24)); s.add(U(*[L([(100+i*133,60),(100+i*133,760)],18) for i in range(4)],*[L([(40,130+i*140),(560,130+i*140)],18) for i in range(5)]),EARTH,both(0,140,90,133,33,60)); s.add(L(curve([(300,800),(240,640),(350,520),(250,390),(360,270),(290,120)]),22),['2f7a2f','1e6b2a'],strips(0,60)); r=np.random.default_rng(4)
    for x,y,a in [(260,660,200),(335,560,-30),(300,470,160),(255,400,-150),(340,300,-20),(300,200,190),(300,150,-60),(350,500,30),(240,360,130),(362,255,40),(290,580,140)]: s.add(leaf(x,y,110,a,.6),GREEN+LIME,strips(a,300,0,x,y))
    for x,y in [(200,470),(222,496),(180,498),(204,524),(420,360),(442,386),(400,386),(422,412)]: s.add(C(x,y,16),PURP+MAG[:1])
@scene('sabbath')
def f(s): bgrays(s,PINK+['f9d0d3'],y=260,n=18); s.add(C(CX,250,140),CREAM,rays(CX,250,14)); 
@scene('family')
def f(s): s.add(ALL,NIGHT+BLUE[:2],cells(28)); stars(s,NS[:4]); s.add(R(120,330,360,310),SAND+ORNG[:1],bricks(92,52,120,330)); s.add(P((80,340),(300,150),(520,340)),RED+WINE[:1],strips(0,46)); s.add(R(420,170,46,110),EARTH); s.add(arch(258,440,84,200),EARTH,strips(90,42,0,300,0)); 
@scene('marriage')
def f(s): bgrays(s,PINK+CREAM[:1],n=18); s.add(ring(232,380,118,38),GOLD,rays(232,380,16)); s.add(ring(368,380,118,38),GOLD+['e8a21a'],rays(368,380,16,(),9)); s.add(ring(232,380,118,38).intersection(R(290,380,120,140)),GOLD,rays(232,380,16)); dove(s,300,170,110)
@scene('parenting')
def f(s): s.add(ALL,SKY+CREAM[:2],cells(26)); tree(s,240,660,1.05); tree(s,470,680,.45); horizon(s,665,GREEN+LIME[:1],10); horizon(s,730,EARTH,6)
@scene('communion')
def f(s): bgrays(s,WINE+RED,y=260,n=18); s.add(C(CX,215,118),CREAM,rays(CX,215,8)); s.add(U(L([(300,130),(300,300)],20),L([(215,215),(385,215)],20)),SAND[:1]+['c98a2a'],one); s.add(P((190,330),(410,330),(385,450),(330,505),(330,600),(400,650),(200,650),(270,600),(270,505),(215,450)),GOLD+['e8a21a','c98a2a'],both(0,58,90,56,CX,330)); s.add(E(CX,332,110,22),WINE[:1]+['650b1c'],cells(3)); horizon(s,660,PURP[:3],3)
# ---------------- Grow
@scene('gospel')
def f(s): bgrays(s,PURP[:2]+MAG[:1]+RED[:1],y=470,n=22,r=(230,350,470)); s.add(C(CX,470,210),ORNG,rays(CX,470,22)); s.add(C(CX,470,150),GOLD,rays(CX,470,22)); horizon(s,560,GREEN,46,.5,3.1); horizon(s,680,GREEN[2:]+['0f4a24'],20,.7,2); cross(s,CX,360,440,50,EARTH,strips(0,74),.27,.6)
@scene('new-believer')
def f(s): bgrays(s,SKY+PALE,y=300,n=16); sun(s,CX,230,80); s.add(L(curve([(300,640),(292,540),(304,430)]),24),GREEN,strips(0,56)); s.add(leaf(304,450,190,-36,.55),LIME,strips(-36,400,0,304,450)); s.add(leaf(300,450,190,-144,.55),GREEN[:2]+LIME[:1],strips(-144,400,0,300,450)); horizon(s,610,EARTH,14,.8,1,cells(18,.7,1.5))
@scene('start')
def f(s): s.add(ALL,TEAL+DEEP,cells(32)); s.add(C(CX,CY,220),CREAM,rays(CX,CY,16)); s.add(ring(CX,CY,226,28),GOLD,rays(CX,CY,32)); s.add(star(CX,CY,196,4,.24,math.pi/4),SKY+SEA[:1],rays(CX,CY,8)); s.add(star(CX,CY,210,4,.22),RED+ORNG[:1],rays(CX,CY,8)); s.add(C(CX,CY,30),GOLD)
@scene('course')
def f(s): s.add(ALL,SKY+YEL[:1],cells(24)); 
@scene('track')
def f(s):
    bgrays(s,YEL+ORNG[:1],x=450,y=170,n=16); sun(s,450,170,60)
    for i,p in enumerate((PURP,BLUE,TEAL,GREEN,LIME)): s.add(R(i*110,660-i*92,700,500),p,strips(0,92,660-i*92-CY))
@scene('cohort')
def f(s):
    s.add(ALL,ORNG+RED[:1],rays(CX,CY,16,[270])); cs=[BLUE,RED,GREEN,PURP,TURQ,WINE,LIME,MAG]
    for i in range(8): a=math.radians(i*45+22); s.add(C(CX+205*math.cos(a),CY+205*math.sin(a),52),cs[i]); s.add(C(CX+205*math.cos(a),CY+205*math.sin(a),27),SK[i%4])
    s.add(C(CX,CY,132),EARTH+SAND[:1],rays(CX,CY,12)); book(s,CX,CY,140,84)
@scene('lead')
def f(s): bgrays(s,GREEN+LIME[:1],y=220,n=16); s.add(C(300,230,150),GOLD,rays(300,230,16)); s.add(L(curve([(330,790),(326,560),(330,330),(338,230),(300,150),(236,170),(226,236),(262,262)]),34),EARTH+['b87420'],strips(0,64)); sheep(s,170,610,.8); sheep(s,470,640,.7)
@scene('disciple')
def f(s): s.add(ALL,SKY+CREAM[:1],cells(20)); city(s,300,250,.8); horizon(s,330,LIME+GREEN[:1],18,.9); horizon(s,520,GREEN,20,.7,2); s.add(Polygon(curve([(180,800),(330,650),(200,520),(330,420),(280,330)])+curve([(322,330),(400,420),(300,520),(460,660),(420,800)])),GOLD+CREAM[:1],strips(6,40))
@scene('gifts')
def f(s): bgrays(s,RED+ORNG,y=280,n=14,r=(200,330)); s.add(C(CX,280,170),GOLD,rays(CX,280,14)); dove(s,300,290,240); 
@scene('fruit')
def f(s):
    s.add(ALL,YEL+LIME[:1],cells(28)); s.add(L(curve([(300,90),(310,170),(300,240)]),22),EARTH); s.add(leaf(310,180,210,-18,.7),GREEN,strips(-18,300,0,310,180)); s.add(leaf(295,190,200,-162,.7),GREEN+LIME[:1],strips(-162,300,0,295,190))
    for j,n in enumerate((4,5,4,3,2,1)):
        for i in range(n): s.add(C(CX+(i-(n-1)/2)*78,282+j*64,42),PURP+MAG[:2]+['8e2a78'])
@scene('calling')
def f(s):
    s.add(ALL,NIGHT+PURP[:1],cells(24)); s.add(C(CX,360,230),RED,rays(CX,360,20)); s.add(C(CX,360,180),ORNG,rays(CX,360,18))
    for x,y,h,p in [(180,560,300,ORNG),(420,560,300,ORNG),(300,570,440,GOLD),(235,570,280,CREAM),(365,570,290,CREAM)]: s.add(flame(x,y,h,.52),p,cells(5))
    s.add(U(L([(300,650),(300,380)],22),L([(300,520),(200,400)],16),L([(300,500),(400,380)],16),L([(300,440),(250,330)],13),L([(300,430),(345,320)],13)),['3d1c0c','5a2a12'],strips(0,80)); 
    for x,y,a in [(200,400,200),(210,410,260),(400,380,-60),(396,390,10),(250,330,220),(345,320,-70),(300,380,-90),(262,470,170),(345,460,10)]: s.add(leaf(x,y,72,a,.6),GREEN+LIME)
    horizon(s,640,SAND+EARTH[:1],10)
@scene('vocation')
def f(s): bgrays(s,SAND+CREAM[:1],n=16,y=330); s.add(blob((230,160),(222,220),(150,330),(160,450),(250,560),(350,560),(440,450),(450,330),(378,220),(370,160)),['b85c2a','c97a3a','a04a1e','d98a48'],both(0,62,82,120)); s.add(E(CX,160,72,18),['5a2a12']); s.add(R(150,330,300,46).intersection(blob((230,160),(222,220),(150,330),(160,450),(250,560),(350,560),(440,450),(450,330),(378,220),(370,160))),TURQ+CREAM[:1],strips(90,38)); s.add(E(CX,590,210,42),SLATE,cells(7)); s.add(R(270,628,60,200),SLATE,strips(0,60))
@scene('apologetics')
def f(s): s.add(ALL,SLATE+NIGHT[:2],cells(26,.6,1.6)); s.add(P((330,60),(210,330),(290,330),(230,540),(430,260),(340,260),(420,60)),GOLD+CREAM[:1],strips(0,90)); s.add(P((60,800),(110,600),(230,520),(380,540),(500,610),(560,800)),STONE+SLATE[:1],cells(12)); horizon(s,720,SEA,16,2,0,cells(12,.4,2.4))
