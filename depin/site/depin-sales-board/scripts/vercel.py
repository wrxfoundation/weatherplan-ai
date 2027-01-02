"""DePIN 영업 현황판 — Vercel 배포 묶음(zip) 만들기(12/5).

국내판 묶음 장치(../kr-sales-board — api · lib · shim · scripts/build.js)를 그대로 쓰고, 화면만 이 판 public/index.html 로 바꿔 끼운다.
기록을 두는 Blob 이름 · 내보내기 파일 이름 · 비밀번호 화면 제목은 「depin-sales-board」로 바꾼다(국내판과 같은 Blob 저장소에 이어도 섞이지 않게).

쓰는 법:
  python3 -I scripts/vercel.py <만들 폴더> --export <db 내보낸 폴더> --deck <기업 덱 폴더> [--more <파일 폴더>] [--font <woff2>] [--open]
    <db 내보낸 폴더>  ArtifactData list(out_dir)로 받은 orgs/ · queue/ · log/ · files/ (문서 하나에 JSON 하나)
    <기업 덱 폴더>    depin/tools/enterprise-deck 로 만든 폴더 — variants/<회사>.pdf 이름은 기록의 deck.file,
                      variants/view/<회사>.json(viewdata.py), variants/board-assets.json(그림 파일 이름 → 현황판 그림 id), img/out/
    --more           이름 규칙(「실내 공기 데이터 제휴 제안 - ○○.pdf」) 밖의 소개서 — 업체별 전용 덱 등(12/5). 현황판 파일 id 이름
                     (<id>.pdf · <id>.json · 그림 <id>.jpg/png)으로 모아 둔 폴더. 기록의 deck.blob · deck.view 와 보기 자료가 부르는 그림을 여기서 찾는다
    --open           비밀번호 없이 열리는 묶음(국내판과 같음). 뒤에 Vercel 환경변수 ADMIN_PASSWORD 를 넣으면 그때부터 잠긴다.
결과: <만들 폴더>/depin-sales-board-vercel/ (풀어 둔 묶음) · <만들 폴더>/depin-sales-board-vercel.zip

저장소에 넣지 않는 것: 출발 기록(seed — 회사별 공개 창구 주소가 들어 있다) · 소개서 PDF · 묶음 zip. 이 스크립트는 저장소 밖 폴더에만 쓴다.
"""
import json, os, re, shutil, subprocess, sys, tempfile, zipfile

HERE = os.path.dirname(os.path.abspath(__file__))
BOARD = os.path.dirname(HERE)                       # depin-sales-board
KR = os.path.join(os.path.dirname(BOARD), 'kr-sales-board')
ID = re.compile(r'^[0-9a-f]{32}$')


def arg(name, default=''):
    a = sys.argv
    return a[a.index('--' + name) + 1] if '--' + name in a else default


def die(msg):
    print(msg, file=sys.stderr); sys.exit(2)


if len(sys.argv) < 2 or sys.argv[1].startswith('--'):
    die(__doc__)
OUT = os.path.abspath(sys.argv[1]); EXP = arg('export'); DECK = arg('deck'); MORE = arg('more')
if not EXP or not DECK:
    die('--export 와 --deck 이 필요하다')
if os.path.abspath(OUT).startswith(os.path.abspath(os.path.join(BOARD, '..', '..', '..'))):
    die('묶음은 저장소 밖에 만든다(출발 기록에 공개 창구 주소가 들어 있다)')
os.makedirs(OUT, exist_ok=True)


# 1) 출발 기록 — 컬렉션마다 {문서 id: 내용}
def coll(name):
    d = os.path.join(EXP, name); o = {}
    if os.path.isdir(d):
        for f in sorted(os.listdir(d)):
            if f.endswith('.json'):
                v = json.load(open(os.path.join(d, f), encoding='utf-8'))
                o[f[:-5]] = v.get('data', v) if isinstance(v, dict) and set(v) <= {'id', 'version', 'data'} else v
    return o
seed = {'v': 1, 'at': '', 'orgs': coll('orgs'), 'queue': coll('queue'), 'log': coll('log'), 'files': coll('files')}
if not seed['orgs']:
    die('orgs 가 비었다: ' + EXP)
seed_p = os.path.join(OUT, 'seed.json')
json.dump(seed, open(seed_p, 'w', encoding='utf-8'), ensure_ascii=False)

# 2) 파일 폴더 — 소개서 PDF(deck.blob) · 슬라이드 보기 자료(deck.view) · 자료가 부르는 그림
FILES = os.path.join(OUT, 'files'); shutil.rmtree(FILES, ignore_errors=True); os.makedirs(FILES)
V = os.path.join(DECK, 'variants')
assets = json.load(open(os.path.join(V, 'board-assets.json'), encoding='utf-8'))
img_of = {i: f for f, i in assets.items()}
miss = []


def by_id(i):   # --more 폴더에서 <id>.<확장자> 하나
    if not (MORE and ID.match(str(i or ''))):
        return ''
    fs = [f for f in os.listdir(MORE) if f.startswith(i + '.')]
    return os.path.join(MORE, fs[0]) if len(fs) == 1 else ''


