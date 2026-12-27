import { Link } from 'react-router-dom'
import { useMapLang } from '../i18n/mapLang.js'

/* 제도 트래커 — AIDC 특별법 하위법령·전력계통영향평가 고시의 진행 단계 추적.
 * 정직성: 확정(done)은 공개 보도·공포 사실만, 예상(wait/future)은 '예상·미정'을 명시.
 * 각 단계에 출처 링크. 수치를 지어내지 않고, 미정 항목은 미정이라고 쓴다.
 * i18n: KO 원본 유지 + *En 병기(EN 시 사용). 출처명(고유명사)은 원문 유지, 접두사만 번역. */

const TRACKS = [
  {
    key: 'aidc',
    title: 'AIDC 특별법 — 하위법령(시행령) 트랙',
    titleEn: 'AIDC Special Act — subordinate legislation (enforcement decree) track',
    sub: '인허가 원스톱(통합창구)·타임아웃제 · 비수도권 전력계통영향평가 면제 · 특구 지정',
    subEn: 'One-stop permitting (integrated window) · timeout rule · non-capital-region grid impact assessment exemption · special-zone designation',
    impact: 'GPU 계산기의 면제 시나리오와 부지 패널은 시행령안 값(50MW)을 쓰고 있습니다. 확정되면 그 값으로 바꿉니다.',
    impactEn: 'The GPU calculator’s exemption scenario and the site panel use the draft figure (50MW). We switch to the final figure once the decree is adopted.',
    steps: [
      {
        date: '2026.05',
        label: '국회 본회의 통과',
        labelEn: 'Passed the National Assembly plenary',
        state: 'done',
        src: { name: 'YTN 26.5.9', url: 'https://www.ytn.co.kr/_ln/0105_202605090434415599' },
      },
      {
        date: '2026.06.09',
        label: '공포 — 시행일 확정(공포 후 9개월)',
        labelEn: 'Promulgated — effective date set (9 months after promulgation)',
        state: 'done',
        src: { name: '부산일보', url: 'https://www.busan.com/view/busan/view.php?code=2026050718375921000' },
      },
      {
        date: '2026.06.18',
        label: '과기정통부 하위법령 연구반 킥오프 — 인허가 일괄처리·전력 특례 구체화 착수',
        labelEn: 'MSIT subordinate-legislation study group kickoff — begins detailing batch permitting and power special provisions',
        state: 'done',
        src: { name: '머니투데이 26.6.18', url: 'https://www.mt.co.kr/tech/2026/06/18/2026061810061765879' },
      },
      {
        date: '2026.11.20',
        label: '시행령안 입법예고 — 비수도권 계약전력 50MW 이하 전력계통영향평가 면제',
        labelEn: 'Draft enforcement decree published — non-capital AIDCs of 50MW or less exempt from the PSIA',
        state: 'done',
        note: '확장·전환은 총 계약전력 기준. AIDC 특구 안에서는 규모와 무관하게 비기술적 평가를 면제할 계획(고시 개정 필요).',
        noteEn: 'Expansions and conversions count total contract power. Inside AIDC zones the non-technical part would be waived regardless of size (needs a change to the notice).',
        src: { name: '기후에너지환경부 26.11.20', url: 'https://eiec.kdi.re.kr/policy/materialView.do?num=289842' },
      },
      {
        date: '2026.12.30',
        label: '의견수렴 종료 → 시행령 확정 — 업계는 면제 상한 100MW를 요구',
        labelEn: 'Comment period ends → decree finalised — industry is asking for a 100MW cap',
        state: 'wait',
        note: '확정 전까지 50MW는 초안 값입니다. 확정되면 계산기 기본값을 바꿉니다.',
        noteEn: 'Until then 50MW is a draft figure. We change the calculator default once it is final.',
      },
      {
        date: '2027.03.10',
        label: '법 시행 — 통합창구 · 비수도권 면제 시작',
        labelEn: 'Act takes effect — integrated window · non-capital exemption begins',
        state: 'future',
      },
    ],
  },
  {
    key: 'psia',
    title: '전력계통영향평가 — 법정 고시 트랙',
    titleEn: 'Power grid impact assessment — statutory notification track',
    sub: '시범운영 종료 → 고시 시행(2026.11.16) → 세부 매뉴얼 · 종합정보지원시스템',
    subEn: 'Pilot ended → notice in force (16 Nov 2026) → detailed manual · integrated information system',
    impact: '고시 배점표로 계산하는 점수 계산기(/psia)와 부지 패널에 반영했습니다. 매뉴얼이 나오면 남은 해석을 맞춥니다.',
    impactEn: 'Reflected in the score calculator (/psia) and the site panel, which use the official tables. We align the remaining interpretation once the manual is out.',
    steps: [
      {
        date: '2025.08–2026.03',
        label: '시범운영 심사 — 본심사 통과 수도권 10/24건 vs 비수도권 26/29건(89.7%)',
        labelEn: 'Pilot review — main-review passes: capital region 10/24 vs non-capital 26/29 (89.7%)',
        state: 'done',
        src: { name: '머니투데이 26.5.23 (기후부 자료)', url: 'https://www.mt.co.kr/tech/2026/05/23/2026052210211399740' },
      },
      {
        date: '2026.05',
        label: '기후에너지환경부 “빠르면 7–8월, 늦어도 연내 제정” 방침',
        labelEn: "Ministry of Climate, Energy and Environment policy: enactment 'as early as Jul–Aug, by year-end at the latest'",
        state: 'done',
        src: { name: '머니투데이 26.5.20', url: 'https://www.mt.co.kr/tech/2026/05/20/2026051922044934385' },
      },
      {
        date: '2026.06.09–06.29',
        label: '「전력계통영향평가 제도 운영에 관한 규정」 제정안 행정예고 · 의견수렴',
        labelEn: "Administrative notice and public comment on the draft 'Regulation on Operation of the Power Grid Impact Assessment System'",
        state: 'done',
        note: '보도 검색 결과 기반 — 원문(행정예고문) 직접 확인 권장',
        noteEn: 'Based on news-search results — directly verifying the original administrative notice is recommended',
        src: { name: '에너지데일리', url: 'https://www.energydaily.co.kr/news/articleView.html?idxno=200250' },
      },
      {
        date: '2026.11.16',
        label: '고시 제2026-284호 시행 — 기술 55점 + 비기술 45점, 데이터센터 통과선 수도권 75 · 비수도권 70',
        labelEn: 'Notice No. 2026-284 in force — 55 technical + 45 non-technical points, datacenter pass line 75 capital / 70 elsewhere',
        state: 'done',
        note: '시행 전에 받은 통보서·기술검토는 이날부터 1년 유효. 결과를 받지 못한 신청 건은 새 배점표 적용.',
        noteEn: 'Results issued earlier are valid for one year from this date. Pending applications are scored under the new tables.',
        src: { name: '고시 원문 (KDI 경제정보센터)', url: 'https://eiec.kdi.re.kr/policy/materialView.do?num=289572' },
      },
      {
        date: '2026년 내 (예고)',
        dateEn: 'By end-2026 (announced)',
        label: '세부 업무 매뉴얼 — 자립도·재정자립도 등 적용 기준 구체화',
        labelEn: 'Detailed manual — how self-sufficiency, fiscal self-reliance and other inputs are applied',
        state: 'wait',
      },
      {
        date: '2027년 초 (예고)',
        dateEn: 'Early 2027 (announced)',
        label: '종합정보지원시스템 개설 — 계통 여유 정보의 공식 창구가 될 가능성',
        labelEn: 'Integrated information system launch — may become the official channel for grid-headroom information',
        state: 'future',
      },
    ],
  },
  {
    key: 'egov',
    title: '전기국가 비전 — 전력망·계통 정보 공개 트랙',
    titleEn: 'Electricity Nation Vision — power grid / system information disclosure track',
    sub: 'AI·반도체 전력 적기공급 · 2030 재생 100GW · 345kV 변전소 정보 공개 · 비수도권 AIDC 계통영향평가 신속처리',
    subEn: 'Timely power supply for AI/semiconductors · 100GW renewables by 2030 · 345kV substation information disclosure · fast-track grid impact assessment for non-capital-region AIDCs',
    impact:
      '정부가 345kV 변전소 정보를 공개하면 지금 "공개 대기"로 비워둔 변전소 여유 레이어에 즉시 반영합니다. 비수도권 신속처리·지역별 요금제는 스코어카드 지역 리스크 배점의 근거가 됩니다.',
    impactEn:
      "When the government discloses 345kV substation information, we immediately populate the substation-headroom layer currently left as 'awaiting disclosure.' Non-capital fast-tracking and regional pricing become the basis for the scorecard's regional-risk scoring.",
    steps: [
      {
        date: '2026.06.29',
        label: '「AI 시대를 선도하는 전기국가 비전」 발표 — 대도약 3대 메가프로젝트 국민보고회',
        labelEn: "'Electricity Nation Vision leading the AI era' announced — public briefing on the three great-leap mega-projects",
        state: 'done',
        note: '전기 생산→운송→저장(ESS)→활용 전주기를 국가경쟁력으로. 출처: 산업통상부 보도자료·데일리안 26.6.29.',
        noteEn: 'Making the full cycle of electricity production→transmission→storage(ESS)→use a source of national competitiveness. Source: Ministry of Trade, Industry and Energy press release · Dailian 26.6.29.',
      },
      {
        date: '2026.06.29',
        label: 'AI 데이터센터 1단계 8.4GW(SK 5·GS 2.4·네이버 1) → 2단계 포함 총 18.4GW 구축계획 · 약 550조원 투자',
        labelEn: 'AI data center phase 1 8.4GW (SK 5 · GS 2.4 · Naver 1) → 18.4GW total including phase 2 · ~KRW 550tn investment',
        state: 'done',
        note: 'SK는 1단계 5GW를 2035년까지 15GW로 확장. 우리 시드의 "개별 공개 전력 합계"(현재 약 3GW)는 이 국가계획 대비 개별·공개분임을 소개 히어로에 명시.',
        noteEn: "SK will expand its phase-1 5GW to 15GW by 2035. Our seed's 'sum of individually disclosed power' (currently ~3GW) is noted in the intro hero as the individual, disclosed portion relative to this national plan.",
      },
      {
        date: '2026.06.29',
        label: '345kV 변전소 정보 공개 + 비수도권 AIDC 전력계통영향평가 사전협의·신속처리 방침',
        labelEn: 'Policy of 345kV substation information disclosure + pre-consultation and fast-tracking for non-capital-region AIDC grid impact assessment',
        state: 'done',
        note: '우리 서비스가 "공개 대기"로 남겨둔 345kV 여유 정보의 공식 공개 트리거 — 공개 즉시 변전소 레이어에 반영 예정.',
        noteEn: "The official disclosure trigger for the 345kV headroom information our service left as 'awaiting disclosure' — to be reflected in the substation layer as soon as it is released.",
      },
      {
        date: '2027.04.01',
        label: '산업용 지역요금제 시행 — 11개 지역, kWh당 최대 17.4원 인하(평균 181.9 → 172.9원)',
        labelEn: 'Regional industrial tariff takes effect — 11 regions, up to ₩17.4/kWh lower (average ₩181.9 → ₩172.9)',
        state: 'future',
        note: '산업용(갑)·(을)만 해당하고 제주는 제외. 데이터센터에 적용되는지는 계약종별에 달려 있어 계산기 단가에는 아직 넣지 않았습니다.',
        noteEn: 'Applies only to industrial contracts and excludes Jeju. Whether a datacenter qualifies depends on its contract type, so the calculator’s unit price does not use it yet.',
        src: { name: '기후에너지환경부 26.12.22', url: 'https://eiec.kdi.re.kr/policy/materialView.do?num=291851' },
      },
      {
        date: '2030',
        label: '재생에너지 100GW 조기 구축 · 송전망·변전소 선제 확충 · RE100 전력거래 플랫폼·VPP·DSO 육성',
        labelEn: 'Early build-out of 100GW renewables · preemptive expansion of transmission and substations · fostering RE100 power-trading platform, VPP, and DSO',
        state: 'future',
      },
    ],
  },
  {
    key: 'permit-env',
    title: '인허가·환경 관문 트랙 — 건축위 심의·환경평가',
    titleEn: 'Permitting & environment gates — building-committee review · environmental assessment',
    sub: 'DC 방송통신시설 분류 → 환경평가·주민의견 없이 건축 가능(서울 88%). 건축위 심의 의무화·입지 가이드라인 도입 논의',
    subEn: 'DC classed as broadcasting/communications facility → buildable without EIA or resident input (88% of Seoul). Debate on mandatory building-committee review and siting guidelines',
    impact: '건축위 심의·입지 가이드라인이 도입되면 부지 패널 「외부 관문」 체크와 외부환경 관문 인사이트에 신설 관문으로 반영합니다.',
    impactEn: 'If a building-committee review and siting guidelines are introduced, we reflect them as new gates in the site panel’s “External gates” check and the external-gates brief.',
    steps: [
      {
        date: '현행',
        dateEn: 'Current',
        label: 'DC=방송통신시설 분류 — 환경영향평가·주민의견수렴 없이 건축 가능(서울 면적 88% 설치가능)',
        labelEn: 'DC classed as broadcasting/communications facility — buildable without EIA or resident consultation (88% of Seoul buildable)',
        state: 'done',
      },
      {
        date: '2026.04',
        label: '서울시의회 건의안 통과 — 건축위 심의 의무화·데이터센터 입지 가이드라인 촉구(국회·국토부 이송)',
        labelEn: 'Seoul Metropolitan Council resolution passed — urging mandatory building-committee review and DC siting guidelines (referred to the National Assembly and MOLIT)',
        state: 'done',
      },
      {
        date: '상시',
        dateEn: 'Ongoing',
        label: '에너지사용계획 협의(연 20GWh↑=사실상 모든 DC)·환경영향평가(규모·용도지역별)·통합환경허가 — 현행 법정 관문',
        labelEn: 'Energy-use plan consultation (≥20 GWh/yr = effectively every DC) · environmental impact assessment (by scale/zone) · integrated environmental permit — existing statutory gates',
        state: 'done',
        note: '계산기 「외부 변수」 카드가 20GWh 협의 대상 여부를 자동 판정.',
        noteEn: 'The calculator’s “External factors” card auto-determines whether the 20 GWh consultation applies.',
      },
      {
        date: '미정',
        dateEn: 'TBD',
        label: '건축법·도시계획 개정 검토 — 건축위 심의 의무화·입지 규제 신설 여부',
        labelEn: 'Review of Building Act / urban-planning amendments — whether to add mandatory building-committee review and siting restrictions',
        state: 'wait',
        note: '도입 시 지금의 ‘쉬운 인허가’가 조여진다 — 신설 관문을 외부 관문 체크에 반영 예정(현재는 데이터 대기).',
        noteEn: 'If adopted, today’s easy permitting tightens — we plan to reflect the new gate in the External-gates check (currently data-pending).',
      },
    ],
  },
]

