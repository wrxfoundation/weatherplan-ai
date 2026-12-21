package com.kcarelife.hctest

import android.content.Intent
import android.graphics.Typeface
import android.net.Uri
import android.os.Bundle
import android.util.TypedValue
import android.widget.Button
import android.widget.LinearLayout
import android.widget.ScrollView
import android.widget.TextView
import androidx.activity.ComponentActivity
import androidx.health.connect.client.HealthConnectClient
import androidx.health.connect.client.PermissionController
import androidx.lifecycle.lifecycleScope
import kotlinx.coroutines.launch

// K-CARE 헬스 커넥트 연동 시험 — 계획서(kcare-app/docs/HEALTH-CONNECT.md) 7장 2단계.
// ① 권한 받기 ② 지금 읽기(헬스 커넥트에 무엇이 들어와 있나) ③ 15분마다 백그라운드 확인 → 일지 ④ 일지 공유.
class MainActivity : ComponentActivity() {
    private lateinit var status: TextView
    private lateinit var out: TextView
    private var client: HealthConnectClient? = null

    private val askPermissions = registerForActivityResult(PermissionController.createRequestPermissionResultContract()) {
        refresh()
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        val pad = (16 * resources.displayMetrics.density).toInt()
        val box = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL; setPadding(pad, pad * 2, pad, pad * 2) }
        box.addView(TextView(this).apply {
            text = "K-CARE 헬스 커넥트 연동 시험"
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 22f); setTypeface(typeface, Typeface.BOLD)
        })
        status = TextView(this).apply { setTextSize(TypedValue.COMPLEX_UNIT_SP, 15f); setPadding(0, pad / 2, 0, pad / 2) }
        box.addView(status)
        box.addView(button("1. 권한 받기 (걸음 · 수면 · 심박 · 산소포화도 · 백그라운드)") { requestPermissions() })
        box.addView(button("2. 지금 읽기") { refresh() })
        box.addView(button("3. 백그라운드 확인 시작 (15분마다 일지)") {
            ProbeWorker.start(this)
            ProbeLog.append(this, "${Reader.t(java.time.Instant.now())} — 백그라운드 확인 시작")
            showLog()
        })
        box.addView(button("백그라운드 확인 멈춤") {
            ProbeWorker.stop(this)
            ProbeLog.append(this, "${Reader.t(java.time.Instant.now())} — 백그라운드 확인 멈춤")
            showLog()
        })
        box.addView(button("4. 일지 보기") { showLog() })
        box.addView(button("일지 공유 (카카오톡 · 메일로 보내기)") { shareLog() })
        out = TextView(this).apply {
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 14f)
            setTextIsSelectable(true)
            setPadding(0, pad, 0, 0)
        }
        box.addView(out)
        setContentView(ScrollView(this).apply { addView(box) })
    }

    override fun onResume() {
        super.onResume()
        refresh()
    }

    private fun button(label: String, onClick: () -> Unit) = Button(this).apply {
        text = label
        isAllCaps = false
        setTextSize(TypedValue.COMPLEX_UNIT_SP, 16f)
        setOnClickListener { onClick() }
    }

    // 헬스 커넥트가 쓸 수 있는 상태인지 — 없거나 오래됐으면 설치 · 업데이트 화면으로
    private fun ready(): HealthConnectClient? {
        when (HealthConnectClient.getSdkStatus(this)) {
            HealthConnectClient.SDK_UNAVAILABLE -> {
                status.text = "이 폰에서는 헬스 커넥트를 쓸 수 없습니다."
                return null
            }
            HealthConnectClient.SDK_UNAVAILABLE_PROVIDER_UPDATE_REQUIRED -> {
                status.text = "헬스 커넥트를 설치하거나 업데이트해야 합니다 — Play 스토어를 엽니다."
                startActivity(Intent(Intent.ACTION_VIEW, Uri.parse("market://details?id=com.google.android.apps.healthdata&url=healthconnect%3A%2F%2Fonboarding")).setPackage("com.android.vending"))
                return null
            }
        }
        return client ?: HealthConnectClient.getOrCreate(this).also { client = it }
    }

    private fun requestPermissions() {
        val c = ready() ?: return
        lifecycleScope.launch {
            val wanted = Reader.READ_PERMISSIONS.toMutableSet()
            if (Reader.backgroundAvailable(c)) wanted += Reader.BACKGROUND_PERMISSION
            else status.text = "이 폰의 헬스 커넥트는 백그라운드 읽기를 지원하지 않습니다 — 앱을 열었을 때만 읽습니다."
            askPermissions.launch(wanted)
        }
    }

    private fun refresh() {
        val c = ready() ?: return
        lifecycleScope.launch {
            try {
                val bg = if (Reader.backgroundAvailable(c)) "지원" else "지원 안 함"
                status.text = "헬스 커넥트 연결됨 · 백그라운드 읽기 $bg"
                out.text = Reader.summary(c)
            } catch (e: Exception) {
                out.text = "읽기 실패: ${e.javaClass.simpleName}\n${e.message ?: ""}"
            }
        }
    }

    private fun showLog() {
        val log = ProbeLog.read(this)
        out.text = if (log.isBlank()) "일지가 비어 있습니다. 3번을 누르면 15분마다 한 줄씩 쌓입니다." else "■ 백그라운드 확인 일지 (최근이 아래)\n$log"
    }

    private fun shareLog() {
        val text = "K-CARE 헬스 커넥트 연동 시험 일지\n\n" + out.text + "\n\n" + ProbeLog.read(this)
        startActivity(Intent.createChooser(Intent(Intent.ACTION_SEND).apply {
            type = "text/plain"
            putExtra(Intent.EXTRA_TEXT, text)
        }, "일지 보내기"))
    }
}
