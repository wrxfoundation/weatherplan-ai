package com.kcarelife.hctest

import androidx.health.connect.client.HealthConnectClient
import androidx.health.connect.client.HealthConnectFeatures
import androidx.health.connect.client.permission.HealthPermission
import androidx.health.connect.client.records.HeartRateRecord
import androidx.health.connect.client.records.OxygenSaturationRecord
import androidx.health.connect.client.records.SleepSessionRecord
import androidx.health.connect.client.records.StepsRecord
import androidx.health.connect.client.records.metadata.Metadata
import androidx.health.connect.client.request.AggregateGroupByPeriodRequest
import androidx.health.connect.client.request.AggregateRequest
import androidx.health.connect.client.request.ReadRecordsRequest
import androidx.health.connect.client.time.TimeRangeFilter
import java.time.Duration
import java.time.Instant
import java.time.LocalDate
import java.time.Period
import java.time.ZoneId
import java.time.format.DateTimeFormatter

// 헬스 커넥트에서 계획서 2장의 네 가지(걸음 · 수면 · 심박 · 산소포화도)를 읽어 사람이 읽을 글로 만든다.
// 이 시험에서 가장 중요한 숫자는 '기록 시각'과 '헬스 커넥트에 들어온 시각(lastModifiedTime)'의 차이다 —
// Mi Fitness 를 열지 않았는데도 들어온 시각이 계속 앞으로 가면, 백그라운드로 넘어온다는 뜻이다.
object Reader {
    val READ_PERMISSIONS = setOf(
        HealthPermission.getReadPermission(StepsRecord::class),
        HealthPermission.getReadPermission(SleepSessionRecord::class),
        HealthPermission.getReadPermission(HeartRateRecord::class),
        HealthPermission.getReadPermission(OxygenSaturationRecord::class),
    )
    const val BACKGROUND_PERMISSION = HealthPermission.PERMISSION_READ_HEALTH_DATA_IN_BACKGROUND

    private val zone: ZoneId get() = ZoneId.systemDefault()
    private val hm = DateTimeFormatter.ofPattern("MM-dd HH:mm")
    private val md = DateTimeFormatter.ofPattern("MM-dd (E)")

    fun t(i: Instant?): String = i?.atZone(zone)?.format(hm) ?: "-"

    private fun origin(m: Metadata): String = when (val p = m.dataOrigin.packageName) {
        "com.mi.health" -> "Mi Fitness"
        "com.xiaomi.wearable" -> "Mi Fitness"
        "com.sec.android.app.shealth" -> "삼성헬스"
        else -> p
    }

    // 기록이 끝난 때부터 헬스 커넥트에 들어오기까지 걸린 시간
    private fun lag(end: Instant, m: Metadata): String {
        val d = Duration.between(end, m.lastModifiedTime)
        // toMinutesPart() 는 안드로이드 12 부터라 쓰지 않는다 (최소 8.0)
        return if (d.isNegative) "0분" else if (d.toHours() >= 1) "${d.toHours()}시간 ${d.toMinutes() % 60}분" else "${d.toMinutes()}분"
    }

    suspend fun backgroundAvailable(client: HealthConnectClient): Boolean =
        client.features.getFeatureStatus(HealthConnectFeatures.FEATURE_READ_HEALTH_DATA_IN_BACKGROUND) ==
            HealthConnectFeatures.FEATURE_STATUS_AVAILABLE

