#!/usr/bin/env python3
"""소미의 옷장 반복 작업 (저장소 맨 위에서 실행). 결과는 한두 줄만 출력.
  python3 tools/closet_go.py inbox            보관함 받아 /tmp/up에 1024x1536으로 준비, 모아 보기 /tmp/up/all.jpg
  python3 tools/closet_go.py prep 파일 이름    채팅으로 받은 그림 한 장을 /tmp/up/이름.png로 준비
  python3 tools/closet_go.py ship "설명"       문법·화면 시험 -> 커밋 -> 올리기 -> 배포 확인
  python3 tools/closet_go.py done "설명" [이름 ...]  요청서 줄을 [x]로, inbox에서 지우고 pickle-closet에 올림(이름을 적으면 그 그림만)"""
import sys,os,re,glob,subprocess,time,threading,http.server,functools
from PIL import Image
def sh(c,ok=True,cwd=None):
    r=subprocess.run(c,shell=True,text=True,capture_output=True,cwd=cwd)
    if ok and r.returncode:sys.exit('실패: '+c+'\n'+(r.stdout+r.stderr)[-1500:])
    return r.stdout.strip()
PC=os.path.abspath('../pc')
def prep(f,n):
    os.makedirs('/tmp/up',exist_ok=True);im=Image.open(f)
    if im.mode!='RGB':im=im.convert('RGBA');b=Image.new('RGBA',im.size,'white');b.alpha_composite(im);im=b.convert('RGB')
    im.resize((1024,1536),Image.LANCZOS).save('/tmp/up/%s.png'%n);return im
