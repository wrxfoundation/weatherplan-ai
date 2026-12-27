import { Link } from 'react-router-dom'
import { useMapLang } from '../../i18n/mapLang.js'

/* 콘텐츠 등급 ①법령·고시 — 전력계통영향평가 고시(제2026-284호, 2026.11.16 시행)·AIDC 특별법 시행령안(2026.11.20 입법예고) 기반.
 * 2026.12 전면 개정: 시범운영 공고와 '상한 미정' 시점의 원고를 고시 시행 이후 내용으로 바꿈. */
export default function PsiaExemption() {
  const en = useMapLang() === 'en'
  return en ? (
    <>
      <p>
        Any project drawing <strong>10MW or more</strong> of contract power has to pass the Power System Impact
        Assessment (PSIA) before KEPCO can supply it. Since <strong>16 November 2026</strong> the assessment has had
        statutory scoring tables (MCEE Notice No. 2026-284). On <strong>10 March 2027</strong> the AIDC Special Act
        opens a way around it for some AI datacenters outside the capital region.
      </p>

      <h2>What the notice fixed</h2>
      <p>
        The score is 55 technical points plus 45 non-technical points, with bonuses and deductions on top. A datacenter
        passes at <strong>75 points in the capital region and 70 elsewhere</strong>. Whatever the score, a project fails
        if equipment would run at 100% or more in normal operation, or if voltage limits cannot be held.
      </p>
      <p>
        The capital region is at a disadvantage in more than the pass line. Points for regional support projects (6)
        and the bonus for offering land for grid works (5) are open only to non-capital sites. On 2025 statistics, the
        usage-density deduction (−5) also applies only to the capital region.
      </p>

      <h2>The ±15 points do not follow the capital-region line</h2>
      <p>
        The largest adjustment, demand dispersion, runs from −15 to +15. It is set by the municipality’s backwardness
        index, population density and fiscal self-reliance, not by whether it is in the capital region. A sparsely
        populated county in northern Gyeonggi can gain points while a dense non-capital city loses them. Two sites in
        the same province can differ by more than ten points.
      </p>

      <h2>The exemption: 50MW in the draft decree</h2>
      <p>
        The draft enforcement decree published on 20 November 2026 exempts non-capital AI datacenters of{' '}
        <strong>50MW or less</strong> of contract power. Expansions and conversions count the total contract power. The
        comment period runs to 30 December, industry has asked for 100MW, and <strong>the figure is not final</strong>.
        Inside a designated AIDC zone the government also plans to waive the non-technical part regardless of size,
        which needs a further change to the notice.
      </p>

      <h2>Three cases in practice</h2>
      <p>
        <strong>Capital region, 10MW or more.</strong> No exemption, and 75 points are needed. KEPCO’s technical items
        have to come out near their maximum. <strong>Non-capital, over 50MW.</strong> The assessment applies, with a
        pass line of 70 and more items to score on. <strong>Non-capital, 50MW or less.</strong> If the decree is adopted
        as drafted, the assessment falls away from 10 March 2027, so the timing of the permit application matters.
      </p>

      <h2>If you already hold a notice from the pilot</h2>
      <p>
        Result notices and technical reviews issued before the notice took effect are valid for one year counted from
        16 November 2026. If you had applied but not yet received a result, the new tables apply.
      </p>
      <p>
        You can score a site yourself in the <Link to="/psia">PSIA calculator</Link>. Leave blank what you don’t know;
        it shows a range rather than a guess.
      </p>
    </>
  ) : (
    <>
      <p>
        계약전력 <strong>10MW 이상</strong>을 쓰려면 전력계통영향평가를 통과해야 한전에서 전기를 받을 수 있다. 이 평가는{' '}
        <strong>2026년 11월 16일</strong> 고시(제2026-284호)가 시행되면서 배점과 통과선이 법정 기준이 됐다. 그리고{' '}
        <strong>2027년 3월 10일</strong>에는 AIDC 특별법이 시행돼, 비수도권 일부 AI 데이터센터에 면제 길이 열린다.
      </p>

      <h2>고시가 정한 것</h2>
      <p>
        점수는 기술 55점과 비기술 45점에 가점과 감점을 더한다. 데이터센터 통과선은{' '}
        <strong>수도권 75점, 비수도권 70점</strong>이다. 점수가 아무리 높아도 평상시 설비 부하율이 100% 이상이 되거나 전압
        기준을 지킬 수 없으면 미통과다.
      </p>
      <p>
        수도권이 불리한 것은 통과선만이 아니다. 해당지역 지원사업 점수(6점)와 송변전 부지제공 가점(5점)은 비수도권만 받을 수
        있다. 2025년 통계로 계산하면 전력 이용밀도 감점(−5점)도 수도권에만 붙는다.
      </p>

      <h2>±15점은 수도권 여부로 갈리지 않는다</h2>
      <p>
        가장 큰 가감점인 전력 분산효과는 −15점에서 +15점까지다. 수도권인지가 아니라 기초지자체의 지역낙후도, 인구밀도,
        재정자립도로 정해진다. 그래서 인구가 적은 경기 북부의 시군은 점수를 얻을 수 있고, 인구가 밀집한 비수도권 도시는 잃을 수
        있다. 같은 도 안에서도 부지에 따라 10점 넘게 차이가 난다.
      </p>

      <h2>면제 기준은 시행령안에서 50MW</h2>
      <p>
        2026년 11월 20일 입법예고된 시행령안은 비수도권 AI 데이터센터 가운데 계약전력 <strong>50MW 이하</strong>를 면제한다.
        확장이나 전환은 총 계약전력으로 따진다. 의견수렴은 12월 30일까지이고 업계는 100MW를 요구하고 있어{' '}
        <strong>아직 확정된 숫자가 아니다</strong>. AIDC 특구 안에서는 규모와 관계없이 비기술적 평가를 면제할 계획도 나왔는데,
        이는 고시를 다시 고쳐야 한다.
      </p>

      <h2>실무에서 갈리는 세 경우</h2>
      <p>
        <strong>수도권 10MW 이상.</strong> 면제가 없고 75점이 필요하다. 한전 기술검토 항목이 만점에 가깝게 나와야 한다.{' '}
        <strong>비수도권 50MW 초과.</strong> 평가 대상이지만 통과선이 70점이고 점수를 얻을 항목이 더 많다.{' '}
        <strong>비수도권 50MW 이하.</strong> 시행령이 안대로 확정되면 2027년 3월 10일부터 평가가 면제되므로, 인허가 신청
        시점이 중요해진다.
      </p>

      <h2>시범운영 때 통보서를 받았다면</h2>
      <p>
        고시 시행 전에 받은 결과 통보서와 기술검토는 2026년 11월 16일부터 1년 동안 유효하다. 신청만 하고 결과를 받지 못했다면
        새 배점표가 적용된다.
      </p>
      <p>
        부지 점수는 <Link to="/psia">전력계통영향평가 점수 계산기</Link>에서 직접 계산할 수 있다. 모르는 항목은 비워 두면
        추측하지 않고 범위로 보여준다.
      </p>
    </>
  )
}
