from story import *
import story

@sc_('altar')
def f(s): bgrays(s,WINE+ORNG[:1],y=260,n=20); s.add(C(CX,280,190),GOLD+ORNG[:1],rays(CX,280,20)); [s.add(flame(x,450,h,.55),p,cells(4)) for x,h,p in ((220,190,RED),(380,190,RED),(300,320,ORNG+GOLD[:1]),(300,190,CREAM+['ffffff']))]; s.add(U(R(140,450,320,240),P((140,450),(120,400),(180,450)),P((460,450),(480,400),(420,450))),STONE+SAND[:1],bricks(108,60,140,450)); s.add(R(60,690,480,130),SAND+STONE[:1],bricks(130,60,0,690))
@sc_('serpent-pole')
def f(s):
    bgrays(s,ORNG+YEL[:1],x=300,y=250,n=20); s.add(C(CX,250,170),CREAM+GOLD[:1],rays(CX,250,18)); horizon(s,560,SAND+['c98458'],16,.8); s.add(U(R(284,150,32,600),R(190,190,220,30)),EARTH,strips(0,80)); 
    s.add(L(curve([(300,520),(352,470),(300,430),(246,390),(300,350),(354,308),(300,268),(248,226),(286,176),(330,160)]),34),GOLD+['c98a2a','b87420'],cells(12)); s.add(E(344,154,34,22),GOLD); s.add(C(352,148,5),['1c1714']); [person(s,x,560,300,p,SK[i]) for i,(x,p) in enumerate(((100,BLUE),(190,PURP),(420,TEAL),(510,RED)))]
@sc_('jericho')
def f(s): s.add(ALL,SKY+YEL[:1],cells(20)); sun(s,140,150,50,False); s.add(P((-20,820),(-20,380),(60,380),(60,340),(140,340),(140,380),(230,390),(250,470),(220,560),(270,650),(240,820)),SAND+STONE[:1],bricks(84,46)); s.add(P((620,820),(620,360),(540,360),(540,320),(450,320),(450,370),(380,390),(360,480),(400,560),(350,660),(380,820)),SAND+STONE[:1],bricks(84,46,20)); [s.add(rotate(R(x,y,46,34),a),STONE+SAND[:1]) for x,y,a in ((270,500,24),(310,600,-18),(280,700,40),(322,430,-30),(300,340,12))]; G=lambda g:rotate(g,-28,origin=(300,240)); s.add(G(Polygon(curve([(140,250),(260,262),(380,240),(470,170)])+curve([(500,250),(400,300),(260,300),(140,276)])).buffer(2)),GOLD+CREAM[:1],strips(62,50)); horizon(s,752,GREEN+LIME[:1],6)
@sc_('torch-jar')
def f(s): s.add(ALL,NIGHT,cells(28)); stars(s,NS[:4]); 
_f0=S['torch-jar'][0]
@sc_('torch-jar')
def f(s):
    _f0(s); 
    for x,y,k in ((300,470,1.25),(120,600,.75),(480,600,.75)): q=lambda u,v:(x+u*k,y+v*k); s.add(C(*q(0,-120),130*k),ORNG+GOLD[:1],rays(x,y-120*k,16)); s.add(flame(*q(0,-20),230*k,.55),GOLD+CREAM[:1],cells(4)); s.add(R(*q(-13,-30),26*k,300*k),EARTH,strips(0,70)); s.add(P(*[q(u,v) for u,v in ((-90,60),(-60,20),(-30,56),(0,14),(34,60),(64,24),(90,64),(96,150),(60,220),(-60,220),(-96,150))]),RED[:2]+['c98458','b87048'],cells(8))