def inbox():
    sh('git fetch -q origin +refs/heads/pickle-closet:refs/remotes/origin/pickle-closet')
    if os.path.isdir(PC):sh('git merge -q --ff-only origin/pickle-closet',cwd=PC)
    else:sh('git worktree add -q ../pc origin/pickle-closet')
    L=sorted(glob.glob(PC+'/inbox/*.png'));R=open(PC+'/REQUEST.md').read()
    if not L:print('보관함이 비어 있음. 남은 부탁:',len(re.findall(r'^- \[ \]',R,re.M)));return
    c=min(6,len(L));S=Image.new('RGB',(c*200,((len(L)-1)//c+1)*300),'white')
    for i,f in enumerate(L):n=os.path.basename(f)[:-4];im=prep(f,n);S.paste(im.resize((198,297)),(i%c*200,i//c*300));print(next((l for l in R.split('\n') if n+'.png' in l),n)[6:])
    S.save('/tmp/up/all.jpg',quality=80);print('/tmp/up/all.jpg')
def done(msg='그림 넣음',*only):
    p=PC+'/REQUEST.md';R=open(p).read()
    for f in [f for f in glob.glob(PC+'/inbox/*.png') if not only or os.path.basename(f)[:-4] in only]:R=R.replace('- [ ] `%s`'%os.path.basename(f),'- [x] `%s`'%os.path.basename(f));os.remove(f)
    open(p,'w').write(R);sh('git add -A && git commit -qm "%s" && git push -q origin HEAD:pickle-closet'%msg,cwd=PC);print('보관함 정리함. 남은 부탁:',len(re.findall(r'^- \[ \]',R,re.M)))
def smoke():
    from playwright.sync_api import sync_playwright
    H=functools.partial(type('Q',(http.server.SimpleHTTPRequestHandler,),dict(log_message=lambda *a:None)),directory='.');v=http.server.ThreadingHTTPServer(('127.0.0.1',0),H);threading.Thread(target=v.serve_forever,daemon=True).start();E=[]
    with sync_playwright() as p:
        ch='/usr/bin/google-chrome';b=p.chromium.launch(args=['--no-sandbox'],**({'executable_path':ch} if os.path.exists(ch) else {}))
        for w,h in((1280,800),(390,844)):
            g=b.new_page(viewport={'width':w,'height':h});g.on('pageerror',lambda e:E.append('오류 '+str(e)));g.on('response',lambda r:E.append('404 '+r.url.split('/')[-1]) if r.status==404 else 0)
            g.goto(f'http://127.0.0.1:{v.server_port}/closet/');g.wait_for_function("Object.keys(I).length>=Object.keys(META.pos).length",timeout=40000)
            g.wait_for_timeout(1500);g.add_style_tag(content='#ncard{display:none!important}')  # 신상 소식 카드가 시험을 가리지 않게
            n=g.evaluate("(()=>{for(const k of open1()){const o=clean({});o[k[0]]=k;dress(o)}return open1().filter(k=>k[0]!=='y').length})()")
            for k in g.evaluate("[...document.querySelectorAll('#tabs [data-k]')].map(e=>e.dataset.k)"):g.click(f'#tabs [data-k={k}]')
            g.click('#rand');g.wait_for_timeout(200);g.click('#goroom');g.wait_for_timeout(700);c=g.locator('#rcats button')
            for i in range(c.count()):c.nth(i).click()
            g.click('#rback');g.click('#design');g.wait_for_timeout(300)
            z=g.evaluate("(async()=>{for(const b in STUDIO.BASE)await STUDIO.render({b,z:Array(7).fill({c:'#f487a5',p:'heart',k:'#ffffff',g:1}),s:[],q:[{n:'text',t:'소미',c:'#e4474f',f:'jua',o:1,a:1,x:512,y:600,s:1,r:0}]});return 1})()");g.click('[data-b=d_ballet]');g.wait_for_timeout(500);[g.click('#sluck') for _ in range(4)];[g.click('[data-tool=%s]'%t) for t in('pat','pen','deco','st','txt','era')];g.click('#sback')
            g.close()
        b.close()
    v.shutdown();return n,sorted(set(E))
def stamp(old):
    # 같은 이름으로 바뀐 그림과 js에 번호를 붙여, 태블릿에 저장된 옛 파일이 새 화면과 섞이지 않게 함
    iv=lambda t:{k:int(v) for k,v in re.findall(r'(\w+):(\d+)',(re.search(r'const IV=\{(.*?)\}',t) or [0,''])[1])}
    I=iv(open('closet/sw.js').read());O=iv(old)
    for f in sh('git diff --cached --diff-filter=M --name-only -- closet/img').split():
        k=os.path.basename(f)[:-5];I[k]=max(I.get(k,1),O.get(k,1)+1)
    t='const IV={%s}'%','.join('%s:%d'%z for z in sorted(I.items()));v=re.search(r'closet-v(\d+)',open('closet/sw.js').read())[1]
    for f in('closet/index.html','closet/sw.js'):
        s=re.sub(r'const IV=\{.*?\}',lambda m:t,open(f).read(),count=1)
        if f.endswith('html'):s=re.sub(r'\.js\?v=\d+','.js?v='+v,s)
        open(f,'w').write(s)
def news():
    # 이번에 새로 들어온 옷을 신상 소식(made.js의 NEWS)에 저절로 적음. 선물은 closet_request.py가 이미 적어 둠
    nm=lambda t:set(re.findall(r"(\w+):'",re.search(r'const N=\{(.*?)\};',t,re.S)[1]))
    s=open('closet/index.html').read();new=nm(s)-nm(sh('git show HEAD:closet/index.html'));q=open('closet/made.js').read();lock=re.search(r'const GIFT=(.*?),more=',s)[1]
    L=[k for k in sorted(new) if k[1]=='_' and "['%s'"%k not in q and "'%s'"%k not in lock]
    if L:open('closet/made.js','w').write(q.replace('const NEWS=[\n','const NEWS=[\n'+''.join("['%s','new','%s'],\n"%(k,time.strftime('%Y-%m-%d',time.gmtime(time.time()+32400))) for k in L),1));print('신상 소식',len(L))
def ship(msg):
    news()
    for f in glob.glob('closet/*.js'):sh('node --check '+f)
    sh("git add -A closet tools CLAUDE.md");ch=sh('git diff --cached --name-only')
    if 'closet/' in ch:
        s=open('closet/sw.js').read();v=int(re.search(r'closet-v(\d+)',s).group(1));old=sh('git show HEAD:closet/sw.js');o=int(re.search(r'closet-v(\d+)',old).group(1))
        if v<=o:open('closet/sw.js','w').write(s.replace('closet-v%d'%v,'closet-v%d'%(o+1)))
        stamp(old)
        n,E=smoke()
        if E:sys.exit('시험에서 문제: '+' / '.join(E[:8]))
        print('시험 통과, 입히는 것',n)
    sh('git add -A closet tools CLAUDE.md');sh('git commit -qm "%s"'%msg.replace('"',"'"));sh('git pull -q --rebase origin main && git push -q origin HEAD:main');h=sh('git rev-parse HEAD')
    for i in range(24):
        time.sleep(8);r=sh('gh api "repos/jaeyoung1004ms/somi-storybook/actions/runs?head_sha=%s" --jq \'.workflow_runs[]|.status+" "+(.conclusion//"")\''%h,False)
        if 'completed' in r:break
    print(h[:7],'배포',r or '확인 못 함')
if __name__=='__main__':
    a=sys.argv[1:]
    if not a or a[0] not in('inbox','prep','ship','done'):sys.exit(__doc__)
    if a[0]=='prep':prep(a[1],a[2])
    else:globals()[a[0]](*a[1:])
