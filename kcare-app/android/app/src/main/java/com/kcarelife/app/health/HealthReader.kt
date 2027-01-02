package com.kcarelife.app.health

import android.content.Context
import android.os.Build
import androidx.health.connect.client.HealthConnectClient
import androidx.health.connect.client.HealthConnectFeatures
import androidx.health.connect.client.permission.HealthPermission
import androidx.health.connect.client.records.HeartRateRecord
import androidx.health.connect.client.records.OxygenSaturationRecord
import androidx.health.connect.client.records.Record
import androidx.health.connect.client.records.SleepSessionRecord
import androidx.health.connect.client.records.StepsRecord
import androidx.health.connect.client.request.AggregateGroupByDurationRequest
import androidx.health.connect.client.request.AggregateGroupByPeriodRequest
import androidx.health.connect.client.request.ReadRecordsRequest
import androidx.health.connect.client.time.TimeRangeFilter
import org.json.JSONArray
import org.json.JSONObject
import java.time.Duration
import java.time.Instant
import java.time.LocalDate
import java.time.Period
import java.time.ZoneId
import java.time.temporal.ChronoUnit
import kotlin.reflect.KClass

// 헬스 커넥트에서 네 가지를 읽어 날짜별 · 시간별 요약으로 만든다. 원 측정값은 폰 밖으로 보내지 않는다.
// 걸음 · 심박은 헬스 커넥트의 합산 기능을 쓴다 — 두 앱이 같은 걸음을 넣어도 헬스 커넥트가 겹친 것을 뺀다.
object HealthReader {
    private val steps = HealthPermission.getReadPermission(StepsRecord::class)
    private val sleep = HealthPermission.getReadPermission(SleepSessionRecord::class)
    private val heart = HealthPermission.getReadPermission(HeartRateRecord::class)
    private val oxygen = HealthPermission.getReadPermission(OxygenSaturationRecord::class)
    val READ = setOf(steps, sleep, heart, oxygen)
    const val BACKGROUND = HealthPermission.PERMISSION_READ_HEALTH_DATA_IN_BACKGROUND

    fun canRunInBackground(c: HealthConnectClient) =
        c.features.getFeatureStatus(HealthConnectFeatures.FEATURE_READ_HEALTH_DATA_IN_BACKGROUND) == HealthConnectFeatures.FEATURE_STATUS_AVAILABLE

    private fun <T : Any> JSONObject.maybe(k: String, v: T?) = apply { if (v != null) put(k, v) }

