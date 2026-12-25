// 스도쿠 판 만들기와 힌트. n 크기, bw·bh 작은 상자의 가로·세로 칸 수. 판은 n*n 배열, 빈칸은 0
const SUDO=(()=>{const KIND={4:{bw:2,bh:2,give:[9,7,6]},6:{bw:3,bh:2,give:[22,18,15]},9:{bw:3,bh:3,give:[48,42,36]}};
const units={};function U(n){if(units[n])return units[n];const{bw,bh}=KIND[n],o=[];for(let i=0;i<n;i++){o.push({t:'가로줄',c:[...Array(n)].map((_,j)=>i*n+j)});o.push({t:'세로줄',c:[...Array(n)].map((_,j)=>j*n+i)});const x=i%(n/bw)*bw,y=Math.floor(i/(n/bw))*bh;o.push({t:'작은 상자',c:[...Array(n)].map((_,j)=>(y+Math.floor(j/bw))*n+x+j%bw)})}return units[n]=o}
const peers={};function P(n){if(peers[n])return peers[n];return peers[n]=[...Array(n*n)].map((_,i)=>{const s=new Set;for(const u of U(n))if(u.c.includes(i))u.c.forEach(c=>c!==i&&s.add(c));return[...s]})}
const cand=(g,n,i)=>{const s=new Set(P(n)[i].map(c=>g[c]));return[...Array(n)].map((_,k)=>k+1).filter(v=>!s.has(v))};
// 풀이의 수를 lim개까지 셈. rnd면 아무 순서로 채움
function solve(g,n,lim,rnd){let best=-1,bc=null;for(let i=0;i<n*n;i++)if(!g[i]){const c=cand(g,n,i);if(!c.length)return 0;if(!bc||c.length<bc.length){best=i;bc=c;if(c.length===1)break}}if(best<0){solve.out=g.slice();return 1}
  let k=0;for(const v of rnd?shuffle(bc):bc){g[best]=v;k+=solve(g,n,lim-k,rnd);if(k>=lim){g[best]=0;return k}}g[best]=0;return k}
// 이유를 말할 수 있는 다음 한 칸: 한 칸에 들어갈 것이 하나뿐이거나, 한 줄·상자에서 그것이 들어갈 자리가 하나뿐
function step(g,n){const C=g.map((v,i)=>v?null:cand(g,n,i));for(const u of U(n)){const e=u.c.filter(i=>!g[i]);if(e.length===1)return{i:e[0],v:C[e[0]][0],u,k:'last'}}
  for(const u of U(n))for(let v=1;v<=n;v++){if(u.c.some(i=>g[i]===v))continue;const e=u.c.filter(i=>C[i]&&C[i].includes(v));if(e.length===1)return{i:e[0],v,u,k:'only'}}
  for(let i=0;i<g.length;i++)if(C[i]&&C[i].length===1)return{i,v:C[i][0],k:'cell'};return null}
// 위의 방법만으로 끝까지 풀리는 판만 냄 (찍지 않아도 됨)
function easy(g,n){g=g.slice();let s;while(s=step(g,n)){if(!s.v)return false;g[s.i]=s.v}return g.every(Boolean)}
function make(n,lv){const full=Array(n*n).fill(0);solve(full,n,1,true);const a=solve.out.slice(),g=a.slice();let left=n*n;for(const i of shuffle([...Array(n*n).keys()])){if(left<=KIND[n].give[lv])break;const v=g[i];g[i]=0;if(easy(g,n))left--;else g[i]=v}return{n,g,a}}
return{KIND,U,P,cand,step,make,solve,easy}})();
