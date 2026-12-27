import { SIDOS, TYPES } from '../data/facilities.js'
import { useMapLang, setMapLang } from '../i18n/mapLang.js'
import { sidoT } from '../i18n/places.js'

const STATUS_OPTIONS = [
  { key: 'operating', label: '운영' },
  { key: 'construction', label: '건설' },
  { key: 'planned', label: '계획' },
]

/* 맵 UI i18n Phase 1 — FilterBar 가시 라벨 KO/EN(자체완결). 툴팁(title)·데이터값(유형/시도)은 KO 유지. */
const T = {
  운영: 'Operating', 건설: 'Construction', 계획: 'Planned',
  '유형 전체': 'All types', '시도 전체': 'All regions',
  '용량 ≥': 'Cap ≥',
  '입지 전체': 'All', 수도권: 'Capital', 비수도권: 'Non-capital',
  표시: 'Show', 추천입지: 'Top sites', 라벨: 'Labels',
  전력: 'Power', 자원: 'Resource', 수요: 'Demand', 망: 'Network',
  변전소: 'Substations', 송전선: 'Lines', 발전소: 'Plants', 발전허가: 'Gen permits',
  여유용량: 'Headroom', 승인율: 'Approval', 재생: 'Renewable', 수원: 'Water', 일사량: 'Solar',
  반도체: 'Semiconductor', 산단: 'Ind. parks', 공공DC: 'Public DC', 공급예정: 'Pipeline', 통신망: 'Telecom',
  규제: 'Regulation', 배제구역: 'Exclusion zones', '데이터 대기': 'data pending',
  '유형 필터': 'Type filter', '시도 필터': 'Region filter',
  '최소 필요 용량(MW)': 'Min. required capacity (MW)', '지도 레이어': 'Map layers', 레이어: 'Layer',
}
// 시설 유형 표시 라벨(EN) — 필터 값(value)은 데이터값(KO) 유지, 표기만 번역
const TYPE_EN = { 'AI 특화': 'AI-specialized', 금융: 'Finance', 엔터프라이즈: 'Enterprise', 코로케이션: 'Colocation', 클라우드: 'Cloud' }

// 레이어 아이콘 — 라인(스트로크) 형태로 통일. currentColor 상속, 14px.
const ICON_PATHS = {
  label: <path d="M2.5 2.5h5l5 5-5 5-5-5v-5Z M5.2 5.2h.01" />,
  substation: <path d="M8 1.5 4.5 8H8l-1 4.5L11.5 6H8l0-4.5Z" />, // 번개(변전소 접속점)
  line: <path d="M2 13 5.5 4 9 13 12.5 4 M2 8.5h8" />, // 송전 철탑
  plant: <path d="M2 13V8l3.2 1.8V8l3.2 1.8V4h3.6v9Z M2 13h9.9" />, // 발전소
  renew: <path d="M8 4.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7 M8 1v2 M8 13v2 M1 8h2 M13 8h2" />, // 재생(태양)
  water: <path d="M8 1.5S3.5 6.5 3.5 9.8a4.5 4.5 0 0 0 9 0C12.5 6.5 8 1.5 8 1.5Z" />, // 수원(물방울)
  semi: <path d="M5 5h6v6H5z M6.5 2.5v2 M9.5 2.5v2 M6.5 11.5v2 M9.5 11.5v2 M2.5 6.5h2 M2.5 9.5h2 M11.5 6.5h2 M11.5 9.5h2" />, // 반도체(칩)
  permit: <path d="M3.5 2h5l3 3v9h-8Z M8.2 2v3h3 M5.5 8.5l1.3 1.3 2.4-2.6" />, // 허가(문서+체크)
  headroom: <path d="M2.5 12a5.5 5.5 0 0 1 11 0 M8 12l2.7-3" />, // 게이지(여유)
  complex: <path d="M2.5 13V6l4-2v3l4-2v8Z M2.5 13h9 M5 8v.01 M8.5 8v.01" />, // 산단
  telecom: <path d="M8 13V7 M4.2 4.2a5.4 5.4 0 0 1 7.6 0 M6 6a2.8 2.8 0 0 1 4 0" />, // 통신 안테나
  public: <path d="M2.5 13h11 M3.5 13V6.5l4.5-3 4.5 3V13 M6.5 13V9h3v4" />, // 공공 건물
  reco: <path d="M8 1.8l1.8 3.9 4.2.5-3.1 2.9.8 4.2L8 11.9 4.3 13.2l.8-4.2L2 6.1l4.2-.5Z" />, // 추천(별)
  exclude: <path d="M8 1.8a6.2 6.2 0 1 0 0 12.4 6.2 6.2 0 0 0 0-12.4Z M3.6 3.6l8.8 8.8" />, // 배제(금지 표지)
}
function Icon({ name }) {
  return (
    <svg className="chip-ico" viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {ICON_PATHS[name]}
    </svg>
  )
}