    // 첫 권한 이전 30일보다 앞은 헬스 커넥트가 주지 않는다. days 는 30 이하
    suspend fun collect(ctx: Context, client: HealthConnectClient, days: Int, hours: Int): JSONObject {
        val zone = ZoneId.systemDefault()
        val now = Instant.now()
        val granted = client.permissionController.getGrantedPermissions()
        val byDay = sortedMapOf<LocalDate, JSONObject>()
        val byHour = sortedMapOf<Instant, JSONObject>()
        fun day(d: LocalDate) = byDay.getOrPut(d) { JSONObject().put("day", d.toString()) }
        fun hour(t: Instant) = t.truncatedTo(ChronoUnit.HOURS).let { h -> byHour.getOrPut(h) { JSONObject().put("hour", h.toString()) } }
        val sources = linkedSetOf<String>()
        var last: Instant? = null
        fun seen(at: Instant?, from: String?) {
            if (at != null && at <= now && (last == null || at > last)) last = at
            if (!from.isNullOrEmpty()) sources += from
        }
        val today = LocalDate.now(zone)
        val firstDay = today.minusDays((days - 1).toLong())
        val fromHour = now.truncatedTo(ChronoUnit.HOURS).minus(Duration.ofHours((hours - 1).toLong()))

        if (steps in granted) {
            client.aggregateGroupByPeriod(
                AggregateGroupByPeriodRequest(setOf(StepsRecord.COUNT_TOTAL), TimeRangeFilter.between(firstDay.atStartOfDay(), today.plusDays(1).atStartOfDay()), Period.ofDays(1)),
            ).forEach { g -> g.result[StepsRecord.COUNT_TOTAL]?.let { day(g.startTime.toLocalDate()).put("steps", it) } }
            newest(client, StepsRecord::class, now)?.let { seen(it.endTime, it.metadata.dataOrigin.packageName) }
        }
        if (sleep in granted) {
            val from = firstDay.minusDays(1).atTime(12, 0).atZone(zone).toInstant()
            val list = all(client, SleepSessionRecord::class, from, now).map { r ->
                seen(r.endTime, r.metadata.dataOrigin.packageName)
                SleepMath.Session(r.startTime, r.endTime, r.stages.map { SleepMath.Stage(it.startTime, it.endTime, kind(it.stage)) }, r.metadata.dataOrigin.packageName)
            }
            SleepMath.nights(list, zone).filter { it.day >= firstDay && it.asleep > 0 }.forEach { n ->
                day(n.day).put("sleepStart", n.start.toString()).put("sleepEnd", n.end.toString()).put("sleepMin", n.asleep)
                    .put("deepMin", n.deep).put("lightMin", n.light).put("remMin", n.rem).put("awakeMin", n.awake)
            }
        }
        if (heart in granted) {
            client.aggregateGroupByDuration(
                AggregateGroupByDurationRequest(
                    setOf(HeartRateRecord.BPM_MIN, HeartRateRecord.BPM_AVG, HeartRateRecord.BPM_MAX, HeartRateRecord.MEASUREMENTS_COUNT),
                    TimeRangeFilter.between(fromHour, now), Duration.ofHours(1),
                ),
            ).forEach { g ->
                val avg = g.result[HeartRateRecord.BPM_AVG] ?: return@forEach
                hour(g.startTime).maybe("hrMin", g.result[HeartRateRecord.BPM_MIN]).put("hrAvg", avg)
                    .maybe("hrMax", g.result[HeartRateRecord.BPM_MAX]).maybe("hrN", g.result[HeartRateRecord.MEASUREMENTS_COUNT])
            }
            newest(client, HeartRateRecord::class, now)?.let { seen(it.endTime, it.metadata.dataOrigin.packageName) }
        }
        if (oxygen in granted) {
            all(client, OxygenSaturationRecord::class, fromHour, now).onEach { seen(it.time, it.metadata.dataOrigin.packageName) }
                .groupBy { it.time.truncatedTo(ChronoUnit.HOURS) }
                .forEach { (h, l) -> hour(h).put("o2Min", l.minOf { it.percentage.value }).put("o2Avg", l.sumOf { it.percentage.value } / l.size) }
        }
        return status(ctx, "ok").put("days", JSONArray(byDay.values)).put("hours", JSONArray(byHour.values))
            .put("sources", JSONArray(sources)).maybe("lastDataAt", last?.toString())
    }

    fun status(ctx: Context, s: String): JSONObject = JSONObject().put("status", s).maybe("appVersion", ctx.packageManager.getPackageInfo(ctx.packageName, 0).versionName)

    val device: String get() = "${Build.MANUFACTURER} ${Build.MODEL}".trim()

    private fun kind(s: Int) = when (s) {
        SleepSessionRecord.STAGE_TYPE_DEEP -> SleepMath.Kind.DEEP
        SleepSessionRecord.STAGE_TYPE_LIGHT -> SleepMath.Kind.LIGHT
        SleepSessionRecord.STAGE_TYPE_REM -> SleepMath.Kind.REM
        SleepSessionRecord.STAGE_TYPE_AWAKE, SleepSessionRecord.STAGE_TYPE_AWAKE_IN_BED, SleepSessionRecord.STAGE_TYPE_OUT_OF_BED -> SleepMath.Kind.AWAKE
        else -> SleepMath.Kind.OTHER
    }

    private suspend fun <T : Record> newest(c: HealthConnectClient, type: KClass<T>, now: Instant): T? =
        c.readRecords(ReadRecordsRequest(type, TimeRangeFilter.between(now.minus(Duration.ofDays(7)), now), ascendingOrder = false, pageSize = 1)).records.firstOrNull()

    private suspend fun <T : Record> all(c: HealthConnectClient, type: KClass<T>, from: Instant, to: Instant): List<T> {
        val out = mutableListOf<T>()
        var page: String? = null
        do {
            val r = c.readRecords(ReadRecordsRequest(type, TimeRangeFilter.between(from, to), pageSize = 1000, pageToken = page))
            out += r.records
            page = r.pageToken
        } while (!page.isNullOrEmpty() && out.size < 20_000)
        return out
    }
}
