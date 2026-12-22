package com.kcarelife.hctest

import android.content.Context
import androidx.health.connect.client.HealthConnectClient
import androidx.work.CoroutineWorker
import androidx.work.ExistingPeriodicWorkPolicy
import androidx.work.PeriodicWorkRequestBuilder
import androidx.work.WorkManager
import androidx.work.WorkerParameters
import java.time.Instant
import java.util.concurrent.TimeUnit

// 15분마다(안드로이드가 허락하는 가장 짧은 간격) 헬스 커넥트의 가장 최근 기록 시각을 일지에 남긴다.
// 폰 절전 때문에 실제 간격은 더 길어질 수 있다 — 그것도 일지에 그대로 보인다.
class ProbeWorker(ctx: Context, params: WorkerParameters) : CoroutineWorker(ctx, params) {
    override suspend fun doWork(): Result {
        val line = try {
            Reader.probeLine(HealthConnectClient.getOrCreate(applicationContext))
        } catch (e: Exception) {
            "${Reader.t(Instant.now())} 확인 · 읽기 실패: ${e.javaClass.simpleName} ${e.message ?: ""}".take(200)
        }
        ProbeLog.append(applicationContext, line)
        return Result.success()
    }

    companion object {
        private const val NAME = "hc-probe"

        fun start(ctx: Context) {
            val req = PeriodicWorkRequestBuilder<ProbeWorker>(15, TimeUnit.MINUTES).build()
            WorkManager.getInstance(ctx).enqueueUniquePeriodicWork(NAME, ExistingPeriodicWorkPolicy.UPDATE, req)
        }

        fun stop(ctx: Context) {
            WorkManager.getInstance(ctx).cancelUniqueWork(NAME)
        }
    }
}
