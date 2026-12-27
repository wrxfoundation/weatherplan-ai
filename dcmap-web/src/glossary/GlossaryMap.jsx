import { useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { GLOSSARY, GLOSSARY_CATEGORIES } from '../content/glossary.js'
import { PROCESS_NODES } from '../content/processOntology.js'
import { useMapLang } from '../i18n/mapLang.js'

/* 용어·절차·법령 온톨로지 맵 — korea100 '제도 은하' 문법의 경량 번안(정적 SVG, 의존성 0).
 * 3층: 용어(입자·성좌) ↔ 법령(중앙 다이아) ↔ 절차(하단 P01–P15 스트립).
 * 간선은 정의문/근거문이 실제로 그 법령을 언급할 때만 자동 추출(창작 없음·정직).
 * 공간감: 별배경 + 성좌 글로우 + 깊이(z)별 크기·광도 + 마우스 패럴랙스 + 원근 틸트(모션축소 시 비활성). */

const LAW_DEFS = [
  { id: 'yakgwan', label: '한전 기본공급약관 §23', labelEn: 'KEPCO Basic Supply Provisions §23', re: /약관|기본공급|제23조/, url: 'https://cyber.kepco.co.kr/ckepco/front/jsp/CY/D/C/CYDCHP00201.jsp' },
  { id: 'psia', label: '전력계통영향평가\n(분산에너지법·고시 2026-284)', labelEn: 'Power System Impact Assessment\n(Distributed Energy Act · Notice 2026-284)', re: /계통영향평가|분산에너지|2025-139|2026-284/, url: 'https://www.law.go.kr/법령/분산에너지활성화특별법' },
  { id: 'aidc', label: 'AIDC 특별법', labelEn: 'AIDC Special Act', re: /AIDC/ },
  { id: 'env', label: '환경영향평가법', labelEn: 'Environmental Impact Assessment Act', re: /환경영향평가법|환경영향평가\s*대상/, url: 'https://www.law.go.kr/법령/환경영향평가법' },
  { id: 'kukto', label: '국토계획법(용도지역)', labelEn: 'National Land Planning Act (Use Districts)', re: /국토계획법|용도지역/, url: 'https://www.law.go.kr/법령/국토의계획및이용에관한법률' },
  { id: 'building', label: '건축법', labelEn: 'Building Act', re: /건축법|건축허가|사용승인/, url: 'https://www.law.go.kr/법령/건축법' },
]

const CAT_COLOR = { power: '#35d5ee', dc: '#a78bfa', cooling: '#34d399' }
const W = 1000
const H = 730
const CAT_POS = { power: { x: 265, y: 310 }, dc: { x: 800, y: 165 }, cooling: { x: 795, y: 480 } }
const LAW_CENTER = { x: 560, y: 310 }
// 결정적 의사난수 — 깊이(z)·별 배치용(렌더마다 동일)
const prand = (i, salt = 0) => (((i + 1) * 137.508 + salt * 61.803) % 100) / 100

function layout() {
  const terms = []
  for (const c of GLOSSARY_CATEGORIES) {
    const items = GLOSSARY.filter((g) => g.category === c.key)
    const cx = CAT_POS[c.key]?.x ?? W / 2
    const cy = CAT_POS[c.key]?.y ?? H / 2
    const rings = items.length > 14 ? [Math.ceil(items.length / 2), Math.floor(items.length / 2)] : [items.length]
    let idx = 0
    rings.forEach((n, ri) => {
      const r = rings.length > 1 ? 106 + ri * 78 : 90
      for (let i = 0; i < n; i++, idx++) {
        const g = items[idx]
        if (!g) break
        const a = (2 * Math.PI * i) / n - Math.PI / 2 + (ri % 2 ? Math.PI / n : 0)
        terms.push({ ...g, x: cx + r * Math.cos(a), y: cy + r * Math.sin(a), color: CAT_COLOR[c.key], z: prand(terms.length, 3) })
      }
    })
  }
  const edges = []
  const lawsUsed = LAW_DEFS.filter((law) => {
    const t = terms.filter((x) => law.re.test(`${x.term} ${x.def}`))
    t.forEach((x) => edges.push({ from: x.id, to: law.id, kind: 'term' }))
    const p = PROCESS_NODES.filter((n) => law.re.test(n.basis))
    p.forEach((n) => edges.push({ from: n.id, to: law.id, kind: 'proc' }))
    return t.length > 0 || p.length > 0
  })
  const laws = lawsUsed.map((law, i) => ({
    ...law,
    x: LAW_CENTER.x + (i % 2 ? 36 : -36) * (i > 1 ? 1 : 0.4),
    y: LAW_CENTER.y + (i - (lawsUsed.length - 1) / 2) * 82,
  }))
  // 절차 스트립 — 하단 완만한 아치(P01→P15)
  const procs = PROCESS_NODES.map((n, i) => {
    const t = i / (PROCESS_NODES.length - 1)
    return { ...n, x: 150 + t * 700, y: 668 - Math.sin(t * Math.PI) * 26 }
  })
  return { terms, laws, edges, procs }
}

// 별 배경 — 결정적 90개(먼 층)
const STARS = Array.from({ length: 90 }, (_, i) => ({
  x: prand(i, 1) * W,
  y: prand(i, 7) * (H - 60),
  r: 0.5 + prand(i, 11) * 1.1,
  o: 0.1 + prand(i, 13) * 0.3,
  d: prand(i, 17) * 4,
}))
// 전경 더스트 — 가까운 별 소수(크고 밝게, 패럴랙스 이동량 최대 → 깊이 대비)
const DUST = Array.from({ length: 16 }, (_, i) => ({
  x: prand(i, 23) * W,
  y: prand(i, 29) * (H - 80),
  r: 1.1 + prand(i, 31) * 1.3,
  o: 0.28 + prand(i, 37) * 0.3,
  d: prand(i, 41) * 4,
}))

const MIN_K = 1
const MAX_K = 3

export default function GlossaryMap({ cat }) {
  const en = useMapLang() === 'en'
  // 라벨 헬퍼 — 노드 라벨은 임포트 데이터의 en/labelEn 필드 우선(KO fallback)
  const lawLabel = (l) => (en ? l.labelEn ?? l.label : l.label)
  const catLabel = (c) => (en ? c.labelEn ?? c.label : c.label)
  const termName = (t) => (en ? t.en ?? t.term : t.term)
  const { terms, laws, edges, procs } = useMemo(layout, [])
  const [sel, setSel] = useState(null) // {type:'term'|'law'|'proc', id}
  const backRef = useRef(null)
  const midRef = useRef(null)
  const foreRef = useRef(null)
  const wrapRef = useRef(null)
  const raf = useRef(0)

  // 줌·팬 — 확대 요청 대응. k(배율)·pan(뷰박스 단위 이동)은 최상위 <g>에만 적용.
  const [view, setView] = useState({ k: 1, x: 0, y: 0 })
  const drag = useRef(null) // {sx, sy, ox, oy, moved}
  const clampView = (v) => {
    // 확대 시 콘텐츠가 프레임 밖으로 다 나가지 않게 팬 한계
    const lim = ((v.k - 1) * W) / (2 * v.k)
    const limY = ((v.k - 1) * H) / (2 * v.k)
    return { k: v.k, x: Math.max(-lim, Math.min(lim, v.x)), y: Math.max(-limY, Math.min(limY, v.y)) }
  }
  const zoomBy = (f) => setView((v) => clampView({ ...v, k: Math.max(MIN_K, Math.min(MAX_K, v.k * f)) }))
  const resetView = () => setView({ k: 1, x: 0, y: 0 })

  const onPointerDown = (e) => {
    if (view.k <= 1) return
    drag.current = { sx: e.clientX, sy: e.clientY, ox: view.x, oy: view.y, moved: false }
    e.currentTarget.setPointerCapture?.(e.pointerId)
  }
  const onPointerMove = (e) => {
    if (drag.current) {
      const rect = wrapRef.current?.getBoundingClientRect()
      if (!rect) return
      const dx = ((e.clientX - drag.current.sx) * (W / rect.width)) / view.k
      const dy = ((e.clientY - drag.current.sy) * (H / rect.height)) / view.k
      if (Math.abs(e.clientX - drag.current.sx) + Math.abs(e.clientY - drag.current.sy) > 5) drag.current.moved = true
      setView((v) => clampView({ ...v, x: drag.current.ox + dx, y: drag.current.oy + dy }))
      return
    }
    onParallax(e)
  }
  const onPointerUp = () => {
    // 드래그 직후의 click은 toggle에서 moved 플래그로 무시
    if (drag.current) setTimeout(() => (drag.current = null), 0)
  }

  // 마우스 패럴랙스 — 깊이 층별 이동량 차등(공간감). 모션축소·터치는 비활성.
  const onParallax = (e) => {
    if (typeof window === 'undefined' || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
    if (e.pointerType && e.pointerType !== 'mouse') return
    const rect = wrapRef.current?.getBoundingClientRect()
    if (!rect) return
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2
    cancelAnimationFrame(raf.current)
    raf.current = requestAnimationFrame(() => {
      // 층별 이동량 차등(깊이 대비). v4 선명도: 소수점 scale 제거 — 텍스트 블러의 원인이라 translate만
      if (backRef.current) backRef.current.style.transform = `translate(${nx * -6}px, ${ny * -4}px)`
      if (midRef.current) midRef.current.style.transform = `translate(${nx * -15}px, ${ny * -10}px)`
      if (foreRef.current) foreRef.current.style.transform = `translate(${nx * -27}px, ${ny * -17}px)`
    })
  }
  const onLeave = () => {
    for (const r of [backRef, midRef, foreRef]) if (r.current) r.current.style.transform = ''
  }

  const selTerm = sel?.type === 'term' ? terms.find((t) => t.id === sel.id) : null
  const selLaw = sel?.type === 'law' ? laws.find((l) => l.id === sel.id) : null
  const selProc = sel?.type === 'proc' ? procs.find((p) => p.id === sel.id) : null
  const linkedLawIds = selTerm || selProc ? new Set(edges.filter((e) => e.from === (selTerm || selProc).id).map((e) => e.to)) : null
  const linkedFromIds = selLaw ? new Set(edges.filter((e) => e.to === selLaw.id).map((e) => e.from)) : null
  const lawTerms = selLaw ? terms.filter((t) => linkedFromIds.has(t.id)) : []
  const lawProcs = selLaw ? procs.filter((p) => linkedFromIds.has(p.id)) : []

  const dimCat = (c) => cat !== '전체' && c !== cat
  const edgeActive = (e) => ((selTerm || selProc) && e.from === (selTerm || selProc).id) || (selLaw && e.to === selLaw.id)
  const toggle = (type, id) => {
    if (drag.current?.moved) return // 팬 드래그 종료 시의 클릭은 선택으로 치지 않음
    setSel(sel?.id === id ? null : { type, id })
  }

  return (
    <div className={`gmap-wrap${view.k > 1 ? ' zoomed' : ''}`} ref={wrapRef} onMouseLeave={onLeave}>
      <div className="gmap-zoom-ui" role="group" aria-label={en ? 'Zoom ontology map' : '온톨로지 맵 확대'}>
        <button type="button" onClick={() => zoomBy(1.4)} aria-label={en ? 'Zoom in' : '확대'} disabled={view.k >= MAX_K}>+</button>
        <button type="button" onClick={() => zoomBy(1 / 1.4)} aria-label={en ? 'Zoom out' : '축소'} disabled={view.k <= MIN_K}>−</button>
        <button type="button" onClick={resetView} aria-label={en ? 'Reset zoom' : '원래 크기'} disabled={view.k === 1}>⟲</button>
      </div>
      <div className="gmap-tilt">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="gmap-svg"
          role="img"
          aria-label={en ? 'Term · process · law ontology map' : '용어·절차·법령 온톨로지 맵'}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
        >
          <g transform={`translate(${W / 2 + view.x * view.k} ${H / 2 + view.y * view.k}) scale(${view.k}) translate(${-W / 2} ${-H / 2})`}>
          <defs>
            {GLOSSARY_CATEGORIES.map((c) => (
              <radialGradient key={c.key} id={`gmap-glow-${c.key}`}>
                <stop offset="0%" stopColor={CAT_COLOR[c.key]} stopOpacity="0.16" />
                <stop offset="60%" stopColor={CAT_COLOR[c.key]} stopOpacity="0.05" />
                <stop offset="100%" stopColor={CAT_COLOR[c.key]} stopOpacity="0" />
              </radialGradient>
            ))}
            <radialGradient id="gmap-glow-law">
              <stop offset="0%" stopColor="#f5b544" stopOpacity="0.14" />
              <stop offset="100%" stopColor="#f5b544" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* 배경층 — 별 + 성좌 글로우(가장 먼 층) */}
          <g ref={backRef} className="gmap-layer">
            {STARS.map((s, i) => (
              <circle key={i} cx={s.x} cy={s.y} r={s.r} className="gmap-star" style={{ opacity: s.o, animationDelay: `${-s.d}s` }} />
            ))}
            {GLOSSARY_CATEGORIES.map((c) => (
              <circle key={c.key} cx={CAT_POS[c.key].x} cy={CAT_POS[c.key].y} r="185" fill={`url(#gmap-glow-${c.key})`} className={dimCat(c.key) ? 'dim' : ''} />
            ))}
            <circle cx={LAW_CENTER.x} cy={LAW_CENTER.y} r="150" fill="url(#gmap-glow-law)" />
          </g>

          {/* 중간층 — 간선 + 용어 성좌 */}
          <g ref={midRef} className="gmap-layer">
            {edges.map((e, i) => {
              const from = e.kind === 'term' ? terms.find((x) => x.id === e.from) : procs.find((x) => x.id === e.from)
              const l = laws.find((x) => x.id === e.to)
              if (!from || !l) return null
              const active = edgeActive(e)
              const dim = e.kind === 'term' && dimCat(from.category)
              return <line key={i} x1={from.x} y1={from.y} x2={l.x} y2={l.y} className={`gmap-edge${active ? ' on' : ''}${dim ? ' dim' : ''}`} />
            })}
            {GLOSSARY_CATEGORIES.map((c) => (
              <text key={c.key} x={CAT_POS[c.key].x} y={CAT_POS[c.key].y + 5} className={`gmap-cat${dimCat(c.key) ? ' dim' : ''}`} textAnchor="middle" style={{ fill: CAT_COLOR[c.key] }}>
                {catLabel(c)}
              </text>
            ))}
            {terms.map((t) => {
              const on = selTerm?.id === t.id || (linkedFromIds && linkedFromIds.has(t.id))
              const dim = dimCat(t.category)
              const name = termName(t)
              const short = name.length > 12 ? `${name.slice(0, 11)}…` : name
              const r = (on ? 6.5 : 4.2) * (0.85 + t.z * 0.5) // 깊이별 크기 — 공간감
              return (
                <g key={t.id} className={`gmap-term${on ? ' on' : ''}${dim ? ' dim' : ''}`} onClick={() => toggle('term', t.id)} role="button" tabIndex={0}
                   onKeyDown={(e) => e.key === 'Enter' && toggle('term', t.id)}>
                  <circle cx={t.x} cy={t.y} r="15" className="gmap-hit" />
                  <circle cx={t.x} cy={t.y} r={r * 2.2} style={{ fill: t.color, opacity: 0.12 + t.z * 0.14 }} />
                  <circle cx={t.x} cy={t.y} r={r} style={{ fill: t.color, opacity: 0.82 + t.z * 0.18 }} />
                  {/* 라벨 하한 상향(0.66→0.85) — "글씨가 잘 안 보임" 피드백. 깊이 차등은 유지하되 가독 우선 */}
                  <text x={t.x} y={t.y + 17} textAnchor="middle" className="gmap-term-label" style={{ opacity: 0.85 + t.z * 0.15 }}>
                    {short}
                  </text>
                </g>
              )
            })}
          </g>

          {/* 전경층 — 법령 다이아 + 절차 스트립(가장 가까운 층) */}
          <g ref={foreRef} className="gmap-layer">
            {laws.map((l) => {
              const on = selLaw?.id === l.id || (linkedLawIds && linkedLawIds.has(l.id))
              return (
                <g key={l.id} className={`gmap-law${on ? ' on' : ''}`} onClick={() => toggle('law', l.id)} role="button" tabIndex={0}
                   onKeyDown={(e) => e.key === 'Enter' && toggle('law', l.id)}>
                  <circle cx={l.x} cy={l.y} r="18" className="gmap-hit" />
                  <rect x={l.x - 10} y={l.y - 10} width="20" height="20" transform={`rotate(45 ${l.x} ${l.y})`} rx="3.5" />
                  {lawLabel(l).split('\n').map((ln, i) => (
                    <text key={i} x={l.x} y={l.y + 26 + i * 13} textAnchor="middle" className="gmap-law-label">
                      {ln}
                    </text>
                  ))}
                </g>
              )
            })}
            {/* 절차 P01–P15 — 하단 아치 스트립 */}
            <text x={W / 2} y={612} textAnchor="middle" className="gmap-proc-cap">{en ? 'Build process P01–P15 (roadmap)' : '구축 절차 P01–P15 (로드맵)'}</text>
            {procs.map((p, i) => {
              const on = selProc?.id === p.id || (linkedFromIds && linkedFromIds.has(p.id))
              const hasEdge = edges.some((e) => e.from === p.id)
              return (
                <g key={p.id} className={`gmap-proc${on ? ' on' : ''}${hasEdge ? '' : ' quiet'}`} onClick={() => toggle('proc', p.id)} role="button" tabIndex={0}
                   onKeyDown={(e) => e.key === 'Enter' && toggle('proc', p.id)}>
                  <circle cx={p.x} cy={p.y} r="14" className="gmap-hit" />
                  <rect x={p.x - 7} y={p.y - 7} width="14" height="14" rx="4" />
                  <text x={p.x} y={p.y + (i % 2 ? 22 : -13)} textAnchor="middle" className="gmap-proc-label">
                    {p.id}
                  </text>
                </g>
              )
            })}
            {/* 전경 더스트 — 가장 가까운 별(패럴랙스 최대 이동층에 실려 깊이 대비 강화) */}
            {DUST.map((s, i) => (
              <circle key={`d${i}`} cx={s.x} cy={s.y} r={s.r} className="gmap-star near" style={{ opacity: s.o, animationDelay: `${-s.d}s` }} />
            ))}
          </g>
          </g>
        </svg>
      </div>

      {selTerm && (
        <div className="gmap-card" role="region" aria-label={en ? 'Term detail' : '용어 상세'}>
          <div className="gmap-card-head">
            <b>{en ? termName(selTerm) : selTerm.term}</b>
            {en ? <span className="glossary-en">{selTerm.term}</span> : selTerm.en && <span className="glossary-en">{selTerm.en}</span>}
            <button type="button" className="gmap-x" onClick={() => setSel(null)} aria-label={en ? 'Close' : '닫기'}>✕</button>
          </div>
          <p>{en ? (selTerm.defEn ?? selTerm.def) : selTerm.def}</p>
          {linkedLawIds?.size > 0 && (
            <div className="gmap-links">
              {en ? 'Basis · links:' : '근거·연결:'}{' '}
              {laws.filter((l) => linkedLawIds.has(l.id)).map((l, i) => (
                <span key={l.id}>
                  {i > 0 && ' · '}
                  {l.url ? <a href={l.url} target="_blank" rel="noreferrer">{lawLabel(l).replace('\n', ' ')} ↗</a> : lawLabel(l).replace('\n', ' ')}
                </span>
              ))}
            </div>
          )}
        </div>
      )}
      {selLaw && (
        <div className="gmap-card" role="region" aria-label={en ? 'Law detail' : '법령 상세'}>
          <div className="gmap-card-head">
            <b>{lawLabel(selLaw).replace('\n', ' ')}</b>
            {selLaw.url && <a className="gmap-law-link" href={selLaw.url} target="_blank" rel="noreferrer">{en ? 'Source ↗' : '원문 ↗'}</a>}
            <button type="button" className="gmap-x" onClick={() => setSel(null)} aria-label={en ? 'Close' : '닫기'}>✕</button>
          </div>
          <div className="gmap-links">
            {lawTerms.length > 0 && <>{en ? `${lawTerms.length} cited terms: ` : `인용 용어 ${lawTerms.length}개: `}{lawTerms.map((t) => termName(t)).join(' · ')}<br /></>}
            {lawProcs.length > 0 && <>{en ? 'Related processes: ' : '관련 절차: '}{lawProcs.map((p) => `${p.id} ${p.title}`).join(' · ')}</>}
          </div>
        </div>
      )}
      {selProc && (
        <div className="gmap-card" role="region" aria-label={en ? 'Process detail' : '절차 상세'}>
          <div className="gmap-card-head">
            <b>{selProc.id} · {selProc.title}</b>
            <Link className="gmap-law-link" to="/roadmap?view=frame">{en ? 'Process frame ↗' : '프로세스 프레임 ↗'}</Link>
            <button type="button" className="gmap-x" onClick={() => setSel(null)} aria-label={en ? 'Close' : '닫기'}>✕</button>
          </div>
          <div className="gmap-links">{en ? 'Public basis: ' : '공개 근거: '}{selProc.basis}</div>
        </div>
      )}
      {!sel && <p className="gmap-hint">{en ? 'Click a particle (term) · diamond (law) · square (process P01–P15) to see its definition and links — edges show only the laws the source text actually cites.' : '입자(용어) · 다이아(법령) · 사각(절차 P01–P15)를 클릭하면 정의와 연결이 표시됩니다 — 간선은 원문이 실제 인용한 법령만.'}</p>}
    </div>
  )
}
