// 원리 그림 도우미. 기본 도우미(T · P · R · A …)는 ../figs.mjs 의 것을 그대로 쓴다
import{KIT,FIGS}from'../figs.mjs';
const{D,T,P,R,C,N,A,cloud}=KIT;
export const PUT=[];
// 어두운 화면에서도 뒤집히지 않는 색: nt 밤하늘 · nq 짙은 땅 · nw 늘 흰 것 · nk 흰 것 위의 글자 · ng 밤하늘 위의 선(전자책 화면에서도 보이게 밝은 색)
// kn 짙은 동그라미 위의 글자 · ki 늘 본문색 글자 · kw · kc 색판 위에서도 읽히게 짙게 한 주황 · 파랑 글자
// wt 주황 글자(글 안의 표 이름 .tx .wt 와 겹쳐 글자가 커지므로 이름을 떼고 색만 칠한다)
// style.css 를 건드리지 않으려고 여기서 바로 칠한다
const FIX={nt:'fill:#14273b',nq:'fill:#42566a',nw:'fill:#eaf1f6',nk:'fill:#1c2a38',wt:'fill:var(--warm)',kn:'fill:var(--card)',ki:'fill:var(--ink)',kw:'fill:color-mix(in srgb,var(--warm) 52%,var(--ink))',kc:'fill:color-mix(in srgb,var(--cold) 52%,var(--ink))',ng:'--warm:#f0906a;--cold:#8dbfec;--ink-3:#8fa0ae'},fx=s=>s.replace(/class="([^"]*)\b(nt|nq|nw|nk|ng|kn|ki|kw|kc|wt)\b([^"]*)"((?: [a-z-]+="[^"]*")*?)(?: style="([^"]*)")?(?=[ >\/])/g,(_,a,k,b,m,y)=>`class="${(a+b).replace(/ +/g,' ').trim()}"${m} style="${FIX[k]}${y?';'+y:''}"`);
export function M(slug,at,h,alt,cap,body){body=fx(body);if(FIGS['x-'+slug])throw Error('그림 이름이 겹침: x-'+slug);KIT.add('x-'+slug,h,alt,body);PUT.push({slug,at,cap,body})}

// ── 더 쓰는 도우미
// 글자 너비 어림: 한글 12.6, 빈칸 3.6, 나머지 7.6
export const W=s=>[...String(s)].reduce((w,c)=>w+(/[가-힣㎛℃「」]/.test(c)?12.6:c===' '?3.6:/[.,:·]/.test(c)?4:7.6),0);
// 이름표: 그림 위에 얹을 때 바탕을 깐다. 가운데 맞춤이 기본, a='s' 왼쪽 · 'e' 오른쪽
export const L=(x,y,s,c='b',d=0,a='m')=>{const w=W(s)+12,X=a==='m'?x-w/2:a==='e'?x-w:x;return`<rect x="${X.toFixed(1)}" y="${y-13.500}" width="${w.toFixed(1)}" height="19" rx="6" class="pp"${D(d).replace('style="','style="fill:var(--card);opacity:.86;')||' style="fill:var(--card);opacity:.86"'}/>`+T((X+w/2).toFixed(1),y,s,'m '+c,d)};
// 두 칸 견주기: 위에 이름, 칸마다 옅은 바탕
export const two=(h,a,b,c='b1',e='b1')=>R(0,0,195,h,c,0,10)+R(205,0,195,h,e,0,10)+T(97,20,a,'m b')+T(302,20,b,'m b');
export const nb=(x,y,n,d=0)=>C(x,y,9,'fc',d)+T(x,y+4.500,n,'m kn',d);
// 사람(발끝 y, 키 h) · 집(바닥 y) · 나무 · 침엽수
export const man=(x,y,h=30,c='fq',d=0)=>{const k=h/30;return C(x,+(y-h+4*k).toFixed(1),+(4*k).toFixed(1),c,d)+P(`M${(x-5*k).toFixed(1)} ${(y-12*k).toFixed(1)}V${(y-17*k).toFixed(1)}a5 5 0 0 1 ${(10*k).toFixed(1)} 0V${(y-12*k).toFixed(1)}h${(-1.5*k).toFixed(1)}V${y}h${(-3*k).toFixed(1)}v${(-9*k).toFixed(1)}h${(-1*k).toFixed(1)}v${(9*k).toFixed(1)}h${(-3*k).toFixed(1)}V${(y-12*k).toFixed(1)}z`,c,d)};
export const house=(x,y,w=34,c='cd',d=0)=>P(`M${x} ${y}V${y-w*.55}L${x+w/2} ${y-w*.95}L${x+w} ${y-w*.55}V${y}z`,c,d)+R(x+w*.4,y-w*.34,w*.2,w*.34,'hz',d);
export const tree=(x,y,h=34,d=0)=>P(`M${x-1.500} ${y}V${y-h*.5}h3V${y}z`,'fq',d)+`<ellipse cx="${x}" cy="${(y-h*.64).toFixed(1)}" rx="${(h*.3).toFixed(1)}" ry="${(h*.37).toFixed(1)}" class="pp au2"${D(d)}/>`;
export const pine=(x,y,h=34,d=0)=>P(`M${x-1.500} ${y}v-6h3v6z`,'fq',d)+P(`M${x-h*.24} ${y-5}L${x} ${y-h}L${x+h*.24} ${y-5}z`,'au2',d);
// 번개 · 물방울 · 눈(사람 눈) · 물결선
export const bolt=(x,y,k=1,c='fw',d=0)=>`<path class="pp ${c}"${D(d)} transform="translate(${x} ${y}) scale(${k})" d="M4 0L-8 22H-1L-6 42L10 15H2L8 0z"/>`;
export const drop=(x,y,r=4,c='fc',d=0)=>P(`M${x} ${(y-r*1.7).toFixed(1)}C${(x+r*.5).toFixed(1)} ${(y-r*.8).toFixed(1)} ${x+r} ${(y-r*.3).toFixed(1)} ${x+r} ${(y+r*.2).toFixed(1)}A${r} ${r} 0 0 1 ${x-r} ${(y+r*.2).toFixed(1)}C${x-r} ${(y-r*.3).toFixed(1)} ${(x-r*.5).toFixed(1)} ${(y-r*.8).toFixed(1)} ${x} ${(y-r*1.7).toFixed(1)}z`,c,d);
export const eye=(x,y,k=1,d=0)=>P(`M${x-11*k} ${y}C${x-5*k} ${y-8*k} ${x+5*k} ${y-8*k} ${x+11*k} ${y}C${x+5*k} ${y+8*k} ${x-5*k} ${y+8*k} ${x-11*k} ${y}z`,'cd',d)+C(x,y,3.500*k,'fk',d);
export const wave=(x1,x2,y,a=4,n=8)=>{const s=(x2-x1)/n;let p=`M${x1} ${y}`;for(let i=0;i<n;i++)p+=`q${(s/2).toFixed(1)} ${i%2?a:-a} ${s.toFixed(1)} 0`;return p};
export const sea=(y,h,a=3,c='fs')=>P(wave(0,400,y,a,10)+`V${y+h}H0z`,c);
export const plane=(x,y,k=1,r=0,c='fk',d=0)=>`<path class="pp ${c}"${D(d)} transform="translate(${x} ${y}) rotate(${r}) scale(${k})" d="M12 0C12 1.500 9 2.300 5 2.400L-1 2.400L-6 8H-8.500L-5.500 2.200L-10 1.500L-13.500 -5H-11L-8 -1.800L5 -2C9 -2 12 -1.500 12 0z"/>`;
export const bird=(x,y,k=1,c='fk',d=0)=>`<path class="pp ${c}"${D(d)} transform="translate(${x} ${y}) scale(${k})" d="M0 2C-5 -5 -12 -7 -20 -4C-13 -3 -7 0 -3 5L0 8L3 5C7 0 13 -3 20 -4C12 -7 5 -5 0 2z"/>`;
// 온도계: 칸 높이 h, 찬 만큼 f(0~1)
export const thermo=(x,y,h,f,c='fw',d=0)=>`<rect x="${x-5}" y="${y}" width="10" height="${h}" rx="5" class="pp cd"/>`+KIT.G(x-2.200,+(y+h-(h-6)*f).toFixed(1),4.400,+((h-6)*f+2).toFixed(1),c,d)+C(x,y+h+3,7.500,c,d);
export const dots=(pts,c='fq',r=2,d=0)=>P(pts.map(([x,y])=>`M${(x-r).toFixed(1)} ${y}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0`).join(''),c,d);
// 정해진 씨앗의 고른 난수. 지을 때마다 같은 그림이 나온다
export const rnd=s=>()=>(s=(s*16807)%2147483647)/2147483647;
// 네모 안에 고르게 흩은 점(씨앗이 같으면 늘 같다)
export const scat=(n,x,y,w,h,s=7)=>{const r=rnd(s*7919),c=Math.max(1,Math.round(Math.sqrt(n*w/h))),q=Math.ceil(n/c);return Array.from({length:n},(_,i)=>[+(x+w*(i%c+.15+r()*.7)/c).toFixed(1),+(y+h*((i/c|0)+.15+r()*.7)/q).toFixed(1)])};
export const K={...KIT,scat,M,W,L,two,nb,man,house,tree,pine,bolt,drop,eye,wave,sea,plane,bird,thermo,dots,rnd};
