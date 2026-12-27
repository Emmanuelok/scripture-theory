from books import *
@sc_('day-light')
def f(s): s.add(ALL,NIGHT+['0f1140'],cells(26)); s.add(P((300,-20),(620,-20),(620,820),(300,820)),YEL+CREAM+['ffffff'],rays(300,380,24,[150,290])); s.add(P((300,-20),(-20,-20),(-20,820),(300,820)),NIGHT,rays(300,380,24,[150,290])); s.add(C(300,380,120),CREAM+['ffffff']+GOLD[:1],rays(300,380,16)); s.add(wedge(300,380,120,90,270),BLUE+NIGHT[:2],rays(300,380,16))
@sc_('day-sky')
def f(s): s.add(ALL,SKY+PALE,rays(300,420,22,[200,330,470])); cloud(s,160,180,1.2); cloud(s,430,240,1.3); cloud(s,250,330,1.); horizon(s,440,TURQ+SKY[:1],22,1.2,0,cells(14,.4,2.4)); horizon(s,530,SEA,18,1.3,2,cells(14,.4,2.4)); horizon(s,640,DEEP+SEA[:1],16,1.1,4,cells(14,.4,2.4))
@sc_('day-land')
def f(s): bgrays(s,YEL+SKY[:1],y=260,n=18); s.add(P((-20,520),(130,270),(240,420),(360,230),(620,540),(620,820),(-20,820)),EARTH+['b87420','c98458'],cells(12)); horizon(s,520,GREEN+LIME[:1],20,.8); tree(s,170,650,.62,True,5,20); tree(s,440,630,.55,True,9,18); horizon(s,660,LIME+GREEN[:1],12); [ (s.add(L([(x,800),(x,y)],9),GREEN[:1]),s.add(star(x,y,30,6,.5),p),s.add(C(x,y,9),GOLD)) for x,y,p in ((70,710,PINK),(270,720,RED),(350,700,PURP),(540,715,YEL))]
@sc_('day-lights')
def f(s): s.add(P((-20,-20),(300,-20),(300,820),(-20,820)),SKY+TURQ[:1],cells(14)); s.add(P((300,-20),(620,-20),(620,820),(300,820)),NIGHT,cells(16)); sun(s,170,280,76); s.add(C(440,260,86),CREAM+['ffffff'],cells(6)); s.add(C(480,238,72),NIGHT[:2],cells(3)); stars(s,[(370,120,18),(540,110,22),(350,420,20),(470,460,28),(560,390,16),(400,560,18),(540,560,22)]); horizon(s,640,PURP+BLUE[:1],22,.7)
@sc_('day-creatures')
def f(s): bgrays(s,YEL+ORNG[:1]+PINK[:1],y=200,n=18); dove(s,200,190,210,0); dove(s,440,280,150,0,SKY); horizon(s,430,TURQ+SEA[:1],20,1.4,0,cells(14,.4,2.4)); horizon(s,520,SEA+DEEP,14,1.2,1,cells(20,.5,1.8)); [ (s.add(P((x+f*k*78,y),(x+f*k*140,y-k*44),(x+f*k*140,y+k*44)),p[:1]),s.add(E(x,y,92*k,40*k),p,strips(90,36*k,0,x,y)),s.add(C(x-f*k*58,y-8*k,8*k),['ffffff'])) for x,y,k,f,p in ((230,580,1.1,1,ORNG+GOLD[:1]),(420,660,1.,-1,RED+PINK[2:3]),(160,720,.8,1,PURP+MAG[:1]))]
@sc_('day-beasts')
def f(s): bgrays(s,ORNG+YEL[:1],y=230,n=18); sun(s,300,200,60); horizon(s,440,LIME+GREEN[:1],18,.8); person(s,180,280,420,['a5673a','8e552c'],SK[2]); person(s,300,290,410,['7a3b18','8e4a1e'],SK[0]); s.add(blob((120,560),(160,480),(300,520),(380,560),(360,640),(200,660)),GREEN+LIME[:1],cells(9)); sheep(s,450,540,1.15); horizon(s,670,GREEN,10); s.add(blob((90,740),(130,700),(230,694),(270,730),(260,760),(100,766)),GOLD+['c98a2a'],cells(4)); s.add(C(80,716,30),GOLD); s.add(ring(80,716,34,18),ORNG[2:]+['b87420'],rays(80,716,12))
NEW=sorted(set(l.split("'")[1] for l in open(__file__) if l.startswith('@sc_(')))
