"""물놀이 세트·양말·가방을 넣은 예(2026-12-23, wear14·item10~16). 한 벌 옷과 양말은 wear, 가방은 item."""
import numpy as np,cv2,subprocess,shlex,sys
IN='/tmp/up/%s.png'   # 보관함 그림을 1024x1536으로 맞춰 둔 곳(832x1248로 오기도 함)
import os;RT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def ip(v,a,b):  # 끝에서는 마지막 기울기로 이어감
    v=np.asarray(v,float);a=np.array(a,float);b=np.array(b,float);r=np.interp(v,a,b)
    r=np.where(v<a[0],b[0]+(v-a[0])*(b[1]-b[0])/(a[1]-a[0]),r);return np.where(v>a[-1],b[-1]+(v-a[-1])*(b[-1]-b[-2])/(a[-1]-a[-2]),r)
def warp(nm,f,box,mid,K,rows):
    a=cv2.imread(f);m=np.full_like(a,255);x0,y0,x1,y1=box;m[y0:y1,x0:x1]=a[y0:y1,x0:x1]
    ys=[r[0] for r in rows];yd=[r[1] for r in rows];KD=np.array([r[2] for r in rows],float)
    kd=lambda sy:[np.interp(sy,ys,KD[:,j]) for j in range(len(K))]
    X=np.arange(1024)-512.;mx=np.zeros((1536,1024),np.float32);my=np.zeros_like(mx)
    for y in range(1536):
        sy=float(ip(y,yd,ys));my[y]=sy;mx[y]=mid+np.sign(X)*ip(abs(X),kd(sy),K)
    o=cv2.remap(m,mx,my,cv2.INTER_CUBIC,borderMode=cv2.BORDER_CONSTANT,borderValue=(255,255,255));cv2.imwrite('/tmp/g_%s.png'%nm,o)
    return lambda p:(512+np.sign(p[0]-mid)*float(ip(abs(p[0]-mid),K,kd(p[1]))),float(ip(p[1],ys,yd)))
def mul(K,s):return [k*s for k in K]
def add(nm,lb,f,x,b=()):
    c=['python3','tools/closet_fit.py','add',nm,lb,f]+shlex.split(x)
    for p in b:c+=['--behind',' '.join('%g,%g'%q for q in p)]
    subprocess.run(c,cwd=RT,check=True,stdout=subprocess.DEVNULL)
def wear(nm,lb,f,box,mid,K,rows,x='',b=()):
    if len(sys.argv)>1 and nm not in sys.argv[1:]:return
    t=warp(nm,f,box,mid,K,rows);add(nm,lb,'/tmp/g_%s.png'%nm,'--anchor 512,600 --at 512,600 --scale 1 '+x,[[t(q) for q in p] for p in b])
def item(nm,lb,f,box,x,b=()):
    if len(sys.argv)>1 and nm not in sys.argv[1:]:return
    a=cv2.imread(f);m=np.full_like(a,255);x0,y0,x1,y1=box;m[y0:y1,x0:x1]=a[y0:y1,x0:x1];p='/tmp/g_%s.png'%nm;cv2.imwrite(p,m);add(nm,lb,p,x,b)

def Q(c,y1=0): x=(c-1)%2*514;y=(c-1)//2*770;return (x,y,x+510,y1 or y+766)
def E(l,r,t,b,p=1.6,up=14):  # 목둘레: 앞 목선 아래쪽 반타원과 그 위
    c=(l+r)/2;a=(r-l)/2;A=np.linspace(0,np.pi,25);return [(c-a*np.sign(np.cos(q))*abs(np.cos(q))**(2/p),t+(b-t)*np.sin(q)**(2/p)) for q in A]+[(r,t-up),(l,t-up)]
W=lambda n:IN%('wear%02d'%n);T=lambda n:IN%('item%02d'%n)
mir=lambda p,s:[(s-x,y) for x,y in p]
W14=W(14);T13,T14,T15,T16,T10=(T(n) for n in(13,14,15,16,10))
def white(src,dst,pts,down):  # 치마 밑단 아래(팬티 부분)를 지워 물놀이 원피스로
    a=cv2.imread(src);cv2.fillPoly(a,[np.array(pts+[(pts[-1][0],down),(pts[0][0],down)],np.int32)],(255,255,255));cv2.imwrite(dst,a)
