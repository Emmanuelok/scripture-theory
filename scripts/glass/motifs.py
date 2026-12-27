from engine import *
from scenes import *
import scenes as Z
def dove(s,x,y,w,a=0,pal=None):
    k=w/240; q=lambda *p:[(x+u*k,y+v*k) for u,v in p]; G=lambda g:rotate(g,a,origin=(x,y))
    s.add(G(blob(*q((-128,44),(-92,18),(-46,10),(8,-6),(52,-34),(84,-42),(104,-26),(92,-8),(66,22),(20,48),(-40,54),(-84,58)))),pal or WHITE,strips(80,46*k,0,x,y))
    s.add(G(blob(*q((-22,8),(-60,-60),(-92,-128),(-40,-112),(8,-70),(38,-14)))),pal or ['f1f4f6','e4e6ee'],strips(56,34*k,0,x,y))
    s.add(G(blob(*q((12,2),(22,-70),(52,-136),(76,-90),(72,-44),(48,-6)))),pal or WHITE,strips(100,34*k,0,x,y))
    s.add(G(P(*q((102,-30),(126,-22),(100,-16)))),['f59a12'])
def hands(s,x,y,k=1.,pal=None,sleeve=BLUE):
    q=lambda u,v:(x+u*k,y+v*k)
    for sg in (-1,1):
        p1=pal or (['8e552c','a5673a'] if sg<0 else ['7a3b18','8e4a1e']); f=lambda g:g if sg<0 else flip(g,x)
        s.add(f(P(q(-104,150),q(-6,168),q(-6,430),q(-196,430))),sleeve,strips(22*(-sg),66*k,0,x,y)); 
        for a,l in ((158,178),(168,198),(178,200),(188,184)): 
            t=math.radians(a+38); s.add(f(L([q(-58,104),q(-58+l*math.cos(t),104+l*math.sin(t))],43*k)),p1)
        s.add(f(L([q(-40,92),q(-26,-14)],40*k)),p1[::-1]); s.add(f(blob(q(-112,86),q(-60,52),q(-8,66),q(-4,166),q(-60,172),q(-104,152))),p1,strips(30*(-sg),120*k,0,x,y))
def tree(s,x,y,k=1.,fruit=True,seed=5,n=26):
    r=np.random.default_rng(seed); q=lambda u,v:(x+u*k,y+v*k); s.add(P(q(-26,0),q(-12,-190),q(-70,-290),q(-52,-300),q(0,-236),q(44,-310),q(62,-300),q(16,-190),q(28,0)),EARTH,strips(8,62*k,0,x,y))
    for i in range(n): a=r.uniform(0,6.28); d=math.sqrt(r.uniform(0,1)); cx,cy=q(d*150*math.cos(a),-370+d*128*math.sin(a)); an=r.uniform(0,360); l=r.uniform(86,128)*k; s.add(leaf(cx-l/2*math.cos(math.radians(an)),cy-l/2*math.sin(math.radians(an)),l,an,.62),GREEN+LIME[:2],strips(an,400,0,cx,cy))
    if fruit:
        for i in range(8): a=r.uniform(0,6.28); d=math.sqrt(r.uniform(.05,1)); s.add(C(*q(d*130*math.cos(a),-370+d*110*math.sin(a)),17*k),RED[:2])
def sheep(s,x,y,k=1.):
    q=lambda u,v:(x+u*k,y+v*k)
    for u in (-46,-18,26,50): s.add(R(*q(u,34),15*k,58*k),EARTH[2:3])
    s.add(U(*[C(*q(u,v),r*k) for u,v,r in ((-50,0,40),(-10,-22,42),(36,-10,44),(50,18,34),(0,20,46),(-44,22,32))]),WHITE+CREAM[2:3],cells(6)); s.add(E(*q(-86,-6),27*k,34*k),EARTH[2:4]); 
def city(s,x,y,k=1.):
    q=lambda u,v:(x+u*k,y+v*k); s.add(C(x,y-20*k,190*k),GOLD+CREAM[:2],rays(x,y,18))
    for u,w,h,p in ((-150,64,110,CREAM),(-86,70,170,WHITE),(-16,62,230,CREAM),(46,72,150,WHITE),(118,58,100,CREAM)): s.add(R(*q(u,100-h),w*k,h*k),p,bricks(w*k/1.6,40*k,x+u*k,y)); s.add(P(q(u-4,100-h),q(u+w/2,100-h-44),q(u+w+4,100-h)),PURP[:2]+RED[:1]+BLUE[:1])
