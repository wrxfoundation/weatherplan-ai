// 폰에서 눌러 보는 미리보기 쪽: node tools/gallery.mjs <나갈 폴더> <화면 webp 폴더>
import fs from 'fs';import path from 'path';import{LIST,CATS,say}from'../store.mjs';
const O=process.argv[2],D=LIST.map(a=>({id:a.id,n:a.name,l:a.line,c:CATS[a.c],s:say(a),w:a.w||0}));
const cell=a=>`<li><a href="a/${a.id}.html"><img src="s/${a.id}.webp" alt="" width="390" height="844" loading="lazy"><b>${a.n}</b></a><p>${a.l}</p><button type="button" data-i="${a.id}">등록 글 복사</button></li>`;
fs.writeFileSync(path.join(O,'index.html'),`<title>피클 날씨 앱 25</title>
<meta name="claude:search" content="피클 미니앱 스토어에 낼 날씨 앱 스물다섯 개를 모아 둔 미리보기 쪽. 그림을 누르면 앱이 바로 열리고, 앱마다 등록 글을 복사할 수 있다. 수채 그림 첫 화면이 줄지어 있는 앱 모음, 갤러리.">
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Gowun+Batang:wght@700&family=IBM+Plex+Sans+KR:wght@400;600&display=swap">
<style>
:root{color-scheme:light dark;--bg:light-dark(#fff,#0f1a24);--ink:light-dark(#142636,#eef5fa);--mu:light-dark(#4d6172,#a9bccb);--btn:light-dark(#ffd23e,#ffd23e);--ln:light-dark(#d5e0e8,#2b3d4c)}
:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}
*{box-sizing:border-box;min-width:0}body{background:var(--bg);color:var(--ink);font:16px/1.55 "IBM Plex Sans KR",sans-serif;word-break:keep-all;overflow-x:clip}
.p{padding-left:max(5vw,16px,env(safe-area-inset-left,0px));padding-right:max(5vw,16px,env(safe-area-inset-right,0px))}
.hero{display:block;width:100%;height:clamp(240px,46vh,480px);object-fit:cover;object-position:50% 70%}
header{padding-block:28px 8px}h1,h2{font-family:"Gowun Batang",serif;line-height:1.2;margin:0;text-wrap:balance}h1{font-size:clamp(32px,6vw,50px)}h2{font-size:26px;margin-top:44px}header p{max-width:38em;margin:12px 0 0;color:var(--mu)}
ul{list-style:none;margin:18px 0 0;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(155px,1fr));gap:30px 16px}li{display:grid;grid-template-rows:auto 1fr auto;gap:8px}
li a{color:inherit;text-decoration:none;display:grid;gap:10px}li img{display:block;width:100%;height:auto;border-radius:20px;outline:1px solid var(--ln);outline-offset:-1px}li b{font-size:18px;font-weight:600}li p{margin:0;font-size:14px;color:var(--mu)}
button{font:600 15px "IBM Plex Sans KR",sans-serif;min-height:44px;border:0;border-radius:12px;background:var(--btn);color:#2b2100;cursor:pointer}:focus-visible{outline:3px solid #2f7fd0;outline-offset:3px}
textarea{width:100%;height:230px;margin-top:12px;font:15px/1.5 "IBM Plex Sans KR",sans-serif;padding:12px;border-radius:12px;border:1px solid var(--ln);background:var(--bg);color:var(--ink)}dialog{border:0;border-radius:18px;background:var(--bg);color:var(--ink);width:min(92vw,520px);padding:20px}dialog button{width:100%;margin-top:10px}
footer{padding-block:48px 60px;color:var(--mu);font-size:14px}@media(min-width:900px){ul{grid-template-columns:repeat(5,1fr);gap:38px 26px}}
</style>
<img class="hero" src="s/hero.webp" alt="봄 여름 가을 겨울이 이어진 산책길">
<div class="p"><header><h1>피클에 낼 날씨 앱 스물다섯</h1><p>그림을 누르면 앱이 바로 열립니다. 풍경 그림마다 노란 우산이 하나씩 숨어 있습니다. 여기서는 지금 날씨를 불러오지 않아 손으로 고르게 됩니다.</p></header>
<h2>먼저 낼 다섯</h2><ul>${D.slice(0,5).map(cell).join('')}</ul>
<h2>이어서 낼 열일곱</h2><ul>${D.slice(5,22).map(cell).join('')}</ul>
<h2>전에 만든 게임 셋</h2><ul>${D.slice(22).map(cell).join('')}</ul>
<footer>지난 기온과 비 기록: Open-Meteo, ERA5(코페르니쿠스 기후변화 서비스). 그림은 AI로 그렸습니다.</footer></div>
<dialog id="dg"><b>길게 눌러 복사하세요</b><textarea id="ta" readonly aria-label="등록 글"></textarea><button type="button" id="cl">닫기</button></dialog>
<script>{const D=${JSON.stringify(Object.fromEntries(D.map(a=>[a.id,a.s]))).replace(/</g,'\\u003c')},dg=document.getElementById('dg'),ta=document.getElementById('ta');
document.getElementById('cl').onclick=()=>dg.close();
document.querySelectorAll('[data-i]').forEach(b=>b.onclick=async()=>{const t=D[b.dataset.i];try{await navigator.clipboard.writeText(t);b.textContent='복사했습니다';setTimeout(()=>b.textContent='등록 글 복사',1600)}catch(e){ta.value=t;dg.showModal();ta.select()}})}</script>`);
