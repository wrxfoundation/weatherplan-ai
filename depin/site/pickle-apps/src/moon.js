/* 해 뜨고 지는 때와 달: 미국 해양대기청이 공개한 식을 줄여 쓴다. 산과 건물은 셈하지 않는다 */
var RAD=Math.PI/180;
function jd(t){return t/864e5+2440587.5}
function sunPos(t){var T=(jd(t)-2451545)/36525,L=(280.46646+T*(36000.76983+T*.0003032))%360,M=357.52911+T*(35999.05029-.0001537*T),e=.016708634-T*.000042037,C=Math.sin(M*RAD)*(1.914602-T*.004817)+Math.sin(2*M*RAD)*.019993+Math.sin(3*M*RAD)*.000289,om=125.04-1934.136*T,lam=L+C-.00569-.00478*Math.sin(om*RAD),ep=23.439291-T*.0130042+.00256*Math.cos(om*RAD),dec=Math.asin(Math.sin(ep*RAD)*Math.sin(lam*RAD))/RAD,y=Math.pow(Math.tan(ep/2*RAD),2),eq=4/RAD*(y*Math.sin(2*L*RAD)-2*e*Math.sin(M*RAD)+4*e*y*Math.sin(M*RAD)*Math.cos(2*L*RAD)-.5*y*y*Math.sin(4*L*RAD)-1.25*e*e*Math.sin(2*M*RAD));return{dec:dec,eq:eq}}
/* 우리 시각 그날 0시(day0, ms)에서 해가 높이 h 도가 되는 때. up=true 는 아침 */
function sunAt(day0,lat,lon,h,up){var t=day0+(up?6:18)*36e5;for(var k=0;k<4;k++){var p=sunPos(t),c=(Math.sin(h*RAD)-Math.sin(lat*RAD)*Math.sin(p.dec*RAD))/(Math.cos(lat*RAD)*Math.cos(p.dec*RAD));if(c>1||c<-1)return null;var H=Math.acos(c)/RAD;t=day0+(720+540-4*lon-p.eq+(up?-4:4)*H)*6e4}return t}
/* 달 나이 0~1 (0 삭, .5 보름) : 해와 달의 황경 차 */
function moonAge(t){var d=jd(t)-2451545,Lm=218.316+13.176396*d,Mm=134.963+13.064993*d,Dm=297.850+12.190749*d,Fm=93.272+13.229350*d,Ms=357.529+.98560028*d;var lm=Lm+6.289*Math.sin(Mm*RAD)+1.274*Math.sin((2*Dm-Mm)*RAD)+.658*Math.sin(2*Dm*RAD)+.214*Math.sin(2*Mm*RAD)-.186*Math.sin(Ms*RAD)-.114*Math.sin(2*Fm*RAD);var ls=280.459+.98564736*d+1.915*Math.sin(Ms*RAD)+.02*Math.sin(2*Ms*RAD);return(((lm-ls)%360+360)%360)/360}
