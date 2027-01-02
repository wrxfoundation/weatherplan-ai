package com.kcarelife.hctest

import android.app.Activity
import android.content.Intent
import android.net.Uri
import android.os.Bundle
import android.util.TypedValue
import android.widget.Button
import android.widget.LinearLayout
import android.widget.TextView

// 헬스 커넥트가 '이 앱이 데이터를 어떻게 쓰나'를 누를 때 여는 화면. 헬스 커넥트가 이 화면을 요구한다.
class RationaleActivity : Activity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        val pad = (20 * resources.displayMetrics.density).toInt()
        val box = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL; setPadding(pad, pad * 2, pad, pad) }
        box.addView(TextView(this).apply {
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 18f)
            text = "K-CARE 연동 시험 앱\n\n" +
                "헬스 커넥트에서 걸음 · 수면 · 심박 · 산소포화도를 읽어 이 폰 화면에만 보여 줍니다.\n" +
                "읽은 값은 폰 밖으로 보내지 않습니다 (이 앱에는 인터넷 권한이 없습니다).\n" +
                "'일지 공유'를 직접 누를 때만 그 글이 고른 앱으로 갑니다.\n\n" +
                "시험이 끝나면 앱을 지우면 됩니다. 헬스 커넥트 설정에서 권한을 언제든 끌 수 있습니다."
        })
        box.addView(Button(this).apply {
            text = "K-CARE 개인정보 처리방침"
            setOnClickListener { startActivity(Intent(Intent.ACTION_VIEW, Uri.parse("https://kcarelife.com/privacy"))) }
        })
        setContentView(box)
    }
}