@sc_('sling')
def f(s): bgrays(s,LIME+YEL[:1],y=220,n=18); s.add(C(CX,250,170),SKY+CREAM[:1],rays(CX,250,18)); s.add(L(curve([(130,120),(170,300),(260,420),(300,440)]),14),EARTH,strips(20,70)); s.add(L(curve([(470,110),(430,300),(340,420),(300,440)]),14),EARTH,strips(20,70)); s.add(blob((210,410),(300,450),(390,410),(370,490),(300,520),(230,490)),['b87420','8e4a1e'],strips(80,50)); s.add(C(300,436,42),STONE+['ffffff'],cells(3)); horizon(s,610,TURQ+SEA[:1],12,1.4,0,cells(12,.4,2.4)); [s.add(E(x,y,46,30),STONE+SLATE[:1],cells(2)) for x,y in ((120,680),(230,720),(350,690),(480,720))]; horizon(s,770,GREEN,6)
@sc_('temple')
def f(s): bgrays(s,YEL+SKY[:1],y=260,n=20); sun(s,300,190,70); s.add(P((90,330),(300,200),(510,330)),GOLD+CREAM[:1],rays(300,340,10)); s.add(R(80,330,440,40),CREAM+['ffffff'],strips(90,74)); [s.add(R(x,370,54,270),WHITE+CREAM[:1],strips(0,68)) for x in (100,186,360,446)]; s.add(arch(246,400,108,240),PURP+RED[:1],strips(90,28)); [s.add(R(50-i*24,640+i*34,500+i*48,34),STONE+SAND[:1],strips(90,96)) for i in range(4)]; s.add(R(0,770,600,50),GREEN)
@sc_('chariot')
def f(s):
    bgrays(s,NIGHT+PURP[:1],x=420,y=200,n=20); [s.add(flame(x,y,h,.6),ORNG+RED[:2]+GOLD[:1],cells(5)) for x,y,h in ((90,640,330),(210,560,360),(340,520,380),(470,560,340),(560,640,260))]; s.add(P((210,430),(430,430),(470,340),(500,350),(460,540),(230,540)),GOLD+['c98a2a'],strips(80,44)); s.add(L([(230,520),(60,440)],18),EARTH); 
    for x in (350,): s.add(ring(x,560,92,26),GOLD+ORNG[:1],rays(x,560,16)); [s.add(L([(x,560),(x+80*math.cos(a),560+80*math.sin(a))],12),EARTH) for a in np.linspace(0,6.28,9)[:-1]]; s.add(C(x,560,22),RED)
    s.add(P((330,220),(400,210),(430,430),(300,430)),WHITE,strips(80,40)); s.add(C(366,190,30),SK[2]); cloud(s,120,730,1.2); cloud(s,330,750,1.2); cloud(s,520,730,1.2)
@sc_('covenant')
def f(s): bgrays(s,BLUE+PURP[:1],y=360,n=20); s.add(C(CX,330,230),ORNG+GOLD[:1],rays(CX,330,22)); [ (s.add(F(leaf(300,330,210,205,.55)),GOLD+CREAM[:1],strips(20,34)),s.add(F(leaf(262,360,190,228,.5)),CREAM+GOLD[:1],strips(50,34))) for F in (lambda z:z,flip)]; s.add(star(300,280,52,8,.45),['ffffff']); s.add(R(130,400,340,34),GOLD,strips(90,56)); s.add(R(146,434,308,170),GOLD+['c98a2a'],bricks(77,57,146,434)); s.add(R(40,560,520,20),['b87420'],strips(90,120)); [s.add(R(x,604,26,46),['c98a2a']) for x in (160,414)]; s.add(R(0,650,600,170),RED+WINE[:1],bricks(120,60,0,650))
@sc_('menorah')
def f(s):
    bgrays(s,NIGHT+BLUE[:1],y=260,n=22); s.add(C(CX,300,270),PURP+BLUE[:1],rays(CX,300,22)); 
    for r in (90,160,230): s.add(ring(CX,300,r,26).intersection(R(0,300,600,400)),GOLD+['c98a2a'],rays(CX,300,22))
    s.add(R(287,280,26,390),GOLD,strips(0,62)); s.add(P((210,670),(390,670),(430,730),(170,730)),GOLD+['c98a2a'],strips(90,50)); 
    for x in (70,140,210,300,390,460,530): s.add(C(x,232,46),ORNG+GOLD[:1],rays(x,232,8)); s.add(flame(x,268,84,.5),CREAM[:1]+['ffffff']); s.add(P((x-26,268),(x+26,268),(x+16,304),(x-16,304)),GOLD)