    // 화면에 보일 전체 요약 (앱을 열었을 때)
    suspend fun summary(client: HealthConnectClient): String {
        val now = Instant.now()
        val sb = StringBuilder()
        val granted = client.permissionController.getGrantedPermissions()
        sb.appendLine("■ 권한  ${(READ_PERMISSIONS intersect granted).size}/${READ_PERMISSIONS.size} · 백그라운드 ${if (BACKGROUND_PERMISSION in granted) "허용" else "없음"}")
        sb.appendLine("  지금 ${t(now)}")
        sb.appendLine()

        // 걸음 — 최근 7일 날짜별 합계 + 가장 최근 기록 3건
        if (HealthPermission.getReadPermission(StepsRecord::class) in granted) {
            val today = LocalDate.now(zone)
            val days = client.aggregateGroupByPeriod(
                AggregateGroupByPeriodRequest(
                    metrics = setOf(StepsRecord.COUNT_TOTAL),
                    timeRangeFilter = TimeRangeFilter.between(today.minusDays(6).atStartOfDay(), today.plusDays(1).atStartOfDay()),
                    timeRangeSlicer = Period.ofDays(1),
                ),
            )
            sb.appendLine("■ 걸음 (최근 7일)")
            for (d in days) {
                val n = d.result[StepsRecord.COUNT_TOTAL]
                sb.appendLine("  ${d.startTime.format(md)}  ${if (n == null) "기록 없음" else "%,d 걸음".format(n)}")
            }
            val recent = client.readRecords(
                ReadRecordsRequest(StepsRecord::class, TimeRangeFilter.after(now.minus(Duration.ofDays(2))), ascendingOrder = false, pageSize = 3),
            ).records
            sb.appendLine("  최근 기록:")
            if (recent.isEmpty()) sb.appendLine("   (최근 이틀 기록 없음)")
            for (r in recent) {
                sb.appendLine("   ${t(r.startTime)}~${t(r.endTime).takeLast(5)} ${r.count}걸음 · ${origin(r.metadata)} · 들어온 시각 ${t(r.metadata.lastModifiedTime)} (지연 ${lag(r.endTime, r.metadata)})")
            }
        } else sb.appendLine("■ 걸음 — 권한 없음")
        sb.appendLine()

        // 수면 — 최근 이틀
        if (HealthPermission.getReadPermission(SleepSessionRecord::class) in granted) {
            val sleeps = client.readRecords(
                ReadRecordsRequest(SleepSessionRecord::class, TimeRangeFilter.after(now.minus(Duration.ofHours(48))), ascendingOrder = false, pageSize = 3),
            ).records
            sb.appendLine("■ 수면 (최근 48시간)")
            if (sleeps.isEmpty()) sb.appendLine("  기록 없음")
            for (s in sleeps) {
                val mins = Duration.between(s.startTime, s.endTime).toMinutes()
                val stages = s.stages.groupBy { stageName(it.stage) }
                    .mapValues { (_, v) -> v.sumOf { Duration.between(it.startTime, it.endTime).toMinutes() } }
                    .entries.joinToString(" · ") { "${it.key} ${it.value}분" }
                sb.appendLine("  ${t(s.startTime)} ~ ${t(s.endTime)} · ${mins / 60}시간 ${mins % 60}분 · ${origin(s.metadata)}")
                if (stages.isNotEmpty()) sb.appendLine("   단계: $stages")
                sb.appendLine("   들어온 시각 ${t(s.metadata.lastModifiedTime)} (지연 ${lag(s.endTime, s.metadata)})")
            }
        } else sb.appendLine("■ 수면 — 권한 없음")
        sb.appendLine()

        // 심박 — 24시간 최소 · 평균 · 최대 + 마지막 측정
        if (HealthPermission.getReadPermission(HeartRateRecord::class) in granted) {
            val agg = client.aggregate(
                AggregateRequest(
                    metrics = setOf(HeartRateRecord.BPM_MIN, HeartRateRecord.BPM_AVG, HeartRateRecord.BPM_MAX, HeartRateRecord.MEASUREMENTS_COUNT),
                    timeRangeFilter = TimeRangeFilter.between(now.minus(Duration.ofHours(24)), now),
                ),
            )
            val last = client.readRecords(
                ReadRecordsRequest(HeartRateRecord::class, TimeRangeFilter.after(now.minus(Duration.ofHours(24))), ascendingOrder = false, pageSize = 1),
            ).records.firstOrNull()
            sb.appendLine("■ 심박 (최근 24시간)")
            sb.appendLine("  최소 ${agg[HeartRateRecord.BPM_MIN] ?: "-"} · 평균 ${agg[HeartRateRecord.BPM_AVG] ?: "-"} · 최대 ${agg[HeartRateRecord.BPM_MAX] ?: "-"} bpm · 측정 ${agg[HeartRateRecord.MEASUREMENTS_COUNT] ?: 0}회")
            if (last != null) {
                val s = last.samples.lastOrNull()
                sb.appendLine("  마지막 ${t(s?.time ?: last.endTime)} ${s?.beatsPerMinute ?: "-"}bpm · ${origin(last.metadata)} · 들어온 시각 ${t(last.metadata.lastModifiedTime)} (지연 ${lag(last.endTime, last.metadata)})")
            } else sb.appendLine("  기록 없음")
        } else sb.appendLine("■ 심박 — 권한 없음")
        sb.appendLine()

        // 산소포화도 — 24시간
        if (HealthPermission.getReadPermission(OxygenSaturationRecord::class) in granted) {
            val o2 = client.readRecords(
                ReadRecordsRequest(OxygenSaturationRecord::class, TimeRangeFilter.after(now.minus(Duration.ofHours(24))), ascendingOrder = false, pageSize = 200),
            ).records
            sb.appendLine("■ 산소포화도 (최근 24시간)")
            if (o2.isEmpty()) sb.appendLine("  기록 없음") else {
                val v = o2.map { it.percentage.value }
                sb.appendLine("  ${o2.size}회 · 최소 ${"%.0f".format(v.min())}% · 평균 ${"%.0f".format(v.average())}%")
                val l = o2.first()
                sb.appendLine("  마지막 ${t(l.time)} ${"%.0f".format(l.percentage.value)}% · ${origin(l.metadata)} · 들어온 시각 ${t(l.metadata.lastModifiedTime)} (지연 ${lag(l.time, l.metadata)})")
            }
        } else sb.appendLine("■ 산소포화도 — 권한 없음")
        return sb.toString()
    }

