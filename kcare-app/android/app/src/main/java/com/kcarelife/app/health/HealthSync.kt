package com.kcarelife.app.health

import android.content.Context
import android.os.Build
import androidx.health.connect.client.HealthConnectClient
import androidx.work.BackoffPolicy
import androidx.work.Constraints
import androidx.work.CoroutineWorker
import androidx.work.ExistingPeriodicWorkPolicy
import androidx.work.ExistingWorkPolicy
import androidx.work.NetworkType
import androidx.work.OneTimeWorkRequestBuilder
import androidx.work.OutOfQuotaPolicy
import androidx.work.PeriodicWorkRequestBuilder
import androidx.work.WorkManager
import androidx.work.WorkerParameters
import kotlinx.coroutines.CancellationException
import java.util.concurrent.TimeUnit

// 15분마다 읽어 올린다 — 안드로이드가 주기 작업에 허락하는 가장 짧은 간격이다 (2026-12-28 회사 결정, 전에는 1시간).
// 폰 절전 때문에 더 늦어질 수 있다 — 화면은 '마지막으로 받은 때'를 같이 보인다.
// 앱을 열거나 앱으로 돌아올 때도 한 번 바로 읽는다 (2027-01-02 현장 — 새로 고쳐도 값이 그대로라는 말). LauncherActivity 가 now() 를 부른다.
object HealthSync {
    enum class Outcome { DONE, RETRY, ENDED }
    const val NAME = "kcare-health"
    const val NOW = "kcare-health-now"
    private const val DAY = 24 * 3600_000L
    private const val GAP = 2 * 60_000L // 방금 보냈으면 다시 열어도 쉰다 (서버는 한 시간에 30번까지 받는다)
    const val EVERY_MIN = 15L
    private val online = Constraints.Builder().setRequiredNetworkType(NetworkType.CONNECTED).build()

    fun schedule(c: Context, policy: ExistingPeriodicWorkPolicy = ExistingPeriodicWorkPolicy.UPDATE) {
        val req = PeriodicWorkRequestBuilder<HealthSyncWorker>(EVERY_MIN, TimeUnit.MINUTES)
            .setConstraints(online)
            .setBackoffCriteria(BackoffPolicy.LINEAR, 5, TimeUnit.MINUTES).build()
        WorkManager.getInstance(c).enqueueUniquePeriodicWork(NAME, policy, req)
        HealthStore.setEvery(c, EVERY_MIN)
    }

    // 앱을 열 때 — 연결한 적이 없으면 아무것도 하지 않는다. 앱이 열리는 일을 막거나 늦추면 안 된다.
    // 화면 안에서 바로 읽지 않고 작업으로 맡긴다: 앱 화면은 크롬이 그려서 우리 쪽은 곧 뒤로 밀리고, 안드로이드가 중간에 멈출 수 있다.
    @JvmStatic
    fun now(c: Context) {
        if (HealthStore.sealed(c) == null) return
        try {
            // 15분 예약이 사라졌으면 여기서 되살린다. 있으면 그대로 둔다
            schedule(c, if (HealthStore.every(c) == EVERY_MIN) ExistingPeriodicWorkPolicy.KEEP else ExistingPeriodicWorkPolicy.UPDATE)
            if (System.currentTimeMillis() - HealthStore.lastOk(c) in 0 until GAP) return
            val req = OneTimeWorkRequestBuilder<HealthSyncWorker>().setConstraints(online)
            // 안드로이드 11 이하에서 '급한 작업'은 알림을 띄워야 해서 쓰지 않는다
            if (Build.VERSION.SDK_INT >= 31) req.setExpedited(OutOfQuotaPolicy.RUN_AS_NON_EXPEDITED_WORK_REQUEST)
            WorkManager.getInstance(c).enqueueUniqueWork(NOW, ExistingWorkPolicy.KEEP, req.build())
        } catch (_: Exception) {
        }
    }

    // was — 끝났다는 답을 받은 그 연결(HealthStore.sealed). 그 사이 다시 연결했으면 새 연결은 건드리지 않는다
    fun stop(c: Context, was: String?) {
        if (HealthStore.sealed(c) != was) return
        HealthStore.clear(c)
        WorkManager.getInstance(c).cancelUniqueWork(NAME)
    }

    // foreground — 연결 화면이 떠 있을 때는 백그라운드 권한 없이도 읽힌다
    suspend fun run(c: Context, foreground: Boolean): Outcome {
        val token = try {
            HealthStore.token(c) ?: return Outcome.ENDED
        } catch (_: HealthStore.Busy) {
            return Outcome.RETRY
        }
        val full = System.currentTimeMillis() - HealthStore.lastFull(c) > DAY
        val body = if (HealthConnectClient.getSdkStatus(c) != HealthConnectClient.SDK_AVAILABLE) {
            HealthReader.status(c, "no_health_connect")
        } else try {
            val client = HealthConnectClient.getOrCreate(c)
            val granted = client.permissionController.getGrantedPermissions()
            if (granted.none { it in HealthReader.READ } || (!foreground && HealthReader.BACKGROUND !in granted)) HealthReader.status(c, "no_permission")
            else HealthReader.collect(c, client, if (full) 30 else 8, if (full) 192 else 48)
        } catch (_: SecurityException) {
            HealthReader.status(c, "no_permission") // 읽는 사이에 권한이 꺼졌다
        } catch (e: CancellationException) {
            throw e
        } catch (_: Exception) {
            return Outcome.RETRY // 헬스 커넥트가 바쁘거나(횟수 제한) 업데이트 중
        }
        val a = HealthApi.post(c, "/api/health/ingest", body, token)
        return when {
            a.ok -> Outcome.DONE.also {
                // 권한이 꺼졌다고 알리기만 한 것은 치지 않는다 — 켜고 돌아오면 바로 읽어야 한다
                if (body.has("days")) {
                    HealthStore.setLastOk(c, System.currentTimeMillis())
                    if (full) HealthStore.setLastFull(c, System.currentTimeMillis())
                }
            }
            a.status == 401 && a.error == "link-ended" -> Outcome.ENDED
            a.status == 403 -> Outcome.DONE // 계정 정지 중 — 풀리면 다음 차례에 받는다
            else -> Outcome.RETRY
        }
    }
}

class HealthSyncWorker(c: Context, p: WorkerParameters) : CoroutineWorker(c, p) {
    override suspend fun doWork(): Result {
        val was = HealthStore.sealed(applicationContext)
        return finish(HealthSync.run(applicationContext, foreground = false), was)
    }

    private fun finish(o: HealthSync.Outcome, was: String?): Result = when (o) {
        // 다른 간격으로 예약해 둔 앞 판 위에 새 판이 깔렸으면 예약을 고친다 — 예약은 앱을 업데이트해도 그대로 남는다
        HealthSync.Outcome.DONE -> Result.success().also {
            if (HealthStore.every(applicationContext) != HealthSync.EVERY_MIN) HealthSync.schedule(applicationContext)
        }
        // 연결이 끊겼다(어르신 · 보호자 · 관제가 끊음 · 탈퇴) — 토큰을 지우고 다시는 읽지 않는다
        HealthSync.Outcome.ENDED -> Result.success().also { HealthSync.stop(applicationContext, was) }
        HealthSync.Outcome.RETRY -> if (runAttemptCount < 1) Result.retry() else Result.success() // 조금 뒤 한 번만 더 (주기 작업은 5분, 앱을 열 때는 30초) — 그다음은 15분 차례에
    }
}
