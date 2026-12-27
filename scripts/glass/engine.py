# Stained glass in vectors: every pane is one solid colour, every edge is lead.
import math, numpy as np
from shapely.geometry import Polygon, Point, LineString, MultiPolygon, box
from shapely.ops import unary_union, voronoi_diagram
from shapely.affinity import rotate, scale, translate
from shapely import MultiPoint, set_precision
W,H=600,800; CX,CY=300,360
def P(*p): return Polygon(p).buffer(0)
def C(x,y,r): return Point(x,y).buffer(r,quad_segs=18)
def E(x,y,a,b): return scale(Point(x,y).buffer(1,quad_segs=18),a,b,origin=(x,y))
def R(x,y,w,h): return box(x,y,x+w,y+h)
def L(pts,w,cap='round'): return LineString(pts).buffer(w/2,cap_style=cap,join_style='round',quad_segs=6)
def rot(g,a,o=(CX,CY)): return rotate(g,a,origin=o)
def mv(g,x,y): return translate(g,x,y)
def sc(g,k,o=(CX,CY),ky=None): return scale(g,k,ky or k,origin=o)
def flip(g,x=CX): return scale(g,-1,1,origin=(x,0))
def U(*g): return unary_union(g)
def curve(pts,n=14):
    p=np.array([pts[0]]+list(pts)+[pts[-1]],float); o=[]
    for i in range(1,len(p)-2):
        for t in np.linspace(0,1,n,endpoint=False): a,b,c,d=p[i-1:i+3]; o.append(.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t**3))
    return [tuple(q) for q in o]+[tuple(p[-1])]
def blob(*pts): # smooth closed shape
    p=list(pts); q=curve(p[-2:]+p+p[:2],8); k=8; return Polygon(q[k*2:-k*2]).buffer(0)
def leaf(x,y,l,a,w=.36):
    t=np.linspace(0,math.pi,14); top=[(l*(1-math.cos(q))/2,-w*l*math.sin(q)**1.1*.5) for q in t]; bot=[(X,-Y) for X,Y in top[::-1]]; return translate(rotate(Polygon(top+bot[1:-1]),a,origin=(0,0)),x,y)
def star(x,y,r,n=4,k=.36,a=0): return Polygon([(x+(r if i%2==0 else r*k)*math.sin(math.pi*i/n+a),y-(r if i%2==0 else r*k)*math.cos(math.pi*i/n+a)) for i in range(2*n)])
def flame(x,y,h,w=.5): return blob((x,y),(x-w*h*.42,y-h*.16),(x-w*h*.44,y-h*.42),(x-w*h*.12,y-h*.74),(x+w*h*.06,y-h*1.0),(x+w*h*.16,y-h*.74),(x+w*h*.46,y-h*.40),(x+w*h*.40,y-h*.14))
def drop(x,y,r): return U(C(x,y,r),P((x-r*.93,y-r*.36),(x,y-r*2.3),(x+r*.93,y-r*.36)))
def arch(x,y,w,h): return U(C(x+w/2,y+w/2,w/2),R(x,y+w/2,w,h-w/2))
def ring(x,y,r,w): return C(x,y,r+w/2).difference(C(x,y,r-w/2))
def wedge(x,y,r,a0,a1,r0=0):
    t=np.radians(np.linspace(a0,a1,max(3,int(abs(a1-a0)/6)+2))); o=[(x+r*math.cos(q),y+r*math.sin(q)) for q in t]; i=[(x+r0*math.cos(q),y+r0*math.sin(q)) for q in t[::-1]] if r0 else [(x,y)]; return Polygon(o+i).buffer(0)
# ---- how a shape is cut
FULL=box(-60,-60,W+60,H+60)
def cells(n,sx=1.,sy=1.,seed=None):
    def f(g,r):
        x0,y0,x1,y1=g.bounds; m=max(3,n); p=np.c_[r.uniform(x0-10,x1+10,m)*sx,r.uniform(y0-10,y1+10,m)*sy]
        for _ in range(2):
            q=np.c_[r.uniform(x0-10,x1+10,m*14)*sx,r.uniform(y0-10,y1+10,m*14)*sy]; k=((q[:,None]-p[None])**2).sum(2).argmin(1); p=np.array([q[k==i].mean(0) if (k==i).any() else p[i] for i in range(m)])
        v=voronoi_diagram(MultiPoint([tuple(a) for a in p]),envelope=scale(box(x0-40,y0-40,x1+40,y1+40),sx,sy,origin=(0,0))); return [scale(a,1/sx,1/sy,origin=(0,0)) for a in v.geoms]
    return f
