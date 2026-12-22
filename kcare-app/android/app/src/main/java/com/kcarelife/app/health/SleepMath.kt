package com.kcarelife.app.health

import java.time.Duration
import java.time.Instant
import java.time.LocalDate
import java.time.ZoneId

// 수면 기록을 '일어난 날'마다 한 줄로 묶는다. 안드로이드 · 헬스 커넥트에 기대지 않아 따로 시험한다 (SleepMathTest).
object SleepMath {
    enum class Kind { DEEP, LIGHT, REM, AWAKE, OTHER }
    data class Stage(val start: Instant, val end: Instant, val kind: Kind)
    data class Session(val start: Instant, val end: Instant, val stages: List<Stage>, val source: String)
    data class Night(val day: LocalDate, val start: Instant, val end: Instant, val asleep: Int, val deep: Int, val light: Int, val rem: Int, val awake: Int)

    private val GAP = Duration.ofHours(3)
    private fun mins(a: Instant, b: Instant) = Duration.between(a, b).toMinutes().toInt()

    // 두 앱(Mi Fitness · 삼성헬스)이 같은 밤을 각각 넣었으면 겹치는 것 가운데 긴 쪽만 쓴다 — 더하면 두 배가 된다
    private fun withoutOverlap(all: List<Session>): List<Session> {
        val kept = mutableListOf<Session>()
        for (s in all.filter { it.end > it.start }.sortedByDescending { Duration.between(it.start, it.end) }) {
            if (kept.none { s.start < it.end && it.start < s.end }) kept += s
        }
        return kept
    }

    // 3시간 안에 이어진 조각(새벽에 깼다 다시 잠)은 한 덩어리로 묶는다. 덩어리는 끝난 날의 것이고, 하루에 여럿이면
    // 가장 오래 잔 덩어리만 그날의 밤잠이다 — 떨어진 낮잠은 넣지 않는다
    fun nights(all: List<Session>, zone: ZoneId): List<Night> {
        val blocks = mutableListOf<MutableList<Session>>()
        for (s in withoutOverlap(all).sortedBy { it.start }) {
            val open = blocks.lastOrNull()
            if (open != null && Duration.between(open.last().end, s.start) <= GAP) open += s else blocks += mutableListOf(s)
        }
        return blocks.map { night(it, zone) }.groupBy { it.day }.map { (_, l) -> l.maxBy { it.asleep } }.sortedBy { it.day }
    }

    private fun night(parts: List<Session>, zone: ZoneId): Night {
        fun sum(k: Kind) = parts.sumOf { s -> s.stages.filter { it.kind == k && it.end > it.start }.sumOf { mins(it.start, it.end) } }
        val awake = sum(Kind.AWAKE)
        val end = parts.last().end
        return Night(end.atZone(zone).toLocalDate(), parts.first().start, end, (parts.sumOf { mins(it.start, it.end) } - awake).coerceAtLeast(0), sum(Kind.DEEP), sum(Kind.LIGHT), sum(Kind.REM), awake)
    }
}
