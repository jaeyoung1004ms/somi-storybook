#!/usr/bin/env python3
"""village-new 브랜치에서 마을(play/)에 '새 놀이 골목'을 이어 붙임. main과 합칠 때 play/index.html이나 play/sw.js가 부딪히면:
  git checkout --theirs play/index.html play/sw.js && python3 tools/new_play_hook.py
이미 붙어 있으면 아무것도 하지 않음. 자리가 바뀌어 못 붙이면 어느 줄인지 알려 주고 멈춤."""
import re,sys
p='play/index.html';h=open(p,encoding='utf-8').read()
if 'NEWPLAY' in h:sys.exit('이미 붙어 있음')
def r(a,b):
    global h
    if h.count(a)!=1:sys.exit(f'붙일 자리를 못 찾음({h.count(a)}곳): {a[:80]}')
    h=h.replace(a,b)
r('<script src="../paint/pages.js"></script>','<script src="../paint/pages.js"></script><script src="./new.js"></script>')
r("['soon','공사 중']];","['soon','공사 중']];\n// 공사장 자리의 새 놀이(new.js). ?new=1이면 날짜와 상관없이 모두 열어 봄\nconst PEEK=(()=>{try{if(/[?&]new=1/.test(location.search))sessionStorage.setItem('somi-new','1');return sessionStorage.getItem('somi-new')==='1'}catch(e){return false}})(),OPENED=NEWPLAY.filter(x=>PEEK||x.open&&Date.now()>=Date.parse(x.open+'T06:00:00+09:00'));if(OPENED.length)LOTS[LOTS.length-1][1]='새 놀이 골목';")
r("else if(b.id==='soon'){","else if(b.id==='soon'&&OPENED.length)alley();else if(b.id==='soon'){")
r("function badge(){","""function alley(){Fx.play('door');$('mail').hidden=false;$('mail').firstChild.innerHTML=`<h2>새 놀이 골목</h2>`+NEWPLAY.map(x=>{const o=OPENED.includes(x);return`<button class="let" ${o?`data-go="../${x.k}/"`:'disabled style="opacity:.5"'}><img src="${x.img}" alt=""><span>${x.n}<small>${o?x.s:'아빠가 아직 만들고 있어요'}</small></span>${o?'<b>놀러 가기</b>':''}</button>`}).join('')+'<button class="shut">닫기</button>'}
function badge(){""")
r("if(e.target!==$('mail')&&!b)return;","if(e.target!==$('mail')&&!b)return;if($('mail').querySelector('[data-go]')){$('mail').hidden=true;Fx.play('tap');if(b&&b.dataset.go)go(b.dataset.go,$('soon'));return}")
r("if(!P.pages)P.pages=PAGES.map(p=>p[0]);","if(!P.pages)P.pages=PAGES.map(p=>p[0]);if(!P.plays)P.plays=[];\n  if(!PEEK)for(const x of OPENED.filter(x=>!P.plays.includes(x.k)))L.push({img:x.img,t:x.n,s:'새 놀이가 문을 열었어요!',go:`../${x.k}/`,b:'놀러 가기'});")
r("P.pages=PAGES.map(p=>p[0]);put('somi-play',P);","P.pages=PAGES.map(p=>p[0]);if(!PEEK)P.plays=OPENED.map(x=>x.k);put('somi-play',P);")
r("for(const a of['closet','paint','quiz'])","for(const a of['closet','paint','quiz',...NEWPLAY.filter(x=>x.open).map(x=>x.k)])")
open(p,'w',encoding='utf-8').write(h)
p='play/sw.js';s=open(p,encoding='utf-8').read()
s=re.sub(r"play-v(\d+)",lambda m:f'play-v{int(m[1])+1}',s,count=1).replace('"./town.js", ','"./town.js", "./new.js", ',1);open(p,'w',encoding='utf-8').write(s);print('붙임')