export default function FilterBar({
  statuses,
  onToggleStatus,
  type,
  onType,
  sido,
  onSido,
  minMw,
  onMinMw,
  zone,
  onZone,
  showLabels,
  onToggleLabels,
  showPlants,
  onTogglePlants,
  showSubs,
  onToggleSubs,
  showLines,
  onToggleLines,
  hasLines = false,
  showComplexes,
  onToggleComplexes,
  showNet,
  onToggleNet,
  showPipeline,
  onTogglePipeline,
  showRe,
  onToggleRe,
  showWater,
  onToggleWater,
  showSolar,
  onToggleSolar,
  showSemi,
  onToggleSemi,
  showReco,
  onToggleReco,
  showPublic,
  onTogglePublic,
  power = false,
  showGenPermits,
  onToggleGenPermits,
  showHeadroom,
  onToggleHeadroom,
  showApproval,
  onToggleApproval,
  showExclusions,
  onToggleExclusions,
  exclusionsHasData = false,
}) {
  const lang = useMapLang()
  const t = (ko) => (lang === 'en' ? T[ko] || ko : ko)
  // 레이어 토글을 의미 단위로 그루핑(방대해진 레이어 정돈): 표시·전력·자원·수요·망.
  // cond:false 인 항목(예: 송전선 데이터 없음)은 렌더 제외.
  const LAYER_GROUPS = [
    {
      label: '전력',
      chips: [
        { key: 'subs', icon: 'substation', text: '변전소', on: showSubs, toggle: onToggleSubs, title: '154kV+ 변전소 841개 — DC가 전기를 받는 접속점(OSM 좌표). 전압별 색: 154kV 하늘 / 345kV 보라 / 765kV 분홍' },
        { key: 'lines', icon: 'line', text: '송전선', on: showLines, toggle: onToggleLines, cond: hasLines, title: '송전선로 — OSM power=line, 전압별 색(OpenInfraMap 준거). 154kV+ 계통망' },
        { key: 'plants', icon: 'plant', text: '발전소', on: showPlants, toggle: onTogglePlants, title: '대형 발전단지(원전·석탄) 레이어 — 발전 인프라 근접성 맥락 (DC 전원 매칭 아님)' },
        { key: 'permit', icon: 'permit', text: '발전허가', on: showGenPermits, toggle: onToggleGenPermits, title: '2024년 이후 발전사업 허가 파이프라인 — 시도별 건수 버블(3MW 초과 허가대장). 전력 공급측 신호, 건수 기준' },
        { key: 'headroom', icon: 'headroom', text: '여유용량', on: showHeadroom, toggle: onToggleHeadroom, title: '계통 여유용량 — 시도별 한전 분산전원 여유(KEPCO env 연동 시 실데이터, 미연동 시 연동 대기)' },
        { key: 'approval', icon: 'permit', text: '승인율', on: showApproval, toggle: onToggleApproval, title: 'DC 공급 승인율 — 계통영향평가 1차 기술검토(한전 2026.3.27) 시도별 가능/불가 실측. 크기=신청량 · 색=승인율(초록 70%+/주황 45%+/빨강 미만)' },
      ],
    },
    {
      label: '자원',
      chips: [
        { key: 're', icon: 'renew', text: '재생', on: showRe, toggle: onToggleRe, title: '재생발전단지 — 대형 태양광·풍력(OSM). RE100/PPA 조달 맥락. 초록=풍력/노랑=태양광' },
        { key: 'solar', icon: 'renew', text: '일사량', on: showSolar, toggle: onToggleSolar, title: '태양광 자원 — 수평면 일사량 2001~2025 평균(NASA POWER, kWh/㎡/일). 한 칸이 약 90×110km인 권역 비교용' },
        { key: 'water', icon: 'water', text: '수원', on: showWater, toggle: onToggleWater, title: '주요 수원 — 한국수자원공사 다목적댐 20·용수댐 14. DC 냉각수 공급원 근접 맥락. 크기=총저수용량(좌표는 행정주소 근사)' },
      ],
    },
    {
      label: '수요',
      chips: [
        { key: 'semi', icon: 'semi', text: '반도체', on: showSemi, toggle: onToggleSemi, title: '반도체·AI 메가클러스터 — 용인 국가산단(9.3GW)·평택·이천·청주·광주전남(6.3GW·65만t/일). AI DC와 전력·용수를 두고 경쟁/공존하는 대수요처. 점선=예정. 출처: 3대 메가프로젝트 국민보고회' },
        { key: 'complex', icon: 'complex', text: '산단', on: showComplexes, toggle: onToggleComplexes, title: '전국 산업단지 511개 — 인센티브·전력/용수 기반시설 사전확보 입지(OSM 지정단지, 대표점 근사)' },
        { key: 'public', icon: 'public', text: '공공DC', on: showPublic, toggle: onTogglePublic, title: '행정·공공기관 데이터센터 61곳 — 행안부 공공데이터(연면적 500㎡+), 좌표는 시군구 중심점' },
        { key: 'pipeline', icon: 'complex', text: '공급예정', on: showPipeline, toggle: onTogglePipeline, title: '공급예정 민간 DC 26곳 — 삼일PwC(’26.3)·알스퀘어(’25.11) 교차 집계, IT용량 기준(부산 포함). 좌표는 시군구 근사(개별 부지 아님)' },
      ],
    },
    {
      label: '망',
      chips: [
        { key: 'net', icon: 'telecom', text: '통신망', on: showNet, toggle: onToggleNet, title: '통신망 — 백본 국사·IDC·해저케이블 육양국(OSM 공개 태깅 표본 + 시드). KT 국사가 과대표집된 표본이며, SKB·LGU+ 백본은 위치 미공개로 미표기(부재 아님)' },
      ],
    },
    {
      label: '규제',
      chips: [
        { key: 'exclusions', icon: 'exclude', text: '배제구역', on: showExclusions, toggle: onToggleExclusions, title: '배제구역 — 그린벨트·군사시설보호·공항 고도제한·상수원보호·문화재 공개 GIS 폴리곤. 법적 건축가능성 GO/NO-GO 오버레이(빨강=입지 불가/주황=조건부 제약). 배포측 GIS 데이터 확보 시 자동 활성, 미확보 시 데이터 대기(폴리곤 미표시 — 저촉 여부를 지어내지 않음)' },
      ],
    },
  ]
  return (
    <div className="filterbar">
      {/* 1줄: 상태 + 검색컨트롤 + 표시 (넘치면 가로 스크롤) */}
      <div className="fb-row">
      <div className="group">
        {STATUS_OPTIONS.map((s) => (
          <button
            key={s.key}
            type="button"
            className={`chip ${statuses.has(s.key) ? 'on' : ''}`}
            onClick={() => onToggleStatus(s.key)}
          >
            <span className={`dot ${s.key}`} />
            {t(s.label)}
          </button>
        ))}
      </div>

      <select value={type} onChange={(e) => onType(e.target.value)} aria-label={t('유형 필터')}>
        <option value="">{t('유형 전체')}</option>
        {TYPES.map((tp) => (
          <option key={tp} value={tp}>
            {lang === 'en' ? TYPE_EN[tp] ?? tp : tp}
          </option>
        ))}
      </select>

      <select value={sido} onChange={(e) => onSido(e.target.value)} aria-label={t('시도 필터')}>
        <option value="">{t('시도 전체')}</option>
        {SIDOS.map((s) => (
          <option key={s} value={s}>
            {sidoT(s, lang === 'en')}
          </option>
        ))}
      </select>

      {/* 세부 검색 조건 — 필요 용량·입지(관문 유리)를 검색조건으로 흡수 */}
      <label className="mw-input" title="공개 전력 이 값 이상인 시설만">
        {t('용량 ≥')}
        <input
          type="number"
          min="0"
          step="10"
          inputMode="numeric"
          placeholder="0"
          value={minMw ?? ''}
          onChange={(e) => onMinMw(e.target.value === '' ? null : Math.max(0, Number(e.target.value) || 0))}
          aria-label={t('최소 필요 용량(MW)')}
        />
        MW
      </label>
      {/* 입지: 전체 / 수도권 / 비수도권 */}
      <div className="group" title="데이터센터 계통영향평가 통과선: 수도권(서울·경기·인천) 75점, 비수도권 70점">
        <button type="button" className={`chip ${!zone ? 'on' : ''}`} onClick={() => onZone('')} aria-pressed={!zone}>
          {t('입지 전체')}
        </button>
        <button type="button" className={`chip ${zone === 'cap' ? 'on' : ''}`} onClick={() => onZone('cap')} aria-pressed={zone === 'cap'}>
          {t('수도권')}
        </button>
        <button type="button" className={`chip ${zone === 'non' ? 'on' : ''}`} onClick={() => onZone('non')} aria-pressed={zone === 'non'}>
          {t('비수도권')}
        </button>
      </div>

      {/* 표시·추천 — 데이터 레이어와 성격이 달라 윗줄(검색컨트롤 옆)로. 방대한 레이어 줄을 덜고 윗줄 여백을 채움 */}
      <div className="group" role="group" aria-label={t('표시')}>
        <span className="group-sublabel">{t('표시')}</span>
        <button
          type="button"
          className={`chip chip-reco ${showReco ? 'on' : ''}`}
          onClick={onToggleReco}
          aria-pressed={showReco}
          title="AI 추천 입지 TOP20 — 산업단지 후보를 정적 근거(변전소·공급여유·승인율·네트워크·자가발전)로 랭킹. 클릭 시 전체 분석"
        >
          <Icon name="reco" /> {t('추천입지')}
        </button>
        <button
          type="button"
          className={`chip ${showLabels ? 'on' : ''}`}
          onClick={onToggleLabels}
          aria-pressed={showLabels}
          title="맵 위 시설명·용량 라벨 켜기/끄기"
        >
          <Icon name="label" /> {t('라벨')}
        </button>
      </div>

      {/* 맵 UI 언어 토글(Phase 1: 필터 라벨) */}
      <div className="group fb-lang" role="group" aria-label="language">
        <button type="button" className={`chip ${lang === 'ko' ? 'on' : ''}`} onClick={() => setMapLang('ko')} aria-pressed={lang === 'ko'}>KO</button>
        <button type="button" className={`chip ${lang === 'en' ? 'on' : ''}`} onClick={() => setMapLang('en')} aria-pressed={lang === 'en'}>EN</button>
      </div>
      </div>

      {/* 2줄: 지도 레이어(전력·자원·수요·망) — 서브그룹별 독립 알약, 넘치면 이 줄만 가로 스크롤(2줄 유지) */}
      <div className="fb-row fb-row-layers" role="group" aria-label={t('지도 레이어')}>
        {LAYER_GROUPS.map((sg) => {
          const chips = sg.chips.filter((c) => c.cond !== false)
          if (!chips.length) return null
          return (
            <div className="group layer-pill" key={sg.label} role="group" aria-label={`${t('레이어')} ${t(sg.label)}`}>
              <span className="group-sublabel">{t(sg.label)}</span>
              {chips.map((c) => (
                <button
                  key={c.key}
                  type="button"
                  className={`chip ${c.cls ? `${c.cls} ` : ''}${c.on ? 'on' : ''}`}
                  onClick={c.toggle}
                  aria-pressed={c.on}
                  title={c.title}
                >
                  <Icon name={c.icon} /> {t(c.text)}
                </button>
              ))}
            </div>
          )
        })}
        {/* 정직성: 배제구역 오버레이 ON인데 공개 GIS 폴리곤 미확보 → 데이터 대기 배지(가짜 폴리곤 금지) */}
        {showExclusions && !exclusionsHasData && (
          <span
            className="badge verify"
            title={lang === 'en'
              ? 'Exclusion-zone overlay is on, but no public GIS polygons are bundled yet — nothing is drawn (no fabricated zones). Activates when the deployment provides the GIS data.'
              : '배제구역 오버레이가 켜졌지만 공개 GIS 폴리곤이 아직 없어 아무것도 그리지 않습니다(가짜 구역 금지). 배포측 GIS 데이터 확보 시 자동 활성.'}
          >
            {t('배제구역')} · {t('데이터 대기')}
          </span>
        )}
      </div>
    </div>
  )
}
