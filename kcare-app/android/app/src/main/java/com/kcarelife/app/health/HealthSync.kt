package com.kcarelife.app.health

import android.content.Context
import androidx.health.connect.client.HealthConnectClient
import androidx.work.BackoffPolicy
import androidx.work.Constraints
import androidx.work.CoroutineWorker
import androidx.work.ExistingPeriodicWorkPolicy
import androidx.work.NetworkType
import androidx.work.PeriodicWorkRequestBuilder
import androidx.work.WorkManager
import androidx.work.WorkerParameters
import kotlinx.coroutines.CancellationException
import java.util.concurrent.TimeUnit

// 1시간마다 읽어 올린다 (폰 절전 때문에 더 늦어질 수 있다 — 화면은 '마지막으로 받은 때'를 같이 보인다).
object HealthSync {
    enum class Outcome { DONE, RETRY, ENDED }
    private const val NAME = "kcare-health"
    private const val DAY = 24 * 3600_000L

    fun schedule(c: Context) {
        val req = PeriodicWorkRequestBuilder<HealthSyncWorker>(1, TimeUnit.HOURS)
            .setConstraints(Constraints.Builder().setRequiredNetworkType(NetworkType.CONNECTED).build())
            .setBackoffCriteria(BackoffPolicy.EXPONENTIAL, 5, TimeUnit.MINUTES).build()
        WorkManager.getInstance(c).enqueueUniquePeriodicWork(NAME, ExistingPeriodicWorkPolicy.UPDATE, req)
    }

    fun stop(c: Context) {
        HealthStore.clear(c)
        WorkManager.getInstance(c).cancelUniqueWork(NAME)
    }

    // foreground — 연결 화면이 떠 있을 때는 백그라운드 권한 없이도 읽힌다
    suspend fun run(c: Context, foreground: Boolean): Outcome {
        val token = HealthStore.token(c) ?: return Outcome.ENDED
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
            a.ok -> Outcome.DONE.also { if (full && body.has("days")) HealthStore.setLastFull(c, System.currentTimeMillis()) }
            a.status == 401 && a.error == "link-ended" -> Outcome.ENDED
            a.status == 403 -> Outcome.DONE // 계정 정지 중 — 풀리면 다음 차례에 받는다
            else -> Outcome.RETRY
        }
    }
}

class HealthSyncWorker(c: Context, p: WorkerParameters) : CoroutineWorker(c, p) {
    override suspend fun doWork(): Result = when (HealthSync.run(applicationContext, foreground = false)) {
        HealthSync.Outcome.DONE -> Result.success()
        // 연결이 끊겼다(어르신 · 보호자 · 관제가 끊음 · 탈퇴) — 토큰을 지우고 다시는 읽지 않는다
        HealthSync.Outcome.ENDED -> Result.success().also { HealthSync.stop(applicationContext) }
        HealthSync.Outcome.RETRY -> if (runAttemptCount < 3) Result.retry() else Result.success() // 다음 한 시간 뒤에 다시
    }
}