def boat(s,x,y,k=1.):
    q=lambda u,v:(x+u*k,y+v*k); s.add(L([q(0,60),q(0,-250)],16*k),EARTH); s.add(P(q(14,-240),q(170,10),q(14,20)),WHITE+CREAM[:1],strips(0,64*k,0,x,y)); s.add(P(q(-14,-200),q(-14,20),q(-120,20)),RED+ORNG[:1],strips(0,64*k,0,x,y)); s.add(blob(q(-180,46),q(-60,60),q(60,60),q(190,40),q(140,124),q(0,140),q(-130,124)),EARTH+['b87420'],strips(3,38*k,0,x,y+40*k))
def key(s,x,y,k=1.,a=0,pal=GOLD):
    G=lambda g:rotate(scale(g,k,k,origin=(0,0)),a,origin=(0,0)); T=lambda g:translate(G(g),x,y); s.add(T(R(-14,30,28,300)),pal,strips(a,58,0,x,y)); s.add(T(U(R(14,250,64,30),R(14,298,46,30))),pal); s.add(T(C(0,-30,86).difference(C(0,-30,44))),pal,rays(x,y-30*k,12))
def scroll(s,x,y,w,h,n=6):
    s.add(R(x-w/2,y-h/2,w,h),CREAM,strips(0,h/n,0,x,y)); 
    for q in (-1,1): s.add(R(x-w/2-34,y+q*h/2-24,w+68,48),SAND+EARTH[1:2],strips(90,w/3)); s.add(U(C(x-w/2-44,y+q*h/2,20),C(x+w/2+44,y+q*h/2,20)),EARTH)
Z.dove,Z.hands,Z.tree,Z.sheep,Z.city=dove,hands,tree,sheep,city
sc_=Z.scene
@sc_('read')
def f(s): bgrays(s,YEL+SKY[:1],n=16,y=300); scroll(s,300,370,280,400,8); s.add(R(172,206,256,150),['fcc53a','f9b21a'],strips(0,50,36,300,370))
@sc_('translations')
def f(s):
    bgrays(s,NIGHT+PURP[:2],y=760,n=22,r=(260,420,580)); 
    for (x,y,h),p in zip([(110,470,250),(210,380,260),(300,560,330),(400,390,270),(495,480,250),(200,640,230),(405,650,230)],[RED,GOLD,CREAM+['ffffff'],TURQ,PINK,LIME,ORNG]): s.add(flame(x,y,h,.5),p,cells(4))
@sc_('live')
def f(s):
    s.add(ALL,DEEP+NIGHT[:2],cells(30,.6,1.5)); [s.add(C(CX,CY,r),p,rays(CX,CY,18,[],i*9)) for i,(r,p) in enumerate([(270,BLUE),(220,SEA),(168,TURQ)])]; s.add(C(CX,CY,118),CREAM,rays(CX,CY,12)); hands(s,300,395,.62)
@sc_('persecuted')
def f(s):
    bgrays(s,NIGHT+WINE,n=18); s.add(C(CX,CY,140),GOLD+CREAM[:1],rays(CX,CY,16)); lk=lambda x,y,a:rotate(E(x,y,72,40).difference(E(x,y,42,14)),a,origin=(x,y))
    for x,y,a in ((70,150,38),(168,232,40),(432,488,40),(530,570,38)): s.add(lk(x,y,a),SLATE,strips(a+90,60,0,x,y))
    s.add(rotate(E(252,300,72,40).difference(E(252,300,42,14)).difference(R(286,260,60,40)),40,origin=(252,300)),SLATE,strips(130,60,0,252,300)); s.add(rotate(E(352,420,72,40).difference(E(352,420,42,14)).difference(R(260,418,60,40)),40,origin=(352,420)),SLATE,strips(130,60,0,352,420)); dove(s,330,320,150)
@sc_('sabbath')
def f(s):
    bgrays(s,PINK+['f9d0d3'],y=230,n=18); 
    for x in (190,410): s.add(C(x,220,84),GOLD+CREAM[:1],rays(x,220,12)); s.add(flame(x,268,96,.55),['ffffff','fff3cf']); s.add(R(x-26,272,52,250),WHITE+CREAM[:1],strips(0,62)); s.add(U(R(x-50,520,100,22),P((x-14,540),(x+14,540),(x+44,626),(x-44,626))),GOLD)
    s.add(blob((215,560),(235,500),(300,474),(365,500),(385,560),(370,612),(230,612)),['c98458','b87048','dca654'],strips(62,38)); s.add(R(0,610,600,220),PURP+MAG,strips(0,50))
