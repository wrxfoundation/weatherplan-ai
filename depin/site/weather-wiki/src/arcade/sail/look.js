// 바다마다의 빛. top · hor 하늘, sun 해 [x,y,z], sc 해빛, si 세기, hi 하늘빛 세기, deep · shal 물빛, cl 구름빛, land 뭍빛 [낮은 곳, 높은 곳], n 밤(별 · 오로라 · 빛나는 물)
export const LOOK={
  day:{top:'#2f7fc4',hor:'#cfeaf3',sun:[.5,.62,-.35],sc:'#fff1d6',si:3.1,hi:1.15,deep:'#0d5f86',shal:'#35b3b5',cl:'#ffffff'},
  mist:{top:'#8fb0c0',hor:'#e9eee9',sun:[-.4,.55,-.5],sc:'#fff3dd',si:2.2,hi:1.5,deep:'#2e6a78',shal:'#7fbdb4',cl:'#f4f6f2',far:150},
  warm:{top:'#1f86c9',hor:'#ffe9c4',sun:[.65,.5,-.3],sc:'#ffe6b4',si:3.3,hi:1.05,deep:'#0a5f8f',shal:'#2cc0bd',cl:'#fff6e8'},
  deep:{top:'#2566a6',hor:'#bcd9e6',sun:[-.55,.5,-.45],sc:'#fff0d2',si:2.8,hi:1.05,deep:'#0b4468',shal:'#2b93a6',cl:'#eef3f6'},
  ice:{top:'#6f9fc4',hor:'#f6e7dc',sun:[-.7,.28,-.5],sc:'#ffdcb8',si:2.5,hi:1.45,deep:'#1d5876',shal:'#7ec8cf',cl:'#eef2f7'},
  aurora:{top:'#0d1c3d',hor:'#3c6f84',sun:[.45,.55,-.4],sc:'#bcd8ff',si:1.9,hi:1.15,deep:'#0b2e4a',shal:'#2c8f8c',cl:'#8fa6c0',n:1,au:1},
  sunset:{top:'#4b6fb5',hor:'#ffc98a',sun:[-.55,.2,-.75],sc:'#ffc07a',si:3.2,hi:1.1,deep:'#1f4f7c',shal:'#e08f6a',cl:'#ffd9b8'},
  lagoon:{top:'#1c93d2',hor:'#d8f5ee',sun:[.35,.75,-.3],sc:'#fff6dc',si:3.3,hi:1.15,deep:'#0a84a6',shal:'#5ee0cc',cl:'#ffffff'},
  sand:{top:'#7fb1c4',hor:'#f4dcae',sun:[.55,.5,-.3],sc:'#ffe2a8',si:3.2,hi:1.2,deep:'#1c7f93',shal:'#63cdbb',cl:'#f2dcb4'},
  glow:{top:'#0a1434',hor:'#33507c',sun:[-.4,.6,-.35],sc:'#c4d6ff',si:1.7,hi:1.05,deep:'#08213f',shal:'#1c5f88',cl:'#7f93b8',n:1,gl:1},
  monsoon:{top:'#5d7f92',hor:'#dcd8bd',sun:[.5,.5,-.4],sc:'#fff0c8',si:2.3,hi:1.35,deep:'#20606a',shal:'#6db39a',cl:'#dfe3df'},
  storm:{top:'#48637a',hor:'#c6cfc6',sun:[-.5,.42,-.55],sc:'#fdeccb',si:2.3,hi:1.25,deep:'#123f54',shal:'#4f9a9a',cl:'#cdd6da'}};
// 항구의 뭍: 모래 · 풀 · 눈, 집과 높은 건물과 야자수의 수, 산의 높이
export const TOWN={busan:{g:['#8a9a58','#4f7f46'],h:9,tw:7,ho:9},shanghai:{g:['#9aa070','#6d8a56'],h:2,tw:14,ho:3},tokyo:{g:['#8c9a62','#55804c'],h:5,tw:11,ho:5,fuji:1},singapore:{g:['#79a355','#3f8246'],h:3,tw:12,ho:2,pa:9},mumbai:{g:['#a5a060','#6f8a48'],h:4,tw:9,ho:6,pa:8},dubai:{g:['#e3c68c','#d3ac6c'],h:2.5,tw:11,ho:2,pa:8,needle:1},alex:{g:['#dcc692','#c8ab74'],h:2,tw:4,ho:11,pa:9},rotterdam:{g:['#8fb05c','#6f9a4c'],h:1,tw:6,ho:9},reykjavik:{g:['#8f9a6a','#f2f6f8'],h:13,tw:0,ho:15},newyork:{g:['#8f9f66','#66884e'],h:1.5,tw:18,ho:2},panama:{g:['#6fa04c','#37783f'],h:7,tw:8,ho:5,pa:9},santos:{g:['#6fa64f','#33783c'],h:11,tw:8,ho:5,pa:7},capetown:{g:['#97a05c','#7d7f5a'],h:15,tw:4,ho:9,table:1},sydney:{g:['#9aa460','#6a8a4c'],h:4,tw:9,ho:7},la:{g:['#c6b074','#9a8f58'],h:8,tw:7,ho:7,pa:9},anchorage:{g:['#7f9468','#f4f8fb'],h:17,tw:3,ho:9,fir:1}};
