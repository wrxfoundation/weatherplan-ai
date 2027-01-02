package com.kcarelife.app.health

import android.app.Activity
import android.content.Intent
import android.net.Uri
import android.os.Bundle
import com.kcarelife.app.R

// 헬스 커넥트 권한 창의 '이 앱이 데이터를 어떻게 쓰나' — 웹의 동의 안내(lib/health.js) · 처리방침과 같은 내용이어야 한다.
class HealthRationaleActivity : Activity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        HealthUi(this).show(
            "건강 기록을 이렇게 씁니다",
            "K-CARE 는 걸음 수 · 수면 · 심박수 · 산소포화도만 읽습니다.\n\n" +
                "앱을 열 때와 15분쯤마다 시간별 · 날짜별 요약으로 줄여 K-CARE 서버로 보내고, 내 가족(보호자)과 K-CARE 관제 · 담당 컨시어지가 생활 변화를 살피는 데 씁니다.\n\n" +
                "광고에 쓰거나 팔지 않습니다. 진단이나 응급 감지에 쓰지 않습니다.\n\n" +
                "K-CARE 앱의 마이 › 밴드 연결에서 언제든 끊을 수 있고, 끊으면 받은 기록을 바로 지웁니다.",
            "개인정보 처리방침 보기" to {
                try {
                    startActivity(Intent(Intent.ACTION_VIEW, Uri.parse("https://${getString(R.string.hostName)}/privacy")))
                } catch (_: android.content.ActivityNotFoundException) {
                }
            },
            "닫기" to { finish() },
        )
    }
}