def more_deck(oid, dk):   # 이름 규칙 밖 소개서 — PDF · 보기 자료 · 그림을 id 그대로 옮긴다
    for i in (dk.get('blob'), dk.get('view')):
        p = by_id(i)
        if not p:
            miss.append((oid, 'more ' + str(i))); return
        shutil.copyfile(p, os.path.join(FILES, os.path.basename(p)))
    for im in set(re.findall(r'/_blob/([0-9a-f]{32})', open(by_id(dk['view']), encoding='utf-8').read())):
        p = by_id(im) or (os.path.join(DECK, 'img', 'out', img_of[im]) if im in img_of else '')
        if p and os.path.exists(p):
            shutil.copyfile(p, os.path.join(FILES, im + os.path.splitext(p)[1]))
        else:
            miss.append((oid, 'img ' + im))

for oid, o in seed['orgs'].items():
    dk = o.get('deck') if isinstance(o, dict) else None
    if not isinstance(dk, dict):
        continue
    m = re.match(r'^실내 공기 데이터 제휴 제안 - (.+)\.pdf$', str(dk.get('file', '')))
    if not m:
        if MORE:
            more_deck(oid, dk)
        else:
            miss.append((oid, 'file 이름'))
        continue
    key = m.group(1)
    pdf = os.path.join(V, dk['file']); view = os.path.join(V, 'view', key + '.json')
    for i, src, ext in ((dk.get('blob'), pdf, 'pdf'), (dk.get('view'), view, 'json')):
        if ID.match(str(i or '')) and os.path.exists(src):
            shutil.copyfile(src, os.path.join(FILES, i + '.' + ext))
        else:
            miss.append((oid, ext))
    if os.path.exists(view):
        for im in set(re.findall(r'/_blob/([0-9a-f]{32})', open(view, encoding='utf-8').read())):
            f = img_of.get(im); p = os.path.join(DECK, 'img', 'out', f) if f else ''
            if p and os.path.exists(p):
                shutil.copyfile(p, os.path.join(FILES, im + os.path.splitext(f)[1]))
            else:
                miss.append((oid, 'img ' + im))
if miss:
    die('없는 파일: %s' % miss[:10])

# 3) 국내판 장치 사본 + 이 판 화면 · 이름 바꾸기
tmp = tempfile.mkdtemp(prefix='depin-vercel-'); kr = os.path.join(tmp, 'kr')
shutil.copytree(KR, kr, ignore=shutil.ignore_patterns('node_modules', 'files', 'fonts', 'seed.json', 'admin-pass.json', 'open.json', 'patch.json'))
shutil.copyfile(os.path.join(BOARD, 'public', 'index.html'), os.path.join(kr, 'public', 'index.html'))
shutil.copyfile(os.path.join(BOARD, 'VERCEL.md'), os.path.join(kr, 'README.md'))
REPL = {
    'lib/store.js': [("'kr-sales-board/", "'depin-sales-board/"), ('(kr-sales-board/backup-', '(depin-sales-board/backup-')],
    'lib/admin.js': [("'kr-sales-board-key|'", "'depin-sales-board-key|'")],
    'public/shim.js': [('국내 영업 현황판', 'DePIN 영업 현황판'), ('"국내 영업 현황"', '"DePIN 영업 현황"'), ('"kr-sales-board-"', '"depin-sales-board-"')],
    'package.json': [('"kr-sales-board"', '"depin-sales-board"'), ('국내 영업 현황판', 'DePIN 영업 현황판')],
}
for rel, pairs in REPL.items():
    p = os.path.join(kr, rel); s = open(p, encoding='utf-8').read()
    for a, b in pairs:
        if a not in s:
            die('바꿀 자리가 없다(국내판 코드가 바뀜): %s · %s' % (rel, a))
        s = s.replace(a, b)
    open(p, 'w', encoding='utf-8').write(s)

# 4) 국내판 build.js 로 묶고 zip
dst = os.path.join(OUT, 'depin-sales-board-vercel'); shutil.rmtree(dst, ignore_errors=True)
font = arg('font') or os.path.join(os.path.dirname(BOARD), 'distributor-console', 'fonts', 'PretendardVariable.woff2')
cmd = ['node', os.path.join(kr, 'scripts', 'build.js'), dst, '--seed', seed_p, '--files', FILES, '--font', font] + (['--open'] if '--open' in sys.argv else [])
r = subprocess.run(cmd, capture_output=True, text=True, env=dict(os.environ, ADMIN_PASSWORD=''))
print(r.stdout.strip()); print(r.stderr.strip(), file=sys.stderr)
if r.returncode:
    die('build.js 실패')
res = json.loads(r.stdout.strip().splitlines()[-1])
if res.get('missing_files'):
    die('묶음에 빠진 파일: %s' % res['missing_files'][:10])
zp = dst + '.zip'
if os.path.exists(zp):
    os.remove(zp)
with zipfile.ZipFile(zp, 'w', zipfile.ZIP_DEFLATED) as z:
    for root, _, fs in os.walk(dst):
        for f in fs:
            p = os.path.join(root, f); z.write(p, os.path.relpath(p, dst))
shutil.rmtree(tmp)
size = sum(os.path.getsize(os.path.join(r_, f)) for r_, _, fs in os.walk(dst) for f in fs)
print(json.dumps({'zip': zp, 'zip_mb': round(os.path.getsize(zp) / 1e6, 1), 'unzipped_mb': round(size / 1e6, 1),
                  'orgs': len(seed['orgs']), 'decks': sum(1 for o in seed['orgs'].values() if isinstance(o, dict) and o.get('deck'))}, ensure_ascii=False))
