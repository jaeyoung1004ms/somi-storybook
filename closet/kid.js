// 꼬마 소미: 옷장에서 입힌 소미를 머리는 크고 몸은 짧은 모습으로 다시 그림(소미네 집 안에 서 있는 소미). index.html의 doll()과 같은 그림, 같은 순서를 씀
// 머리(HD)와 몸(BD)을 따로 그려 줄마다 늘이거나 줄여서 합침. 그림은 480x640, 발바닥은 아래에서 12점
const KID=(()=>{const CW=480,CH=640,F=.43,CHIN=404,NECK=418,FOOT=1470,VER=1;
  // 원래 높이 y → 발바닥에서 잰 새 높이. 몸은 [위, 아래, 배율] 구간으로 줄임
  const BD=[[1335,1600,1],[800,1335,.4],[-300,800,.74]];
  const by=y=>{if(y>FOOT)return FOOT-y;let v=0;for(const[a,b,s]of BD){const q=Math.min(FOOT,b);if(y<q)v+=(q-Math.max(a,y))*s}return v},bx=()=>1.08,NK=by(NECK);
  const smooth=(a,b,t)=>{t=Math.max(0,Math.min(1,t));return a+(b-a)*t*t*(3-2*t)};
  // 머리: 턱 위는 HS배, 턱 아래 머리카락은 덜 늘이고 점점 좁게
  const HS=1.75,hy=y=>y<=CHIN?NK+4+(CHIN-y)*HS:NK+4-(y-CHIN)*smooth(1.1,.72,(y-CHIN)/260),hx=y=>y<=CHIN?HS:smooth(HS,1.25,(y-CHIN)/230);
  function put(c,src,Y,X,y0,y1){const base=CH-12;for(let y=y0;y<y1;y+=2){const a=base-Y(y)*F,b=base-Y(y+2)*F,s=X(y)*F;if(b<0||a>CH)continue;c.drawImage(src,0,y+UP,W,2,CW/2-W/2*s,a,W*s,b-a+.6)}}
  const page=fn=>{const e=document.createElement('canvas');e.width=W;e.height=H+UP;const x=e.getContext('2d');x.translate(0,UP);fn(x);return e};
  function draw(o0){const o=clean(o0),out=document.createElement('canvas');out.width=CW;out.height=CH;const c=out.getContext('2d');c.imageSmoothingQuality='high';const hr=hairOf(o),keep=[coat,shoe,waist];
    try{if(o.j)put(c,page(x=>layer(x,o.j,[])),by,bx,-UP,H);coat=o.k||{};
      put(c,page(x=>{if(UNDER.includes(o.a))layer(x,o.a+'_b',[]);bunRing(x,o,hr[0],0);backHair(x,hr[0],o);bunRing(x,o,hr[0],1);if(o.a&&!UNDER.includes(o.a))layer(x,o.a+'_b',[])}),hy,hx,-UP,H);
      const body=page(x=>{noHair=true;try{doll(x,{...o,j:'',x:'',g:'',a:'',p:'',e:'',mk:null})}finally{noHair=false}});put(c,body,by,bx,NECK-18,H);coat=o.k||{};
      const skull=page(x=>{x.save();x.beginPath();x.rect(0,-UP,W,CHIN+8+UP);x.clip();layer(x,'body',[]);x.restore()});put(c,skull,hy,hx,-UP,CHIN+8);
      put(c,page(x=>{layer(x,o.x,[]);FACEUP.skin(x,o);hair(x,hr[1],o.c);const over=['g_heart','g_star','g_sky','g_rainbowheart'].includes(o.g);if(o.g&&!over)layer(x,o.g,[]);hair(x,fringe(o),o.c);FACEUP.deco(x,o);bunRing(x,o,hr[0],2);for(const n of[over&&o.g,o.e,o.a,!RINGS.includes(o.p)&&o.p])if(n)layer(x,n,[])}),hy,hx,-UP,H)
    }finally{[coat,shoe,waist]=keep}return out}
  // 소미네 집이 숨긴 틀(closet/?kid=1)로 부름: 지금 옷차림, 앨범 앞의 여덟 벌, 집에서 고른 한 벌(somi-wear)을 그려 somi-kids에 남기고 알려 줌
  const hash=s=>{let a=5381;for(let i=0;i<s.length;i++)a=(a*33^s.charCodeAt(i))>>>0;return a.toString(36)},src=()=>VER+hash((localStorage.getItem(KEY)||'')+(localStorage.getItem('somi-wear')||'')),sig=o=>{const c=clean(o);delete c.day;delete c.bg;delete c.q;return hash(VER+JSON.stringify(c))};
  async function run(){const old=(()=>{try{return JSON.parse(localStorage.getItem('somi-kids')||'{}')}catch(e){return{}}})(),wear=(()=>{try{return JSON.parse(localStorage.getItem('somi-wear')||'null')}catch(e){return null}})(),L=[st,...album.slice(0,8),...(wear?[wear]:[])],R={v:VER,src:src(),cur:sig(st),al:album.slice(0,8).map(o=>[sig(o),clean(o)]),wear:wear&&sig(wear),m:{}},ok=old.v===VER?old.m||{}:{};
    for(const o of L){const s=sig(o);if(R.m[s])continue;if(ok[s]){R.m[s]=ok[s];continue}const z={...clean(o),x:'x_sleep',a:'',g:''};await Promise.all([...needPics(o),...needPics(z)].map(getPic));const pic=(o,nap)=>{const e=draw(o);if(nap)e.getContext('2d').clearRect(0,372,CW,CH);return e.toDataURL('image/webp',.85)};R.m[s]=[pic(o),pic(z,1)]}
    try{localStorage.setItem('somi-kids',JSON.stringify(R))}catch(e){}parent!==window&&parent.postMessage({somiKids:R},location.origin)}
  return{draw,run}})();
if(KIDM)KID.run();