@sc_('course')
def f(s):
    s.add(ALL,SKY+YEL[:1],cells(24)); sun(s,430,160,52,False); w=[300,280,250,215,180,140]; r=np.random.default_rng(8)
    for i,a in enumerate(w): 
        y=640-i*84; s.add(blob((300-a/2,y),(300-a/2+20,y-74),(300,y-84),(300+a/2-16,y-76),(300+a/2,y-6),(300,y+4)),[STONE,SLATE,SAND,STONE,SLATE,CREAM][i],strips(90+r.uniform(-9,9),a/2.2,0,300,y))
    horizon(s,632,GREEN+LIME[:1],10)
@sc_('gifts')
def f(s): bgrays(s,RED+ORNG,y=280,n=14,r=(200,330)); s.add(C(CX,280,190),GOLD,rays(CX,280,14)); dove(s,300,300,270); [s.add(flame(60+i*80,690,90+20*(3-abs(i-3)),.55),CREAM[:2]+['ffffff']) for i in range(7)]
@sc_('forgive')
def f(s): bgrays(s,SKY+PALE,y=230,n=16); dove(s,300,250,230); hands(s,300,520,1.05)
# ---------------- Library
@sc_('resources')
def f(s):
    s.add(ALL,EARTH,strips(90,75)); r=np.random.default_rng(6); cs=[RED,BLUE,GREEN,GOLD,TEAL,PURP,WINE,CREAM,ORNG,SEA]
    for j,y in enumerate((210,420,630)):
        x=40; s.add(R(20,y,560,24),['b87420','c98a2a'],strips(90,140)); 
        while x<540: w=int(r.integers(34,62)); h=int(r.integers(120,168)); p=cs[r.integers(0,len(cs))]; w=min(w,562-x); s.add(R(x,y-h,w,h),p,strips(0,h/3+1,0,x,y)); x+=w
    s.add(rotate(R(400,276,46,146),12,origin=(446,420)),GOLD,strips(12,50))
@sc_('topical')
def f(s):
    s.add(ALL,ORNG+GOLD[:2],cells(20)); a=74
    for j in range(-1,8):
        for i in range(-1,6): x=i*a*1.75+(a*.875 if j%2 else 0); y=j*a*1.5+30; s.add(Polygon([(x+a*.96*math.sin(math.radians(60*k)),y+a*.96*math.cos(math.radians(60*k))) for k in range(6)]),[GOLD,CREAM,YEL,ORNG][(i*3+j*2)%4])
    for x,y,k,an in ((230,300,1.,-25),(410,490,.7,20)): G=lambda g:rotate(translate(scale(g,k,k,origin=(0,0)),x,y),an,origin=(x,y)); s.add(G(U(rotate(E(-26,-54,34,62),-32,origin=(0,0)))),WHITE); s.add(G(rotate(E(26,-54,34,62),32,origin=(0,0))),WHITE); s.add(G(E(0,20,40,72)),['1c1714','f9b21a'],strips(an,26*k,0,x,y)); s.add(G(C(0,-62,27)),['1c1714'])
@sc_('glossary')
def f(s): bgrays(s,SEA+SKY[:1],n=16,y=300); [s.add(arch(x,180,190,370),STONE,strips(0,52,10)) for x in (100,310)]; [s.add(R(x+34,y,122,20),['5b6d82','4a5a6e']) for x in (100,310) for y in (300,356,412,468)]; horizon(s,560,SAND+EARTH[:1],20,.7)
@sc_('creeds')
def f(s):
    bgrays(s,BLUE+NIGHT[:2],y=300,n=18); n=22
    for i in range(n): a=2*math.pi*i/n; x,y=CX+178*math.cos(a),340+178*math.sin(a); s.add(leaf(x-46*math.cos(a+1.9),y-46*math.sin(a+1.9),104,math.degrees(a+1.9)+(26 if i%2 else -26),.5),GREEN+LIME)
    s.add(C(CX,340,112),RED+WINE[:1],rays(CX,340,12)); cross(s,CX,340,180,34,GOLD,None,.36,.62)
