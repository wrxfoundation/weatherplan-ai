package com.kcarelife.app

import android.content.Context
import android.os.Bundle
import androidx.browser.customtabs.CustomTabsCallback
import androidx.test.core.app.ApplicationProvider
import androidx.work.Configuration
import androidx.work.WorkInfo
import androidx.work.WorkManager
import androidx.work.testing.SynchronousExecutor
import androidx.work.testing.WorkManagerTestInitHelper
import com.kcarelife.app.health.HealthStore
import com.kcarelife.app.health.HealthSync
import kotlinx.coroutines.runBlocking
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Before
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.Robolectric
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config

// 앱을 열 때 바로 읽기 (2027-01-02) — 언제 작업을 거는지와, 다시 연결한 새 연결을 지우지 않는지. 헬스 커넥트 읽기는 실제 폰에서만 볼 수 있다.
@RunWith(RobolectricTestRunner::class)
@Config(sdk = [30, 35], application = android.app.Application::class)
class OpenSyncTest {
    private val c: Context = ApplicationProvider.getApplicationContext()
    private val prefs = c.getSharedPreferences("health", Context.MODE_PRIVATE)
    private fun link(t: String = "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA") = prefs.edit().clear().putString("t", t).commit()
    private fun works(name: String) = WorkManager.getInstance(c).getWorkInfosForUniqueWork(name).get().filter { it.state != WorkInfo.State.CANCELLED }
    private val once get() = works(HealthSync.NOW).size
    private val every get() = works(HealthSync.NAME).size

    @Before
    fun ready() {
        prefs.edit().clear().commit()
        WorkManagerTestInitHelper.initializeTestWorkManager(c, Configuration.Builder().setExecutor(SynchronousExecutor()).build())
    }

    // 연결한 적이 없으면 아무것도 걸지 않는다
    @Test
    fun notLinked() {
        HealthSync.now(c)
        assertEquals(0 to 0, once to every)
    }

    // 연결한 앱을 열면 바로 한 번 · 여러 번 열어도 하나
    @Test
    fun openOnce() {
        link()
        repeat(3) { HealthSync.now(c) }
        assertEquals(1 to 1, once to every)
    }

    // 방금 보냈으면 쉬고 2분이 지나면 다시
    @Test
    fun restAfterSend() {
        link()
        HealthStore.setLastOk(c, System.currentTimeMillis() - 60_000)
        HealthSync.now(c)
        assertEquals(0 to 1, once to every)
        HealthStore.setLastOk(c, System.currentTimeMillis() - 130_000)
        HealthSync.now(c)
        assertEquals(1, once)
    }

    // 휴대폰 시계를 뒤로 돌려도 막히지 않는다
    @Test
    fun clockMovedBack() {
        link()
        HealthStore.setLastOk(c, System.currentTimeMillis() + 3600_000)
        HealthSync.now(c)
        assertEquals(1, once)
    }

    // 이미 걸린 15분 예약은 그대로 둔다
    @Test
    fun keepSchedule() {
        link()
        HealthSync.schedule(c)
        val id = works(HealthSync.NAME).single().id
        HealthSync.now(c)
        assertEquals(id, works(HealthSync.NAME).single().id)
    }

    // 그 사이 다시 연결했으면 새 연결을 지우지 않는다
    @Test
    fun keepNewerLink() {
        link("old")
        val was = HealthStore.sealed(c)
        link("new")
        HealthSync.schedule(c)
        HealthSync.stop(c, was)
        assertEquals("new", HealthStore.sealed(c))
        assertEquals(1, every)
        HealthSync.stop(c, "new")
        assertNull(HealthStore.sealed(c))
        assertEquals(0, every)
    }

    // Robolectric 에는 안드로이드 키 저장소가 없다 — '잠깐 못 푸는 폰'과 같은 상태다
    // 키 저장소가 답하지 않으면 연결이 끝난 것으로 보지 않는다
    @Test
    fun keystoreBusy() {
        link()
        assertEquals(HealthSync.Outcome.RETRY, runBlocking { HealthSync.run(c, foreground = false) })
        assertEquals(1, prefs.all.size)
    }

    // 앱 화면이 열릴 때 부른다
    @Test
    fun launcherOpens() {
        link()
        Robolectric.buildActivity(LauncherActivity::class.java).create()
        assertEquals(1, once)
    }

    // 앱으로 돌아올 때도 부른다 · 다른 신호에는 부르지 않는다
    @Test
    fun launcherReturns() {
        link()
        val a = Robolectric.buildActivity(LauncherActivity::class.java).get()
        val cb = LauncherActivity::class.java.getDeclaredMethod("getCustomTabsCallback").apply { isAccessible = true }.invoke(a) as CustomTabsCallback
        cb.onNavigationEvent(CustomTabsCallback.NAVIGATION_FINISHED, Bundle())
        cb.onNavigationEvent(CustomTabsCallback.TAB_HIDDEN, null)
        assertEquals(0, once)
        cb.onNavigationEvent(CustomTabsCallback.TAB_SHOWN, null)
        assertEquals(1, once)
    }
}
