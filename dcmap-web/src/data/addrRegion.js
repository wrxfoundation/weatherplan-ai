// 주소 문자열 → 시도(단형)·시군구. 특별자치도 신명칭, 법정 장형, 단형, 그리고 2026.7 출범한
// 전남광주통합특별시(자치구는 옛 광주, 시·군은 옛 전남)를 모두 받는다. 데이터셋은 종전 시도 단위라 거기에 맞춘다.
const SIDO_LONG = {
  서울특별시: '서울', 부산광역시: '부산', 대구광역시: '대구', 인천광역시: '인천', 광주광역시: '광주', 대전광역시: '대전', 울산광역시: '울산',
  세종특별자치시: '세종', 경기도: '경기', 강원특별자치도: '강원', 강원도: '강원', 충청북도: '충북', 충청남도: '충남',
  전북특별자치도: '전북', 전라북도: '전북', 전라남도: '전남', 경상북도: '경북', 경상남도: '경남', 제주특별자치도: '제주', 제주도: '제주',
}
const SHORT = ['서울', '부산', '대구', '인천', '광주', '대전', '울산', '세종', '경기', '강원', '충북', '충남', '전북', '전남', '경북', '경남', '제주']

export function parseRegion(addr) {
  const tokens = String(addr || '').trim().split(/\s+/).filter(Boolean)
  const head = tokens[0]
  if (!head) return { sido: null, sigungu: null }
  const sigungu = tokens.slice(1, 3).find((w) => /^[가-힣]+(시|군|구)$/.test(w)) ?? null
  if (/^전남광주/.test(head)) return { sido: sigungu && /구$/.test(sigungu) ? '광주' : '전남', sigungu }
  const sido = SIDO_LONG[head] ?? (SHORT.includes(head) ? head : null)
  return { sido, sigungu: sido === '세종' ? null : sigungu }
}
