"""피클의 광장 소미(plaza01·02.png, 흰 배경 2x2)를 오려 play/img/somi_이름.webp로. python3 tools/plaza.py 폴더
크기와 발 높이를 그대로 두고, 발 가운데를 맞춘 같은 칸(340x480)에 담음"""
import sys,os,cv2,numpy as np
from PIL import Image
os.chdir(os.path.dirname(os.path.abspath(__file__))+'/..');CW,CH=340,480
for f,N in(('plaza01',('spring','summer','autumn','winter')),('plaza02',('xmas','sleep','birthday','hanbok'))):
    A=np.array(Image.open(f'{sys.argv[1]}/{f}.png').convert('RGB'))
    for i,n in enumerate(N):
        a=A[i//2*768:i//2*768+768,i%2*512:i%2*512+512];w=(a.min(2)>=247).astype(np.uint8);k,lb,st,_=cv2.connectedComponentsWithStats(w,connectivity=4)
        edge=set(np.r_[lb[0],lb[-1],lb[:,0],lb[:,-1]]);bg=np.isin(lb,[j for j in range(1,k) if j in edge])
        L=a.astype(int).sum(2);hair=(L<330)&(a[...,0]>a[...,2]) # 갈색 머리
        for j in range(1,k): # 머리카락 사이에 갇힌 흰 틈도 비움: 둘레가 거의 다 갈색 머리인 것만(눈·옷·털은 남김)
            if j in edge or st[j,4]<12:continue
            r=cv2.dilate((lb==j).astype(np.uint8),np.ones((9,9),np.uint8))-cv2.dilate((lb==j).astype(np.uint8),np.ones((5,5),np.uint8));cx=st[j,0]+st[j,2]/2;h=hair[r>0].mean()
            if h>.62 and abs(cx-250)>72:bg|=cv2.dilate((lb==j).astype(np.uint8),np.ones((3,3),np.uint8))>0
        m=(~bg).astype(np.uint8);k,lb,st,_=cv2.connectedComponentsWithStats(m);m=(lb==1+st[1:,4].argmax()).astype(np.uint8);y=np.where(m.any(1))[0];b=y.max()+1;x=np.where(m[b-30:b].any(0))[0];c=(x.min()+x.max()+1)//2
        s=cv2.erode(m,np.ones((3,3),np.uint8));al=cv2.GaussianBlur((s*255).astype(np.uint8),(0,0),.8);d=cv2.dilate(255-a,np.ones((3,3),np.uint8));q=a.copy();e=(al>0)&(al<250);q[e]=np.minimum(a,255-d)[e] # 가장자리 흰 테두리 없애기
        o=np.zeros((CH,CW,4),np.uint8);src=np.dstack([q,al]);t=b-CH;P=np.pad(src,((max(0,-t),0),(CW,CW),(0,0)));o=P[max(0,t):max(0,t)+CH,c+CW-CW//2:c+CW+CW//2];print(n,'높이',b-y.min(),'가운데',c,o.shape);assert not o[:,[0,-1],3].any() and not o[0,:,3].any()
        Image.fromarray(o).save(f'play/img/somi_{n}.webp',quality=90,method=6)