    // 백그라운드 일지 한 줄 — 가장 최근 걸음 · 심박 기록의 시각과 들어온 시각
    suspend fun probeLine(client: HealthConnectClient): String {
        val now = Instant.now()
        val granted = client.permissionController.getGrantedPermissions()
        if (BACKGROUND_PERMISSION !in granted) return "${t(now)} 확인 · 백그라운드 권한 없음"
        val parts = mutableListOf("${t(now)} 확인")
        if (HealthPermission.getReadPermission(StepsRecord::class) in granted) {
            val today = LocalDate.now(zone).atStartOfDay(zone).toInstant()
            val total = client.aggregate(
                AggregateRequest(setOf(StepsRecord.COUNT_TOTAL), TimeRangeFilter.between(today, now)),
            )[StepsRecord.COUNT_TOTAL]
            val r = client.readRecords(
                ReadRecordsRequest(StepsRecord::class, TimeRangeFilter.after(now.minus(Duration.ofDays(2))), ascendingOrder = false, pageSize = 1),
            ).records.firstOrNull()
            parts += if (r == null) "걸음 기록 없음" else
                "오늘 ${"%,d".format(total ?: 0)}걸음 · 최근 걸음 ${t(r.endTime).takeLast(5)} (들어옴 ${t(r.metadata.lastModifiedTime).takeLast(5)}, ${origin(r.metadata)})"
        }
        if (HealthPermission.getReadPermission(HeartRateRecord::class) in granted) {
            val h = client.readRecords(
                ReadRecordsRequest(HeartRateRecord::class, TimeRangeFilter.after(now.minus(Duration.ofDays(2))), ascendingOrder = false, pageSize = 1),
            ).records.firstOrNull()
            parts += if (h == null) "심박 기록 없음" else
                "최근 심박 ${t(h.endTime).takeLast(5)} (들어옴 ${t(h.metadata.lastModifiedTime).takeLast(5)})"
        }
        return parts.joinToString(" · ")
    }

    private fun stageName(s: Int): String = when (s) {
        SleepSessionRecord.STAGE_TYPE_AWAKE, SleepSessionRecord.STAGE_TYPE_AWAKE_IN_BED -> "깸"
        SleepSessionRecord.STAGE_TYPE_LIGHT -> "얕은잠"
        SleepSessionRecord.STAGE_TYPE_DEEP -> "깊은잠"
        SleepSessionRecord.STAGE_TYPE_REM -> "렘"
        SleepSessionRecord.STAGE_TYPE_SLEEPING -> "잠"
        SleepSessionRecord.STAGE_TYPE_OUT_OF_BED -> "자리 비움"
        else -> "알 수 없음"
    }
}