@sc_('sceptre')
def f(s): bgrays(s,PINK+MAG[:1],y=300,n=20); s.add(C(CX,300,220),PURP+MAG[2:],rays(CX,300,20)); s.add(rotate(R(282,250,36,470),28,origin=(300,400)),GOLD+['c98a2a'],strips(28,58)); s.add(rotate(star(300,190,96,8,.55),28,origin=(300,400)),GOLD+CREAM[:1],rays(398,212,16)); s.add(rotate(C(300,190,40),28,origin=(300,400)),TURQ,rays(398,212,8)); 
_f1=S['sceptre'][0]
@sc_('sceptre')
def f(s): _f1(s); crown(s,260,600,.62)
@sc_('whirlwind')
def f(s):
    s.add(ALL,SLATE+NIGHT[1:2]+['7d8fa5'],cells(26)); cloud(s,140,110,1.3,SLATE+STONE[:1]); cloud(s,460,120,1.3,SLATE+STONE[:1])
    for i,(y,w) in enumerate(((190,260),(262,226),(332,190),(400,156),(464,124),(524,94),(580,66),(632,40))): s.add(E(300+22*math.sin(i*1.1),y,w,46),[TURQ,SEA,SKY,DEEP][i%4],strips(8,70,i*17,300,y))
    s.add(P((300,-20),(250,150),(296,150),(262,300),(372,120),(318,120),(352,-20)),YEL); horizon(s,690,SAND+EARTH[:1],14); s.add(blob((250,740),(264,690),(300,672),(336,690),(350,740)),BLUE); s.add(C(300,664,24),SK[1])
@sc_('hourglass')
def f(s): bgrays(s,ORNG+YEL[:1],y=230,n=20); sun(s,300,220,130,False); horizon(s,560,PURP+MAG[:1],14); s.add(R(170,150,260,40),EARTH,strips(90,64)); s.add(R(170,650,260,40),EARTH,strips(90,64)); s.add(P((200,190),(400,190),(390,300),(316,410),(316,430),(390,540),(400,650),(200,650),(210,540),(284,430),(284,410),(210,300)),SKY+PALE[:1],cells(12)); s.add(P((230,290),(370,290),(312,390),(288,390)),SAND+GOLD[:1],strips(0,40)); s.add(R(294,390,12,190),SAND); s.add(P((214,646),(386,646),(356,590),(300,560),(244,590)),SAND+GOLD[:1],strips(90,44)); [s.add(R(x,180,18,480),EARTH[:2]) for x in (172,410)]
@sc_('potter')
def f(s): s.add(ALL,TEAL+GREEN[2:3],bricks(110,60)); s.add(C(CX,330,230),YEL+ORNG[:1],rays(CX,330,20)); s.add(blob((210,250),(250,230),(350,230),(390,250),(370,300),(420,390),(400,490),(300,520),(200,490),(180,390),(230,300)),['c98458','b87048','a5673a','dca654'],strips(0,46)); s.add(E(300,240,84,22),['5a2a12']); hands_=((150,430,1),(450,430,-1)); [s.add(L([(300-fl*250,600),(300-fl*170,490),(300-fl*112,420)],54),['8e552c','a5673a'],strips(60*fl,70)) for fl in (1,-1)]; s.add(E(300,520,210,40),STONE+SLATE[:1],strips(90,60)); s.add(R(276,556,48,130),EARTH,strips(0,50)); s.add(E(300,700,190,44),STONE+SLATE[:1],strips(90,60)); s.add(R(0,744,600,80),EARTH,strips(90,90))
@sc_('wheels')
def f(s):
    s.add(ALL,NIGHT+PURP[:1],rays(CX,340,20,[260])); 
    for r,p,n,a in ((236,TURQ,24,0),(170,GOLD,20,9),(104,RED+ORNG[:1],14,0)): s.add(ring(CX,340,r,48),p,rays(CX,340,n,[],a)); [s.add(E(CX+r*math.cos(t),340+r*math.sin(t),15,10),['ffffff']) or s.add(C(CX+r*math.cos(t),340+r*math.sin(t),6),['1c1714']) for t in np.linspace(0,6.283,int(r/22)+1)[:-1]]
    s.add(rotate(E(CX,340,250,84).difference(E(CX,340,214,54)),35,origin=(CX,340)),SKY+['ffffff'],rays(CX,340,26)); s.add(C(CX,340,58),CREAM+['ffffff'],rays(CX,340,10)); [s.add(flame(x,820,150,.6),ORNG+GOLD[:1],cells(3)) for x in (90,230,370,510)]
