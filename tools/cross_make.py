#!/usr/bin/env python3
"""퍼즐 놀이관의 낱말 크로스퍼즐 판을 초성 퀴즈 낱말로 짜서 puzzle/cross.js에 적음.
  python3 tools/cross_make.py        지금 있는 판은 그대로 두고 모자란 만큼만 더함 (푼 기록이 판 이름으로 남으므로 있는 판은 바꾸지 말 것)
판을 늘리려면 아래 PLAN의 개수를 올림. 힌트는 초성 퀴즈의 hint를 판에 함께 적어 둠."""
import json,os,random,re,sys
sys.path.insert(0,os.path.dirname(__file__));from quiz_share import app
OUT='puzzle/cross.js'
# 크기: (이름표, 판 수, 가장 적은 낱말, 가장 많은 낱말, 쓸 퀴즈 단계)
PLAN={5:('s',12,4,5,{1,2,3,6,7,8}),7:('m',12,6,9,{1,2,3,4,6,7,8}),9:('l',8,10,14,{1,2,3,4,5,6,7,8,9})}
def words():
    W={}
    for i in app()[3]['items']:
        h=i['hint']
        if 'frame' in i or re.search('빈칸|앞 문제|○|글자',h):continue
        W[i['word']]=(h,i['level'],i['meaning'])
    return W
def fits(g,n,w,x,y,d):
    dx,dy=(1,0) if d==0 else (0,1);L=len(w);ex,ey=x+dx*(L-1),y+dy*(L-1)
    if x<0 or y<0 or ex>=n or ey>=n or (x-dx,y-dy) in g or (ex+dx,ey+dy) in g:return -1
    c=0
    for k,ch in enumerate(w):
        p=(x+dx*k,y+dy*k)
        if p in g:
            if g[p]!=ch:return -1
            c+=1
        elif (p[0]+dy,p[1]+dx) in g or (p[0]-dy,p[1]-dx) in g:return -1
    return c if c<L else -1
def make(n,lo,hi,W,use,rnd):
    P=[w for w in W if len(w)<=n];best=None
    for _ in range(1500):
        rnd.shuffle(P);P.sort(key=lambda w:use.get(w,0)+rnd.random()*1.5-(len(w)>3)*.4)
        g={};L=[]
        def put(w,x,y,d):
            for k,ch in enumerate(w):g[(x+k*(d==0),y+k*(d==1))]=ch
            L.append((w,x,y,d))
        a=next(w for w in P if len(w)>=3);put(a,(n-len(a))//2,n//2,0)
        for _ in range(3):
            for w in P:
                if len(L)>=hi:break
                if any(w==q[0] for q in L):continue
                o=[]
                for k,ch in enumerate(w):
                    for (gx,gy),c in list(g.items()):
                        if c==ch:
                            for d in(0,1):
                                x,y=(gx-k,gy) if d==0 else (gx,gy-k);s=fits(g,n,w,x,y,d)
                                if s>0:o.append((s,rnd.random(),x,y,d))
                if o:
                    s,_,x,y,d=max(o);put(w,x,y,d)
        if len(L)>=lo:
            cross=sum(len(w) for w,*_ in L)-len(g);sc=len(L)*2+cross-sum(use.get(w,0) for w,*_ in L)*1.2
            if best is None or sc>best[0]:best=(sc,L)
    return best and best[1]
if __name__=='__main__':
    W=words();print('쓸 수 있는 낱말',len(W));rnd=random.Random(7);old=[]
    if os.path.exists(OUT):old=json.loads(open(OUT,encoding='utf-8').read().split('const CROSS=',1)[1].rstrip().rstrip(';'))
    for n,(t,num,lo,hi,lv) in PLAN.items():
        have=[p for p in old if p['n']==n];use={}
        for p in have:
            for w in p['w']:use[w[0]]=use.get(w[0],0)+1
        w2={w:v for w,v in W.items() if v[1] in lv}
        for i in range(len(have),num):
            L=make(n,lo,hi,w2,use,rnd)
            if not L:print(n,i,'판을 못 짬');break
            mx=min(x for _,x,_,_ in L);my=min(y for _,_,y,_ in L);L=sorted([(w,x-mx,y-my,d) for w,x,y,d in L],key=lambda q:(q[2],q[1],q[3]))
            for w,*_ in L:use[w]=use.get(w,0)+1
            old.append({'id':f'{t}{i+1}','n':n,'w':[[w,x,y,d,W[w][0],W[w][2]] for w,x,y,d in L]})
        c=[len(p['w']) for p in old if p['n']==n];print(n,'판',len(c),'낱말',c,'가장 자주 쓴 낱말',sorted(use.items(),key=lambda q:-q[1])[:4],'쓴 낱말 수',len(use))
    open(OUT,'w',encoding='utf-8').write('// tools/cross_make.py가 만듦. 있는 판의 id와 내용은 바꾸지 말 것(푼 기록)\n// {id, n 판 크기, w:[낱말, 가로 칸, 세로 칸, 방향(0 가로 1 세로), 힌트, 뜻]}\nconst CROSS='+'[\n'+',\n'.join(json.dumps(p,ensure_ascii=False) for p in old)+'\n];\n')
