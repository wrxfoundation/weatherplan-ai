package com.kcarelife.app.health

import android.content.ActivityNotFoundException
import android.content.Intent
import android.net.Uri
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.health.connect.client.HealthConnectClient
import androidx.health.connect.client.PermissionController
import androidx.lifecycle.lifecycleScope
import kotlinx.coroutines.launch
import org.json.JSONObject

// 밴드 연결 — 웹(/band)에서 동의하고 받은 1회용 코드를 들고 열린다.
//   누구 것인지 확인 → 헬스 커넥트 권한 → 코드를 기기 토큰으로 바꿈 → 첫 기록을 바로 올림 → 15분마다 읽기 시작
class HealthLinkActivity : ComponentActivity() {
    private lateinit var ui: HealthUi
    private var code = ""
    private var name = ""
    private var busy = false

    private val ask = registerForActivityResult(PermissionController.createRequestPermissionResultContract()) { afterPermission() }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        ui = HealthUi(this)
        begin(intent)
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        setIntent(intent)
        begin(intent)
    }

    private fun begin(i: Intent?) {
        code = i?.data?.getQueryParameter("code").orEmpty()
        name = ""
        if (!code.matches(Regex("[A-Z2-9]{12}"))) {
            ui.show("K-CARE 앱에서 시작해 주세요", "K-CARE 앱의 마이 › 밴드 연결에서 '동의하고 연결하기'를 누르면 이 화면이 열립니다.", "닫기" to { finish() })
            return
        }
        // 폰이 되는지부터 — 권한까지 받은 뒤에 '안 됩니다'라고 하지 않게
        when (HealthConnectClient.getSdkStatus(this)) {
            HealthConnectClient.SDK_AVAILABLE -> {
                if (HealthReader.canRunInBackground(client())) who()
                else ui.show("헬스 커넥트 업데이트가 필요합니다", "이 휴대폰의 헬스 커넥트가 앱을 닫은 동안의 읽기를 아직 지원하지 않습니다. 휴대폰 소프트웨어와 헬스 커넥트를 업데이트한 뒤 다시 해 주세요.", "업데이트 열기" to { openStore() }, "닫기" to { finish() })
            }
            HealthConnectClient.SDK_UNAVAILABLE_PROVIDER_UPDATE_REQUIRED ->
                ui.show("헬스 커넥트를 설치해 주세요", "밴드 기록을 모아 두는 구글 앱입니다. 설치하거나 업데이트한 뒤 이 화면으로 돌아와 '다시 하기'를 눌러 주세요.", "헬스 커넥트 설치" to { openStore() }, "다시 하기" to { begin(intent) })
            else -> ui.show("이 휴대폰에서는 연결할 수 없습니다", "헬스 커넥트를 쓸 수 없는 휴대폰입니다. 고객센터로 문의해 주세요.", "닫기" to { finish() })
        }
    }

    private fun client() = HealthConnectClient.getOrCreate(this)

    // 코드가 누구 것인지 먼저 보여 준다 — 남이 보낸 주소를 눌렀다면 여기서 멈출 수 있어야 한다
    private fun who(): Unit = work("확인하는 중입니다") {
        val a = HealthApi.post(this, "/api/health/link", JSONObject().put("code", code))
        if (!a.ok) return@work failed(a)
        name = a.body.optString("name").ifEmpty { "어르신" }
        ui.show(
            "$name 님으로 연결할까요?",
            "이 휴대폰에 모인 걸음 · 수면 · 심박 · 산소포화도를 $name 님의 가족과 K-CARE 관제가 보게 됩니다.\n\n" +
                "모르는 이름이면 '그만두기'를 눌러 주세요.\n\n다음 화면에서 '모두 허용'을 켜고 '허용'을 눌러 주세요.",
            "맞습니다 · 권한 허용하기" to { ask.launch(HealthReader.READ + HealthReader.BACKGROUND) },
            "그만두기" to { finish() },
        )
    }

    private fun afterPermission(): Unit = work("권한을 확인하는 중입니다") {
        val granted = client().permissionController.getGrantedPermissions()
        val none = granted.none { it in HealthReader.READ }
        if (none || HealthReader.BACKGROUND !in granted) {
            ui.show(
                "권한이 더 필요합니다",
                (if (none) "걸음 · 수면 · 심박 · 산소포화도 가운데 하나 이상을 허용해야 합니다." else "'백그라운드에서 데이터에 액세스'를 허용해야 앱을 닫아 두어도 기록이 이어집니다.") +
                    "\n\n권한 창이 다시 뜨지 않으면 헬스 커넥트 설정에서 K-CARE 를 눌러 켜 주세요.",
                "다시 허용하기" to { ask.launch(HealthReader.READ + HealthReader.BACKGROUND) },
                "헬스 커넥트 설정 열기" to { open(Intent(HealthConnectClient.ACTION_HEALTH_CONNECT_SETTINGS)) },
                "켰습니다 · 계속" to { afterPermission() },
            )
            return@work
        }
        val a = HealthApi.post(this, "/api/health/link", JSONObject().put("code", code).put("confirm", true).put("device", HealthReader.device).put("app", packageManager.getPackageInfo(packageName, 0).versionName))
        val token = a.body.optString("token")
        if (!a.ok || token.isEmpty()) return@work failed(a)
        HealthStore.saveToken(this, token)
        HealthSync.schedule(this)
        val first = HealthSync.run(this, foreground = true)
        ui.show(
            "연결됐습니다",
            (if (first == HealthSync.Outcome.DONE) "지금까지의 기록을 보냈습니다." else "첫 기록은 잠시 뒤에 보냅니다.") +
                " 앞으로 앱을 열 때와 15분쯤마다 자동으로 이어집니다.\n\n밴드 앱(Mi Fitness · 삼성헬스)과 K-CARE 앱을 지우지 마세요.",
            "K-CARE로 돌아가기" to { finish() },
        )
    }

    private fun failed(a: HealthApi.Answer): Unit = when {
        a.status == 404 -> ui.show("시간이 지났습니다", "연결 코드는 10분 동안만 쓸 수 있습니다. K-CARE 앱에서 '동의하고 연결하기'를 다시 눌러 주세요.", "돌아가기" to { finish() })
        a.status == 429 -> ui.show("잠시 뒤에 다시 해 주세요", "짧은 시간에 여러 번 시도했습니다. 10분 뒤에 다시 해 주세요.", "닫기" to { finish() })
        else -> ui.show("서버에 연결하지 못했습니다", "인터넷 연결을 확인하고 다시 해 주세요.", "다시 하기" to { begin(intent) }, "닫기" to { finish() })
    }

    // 한 번에 한 가지만 — 단추를 두 번 눌러 코드가 두 번 쓰이지 않게
    private fun work(waiting: String, block: suspend () -> Unit) {
        if (busy) return
        busy = true
        ui.show(waiting, "잠시만 기다려 주세요.")
        lifecycleScope.launch {
            try {
                block()
            } catch (e: kotlinx.coroutines.CancellationException) {
                throw e
            } catch (_: Exception) {
                ui.show("처리하지 못했습니다", "잠시 뒤 다시 해 주세요.", "다시 하기" to { begin(intent) }, "닫기" to { finish() })
            } finally {
                busy = false
            }
        }
    }

    private fun openStore() = open(Intent(Intent.ACTION_VIEW, Uri.parse("https://play.google.com/store/apps/details?id=com.google.android.apps.healthdata")))
    private fun open(i: Intent) {
        try {
            startActivity(i)
        } catch (_: ActivityNotFoundException) {
            ui.show("열 수 없습니다", "휴대폰 설정에서 '헬스 커넥트'를 찾아 K-CARE 권한을 켜 주세요.", "다시 하기" to { begin(intent) }, "닫기" to { finish() })
        }
    }
}
