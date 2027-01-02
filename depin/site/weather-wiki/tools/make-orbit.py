# 「우주에서 본 그날」의 사건 사진을 나사 GIBS 에서 다시 받는다: python3 tools/make-orbit.py [날짜 ...]
# 자리와 위성은 src/orbit.mjs 의 EV 에서 읽는다. 한 장은 1440x1080, 칸에 쓰는 작은 것은 480x360. 색은 손대지 않는다
import io,math,os,re,sys,urllib.request
from PIL import Image
S=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../src/');R=6378137
N={'n':'VIIRS_NOAA20','m':'VIIRS_NOAA21','s':'VIIRS_SNPP','a':'MODIS_Aqua','t':'MODIS_Terra'}
for d,k,a,o,w in re.findall(r"^\['(\d{4}-\d\d-\d\d)','(\w)',([-\d.]+),([-\d.]+),([\d.]+),",open(S+'orbit.mjs').read(),re.M):
    if sys.argv[1:] and d not in sys.argv[1:]:continue
    x=math.radians(float(o))*R;y=math.log(math.tan(math.pi/4+math.radians(float(a))/2))*R;h=math.radians(float(w))*R/2;v=h*.75
    u=f"https://gibs.earthdata.nasa.gov/wms/epsg3857/best/wms.cgi?SERVICE=WMS&REQUEST=GetMap&VERSION=1.3.0&LAYERS={N[k]}_CorrectedReflectance_TrueColor&STYLES=&CRS=EPSG:3857&TIME={d}&BBOX={x-h:.1f},{y-v:.1f},{x+h:.1f},{y+v:.1f}&FORMAT=image/jpeg&WIDTH=1440&HEIGHT=1080"
    im=Image.open(io.BytesIO(urllib.request.urlopen(u,timeout=90).read())).convert('RGB')
    im.save(S+f'orbit/{d}.webp',quality=68,method=6);im.resize((480,360),Image.LANCZOS).save(S+f'orbit/{d}-s.webp',quality=66,method=6);print(d,flush=True)