@sc_('disciplines')
def f(s): s.add(ALL,YEL+ORNG[:1],cells(20)); sun(s,CX,300,84); g=horizon(s,360,EARTH,4); [s.add(P((CX+i*46-10,362),(CX+i*46+10,362),(CX+i*240+66,810),(CX+i*240-66,810)),GREEN+LIME,strips(0,46)) for i in range(-4,5)]
@sc_('figures')
def f(s):
    s.add(ALL,NIGHT,cells(24)); s.add(C(CX,CY,250),GOLD,rays(CX,CY,36)); s.add(C(CX,CY,232),BLUE,rays(CX,CY,12,[120]))
    for i in range(12): a=math.radians(i*30); s.add(C(CX+176*math.cos(a),CY+176*math.sin(a),40),[RED,TURQ,GOLD][i%3],rays(CX,CY,24))
    for i in range(12): a=i*30+15; s.add(leaf(CX+40*math.cos(math.radians(a)),CY+40*math.sin(math.radians(a)),92,a,.62),[CREAM,PINK][i%2],strips(a,300,0,CX,CY))
    s.add(C(CX,CY,44),CREAM+GOLD[:1],rays(CX,CY,8))
@sc_('apostles')
def f(s):
    s.add(ALL,NIGHT,cells(26)); s.add(C(CX,CY,150),ORNG,rays(CX,CY,12,[],15)); s.add(C(CX,CY,108),GOLD+CREAM[:2],rays(CX,CY,12))
    for i in range(12): a=math.radians(i*30-90); x,y=CX+214*math.cos(a),CY+214*math.sin(a); s.add(L([(CX+150*math.cos(a),CY+150*math.sin(a)),(x,y)],10),GOLD); s.add(C(x,y,44),[BLUE,TURQ,GREEN,PURP][i%4]); s.add(star(x,y,34,8,.55),CREAM+GOLD[:1])
    cross(s,CX,CY,150,30,WHITE,None,.32,.62)
@sc_('beatitudes')
def f(s):
    bgrays(s,SKY+CREAM[:2],y=130,n=18); sun(s,CX,120,52); 
    for i in range(9): s.add(P((CX-60-i*32,210+i*66),(CX+60+i*32,210+i*66),(CX+60+i*32,900),(CX-60-i*32,900)),[CREAM,YEL,LIME,GREEN,TEAL,SEA,BLUE,PURP,NIGHT][i],strips(90,96+i*6,0,CX,CY))
@sc_('armor')
def f(s):
    bgrays(s,WINE+RED,n=16); sh=P((130,150),(470,150),(470,380),(430,500),(300,620),(170,500),(130,380)); s.add(sh.buffer(20),GOLD,rays(CX,380,20)); s.add(sh,BLUE+SEA[:1],both(0,90,90,85,CX,380)); s.add(U(R(262,150,76,480),R(130,290,340,76)).intersection(sh),WHITE+CREAM[:1],both(0,78,90,84,CX,328)); s.add(C(CX,328,58),GOLD,rays(CX,328,10))
@sc_('seven-words')
def f(s):
    s.add(ALL,NIGHT+WINE[:2],cells(30)); g=U(R(248,70,104,640),R(110,216,380,104)); cs=[RED,ORNG,GOLD,CREAM,TURQ,BLUE,PURP]
    parts=[R(248,70,104,146),R(110,216,138,104),R(248,216,104,104),R(352,216,138,104),R(248,320,104,130),R(248,450,104,130),R(248,580,104,130)]; s.add(g.buffer(14,join_style='mitre'),['1c1714']); [s.add(p,c,cells(3)) for p,c in zip(parts,cs)]
@sc_('hymns')
def f(s):
    bgrays(s,PURP+BLUE[:1],y=300,n=18); s.add(C(CX,350,240),MAG+PURP[:1],rays(CX,350,18)); fr=Polygon(curve([(170,600),(160,440),(180,250),(230,170),(300,200),(370,250),(440,200),(470,150),(500,190),(470,280),(400,320),(320,290),(250,260),(222,330),(214,450),(222,560),(400,560),(430,600)])).buffer(0); 
    s.add(P((205,300),(250,262),(320,292),(400,322),(470,280),(440,590),(205,590)),NIGHT,strips(0,90)); [s.add(L([(238+i*26,270+i*(8 if i<5 else 4)),(238+i*26,570)],7),CREAM) for i in range(7)]; s.add(fr,GOLD,rays(330,400,18)); s.add(P((150,590),(450,590),(470,640),(130,640)),['c98a2a','b87420'],strips(90,80)); s.add(L([(478,200),(424,596)],24),GOLD,strips(0,60))
