"""보물의 성 안 배경(피클 wide06.png)과 그 위에 겹칠 양쪽 커튼을 만듦. 실행: python3 tools/castle_bg.py wide06.png
커튼 뒤에서 동물 친구가 나오므로 커튼만 따로 오려 둠. 배경이 바뀌면 L(왼쪽 커튼 안쪽 선, 1100x733 기준)과 오른쪽 선을 다시 맞출 것."""
import sys
from PIL import Image,ImageDraw,ImageFilter
a=Image.open(sys.argv[1]).convert('RGB');W,H=a.size;k=W/1100
a.save('castle/img/hall.webp',quality=82,method=6)
L=[(0,0),(150,0),(148,50),(139,120),(124,200),(104,264),(80,312),(52,350),(52,380),(48,392),(56,440),(57,472),(66,500),(76,540),(77,554),(40,569),(0,576)]
R=[(1100,0),(949,0),(952,60),(962,130),(978,210),(1000,280),(1024,330),(1048,358),(1047,384),(1052,394),(1043,440),(1043,474),(1036,500),(1024,535),(1022,556),(1060,569),(1100,576)]
for n,P,x0,x1 in(('cur_l',L,0,240),('cur_r',R,W-240,W)):
    m=Image.new('L',(W*2,H*2));ImageDraw.Draw(m).polygon([(x*k*2,y*k*2) for x,y in P],fill=255);m=m.resize((W,H),1).filter(ImageFilter.GaussianBlur(.7));o=a.convert('RGBA');o.putalpha(m);o.save(f'castle/img/{n}.webp',quality=82,method=6)
