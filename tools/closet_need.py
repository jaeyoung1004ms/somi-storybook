"""옷장이 입은 옷에 필요한 그림을 빠짐없이 먼저 읽는지 검사: python3 tools/closet_need.py
옷, 머리, 모자 등을 하나씩 (그리고 무작위로 섞어) 입혀 그리면서 실제로 쓰인 그림이 needPics() 안에 있는지 봄. 새 옷 갈래나 겹쳐 입는 규칙을 더한 뒤 돌릴 것"""
import os,threading,functools,http.server
from playwright.sync_api import sync_playwright
os.chdir(os.path.dirname(os.path.abspath(__file__))+'/..')
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
v=http.server.ThreadingHTTPServer(('127.0.0.1',0),Q);threading.Thread(target=v.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome' if os.path.exists('/usr/bin/google-chrome') else None,args=['--no-sandbox']);g=b.new_context(service_workers='block').new_page();g.goto(f'http://127.0.0.1:{v.server_port}/closet/');g.wait_for_function('window.picsReady',timeout=90000)
    r=g.evaluate("""()=>{const G='dtsofhrgapenmbxyjlw',L=[],K=Object.keys(N).filter(k=>G.includes(k[0])&&k[1]==='_');for(const k of K)for(const x of[{},{d:'d_ballet'},{t:'t_blouse',s:'s_pink',o:'o_cape'}]){const o=clean({...base(),h:'h_half',...x,[k[0]]:k});if(o[k[0]]===k)L.push(o)}
      const by={};for(const k of K)(by[k[0]]||=[]).push(k);let z=7;const R=n=>(z=z*16807%2147483647)%n;for(let i=0;i<500;i++){const o={};for(const c of G)if(R(10)<6)o[c]=by[c][R(by[c].length)];if(R(2))delete o.d;L.push(clean(o))}
      const bad={},keep={...I};let err={};for(const o of L){const s=new Set(needPics(o)),q=[];for(const k of PICS)if(!s.has(k)){delete I[k];Object.defineProperty(I,k,{configurable:true,enumerable:true,get(){q.push(k)}})}try{dress(o)}catch(e){err[e.message]=JSON.stringify(o).slice(0,200)}for(const k of PICS)delete I[k];Object.assign(I,keep);for(const k of q)bad[k]=JSON.stringify(Object.fromEntries(Object.entries(o).filter(e=>typeof e[1]==='string'&&e[1])))}return[L.length,bad,err]}""")
    print('검사한 옷차림',r[0],'· 미리 읽지 않은 그림을 쓴 것',len(r[1]),list(r[1].items())[:5],'· 오류',r[2]);b.close()