@sc_('sermon-library')
def f(s): bgrays(s,ORNG+YEL[:2],x=520,y=200,n=22,r=(200,380,560)); s.add(Polygon(curve([(70,610),(200,480),(330,350),(400,240),(440,110),(560,120),(600,240),(500,330),(390,400),(260,520),(110,650)])).buffer(0),GOLD+['c98a2a'],strips(45,58)); s.add(rotate(E(520,175,96,60),-45+90,origin=(520,175)),EARTH[2:3]+['b87420'],cells(4)); s.add(U(C(86,634,28)),EARTH); s.add(P((180,520),(260,440),(330,600),(230,700)),RED,strips(45,48))
@sc_('sermons')
def f(s): s.add(ALL,TEAL+SKY[:1],cells(28)); s.add(R(90,300,420,420),CREAM,strips(0,60)); s.add(rotate(leaf(300,560,480,-62,.34),0),WHITE+SKY[:2],strips(-20,48)); s.add(L([(252,650),(536,120)],10),EARTH[2:3]); s.add(P((236,680),(246,628),(276,644)),['1c1714']); s.add(L(curve([(130,470),(170,455),(210,480),(240,462)]),12),BLUE)
@sc_('kids')
def f(s):
    s.add(ALL,SKY+PALE,cells(22)); 
    for r,c in zip((280,250,220,190,160,130),(RED,ORNG,GOLD,LIME,SEA,PURP)): s.add(C(CX,470,r),c,rays(CX,470,18))
    s.add(C(CX,470,102),SKY+PALE,cells(5)); horizon(s,560,SEA,16,1.6,0,cells(16,.4,2.2)); s.add(R(200,380,200,100),SAND+ORNG[:1],strips(90,50)); s.add(P((176,384),(300,310),(424,384)),RED,strips(90,64)); s.add(blob((110,470),(300,484),(490,470),(450,590),(300,612),(150,590)),EARTH+['b87420'],strips(0,40)); horizon(s,610,DEEP+TURQ[:1],14,1.3,2,cells(14,.4,2.2)); [s.add(R(x,410,34,40),CREAM) for x in (222,283,344)]
# ---------------- Together
@sc_('together')
def f(s): bgrays(s,RED+ORNG,y=330,n=18,r=(230,)); s.add(C(CX,330,220),GOLD+ORNG[:1],rays(CX,330,18,[130])); person(s,175,250,560,BLUE,SK[0]); person(s,425,250,560,PURP,SK[2]); person(s,300,220,600,WHITE,SK[1]); horizon(s,720,GREEN,8)
@sc_('connect')
def f(s): s.add(ALL,ORNG+PINK[:2],cells(26)); sun(s,440,240,66,False); s.add(R(330,370,200,290),CREAM+SAND[:1],bricks(80,50,330,370)); s.add(P((318,376),(430,270),(542,376)),RED,strips(0,42)); s.add(R(170,300,170,360),WHITE+CREAM[:1],bricks(85,60,170,300)); s.add(P((156,304),(255,90),(354,304)),BLUE+PURP[:1],strips(0,58)); cross(s,255,58,84,14,GOLD); s.add(arch(216,350,78,120),TURQ+GOLD[:1],rays(255,390,8)); s.add(arch(222,530,66,130),EARTH,strips(90,33,0,255)); [s.add(arch(x,450,50,110),SEA+RED[:1],strips(0,40)) for x in (366,446)]; horizon(s,655,GREEN+LIME[:1],8)
@sc_('claim')
def f(s): bgrays(s,BLUE+PURP[:1],n=18); s.add(C(CX,CY,210),RED,rays(CX,CY,18)); key(s,390,240,1.,36); key(s,210,240,1.,-36,SLATE+['b9c6d8'])
@sc_('dashboard')
def f(s): s.add(ALL,SKY+CREAM[:1],cells(22)); sun(s,470,150,54,False); horizon(s,330,LIME+GREEN[:1],22,.9); horizon(s,540,GREEN,16,.8,2); sheep(s,430,400,.75); sheep(s,220,500,1.15); sheep(s,450,640,1.)
@sc_('witness')
def f(s): s.add(ALL,NIGHT,cells(26)); stars(s,NS[:5]); city(s,300,380,1.05); horizon(s,480,PURP+BLUE[:1],46,.5,3.1); horizon(s,640,NIGHT[2:],16,.8,1)
@sc_('share')
def f(s): bgrays(s,RED+WINE[:1],y=330,n=16); g=U(E(CX,320,220,160),P((180,430),(150,580),(290,460))); s.add(g.buffer(20),GOLD,rays(CX,330,24)); s.add(g,CREAM,cells(12)); s.add(flame(300,430,210,.6),ORNG,cells(4)); s.add(flame(302,426,120,.6),GOLD)
@sc_('sending')
def f(s): s.add(ALL,ORNG+GOLD[:2],cells(22,.6,1.4)); sun(s,440,240,76,False,RED,CREAM); boat(s,280,440,1.1); horizon(s,560,SEA,14,1.5,0,cells(14,.4,2.4)); horizon(s,660,DEEP+TURQ[:1],14,1.2,2,cells(14,.4,2.4))
@sc_('give')
def f(s):
    s.add(ALL,TEAL+SEA[:1],cells(26)); 
    for x,y in ((170,250),(300,200),(430,250),(235,340),(365,340)): s.add(E(x,y,68,48),SAND+['c98458'],strips(70,40,0,x,y))
    for x,y,fl in ((215,480,1),(385,560,-1)): b=E(x,y,120,46); s.add(P((x-fl*100,y),(x-fl*170,y-46),(x-fl*170,y+46)),ORNG); s.add(b,ORNG+GOLD+CREAM[:1],strips(90,40,0,x,y)); s.add(C(x+fl*78,y-10,8),['1c1714'])
    s.add(P((60,640),(540,640),(480,800),(120,800)),['b87420','c98a2a','8e4a1e'],both(18,40,-18,40))
