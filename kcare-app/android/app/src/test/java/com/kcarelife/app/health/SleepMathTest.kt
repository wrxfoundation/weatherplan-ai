package com.kcarelife.app.health

import com.kcarelife.app.health.SleepMath.Kind
import com.kcarelife.app.health.SleepMath.Session
import com.kcarelife.app.health.SleepMath.Stage
import org.junit.Assert.assertEquals
import org.junit.Test
import java.time.Instant
import java.time.LocalDate
import java.time.LocalDateTime
import java.time.ZoneId

class SleepMathTest {
    private val seoul = ZoneId.of("Asia/Seoul")
    private fun t(d: Int, h: Int, m: Int = 0): Instant = LocalDateTime.of(2026, 12, d, h, m).atZone(seoul).toInstant()
    private fun s(a: Instant, b: Instant, src: String = "mi", vararg st: Stage) = Session(a, b, st.toList(), src)

    @Test fun nightBelongsToWakingDay() {
        val n = SleepMath.nights(listOf(s(t(20, 23), t(21, 6))), seoul).single()
        assertEquals(LocalDate.of(2026, 12, 21), n.day)
        assertEquals(420, n.asleep)
    }

    @Test fun twoAppsAreNotAddedUp() {
        val n = SleepMath.nights(listOf(s(t(20, 23), t(21, 6), "mi"), s(t(20, 23, 10), t(21, 5, 50), "samsung")), seoul).single()
        assertEquals(420, n.asleep)
    }

    @Test fun awakeIsSubtracted() {
        val n = SleepMath.nights(listOf(s(t(20, 23), t(21, 6), "mi", Stage(t(20, 23), t(21, 2), Kind.DEEP), Stage(t(21, 2), t(21, 2, 30), Kind.AWAKE), Stage(t(21, 2, 30), t(21, 6), Kind.LIGHT))), seoul).single()
        assertEquals(390, n.asleep); assertEquals(180, n.deep); assertEquals(30, n.awake); assertEquals(210, n.light)
    }

    @Test fun brokenNightIsJoinedAndNapIsNot() {
        val n = SleepMath.nights(listOf(s(t(20, 22), t(21, 2)), s(t(21, 3), t(21, 7)), s(t(21, 14), t(21, 15))), seoul).single()
        assertEquals(480, n.asleep)
        assertEquals(t(20, 22), n.start); assertEquals(t(21, 7), n.end)
    }

    @Test fun pieceBeforeMidnightJoinsTheNight() {
        // 21~23시에 자다 깨서 0~6시에 다시 잠 — 앞 조각은 '전날에 끝난 잠'이지만 같은 밤이다
        val all = SleepMath.nights(listOf(s(t(20, 21), t(20, 23)), s(t(21, 0), t(21, 6))), seoul)
        assertEquals(480, all.last().asleep)
        assertEquals(listOf(LocalDate.of(2026, 12, 21)), all.map { it.day })
    }

    @Test fun emptyAndBrokenRecords() {
        assertEquals(0, SleepMath.nights(emptyList(), seoul).size)
        assertEquals(0, SleepMath.nights(listOf(s(t(21, 6), t(21, 6))), seoul).size)
    }
}