const STATE_LABEL = { done: '확정', wait: '진행 중 · 대기', future: '예정' }
const STATE_LABEL_EN = { done: 'Confirmed', wait: 'In progress · pending', future: 'Planned' }

export default function PolicyTracker() {
  const en = useMapLang() === 'en'
  return (
    <div className="policy-tracker">
      <p className="chart-note" style={{ marginTop: 4 }}>
        {en
          ? 'Where the rules shaping datacenter siting stand. Confirmed facts and open items are listed separately, and the calculator and site panel are updated once something is final.'
          : '데이터센터 입지를 좌우하는 제도의 진행 상황입니다. 확정된 사실과 아직 정해지지 않은 항목을 나눠 적고, 확정되면 계산기와 부지 패널에 반영합니다.'}
      </p>
      {TRACKS.map((t) => (
        <section key={t.key} className="calc-card plc-track">
          <div className="plc-head">
            <h2>{en ? (t.titleEn ?? t.title) : t.title}</h2>
            <p className="plc-sub">{en ? (t.subEn ?? t.sub) : t.sub}</p>
          </div>
          <ol className="plc-steps">
            {t.steps.map((s, i) => (
              <li key={i} className={`plc-step st-${s.state}`}>
                <span className="plc-dot" aria-hidden="true" />
                <div className="plc-body">
                  <div className="plc-row1">
                    <b className="plc-date">{en ? (s.dateEn ?? s.date) : s.date}</b>
                    <span className={`badge plc-state st-${s.state}`}>{en ? STATE_LABEL_EN[s.state] : STATE_LABEL[s.state]}</span>
                  </div>
                  <div className="plc-label">{en ? (s.labelEn ?? s.label) : s.label}</div>
                  {s.note && <div className="plc-note">{en ? (s.noteEn ?? s.note) : s.note}</div>}
                  {s.src && (
                    <a className="plc-src" href={s.src.url} target="_blank" rel="noreferrer">
                      {en ? 'Source: ' : '출처: '}{s.src.name} ↗
                    </a>
                  )}
                </div>
              </li>
            ))}
          </ol>
          <p className="plc-impact">▶ {en ? (t.impactEn ?? t.impact) : t.impact}</p>
        </section>
      ))}
      <div className="plc-links">
        <Link className="btn" to="/calc">{en ? 'AIDC exemption scenario (calculator)' : 'AIDC 면제 시나리오 (계산기)'}</Link>
        <Link className="btn" to="/?site=36.5,127.8">{en ? 'Click a site → pass outlook' : '부지 클릭 → 통과 전망'}</Link>
        <Link className="btn" to="/dashboard">{en ? 'Dashboard (approval rate · main review)' : '대시보드 (승인율·본심사)'}</Link>
      </div>
      <p className="footer-note">
        {en
          ? 'This tracker is based on public reporting and promulgated facts; check the original statutes at the National Law Information Center. Undecided items (exemption caps, etc.) carry no estimates before confirmation. Last updated 2026-07-15.'
          : '본 트래커는 공개 보도·공포 사실 기준이며, 법령 원문은 국가법령정보센터에서 확인하세요. 미정 항목(면제 상한 등)은 확정 전 추정을 싣지 않습니다. 최종 갱신 2026-07-15.'}
      </p>
    </div>
  )
}
