import sys,os; os.makedirs("out",exist_ok=True); import days as T; from motifs import *; from concurrent.futures import ProcessPoolExecutor
def go(n):
    f,seed=S[n]; s=Scene(seed); f(s); p=s.panes(); open(f'out/{n}.svg','w').write(svg(p,anim=False)); open(f'out/{n}.a.svg','w').write(svg(p)); return n,len(p),os.path.getsize(f'out/{n}.svg')//1024
if __name__=='__main__':
    want=sys.argv[1:] or T.NEW
    with ProcessPoolExecutor(8) as e: print(*[f'{a}:{b}/{c}K' for a,b,c in e.map(go,want)])
