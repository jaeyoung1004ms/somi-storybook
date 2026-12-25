#!/usr/bin/env python3
"""초성 퀴즈 문제를 한꺼번에 고치거나 더하는 도구. 원본은 quiz/index.html.
  python3 tools/quiz_share.py export 파일.json   지금 앱의 문제를 파일로 꺼내기
  python3 tools/quiz_share.py check 파일.json    고친 것과 규칙에 어긋난 것 보기
  python3 tools/quiz_share.py apply 파일.json    검사를 통과하면 quiz/index.html에 넣기 (커밋은 따로)
"""
import json,re,subprocess,sys
APP='quiz/index.html';START='const LEVELS = [';END='const lvItems = ';PER=25
CHO='ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';MUST=['word','clue','hint','meaning','example'];MAY=['frame','ok','typo']
cho=lambda w:''.join(CHO[(ord(c)-0xAC00)//588] for c in w if '가'<=c<='힣')
def app():
    h=open(APP,encoding='utf-8').read();a=h.index(START);b=h.index(END,a)
    js=h[a:b]+';console.log(JSON.stringify({L:LEVELS,I:ITEMS}))'
    d=json.loads(subprocess.run(['node','-'],input=js,capture_output=True,text=True,check=True).stdout)
    lv=[{'name':l['name'],'title':l['title'],'about':l['about'],'chapters':[{'emoji':e,'title':t} for e,t in l['chapters']]} for l in d['L']]
    it=[{'id':i['id'],'level':i['lv']+1,'chapter':i['ch']+1,'chosung':cho(i['word']),**{k:i[k] for k in MUST},**{k:i[k] for k in MAY if k in i}} for i in d['I']]
    return h,a,b,{'levels':lv,'items':it}
def load(p):
    if not p:sys.exit(__doc__)
    return json.load(open(p,encoding='utf-8'))
def check(new,old):
    bad=[];I=new.get('items',[]);O={i['id']:i for i in old['items']};seen={}
    if [i.get('id') for i in I]!=list(range(1,len(I)+1)):bad.append('id가 1부터 차례대로가 아님')
    if len(I)<len(O):bad.append('있던 문제가 줄었음 (풀이 기록이 어긋남)')
    if len(I)%PER or len(new['levels'])*PER!=len(I):bad.append(f'한 단계는 {PER}문제여야 함 (단계 {len(new["levels"])}개, 문제 {len(I)}개)')
    for l in new['levels']:
        if len(l.get('chapters',[]))!=5:bad.append(f"{l.get('name')}: 장이 5개가 아님")
    for i in I:
        n=i.get('id',0);w=i.get('word','');t=f'{n}번 {w}:'
        for k in MUST:
            if not isinstance(i.get(k),str) or not i[k].strip():bad.append(f'{t} {k}가 비어 있음')
        for k in MUST+['frame']:
            if re.search(r'[<>]',str(i.get(k,''))):bad.append(f'{t} {k}에 < > 기호')
        if not re.fullmatch('[가-힣]{2,8}',w):bad.append(f'{t} 정답은 띄어쓰기 없는 한글 2~8자')
        elif i.get('chosung')!=cho(w):bad.append(f'{t} 초성이 {cho(w)}가 아님')
        if (i.get('level'),i.get('chapter'))!=((n-1)//PER+1,(n-1)//5%5+1):bad.append(f'{t} 단계나 장 번호가 자리와 다름')
        if w and (w in i.get('clue','') or w in i.get('hint','')):bad.append(f'{t} 힌트에 정답이 그대로 있음')
        for k in('ok','typo'):
            if k in i and not(isinstance(i[k],type(O[n][k])) if n in O and k in O[n] else isinstance(i[k],(list,dict,str))):bad.append(f'{t} {k} 모양이 다름')
        if w in seen and w not in dup:bad.append(f'{t} {seen[w]}번과 정답이 같음')
        seen[w]=n
        if n in O and O[n]['word']!=w:bad.append(f"{t} 원래 정답은 {O[n]['word']} (풀이 기록 때문에 정답은 못 바꿈)")
    ch=[f"{i['id']}번 {i['word']} {k}\n   전: {O[i['id']].get(k)}\n   후: {i.get(k)}" for i in I if i.get('id') in O for k in MUST+MAY if i.get(k)!=O[i['id']].get(k)]
    for x,y in zip(old['levels'],new['levels']):
        if x!=y:ch.append(f"{x['name']} 단계 이름이나 장\n   전: {x}\n   후: {y}")
    add=[f"{i['id']}번 {i.get('word')} ({i.get('chosung')}) {i.get('clue')} / {i.get('hint')}" for i in I if i.get('id') not in O]
    return bad,ch,add
def block(d):
    j=lambda o:json.dumps(o,ensure_ascii=False).replace('</','<\\/')
    lv=',\n'.join('  '+j({**{k:l[k] for k in('name','title','about')},'chapters':[[c['emoji'],c['title']] for c in l['chapters']]}) for l in d['levels'])
    it=',\n'.join('  '+j({'id':i['id'],'ch':i['chapter']-1,**{k:i[k] for k in MUST+MAY if k in i}}) for i in d['items'])
    return f'''const LEVELS = [
{lv}
];
const PER = {PER}; // 한 단계 문제 수 (장마다 5문제)
// 한 줄에 한 문제. 많이 고치거나 더할 때는 tools/quiz_share.py
// clue 작은 힌트 → hint 큰 힌트 → 첫 글자. ok 함께 맞는 답, frame 빈칸 문장, typo 자주 틀리는 맞춤법
const ITEMS = [
{it}
];
const CHO = [...'{CHO}'];
ITEMS.forEach(it => {{
  it.chosung = [...it.word].map(c => CHO[Math.floor((c.charCodeAt(0) - 0xAC00) / 588)]);
  it.len = it.word.length;
  it.lv = Math.floor((it.id - 1) / PER);
  it.no = it.id - it.lv * PER; // 단계 안에서의 번호
}});
'''
if __name__=='__main__':
    if len(sys.argv)<2 or sys.argv[1] not in('export','check','apply'):sys.exit(__doc__)
    cmd,p=sys.argv[1],(sys.argv[2] if len(sys.argv)>2 else None);h,a,b,old=app()
    W=[i['word'] for i in old['items']];dup={w for w in W if W.count(w)>1}
    if cmd=='export':json.dump(old,open(p,'w',encoding='utf-8'),ensure_ascii=False,indent=1);print(len(W),'문제');sys.exit()
    new=load(p);bad,ch,add=check(new,old)
    print(f'고친 곳 {len(ch)} / 새 문제 {len(add)} / 문제점 {len(bad)}');print('\n'.join(ch+add));print('\n'.join('!! '+x for x in bad))
    if cmd=='apply':
        if bad:sys.exit('문제점을 먼저 고쳐야 함')
        open(APP,'w',encoding='utf-8').write(h[:a]+block(new)+h[b:]);assert app()[3]==new;print('quiz/index.html에 넣음')