@sc_('lion')
def f(s):
    bgrays(s,TEAL+BLUE[:1],y=360,n=18); cx,cy=300,370
    for i in range(22): a=i*360/22; s.add(leaf(cx+90*math.cos(math.radians(a)),cy+90*math.sin(math.radians(a)),170,a,.52),[ORNG,['b87420'],RED[:1]+ORNG[2:]][i%3],strips(a,200,0,cx,cy))
    s.add(U(C(196,250,40),C(404,250,40)),['c98a2a','b87420']); s.add(blob((180,340),(220,240),(300,214),(380,240),(420,340),(390,460),(300,520),(210,460)),GOLD+YEL[:1]+['c98a2a'],rays(300,300,12)); s.add(blob((230,420),(300,390),(370,420),(360,490),(300,516),(240,490)),CREAM,strips(90,48,24)); s.add(P((262,400),(338,400),(300,440)),['1c1714']); [ (s.add(E(x,336,26,16),['ffffff']),s.add(C(x,336,12),['1c1714'])) for x in (244,356)]; s.add(L([(300,436),(300,470)],7),['1c1714']); s.add(L(curve([(262,482),(282,492),(300,472),(318,492),(338,482)]),7),['1c1714']); s.add(R(0,730,600,90),EARTH,strips(90,90))
@sc_('locust')
def f(s): bgrays(s,YEL+LIME[:1],y=300,n=18); [s.add(L(curve([(x,820),(x+12,600),(x-8,430)]),12),['c98a2a']) or [s.add(leaf(x-8,440-i*30+d*0,56,-90+d*36,.5),CREAM[1:2]+SAND[:2]) for i in range(5) for d in (-1,1)] for x in (110,220,400,510)]; G=lambda g:rotate(g,-16,origin=(300,480)); s.add(G(leaf(160,440,300,-8,.42)),SKY+TURQ[:1],strips(74,42)); s.add(G(blob((130,480),(230,452),(380,440),(460,450),(470,490),(380,516),(230,512))),GREEN+LIME[:1],strips(100,44)); s.add(G(C(470,468,36)),GREEN[:2]); s.add(G(C(482,460,10)),['1c1714']); [s.add(G(L(p,12)),GREEN[2:3]) for p in ([(300,505),(240,400),(180,590)],[(360,510),(350,590)],[(420,506),(440,584)],[(490,440),(560,380)])]
@sc_('plumb')
def f(s): bgrays(s,SKY+PALE,y=200,n=18); s.add(P((-20,820),(-20,250),(240,250),(240,820)),RED+['c98458','b87048'],bricks(94,48,0,250)); s.add(P((620,820),(620,300),(420,270),(370,820)),STONE+SLATE[:1]+SAND[:1],bricks(94,48,0,270)); s.add(R(180,150,240,26),EARTH,strips(90,60)); s.add(R(300,170,8,360),['1c1714']); s.add(P((264,520),(344,520),(336,580),(304,660),(272,580)),GOLD+['c98a2a'],strips(0,44)); s.add(C(304,512,20),GOLD); horizon(s,752,GREEN+LIME[:1],6)
@sc_('eagle')
def f(s): s.add(ALL,SKY+PALE+YEL[:1],cells(24)); s.add(P((-20,820),(-20,500),(90,300),(170,420),(260,330),(330,520),(400,820)),SLATE+STONE+PURP[1:2],cells(20)); s.add(P((620,820),(620,420),(520,340),(450,520),(380,820)),SLATE+STONE,cells(12)); G=lambda g:rotate(g,-8,origin=(340,240)); [s.add(G(leaf(330,250,l,a,.34)),EARTH+['b87420'],strips(a,24,0,330,250)) for l,a in ((300,-158),(270,-172),(230,-186),(290,-22),(262,-8),(224,6))]; s.add(G(blob((290,230),(330,206),(372,230),(366,320),(330,372),(296,320))),['8e4a1e','b87420'],strips(80,36)); s.add(G(blob((302,216),(330,176),(362,196),(366,232),(330,250))),WHITE); s.add(G(P((360,200),(396,214),(362,226))),GOLD); s.add(E(150,410,64,24),EARTH+SAND[:1],strips(20,30)); [s.add(E(x,396,16,20),CREAM) for x in (130,166)]
@sc_('great-fish')
def f(s): s.add(ALL,YEL+ORNG[:1],cells(14)); sun(s,440,130,46,False); horizon(s,240,TURQ+SEA[:1],20,1.4,0,cells(12,.4,2.4)); horizon(s,330,SEA+DEEP,14,1.2,1,cells(26,.5,1.8)); s.add(blob((70,470),(160,380),(330,360),(460,430),(500,500),(440,580),(300,630),(150,600)),BLUE+SEA[:2]+NIGHT[1:2],strips(76,54)); s.add(blob((470,490),(560,390),(590,430),(556,500),(590,580),(550,610)),BLUE,strips(20,40)); s.add(blob((74,480),(170,520),(280,520),(260,590),(150,600)),PALE+SKY[:1],strips(100,34)); s.add(C(160,446,17),['ffffff']); s.add(C(158,446,8),['1c1714']); s.add(P((300,365),(350,290),(384,380)),BLUE); s.add(C(330,486,58),GOLD+CREAM[:1],rays(330,486,10)); s.add(blob((302,536),(308,490),(330,474),(352,490),(358,536)),RED); s.add(C(330,464,17),SK[1]); [s.add(L(curve([(x,820),(x+20,740),(x-14,680)]),16),GREEN) for x in (60,130,500,560)]
@sc_('ploughshare')
def f(s): bgrays(s,YEL+SKY[:1],x=300,y=210,n=20); sun(s,300,220,70); horizon(s,440,LIME+GREEN[:1],16,.8); s.add(P((-20,820),(-20,620),(300,520),(620,620),(620,820)),EARTH,rays(300,430,24)); G=lambda g:rotate(g,-24,origin=(300,560)); s.add(G(R(110,520,330,34)),['b87420','c98a2a'],strips(90,60)); s.add(G(P((400,530),(520,560),(440,680),(396,600))),SLATE+['b9c6d8','cfd8e4'],strips(40,34)); s.add(G(R(96,440,30,100)),EARTH); s.add(G(P((230,300),(262,300),(262,520),(230,520))),['cfd8e4','e4e6ee'],strips(0,60)); s.add(G(P((230,300),(246,262),(262,300))),['ffffff']); s.add(G(R(206,486,80,18)),GOLD)
@sc_('tower')
def f(s): s.add(ALL,NIGHT[:3]+SLATE,cells(24)); s.add(P((430,-20),(340,190),(410,190),(330,360),(500,140),(430,140),(490,-20)),YEL); s.add(P((180,820),(200,260),(400,260),(420,820)),STONE+SAND[:1],bricks(78,52,180,0)); [s.add(R(x,200,46,62),STONE) for x in (186,254,322,376)]; [s.add(arch(x,y,44,84),GOLD+ORNG[:1]) for x,y in ((278,330),(278,480))]; s.add(arch(256,640,88,180),EARTH,strips(90,30)); horizon(s,690,DEEP+SEA,20,1.4,0,cells(12,.4,2.4))
@sc_('bare-tree')
def f(s):
    bgrays(s,PURP+BLUE[:1],y=330,n=18); s.add(C(CX,320,220),ORNG+GOLD[:1],rays(CX,320,20)); horizon(s,640,SAND+['c98458'],14); 
    for p,w in (([(300,700),(290,560),(306,440),(300,330)],44),([(300,480),(220,390),(170,300)],24),([(302,430),(390,350),(440,250)],24),([(300,350),(270,250),(290,170)],20),([(220,390),(140,390),(100,360)],14),([(390,350),(470,350),(510,310)],14),([(270,250),(220,200)],13),([(420,290),(390,210)],13)): s.add(L(curve(p),w),EARTH,cells(4))
    person(s,470,560,200,WHITE+SKY[:1],SK[1]); s.add(L([(452,620),(420,560)],15),SK[1]); s.add(L([(488,620),(520,560)],15),SK[1])
