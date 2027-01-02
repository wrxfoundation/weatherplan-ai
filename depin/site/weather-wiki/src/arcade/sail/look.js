// 바다마다의 빛. sky 하늘 사진(lux.js 의 SKY), se 그 밝기, st 물들임, hor · hk 지평선 공기 빛과 세기(안개도 이 빛), hd · hdk 폭풍 속의 공기 빛, sun 해 [x,y,z], sc 해빛, si 세기, hi 하늘빛 덧댐, deep · shal 물빛, cl 구름빛, cs 구름 그림자, ex 노출, n 밤, au 오로라, gl 빛나는 물
export const LOOK={
  day:{sky:'clear',se:1,hor:'#b9cfdd',hk:.8,top:'#2f7fc4',sun:[.5,.62,-.35],sc:'#fff0d8',si:4.4,hi:.35,deep:'#0c3f58',shal:'#2f9097',cl:'#ffffff'},
  mist:{sky:'over',se:1.25,hor:'#d5dcd9',hk:.72,top:'#8fb0c0',sun:[-.4,.55,-.5],sc:'#fff3dd',si:2.4,hi:.5,deep:'#24505a',shal:'#5d9a92',cl:'#f4f6f2',far:150,cs:.15},
  warm:{sky:'sunny',se:1.05,hor:'#e6dcc2',hk:.85,top:'#1f86c9',sun:[.65,.5,-.3],sc:'#ffe3b0',si:4.8,hi:.35,deep:'#0b4460',shal:'#2b9a98',cl:'#fff6e8',cs:.45},
  deep:{sky:'sunny',se:.9,st:'#d8e6ff',hor:'#b3c8d2',hk:.72,top:'#2566a6',sun:[-.55,.5,-.45],sc:'#fff0d2',si:4,hi:.35,deep:'#0a3348',shal:'#26727f',cl:'#eef3f6',cs:.5},
  ice:{sky:'dusk',se:1.5,hor:'#e9d7cf',hk:.85,top:'#6f9fc4',sun:[-.7,.28,-.5],sc:'#ffd9b0',si:3.2,hi:.45,deep:'#16414f',shal:'#5ba0a4',cl:'#eef2f7',cs:.2},
  aurora:{sky:'night',se:.075,hor:'#5c8699',hk:.13,hd:'#4a5c70',hdk:.12,top:'#0d1c3d',sun:[.45,.55,-.4],sc:'#bcd8ff',si:.75,hi:.09,deep:'#0c3040',shal:'#2a7a78',cl:'#8fa6c0',n:1,au:.5,ex:1.7,cs:.2},
  sunset:{sky:'set',se:1.15,st:'#ffe2cc',hor:'#ffb070',hk:.95,top:'#4b6fb5',sun:[-.55,.2,-.75],sc:'#ffb066',si:4.6,hi:.35,deep:'#14364a',shal:'#4f7a80',cl:'#ffd9b8',cs:.25},
  lagoon:{sky:'clear',se:1.05,hor:'#c8e2e4',hk:.85,top:'#1c93d2',sun:[.35,.75,-.3],sc:'#fff4dc',si:4.7,hi:.35,deep:'#0c6a82',shal:'#4cc4b4',cl:'#ffffff'},
  sand:{sky:'hot',se:1.1,st:'#fff0dc',hor:'#e8cfa0',hk:.9,top:'#7fb1c4',sun:[.55,.5,-.3],sc:'#ffdfa4',si:4.6,hi:.4,deep:'#15606c',shal:'#4da89a',cl:'#f2dcb4',cs:.1},
  glow:{sky:'night',se:.075,hor:'#5a7ba6',hk:.12,hd:'#4a5c70',hdk:.12,top:'#0a1434',sun:[-.4,.6,-.35],sc:'#c4d6ff',si:.75,hi:.09,deep:'#0a2a40',shal:'#1f6480',cl:'#7f93b8',n:1,gl:1,ex:1.7,cs:.2},
  monsoon:{sky:'over',se:1.05,hor:'#cfd0bd',hk:.68,top:'#5d7f92',sun:[.5,.5,-.4],sc:'#fff0c8',si:2.8,hi:.45,deep:'#1d4b4c',shal:'#55947c',cl:'#dfe3df',cs:.4},
  storm:{sky:'over',sky2:'storm',se:.9,hor:'#b4bdba',hk:.62,top:'#48637a',sun:[-.5,.42,-.55],sc:'#fdeccb',si:2.9,hi:.4,deep:'#103a48',shal:'#3f7c7d',cl:'#cdd6da',cs:.5}};
// 항구의 뭍: 모래 · 풀 · 눈, 집과 높은 건물과 야자수의 수, 산의 높이
export const TOWN={busan:{g:['#8a9a58','#4f7f46'],h:9,tw:7,ho:9},shanghai:{g:['#9aa070','#6d8a56'],h:2,tw:14,ho:3},tokyo:{g:['#8c9a62','#55804c'],h:5,tw:11,ho:5,fuji:1},singapore:{g:['#79a355','#3f8246'],h:3,tw:12,ho:2,pa:9},mumbai:{g:['#a5a060','#6f8a48'],h:4,tw:9,ho:6,pa:8},dubai:{g:['#e3c68c','#d3ac6c'],h:2.5,tw:11,ho:2,pa:8,needle:1},alex:{g:['#dcc692','#c8ab74'],h:2,tw:4,ho:11,pa:9},rotterdam:{g:['#8fb05c','#6f9a4c'],h:1,tw:6,ho:9},reykjavik:{g:['#8f9a6a','#f2f6f8'],h:13,tw:0,ho:15},newyork:{g:['#8f9f66','#66884e'],h:1.5,tw:18,ho:2},panama:{g:['#6fa04c','#37783f'],h:7,tw:8,ho:5,pa:9},santos:{g:['#6fa64f','#33783c'],h:11,tw:8,ho:5,pa:7},capetown:{g:['#97a05c','#7d7f5a'],h:15,tw:4,ho:9,table:1},sydney:{g:['#9aa460','#6a8a4c'],h:4,tw:9,ho:7},la:{g:['#c6b074','#9a8f58'],h:8,tw:7,ho:7,pa:9},anchorage:{g:['#7f9468','#f4f8fb'],h:17,tw:3,ho:9,fir:1}};
