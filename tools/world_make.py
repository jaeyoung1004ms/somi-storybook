"""세계 여행 기차역(world/)의 그림 만들기. 실행: python3 tools/world_make.py 폴더 [이름 앞글자 ...]
폴더에 피클 그림 wide08·wide09·item69.png(originals 브랜치의 world/). 나머지는 world_art.js의 도형을 크롬으로 찍음.
이름 앞글자를 적으면 그것만 다시 찍음(예: g_ s_cat). 그림을 바꾸면 world/sw.js VERSION을 올릴 것."""
import sys,os,asyncio,io;from PIL import Image,ImageDraw,ImageFilter;import numpy as np
D=sys.argv[1];ONLY=sys.argv[2:];O='world/img/';HERE=os.path.dirname(os.path.abspath(__file__))
def sv(im,n,q=84):im.save(O+n+'.webp',quality=q,method=6)
if not ONLY:
    for f,n in(('wide08','train'),('wide09','bg_tokyo')):
        a=Image.open(f'{D}/{f}.png').convert('RGB')
        if n=='train': # 하얀 창문을 투명하게
            v=np.array(a);w=(v.min(2)>246).astype(np.uint8);import cv2;k,l,s,_=cv2.connectedComponentsWithStats(w);m=np.zeros(w.shape,np.uint8)
            for i in range(1,k):
                if s[i,4]>20000:m[l==i]=255
            m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((9,9)));m=cv2.dilate(m,np.ones((3,3)));al=255-cv2.GaussianBlur(m,(0,0),1.2);a=Image.fromarray(np.dstack([v,al]))
        sv(a.resize((1440,960),Image.LANCZOS),n,82)
    import cv2;a=np.array(Image.open(f'{D}/item69.png').convert('RGB'));bg=(a.min(2)>249).astype(np.uint8);l=cv2.connectedComponents(bg,connectivity=4)[1];m=(l!=l[0,0]).astype(np.uint8);k,l,s,_=cv2.connectedComponentsWithStats(cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((5,5))))
    B=sorted([i for i in range(1,k) if s[i,4]>9000],key=lambda i:(s[i,1]//500,s[i,0]))
    for i,n in zip(B,['suitcase','ticket','passport','loco']):
        x,y,w,h=s[i][:4];al=cv2.GaussianBlur(cv2.erode((l==i).astype(np.uint8)*255,np.ones((3,3))),(0,0),.8);im=Image.fromarray(np.dstack([a,al])[y:y+h,x:x+w]);im.thumbnail((420,420),Image.LANCZOS);sv(im,n)
    # 소미 얼굴(몸은 앱의 도형): 봄 소미에서 오림. 튀어나온 머리칼과 손은 뺌
    a=Image.open('play/img/somi_spring.webp').convert('RGBA');m=Image.new('L',(1360,1920),0);P=[(84,150),(70,110),(90,66),(130,40),(170,34),(215,42),(248,70),(262,96),(292,96),(296,180),(278,188),(262,176),(262,205),(243,228),(215,236),(170,243),(125,238),(103,230),(86,205),(76,175)]
    ImageDraw.Draw(m).polygon([(x*4,y*4) for x,y in P],fill=255);m=m.resize((340,480),Image.LANCZOS).filter(ImageFilter.GaussianBlur(.6));al=np.minimum(np.array(a)[...,3],np.array(m));v=np.array(a);v[...,3]=al;sv(Image.fromarray(v).crop((66,32,300,246)),'head',90)
async def main():
    from playwright.async_api import async_playwright
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);g=await b.new_page(viewport={'width':1560,'height':1050},device_scale_factor=1)
        await g.set_content('<style>body{margin:0}svg{display:block}</style><div id=o></div>');await g.add_script_tag(content=open(HERE+'/world_art.js').read()+';window.A=A;window.svg=svg')
        for k in await g.evaluate('Object.keys(A)'):
            if ONLY and not any(k.startswith(o) for o in ONLY):continue
            z=1 if k[:2]=='bg' else 2 if k[0] in 'fcbgalsmo' and k!='f_whale' else 1.6
            if k in('leg','body','arm','snork','mask'):z=1.5
            if k[:2]=='t_':z=1.5
            w,h=await g.evaluate(f'(document.getElementById("o").innerHTML=svg("{k}",{z}),[A["{k}"][0]+12,A["{k}"][1]+12])');im=Image.open(io.BytesIO(await g.screenshot(omit_background=True,clip=dict(x=0,y=0,width=min(1560,w*z),height=min(1050,h*z)))))
            if k[:2]=='bg':im=im.convert('RGB').crop((6,6,1542,1030)).resize((1440,960),Image.LANCZOS)
            else:im=im.convert('RGBA')
            sv(im,k,82)
        await b.close()
asyncio.run(main())
