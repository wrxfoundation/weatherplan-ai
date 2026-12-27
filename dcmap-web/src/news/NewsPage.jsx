import { useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import TopBar from '../TopBar.jsx'
import { useMapLang } from '../i18n/mapLang.js'
import { facilityName } from '../i18n/places.js'
import { FACILITIES, slugOf } from '../data/facilities.js'
import { NEWS, NEWS_CATS, NEWS_ASOF } from '../data/newsFeed.js'

const BY_ID = new Map(FACILITIES.map((f) => [f.id, f]))
const TO_LABEL = {
  '/psia': { ko: '점수 계산기', en: 'Score calculator' },
  '/roadmap': { ko: '제도 트래커', en: 'Policy tracker' },
  '/insights/psia-exemption-2027': { ko: '면제 기준 해설', en: 'Exemption explained' },
}

/* 뉴스·정책 피드 — 원문 링크 + 우리 시설·계산기로 가는 연결. 필터는 ?cat= 으로 공유된다. */
export default function NewsPage() {
  const en = useMapLang() === 'en'
  const [sp, setSp] = useSearchParams()
  const cat = NEWS_CATS[sp.get('cat')] ? sp.get('cat') : ''
  const rows = NEWS.filter((n) => !cat || n.cat === cat)
  const months = [...new Set(rows.map((n) => n.date.slice(0, 7)))]

  useEffect(() => {
    document.title = en ? 'News & policy | AI InfraMap' : '데이터센터 뉴스·정책 | AI InfraMap'
  }, [en])

  return (
    <>
      <TopBar />
      <main className="page news-page">
        <h1>{en ? 'Datacenter news and policy' : '데이터센터 뉴스·정책'}</h1>
        <p className="sub">
          {en
            ? 'Construction, investment and rule changes in Korea, each checked against the original article. Headlines are our own summaries.'
            : '국내 데이터센터의 착공과 투자, 제도 변화를 원문으로 확인해 모았습니다. 제목은 원문을 요약한 문장입니다.'}
        </p>
        <div className="news-filter" role="group" aria-label={en ? 'Category' : '분류'}>
          {[['', en ? 'All' : '전체', NEWS.length], ...Object.entries(NEWS_CATS).map(([k, v]) => [k, en ? v.en : v.ko, NEWS.filter((n) => n.cat === k).length])].map(([k, label, n]) => (
            <button key={k || 'all'} type="button" className={`chip${cat === k ? ' on' : ''}`} aria-pressed={cat === k} onClick={() => setSp(k ? { cat: k } : {}, { replace: true })}>
              {label} <span>{n}</span>
            </button>
          ))}
        </div>
        {months.map((m) => (
          <section key={m} className="news-month">
            <h2>{en ? new Date(`${m}-01T00:00:00Z`).toLocaleDateString('en', { month: 'long', year: 'numeric', timeZone: 'UTC' }) : `${m.slice(0, 4)}년 ${Number(m.slice(5))}월`}</h2>
            <ul>
              {rows.filter((n) => n.date.startsWith(m)).map((n) => {
                const f = n.fac ? BY_ID.get(n.fac) : null
                const to = n.to ? TO_LABEL[n.to] : null
                return (
                  <li key={n.url}>
                    <time dateTime={n.date}>{n.date.slice(5).replace('-', '.')}</time>
                    <div>
                      <a className="news-title" href={n.url} target="_blank" rel="noreferrer">{en ? n.en : n.ko}</a>
                      <p>
                        <span className={`news-cat cat-${n.cat}`}>{en ? NEWS_CATS[n.cat].en : NEWS_CATS[n.cat].ko}</span>
                        <span>{en ? n.srcEn : n.src}</span>
                        {f && <Link to={`/dc/${slugOf(f)}`}>{facilityName(f, en)} →</Link>}
                        {to && <Link to={n.to}>{en ? to.en : to.ko} →</Link>}
                      </p>
                    </div>
                  </li>
                )
              })}
            </ul>
          </section>
        ))}
        <p className="footer-note">
          {en ? `Last checked ${NEWS_ASOF}. Added by hand, so recent items may be missing.` : `${NEWS_ASOF} 확인 기준입니다. 사람이 직접 추가하므로 최근 소식이 빠져 있을 수 있습니다.`}{' '}
          <Link to="/roadmap">{en ? 'Policy tracker →' : '제도 트래커 →'}</Link>
        </p>
      </main>
    </>
  )
}