a='/tmp/up/swim.png'
white(W14,a,[(150,607),(170,616),(190,622),(215,622),(235,625),(255,629),(272,630),(290,629),(310,626),(335,622),(355,621),(372,616),(395,607)],700)
white(a,a,[(168,1315),(200,1312),(225,1319),(245,1321),(270,1327),(300,1325),(315,1319),(330,1312),(345,1312),(376,1316)],1400)
b=cv2.imread(a);sh=b[1205:1410,520:1010].copy();b[1205:1410,520:1010]=255;m=(b[1150:1355,520:1010].min(-1)>246)|(np.arange(1150,1355)[:,None]>1200);t=b[1150:1355,520:1010];y=np.where(m[...,None],sh,t);y[:52]=t[:52];b[1150:1355,520:1010]=y;cv2.imwrite(a,b)
k=[0,122,136,205];wear('d_swimpink','분홍 러플 물놀이 원피스',a,Q(1),271,k,[(165,403,[0,127,142,203]),(345,568,[0,104,115,178]),(500,650,[0,110,124,190]),(628,884,[0,116,131,199])],'--season summer --dye 2,20',[E(204,342,165,223)])
k=[0,118,132,211];wear('d_swimblue','하늘 물방울 물놀이 옷',a,Q(2),753,k,[(160,403,[0,123,137,211]),(350,568,[0,104,114,174]),(470,650,[0,110,125,190]),(545,712,[0,116,130,198]),(652,820,[0,112,126,196]),(698,885,[0,108,122,194])],'--season summer --dye 207,30',[E(692,814,160,210)])
k=[0,110,130,185];wear('d_swimlemon','레몬 물놀이 원피스',a,(0,820,512,1400),270,k,[(838,412,[0,106,122,180]),(985,520,[0,93,108,155]),(1135,650,[0,101,119,172]),(1327,884,[0,112,133,190])],'--season summer',[[(192,834),(194,865),(201,897),(224,918),(214,895),(201,850),(197,834)],[(349,834),(347,865),(340,897),(316,918),(326,895),(339,850),(344,834)]])
k=[0,60,120,218];wear('d_swimfish','물고기 긴팔 물놀이 옷',a,(514,820,1024,1400),753,k,[(833,403,mul(k,1.06)),(1200,797,mul(k,1.0)),(1303,852,[0,58,113,214]),(1347,892,[0,56,110,212])],'--season summer',[E(694,812,833,880)])
L=[(965,1160),(1085,1200),(1262,1330)]
def sock(nm,lb,f,c,mid,ys,K,kind,x=''):
    R={0:[(965,[0,10,95,112]),(1160,[0,12,84,96]),(1350,[0,12,68,80]),(1457,[0,10,80,90])],1:[(1085,[0,12,88,100]),(1200,[0,13,84,95]),(1350,[0,13,68,80]),(1457,[0,10,80,90])],2:[(1262,[0,12,70,81]),(1300,[0,12,68,79]),(1365,[0,12,66,77]),(1457,[0,10,80,90])]}[kind]
    wear(nm,lb,f,Q(c),mid,K,[(y,r[0],r[1]) for y,r in zip(ys,R)],x)