# ---------------- Me and the rest
@sc_('me')
def f(s): bgrays(s,PINK+CREAM[:1],y=300,n=16,r=(230,340)); s.add(C(CX,300,170),GOLD+CREAM[:1],rays(CX,300,16)); s.add(C(CX,300,118),WHITE,rays(CX,300,10)); [horizon(s,y,p,8,.7,i*2.,cells(8,.35,2.6)) for i,(y,p) in enumerate(((470,MAG),(530,PURP[3:]+MAG[:1]),(590,PURP),(650,NIGHT+PURP[2:3]),(710,NIGHT)))]
@sc_('journey')
def f(s): bgrays(s,CREAM+GOLD[:1],x=450,y=230,n=18); sun(s,450,230,58,False); horizon(s,480,LIME+SAND[:1],18,.8); person(s,190,270,390,BLUE,SK[0]); person(s,330,290,370,RED,SK[2]); person(s,440,410,240,PURP,SK[1]); s.add(L([(120,330),(120,690)],14),EARTH); horizon(s,650,GREEN,10)
@sc_('saved')
def f(s): bgrays(s,MAG+PURP,y=320,n=18); s.add(P((170,130),(430,130),(430,620),(300,520),(170,620)),GOLD,strips(0,66)); s.add(star(300,300,96,5,.46),WHITE+CREAM[:1],rays(300,300,10,(),18))
@sc_('account')
def f(s): bgrays(s,PURP+BLUE[:1],n=18); s.add(C(CX,CY,220),PINK,rays(CX,CY,18)); key(s,300,230,1.05,0)
@sc_('accessibility')
def f(s): bgrays(s,TEAL+TURQ[:1],n=18); g=blob((60,360),(170,250),(300,205),(430,250),(540,360),(430,470),(300,515),(170,470)); s.add(g.buffer(22),GOLD,rays(CX,CY,24)); s.add(g,WHITE+CREAM[:1],rays(CX,CY,14)); s.add(C(CX,CY,118),SEA+BLUE[:1],rays(CX,CY,18,[80])); s.add(C(CX,CY,52),['1c1714']); s.add(C(326,332,18),['ffffff'])
@sc_('help')
def f(s): bgrays(s,NIGHT,y=380,n=18); s.add(C(CX,390,220),ORNG,rays(CX,390,18)); s.add(ring(CX,176,56,18),EARTH); s.add(P((214,246),(386,246),(420,296),(180,296)),RED); s.add(R(196,296,208,240),CREAM+GOLD[:1],strips(90,70,0,300)); s.add(flame(300,500,140,.55),ORNG+GOLD[:1]); s.add(U(R(186,296,18,240),R(396,296,18,240)),EARTH); s.add(P((180,536),(420,536),(446,590),(154,590)),RED,strips(90,70))
@sc_('about')
def f(s):
    s.add(ALL,NIGHT,cells(22)); cs=[BLUE+['f9b21a'],SKY+SEA[:1],YEL+LIME[:1],PURP+GOLD[:1],TEAL+ORNG[:1],RED+ORNG[:1],PINK+MAG[:1]]
    for i in range(7): a=i*360/7-90; g=rotate(arch(CX-62,CY-250,124,180),i*360/7,origin=(CX,CY)); s.add(g.buffer(9),GOLD); s.add(g,cs[i],cells(8))
    s.add(C(CX,CY,72),GOLD,rays(CX,CY,14)); s.add(C(CX,CY,46),CREAM,rays(CX,CY,8))
