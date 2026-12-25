#!/usr/bin/env python3
"""앱 화면 그대로 여러 벌을 한 장에 (저장소 맨 위에서). 사용: closet_look.py 결과.jpg 칸수 x,y,w,h 배율 t_vest+s_jean b_brown+o_cape ...  x,y는 인형 좌표"""
import subprocess,time,sys,json,base64,io
from PIL import Image
from playwright.sync_api import sync_playwright
out,cols,box,sc,*C=sys.argv[1:];cols=int(cols);x,y,w,h=map(int,box.split(','));sc=float(sc)
srv=subprocess.Popen(['python3','-m','http.server','8126','-d','.'],stdout=-3,stderr=-3);time.sleep(1)
try:
  with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);g=b.new_context(service_workers='block').new_page();g.on('pageerror',lambda e:print('ERR',e));g.goto('http://localhost:8126/closet/');g.wait_for_function("Object.keys(I).length>=Object.keys(META.pos).length")
    L=[]
    for c in C:
        o={k[0]:k for k in c.split('+')}
        L.append(Image.open(io.BytesIO(base64.b64decode(g.evaluate("o=>{const e=dress(clean({h:'h_bob',...o})),c=document.createElement('canvas');c.width=e.width;c.height=e.height;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(e,0,0);return c.toDataURL().split(',')[1]}",o)))).convert('RGB').crop((x,y+130,x+w,y+h+130)).resize((int(w*sc),int(h*sc)),Image.LANCZOS))
    b.close()
finally:srv.kill()
a,z=L[0].size;S=Image.new('RGB',(cols*(a+4),((len(L)-1)//cols+1)*(z+4)),'white')
for i,m in enumerate(L):S.paste(m,(i%cols*(a+4),i//cols*(z+4)))
S.save(out,quality=90);print(S.size)
