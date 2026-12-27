from story import *
import story as T
@sc_('ark')
def f(s):
    s.add(ALL,SKY+PALE,cells(20))
    for r,p in ((330,RED),(296,ORNG),(262,YEL),(228,GREEN),(194,BLUE),(160,PURP)): s.add(C(300,430,r).difference(C(300,430,r-34)),p,rays(300,430,18))
    s.add(R(178,330,250,140),CREAM+SAND[:1],bricks(62,34,178,330)); s.add(P((150,336),(303,232),(456,336)),RED,strips(90,44)); s.add(R(272,372,62,70),NIGHT)
    s.add(blob((60,430),(540,430),(500,560),(420,610),(180,610),(100,560)),EARTH+['c98a4a'],strips(3,34))
    for x in (150,235,320,405,470): s.add(C(x,505,15),YEL)
    waves(s,590,3,72); dove(s,470,130,120)
@sc_('stars')
def f(s):
    s.add(ALL,NIGHT+BLUE[:1],rays(300,820,18,[300,430,560,690])); stars(s,[(70,90,22),(160,160,34),(260,70,24),(350,150,44),(450,80,28),(540,170,30),(90,270,28),(210,290,24),(300,250,18),(420,270,30),(530,320,22),(150,390,18),(480,420,18),(60,430,16)])
    hill(s,300,700,1000,170,SAND+ORNG[:1]); person(s,250,410,300,RED+ORNG[:1],SK[2]); s.add(L([(330,470),(330,720)],13),EARTH); hill(s,520,740,260,80,EARTH)
@sc_('coat')
def f(s):
    bgrays(s,YEL+CREAM[:1],y=360,n=18); s.add(C(CX,360,262),SKY+TURQ[:1],rays(CX,360,20))
    body=P((235,170),(365,170),(490,250),(560,500),(470,530),(420,390),(460,730),(140,730),(180,390),(130,530),(40,500),(110,250))
    cs=[RED,GOLD,GREEN,BLUE,ORNG,PURP,TURQ,MAG,YEL,SEA]
    for i,x in enumerate(range(20,580,56)): s.add(body.intersection(P((x+ (300-x)*.25,150),(x+56+(300-x-56)*.25,150),(x+56,760),(x,760))),cs[i%10],strips(0,90))
    s.add(P((250,168),(350,168),(300,260)),CREAM); s.add(R(160,470,280,34).intersection(body),CREAM+GOLD[:1],strips(90,40))
@sc_('basket')
def f(s):
    s.add(ALL,SKY+YEL[:1],cells(22)); sun(s,440,160,58,False); horizon(s,400,TURQ+SEA,22,1,0,cells(20,.5,2.2)); 
    for x,h,a in ((40,520,-4),(95,430,3),(520,470,-3),(570,560,4),(150,300,-6)): s.add(L([(x,820),(x+a*6,820-h)],15),GREEN,strips(0,70)); s.add(E(x+a*6,820-h-36,17,52),EARTH)
    for x,y,l,a in ((60,640,190,-60),(540,620,200,-120),(110,700,170,-40),(500,720,180,-140)): s.add(leaf(x,y,l,a,.22),LIME+GREEN[:1],strips(a,40,0,x,y))
    s.add(E(310,470,150,74),CREAM+WHITE[:1],cells(7)); s.add(C(250,448,44),SK[2]); s.add(blob((206,436),(250,396),(296,430),(280,414),(250,410),(222,418)),['3a1a10'])
    s.add(blob((290,440),(400,430),(456,480),(420,520),(280,510)),BLUE+SKY[:1],strips(20,40)); s.add(blob((140,486),(480,486),(440,600),(370,640),(250,640),(180,600)),SAND+['c98a4a'],bricks(52,30,140,486)); s.add(L([(150,488),(470,488)],24),EARTH,strips(90,40)); waves(s,650,2,70)
@sc_('burning-bush')
def f(s):
    bgrays(s,NIGHT+WINE[:1],y=400,n=20); s.add(C(CX,390,250),ORNG+RED[:1],rays(CX,390,22)); hill(s,300,700,900,110,SAND+EARTH[:1])
    for x,h,w in ((300,520,.62),(170,380,.55),(430,380,.55),(100,250,.5),(500,250,.5)): s.add(flame(x,690,h,w),ORNG+GOLD[:1],cells(6))
    for x,h in ((300,360),(190,250),(410,250)): s.add(flame(x,680,h,.5),YEL+CREAM[:1],cells(4))
    for a in (-160,-140,-118,-100,-80,-62,-40,-20): 
        import math; x=300+190*math.cos(math.radians(a)); y=640+230*math.sin(math.radians(a)); s.add(L(curve([(300,700),((300+x)/2,(700+y)/2-10),(x,y)]),10),EARTH); [s.add(leaf(x,y,72,a+d,.55),GREEN+LIME[:1]) for d in (-50,0,50)]
    s.add(L([(300,560),(300,720)],22),EARTH)
@sc_('storm-boat')
def f(s):
    s.add(ALL,NIGHT+SLATE,cells(22)); cloud(s,120,110,1.3,SLATE+NIGHT[:1]); cloud(s,470,90,1.4,SLATE+NIGHT[:1]); s.add(P((400,160),(330,290),(375,290),(320,420),(450,260),(400,260),(460,160)),YEL+CREAM[:1])
    s.add(L([(270,250),(300,560)],14),EARTH); s.add(P((262,262),(110,480),(284,500)),CREAM+WHITE[:1],strips(20,46)); person(s,390,350,250,WHITE+CREAM[:1],SK[2])
    s.add(L([(410,430),(500,360)],20),WHITE); s.add(C(505,354,14),SK[2]); s.add(blob((90,540),(300,560),(520,500),(480,620),(380,670),(200,670),(130,630)),EARTH+ORNG[:1],strips(-4,34))
    s.add(blob((-40,520),(60,560),(150,640),(260,660),(380,650),(470,600),(560,520),(660,500),(660,840),(-40,840)),SEA+DEEP,cells(20,1.6,.5)); waves(s,700,2,56)
@sc_('palms')
def f(s):
    bgrays(s,SKY+YEL[:1],y=300,n=18); sun(s,300,240,80); s.add(P((230,800),(370,800),(330,430),(270,430)),SAND+CREAM[:1],strips(0,50)); s.add(P((0,820),(0,430),(120,430),(230,820)),STONE+SAND[:1],bricks(70,40)); s.add(P((600,820),(600,430),(480,430),(370,820)),STONE+SAND[:1],bricks(70,40))
    for x,y,a in ((90,470,-70),(510,470,-110),(180,590,-62),(420,590,-118),(110,720,-55),(490,720,-125)):
        import math
        c,q=math.cos(math.radians(a)),math.sin(math.radians(a)); ex,ey=x+c*290,y+q*290
        for i in range(1,8):
            t=i/8; px,py=x+c*290*t,y+q*290*t; l=95*(1-abs(t-.45))
            for d in (-42,42): s.add(leaf(px,py,l,a+d,.26),GREEN+LIME[:1])
        s.add(L([(x,y),(ex,ey)],10),LIME)
    [s.add(L(p,26),RED+MAG[:1],strips(90,40)) for p in ([(255,560),(345,560)],[(245,660),(355,660)],[(235,760),(365,760)])]