@sc_('song')
def f(s): bgrays(s,GOLD+ORNG[:1],y=330,n=20); s.add(C(CX,330,220),MAG+PINK[:1],rays(CX,330,20)); [ (s.add(rotate(U(blob((x-74,y+110),(x-50,y+60),(x-46,y-10),(x,y-60),(x+46,y-10),(x+50,y+60),(x+74,y+110)),R(x-10,y-86,20,36)),a,origin=(x,y-80)),p,strips(a,40,0,x,y)),s.add(rotate(C(x,y+122,17),a,origin=(x,y-80)),EARTH)) for x,y,a,p in ((300,300,0,GOLD+CREAM[:1]),(170,360,16,TURQ+SKY[:1]),(430,360,-16,LIME+YEL[:1]))]; horizon(s,620,GREEN+LIME[:1],12); [person(s,x,590,230,p,SK[i%4]) for i,(x,p) in enumerate(((120,RED),(240,BLUE),(360,PURP),(480,TEAL)))]
@sc_('gem')
def f(s): bgrays(s,NIGHT+BLUE[:1],y=340,n=20); s.add(C(CX,350,250),GOLD+ORNG[:1],rays(CX,350,24)); s.add(P((180,220),(420,220),(500,320),(300,580),(100,320)),RED+WINE[:1],rays(300,320,14)); s.add(P((180,220),(240,320),(100,320)),PINK[2:3]+RED[:1]); s.add(P((180,220),(420,220),(360,320),(240,320)),['ff6b6b','f5b7c5','e23b22'],strips(90,62)); s.add(P((420,220),(500,320),(360,320)),RED[1:2]); s.add(R(0,700,600,120),PURP,strips(90,86))
@sc_('sun-wings')
def f(s): bgrays(s,PURP+NIGHT[:1],y=320,n=22); [s.add(F(leaf(270,330+i*26,l,a,.36)),[GOLD,ORNG,CREAM][i%3],strips(a,30,0,270,330)) for F in (lambda z:z,flip) for i,(l,a) in enumerate(((270,205),(262,190),(236,176),(200,162),(160,148)))]; sun(s,300,330,76); horizon(s,640,GREEN+LIME[:1],14); [s.add(C(x,700,9),YEL) for x in (90,200,330,450,540)]
@sc_('clay-jar')
def f(s): bgrays(s,NIGHT+BLUE[:1],y=380,n=20); s.add(C(CX,400,230),PURP+NIGHT[:1],rays(CX,400,20)); s.add(P((250,230),(350,230),(430,-20),(170,-20)),YEL+CREAM[:1],strips(90,40)); s.add(blob((230,240),(250,230),(350,230),(370,240),(356,290),(430,390),(420,540),(340,640),(260,640),(180,540),(170,390),(244,290)),['c98458','b87048','a5673a','dca654'],strips(0,56)); s.add(P((300,330),(330,400),(306,440),(352,510),(316,580),(300,520),(270,560),(286,470),(246,430),(290,400)),YEL+['ffffff'],cells(4)); s.add(R(0,660,600,160),EARTH,strips(90,90))
@sc_('trumpet')
def f(s): bgrays(s,SKY+YEL[:1],y=200,n=22); s.add(C(CX,220,150),CREAM+['ffffff'],rays(CX,220,20)); G=lambda g:rotate(g,-30,origin=(300,350)); s.add(G(P((60,336),(360,326),(470,250),(500,250),(500,450),(470,450),(360,374),(60,364))),GOLD+CREAM[:1]+['c98a2a'],strips(90,58)); s.add(G(E(498,350,22,104)),['c98a2a']); [cloud(s,x,y,k) for x,y,k in ((110,600,1.2),(470,590,1.2),(290,650,1.4))]; horizon(s,740,SEA+BLUE[:1],10)
@sc_('laurel')
def f(s):
    bgrays(s,RED+ORNG[:1],y=300,n=20); s.add(C(CX,290,150),CREAM+GOLD[:1],rays(CX,290,18)); 
    for i in range(20):
        a=math.radians(100+i*17); x,y=CX+176*math.cos(a),290+176*math.sin(a); s.add(leaf(x-40*math.cos(a+1.8),y-40*math.sin(a+1.8),104,math.degrees(a+1.8)+(30 if i%2 else -30),.5),GREEN+LIME) if 100+i*17<440 else None
    s.add(P((230,820),(270,540),(330,540),(370,820)),SAND+CREAM[:1],strips(0,46)); s.add(P((-20,820),(-20,560),(270,540),(230,820)),EARTH+['b87420'],strips(4,60)); s.add(P((620,820),(620,560),(330,540),(370,820)),EARTH+['b87420'],strips(-4,60)); person(s,300,560,230,WHITE+SKY[:1],SK[1])
@sc_('cornerstone')
def f(s): bgrays(s,SKY+YEL[:1],y=240,n=18); sun(s,440,170,50,False); s.add(P((60,820),(60,330),(330,330),(330,250),(560,250),(560,820)),STONE+SAND+['c98458'],bricks(108,70,60,330)); s.add(R(60,610,216,140),GOLD+CREAM[:1],rays(168,680,16)); cross(s,168,680,110,20,RED,None,.3,.64); [person(s,x,120+(i%2)*10,230,p,SK[i]) for i,(x,p) in enumerate(((400,BLUE),(480,PURP)))]; horizon(s,750,GREEN+LIME[:1],6)
NEW=sorted(set(l.split("'")[1] for l in open(__file__) if l.startswith('@sc_(')))