@sc_('beliefs')
def f(s): s.add(ALL,SEA+DEEP,cells(26,.5,1.8)); s.add(U(L([(300,200),(300,600)],44),L([(200,290),(400,290)],38),Polygon(curve([(120,440),(150,560),(300,640),(450,560),(480,440),(436,470),(390,540),(300,580),(210,540),(164,470)])).buffer(4)),GOLD+CREAM[:1],cells(14)); s.add(ring(300,160,50,28),GOLD,rays(300,160,8))
@sc_('privacy')
def f(s):
    s.add(ALL,GREEN+LIME[:1],cells(28)); s.add(R(0,300,600,500),STONE+SAND[:1],bricks(100,56,0,300)); a=arch(190,260,220,380); s.add(a.buffer(26).intersection(R(0,0,600,640)),SLATE,rays(300,370,20)); s.add(a,EARTH,strips(90,44,0,300)); s.add(C(300,470,34),GOLD); s.add(P((290,470),(310,470),(318,520),(282,520)),['1c1714']); s.add(C(300,464,12),['1c1714']); 
    for x,y in ((70,240),(130,190),(470,180),(540,250),(300,170),(220,210),(390,200)): s.add(star(x,y,34,5,.6),PINK+RED[:1]); s.add(C(x,y,11),GOLD)
@sc_('whats-new')
def f(s): s.add(ALL,NIGHT,rays(CX,300,18,[260,400])); s.add(star(CX,300,260,8,.34),GOLD+CREAM,rays(CX,300,16)); s.add(star(CX,300,150,4,.4,math.pi/8),WHITE,rays(CX,300,8,(),22)); horizon(s,640,PURP[:3]+NIGHT[:1],20,.7,1); stars(s,[(80,560,16),(530,540,18)])
@sc_('roadmap')
def f(s): S['disciple'][0](s) if 'disciple' in S else None
@sc_('explore')
def f(s):
    s.add(ALL,['1c1714']); cs=[BLUE+GOLD[:1],SEA+SKY[:1],YEL+LIME[:1],NIGHT+GOLD[:1],TEAL+ORNG[:1],RED+ORNG[:1],PINK+PURP[:1]]
    for i in range(7): s.add(arch(30+i*78,150+abs(i-3)*34,70,460),cs[i],cells(16,1.,.7))
@sc_('handed-down')
def f(s): bgrays(s,GOLD+ORNG[:2],y=330,n=18); s.add(C(CX,330,190),CREAM,rays(CX,330,18)); book(s,CX,320,250,None,RED); hands(s,300,470,1.2,None,PURP)
@sc_('two-tongues')
def f(s): bgrays(s,TURQ+SEA[:1],n=16,y=340); s.add(R(0,-20,300,900),RED+ORNG,rays(300,340,16,[210,330])); book(s,CX,380,420); s.add(flame(200,250,170,.55),GOLD); s.add(flame(400,250,170,.55),SKY[:2]+['ffffff'])
@sc_('bedside')
def f(s): s.add(ALL,NIGHT,cells(26)); s.add(R(330,110,200,300),BLUE+SKY[:1],both(0,100,90,100,330,110)); s.add(C(430,220,52).difference(C(454,208,44)),CREAM); s.add(R(0,520,600,300),MAG+PINK[:1],bricks(100,70,0,520)); s.add(blob((30,530),(50,440),(150,420),(250,440),(262,530)),WHITE,strips(80,70)); book(s,400,500,180,None,GOLD)
@sc_('witnesses')
def f(s): S['apostles'][0](s)