def rays(x,y,n,rings=(),ph=0.,R0=1400):
    def f(g,r):
        rr=[0,*rings,R0]; o=[]
        for i in range(n):
            for a,b in zip(rr[:-1],rr[1:]): o.append(wedge(x,y,b,ph+360*i/n,ph+360*(i+1)/n,a))
        return o
    return f
def strips(a,w,off=0.,x=CX,y=CY):
    def f(g,r): return [rotate(box(x-1500,y+i*w+off,x+1500,y+(i+1)*w+off),a,origin=(x,y)) for i in range(-28,28)]
    return f
def both(a,wa,b,wb,x=CX,y=CY):
    def f(g,r):
        A=strips(a,wa,0,x,y)(g,r); B=strips(b,wb,0,x,y)(g,r); A=[q for q in A if q.intersects(g)]; B=[q for q in B if q.intersects(g)]; return [p.intersection(q) for p in A for q in B]
    return f
def bricks(w,h,x=0,y=0):
    def f(g,r):
        x0,y0,x1,y1=g.bounds; o=[]; j=math.floor((y0-y)/h); Y=y+j*h
        while Y<y1:
            if Y+h>y0: X=x-(w/2 if j%2 else 0)+math.floor((x0-x)/w)*w-w; o+= [box(X+i*w,Y,X+(i+1)*w,Y+h) for i in range(int((x1-x0)/w)+4)]
            Y+=h; j+=1
        return o
    return f
def one(g,r): return [FULL.buffer(2000)]
class Scene:
    def __init__(s,seed=1): s.L=[]; s.r=np.random.default_rng(seed); s.j=.045
    def add(s,g,pal,cut=one,group=None,lead=None): s.L.append((g,pal if isinstance(pal,(list,tuple)) else [pal],cut,group)); return s
    def panes(s):
        out=[]; cover=None
        for g,pal,cut,group in reversed(s.L):
            g=g.intersection(FULL); vis=g if cover is None else g.difference(cover); last=None
            if not vis.is_empty:
                for c in cut(g,s.r):
                    q=c.intersection(vis)
                    for z in (q.geoms if hasattr(q,'geoms') else [q]):
                        if z.geom_type!='Polygon' or z.area<14: continue
                        ch=[p for p in pal if p!=last] or pal; h=ch[s.r.integers(0,len(ch))]; last=h; out.append((z,s.tone(h),group))
            cover=g if cover is None else cover.union(g)
        return out[::-1]
    def tone(s,h):
        c=np.array([int(h[i:i+2],16) for i in (0,2,4)],float); k=s.r.normal(0,s.j); c=c*(1+k) if k<0 else c+(255-c)*k; return '%02x%02x%02x'%tuple(int(np.clip(v,0,255)) for v in c)
def path(z,d=1):
    def ringp(c):
        c=list(c)[:-1]; o=[]; px=py=None
        for x,y in c:
            x,y=round(x,d),round(y,d)
            if px is None: o.append('M%g %g'%(x,y))
            elif (x,y)!=(px,py): o.append('l%g %g'%(round(x-px,d),round(y-py,d)))
            px,py=x,y
        return ''.join(o)+'z'
    z=z.simplify(.35); return ringp(z.exterior.coords)+''.join(ringp(i.coords) for i in z.interiors)
def svg(panes,w=W,h=H,lead=5.,focus=(CX,CY),anim=True,clip=None,bars=(),lead_c='0d0b0a',bg=True):
    ds=[math.hypot(z.centroid.x-focus[0],z.centroid.y-focus[1]) for z,_,_ in panes]; m=max(ds) or 1; G={}
    for (z,c,_),q in zip(panes,ds): G.setdefault(min(9,int(10*q/m)),{}).setdefault(c,[]).append(path(z))
    st=''
    if anim: st='<style>@media(prefers-reduced-motion:no-preference){g g{animation:l .9s cubic-bezier(.2,.7,.3,1) both}'+''.join(f'.d{i}{{animation-delay:{i*.075:.3g}s}}' for i in range(10))+'@keyframes l{from{opacity:.06}}}</style>'
    b=''.join(f'<g class="d{k}">'+''.join(f'<path fill="#{c}" d="{"".join(p)}"/>' for c,p in v.items())+'</g>' for k,v in sorted(G.items()))
    cl=f'<clipPath id="c"><path d="{path(clip)}"/></clipPath>' if clip is not None else ''
    br=''.join(f'<path d="M0 {y}h{w}" stroke-width="{lead*1.5:g}"/>' for y in bars)
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}">{st}{cl}<g{" clip-path=\"url(#c)\"" if cl else ""} stroke="#{lead_c}" stroke-width="{lead:g}" stroke-linejoin="round">'+(f'<path fill="#{lead_c}" d="M0 0h{w}v{h}h-{w}z"/>' if bg else '')+b+br+'</g></svg>'
