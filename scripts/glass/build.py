import sys,os; from motifs import *; import cv2,subprocess
out='out'; os.makedirs(out,exist_ok=True); want=sys.argv[1:] or list(S)
for n in want:
    f,seed=S[n]; s=Scene(seed); f(s); p=s.panes(); open(f'{out}/{n}.svg','w').write(svg(p,anim=False)); open(f'{out}/{n}.a.svg','w').write(svg(p)); print(n,len(p),os.path.getsize(f'{out}/{n}.svg')//1024,'KB')