sock('l_berrylong','딸기 긴 양말',T13,1,284,(143,410,594,762),[0,13,113,137],0)
sock('l_cloud','구름 양말',T13,2,739.5,(451,520,635,760),[0,12,110,123],2,'--dye 207,30')
sock('l_pinkcheck','분홍 체크 무릎 양말',T13,3,282,(895,1024,1229,1393),[0,15,122,138],1,'--dye 2,20')
sock('l_cat','고양이 양말',T13,4,740,(1085,1150,1249,1393),[0,15,110,124],2)
sock('l_starlong','보라 별 긴 양말',T14,1,272,(111,328,563,731),[0,17,117,141],0,'--dye 268,40')
sock('l_mintfrill','민트 프릴 양말',T14,2,751,(467,520,635,733),[0,14,110,129],2,'--dye 150,40')
sock('l_beelong','꿀벌 긴 양말',T14,3,272,(827,1044,1270,1450),[0,17,117,141],0)
sock('l_heartknee','하트 무릎 양말',T14,4,750.5,(967,1130,1280,1452),[0,20,122,138],1)
item('n_shell','조개 목걸이',T10,Q(4),'--scale .31 --at 512,392')
p=[(596,396),(612,408),(636,423),(676,434),(712,426),(735,410),(746,385),(746,300),(585,300),(588,385)];q=[(596,445),(610,455),(640,465),(676,470),(710,465),(738,448),(750,520),(735,530),(722,537),(712,543),(700,541),(690,536),(668,534),(655,537),(645,537),(632,536),(615,530),(604,521),(590,508)];r=[(586,606),(605,595),(625,589),(645,585),(660,592),(672,595),(685,589),(705,593),(725,606),(740,623),(756,700),(570,700)]
item('f_shellsandal','조개 비치 샌들',T10,Q(2),'--scale .48 --season summer --holes 60 --dye 200,30',[p,q,r,mir(p,1516),mir(q,1516),mir(r,1516)])
item('a_swimcap','하얀 꽃 수영모',T10,Q(3),'--anchor 270,1119 --at 512,204 --scale .72,.5 --cover --season summer',[[(86,1164),(98,1156),(112,1149),(140,1138),(180,1129),(225,1123),(270,1121),(315,1123),(360,1129),(400,1138),(430,1149),(447,1157),(458,1166),(470,1170),(470,1220),(70,1220)]])
item('g_goggles','분홍 물안경',T10,Q(1),'--anchor 271,518 --at 512,288 --scale .48 --season summer --holes 60 --dye 0,20',[[(100,470),(120,461),(135,451),(165,446),(205,447),(235,460),(310,460),(335,447),(375,446),(405,451),(425,465),(440,470),(440,390),(100,390)]])
if len(sys.argv)<2 or 'g_goggles' in sys.argv:   # 렌즈는 눈이 비치게
    from PIL import Image,ImageDraw;import json
    f=RT+'/closet/img/g_goggles.webp';s=open(RT+'/closet/index.html').read();i=s.index('const META=')+11;P=json.loads(s[i:s.index(';\n',i)])['pos']['g_goggles'];im=Image.open(f).convert('RGBA');m=Image.new('L',(im.width*4,im.height*4),255);d=ImageDraw.Draw(m)
    for x in(177,365):
        X=512+(x-271)*.48-P[0];Y=288-P[1];d.ellipse([(X-27)*4,(Y-19)*4,(X+27)*4,(Y+19)*4],fill=80)
    m=m.resize(im.size,Image.LANCZOS);im.putalpha(Image.fromarray((np.array(im.getchannel('A'))*(np.array(m)/255.)).astype('uint8')));im.save(f,quality=90,method=5)
item('b_strawberry','딸기 크로스백',T15,Q(1),'--anchor 440,152 --at 590,403 --scale .73 --holes 60')
item('b_cloud','구름 크로스백',T15,Q(2),'--anchor 912,152 --at 590,403 --scale .73 --holes 60')
item('b_beachbasket','라탄 비치 가방',T15,(0,820,512,1536),'--hand --scale .47 --holes 60')
item('b_mintbag','민트 리본 가방',T15,(514,820,1024,1536),'--hand --scale .45 --holes 60 --dye 150,40')
item('b_catbag','고양이 크로스백',T16,Q(1),'--anchor 430,165 --at 590,403 --scale .73 --holes 60')
item('b_rainbowbag','무지개 크로스백',T16,Q(2),'--anchor 940,165 --at 590,403 --scale .73 --holes 60')
item('b_cakebox','분홍 케이크 상자 가방',T16,(0,820,512,1536),'--hand --scale .47 --holes 60 --dye 2,20')
item('b_daisybag','데이지 가방',T16,(514,820,1024,1536),'--hand --scale .5 --holes 60')
