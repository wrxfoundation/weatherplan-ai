package com.kcarelife.app.health

import android.app.Activity
import android.content.res.ColorStateList
import android.graphics.Color
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.util.TypedValue
import android.view.View
import android.view.ViewGroup.LayoutParams.MATCH_PARENT
import android.view.ViewGroup.LayoutParams.WRAP_CONTENT
import android.widget.Button
import android.widget.LinearLayout
import android.widget.ScrollView
import android.widget.TextView

// 어르신이 보는 화면이라 글자 18sp 이상 · 단추 높이 60dp. 화면 두 개뿐이라 레이아웃 파일 없이 여기서 그린다.
class HealthUi(private val a: Activity) {
    private val navy = Color.parseColor("#1B2340")
    private fun dp(v: Int) = (v * a.resources.displayMetrics.density).toInt()
    private val box = LinearLayout(a).apply { orientation = LinearLayout.VERTICAL; setPadding(dp(24), dp(24), dp(24), dp(32)) }

    init {
        a.setContentView(ScrollView(a).apply {
            setBackgroundColor(Color.parseColor("#F1EFE8"))
            isFillViewport = true
            fitsSystemWindows = true // 안드로이드 15 부터 화면이 상태 표시줄 아래까지 그려진다
            addView(box)
        })
    }

    fun show(title: String, text: String, vararg buttons: Pair<String, () -> Unit>) {
        box.removeAllViews()
        line(title, 26f, true)
        line(text, 19f, false)
        buttons.forEachIndexed { i, (label, act) ->
            box.addView(Button(a).apply {
                this.text = label
                isAllCaps = false
                setTextSize(TypedValue.COMPLEX_UNIT_SP, 20f)
                setTypeface(typeface, Typeface.BOLD)
                minHeight = dp(60)
                val main = i == 0
                setTextColor(if (main) Color.WHITE else navy)
                backgroundTintList = null
                background = android.graphics.drawable.RippleDrawable(
                    ColorStateList.valueOf(Color.parseColor("#33888888")),
                    GradientDrawable().apply { cornerRadius = dp(16).toFloat(); setColor(if (main) navy else Color.WHITE) }, null,
                )
                setOnClickListener { act() }
                layoutParams = LinearLayout.LayoutParams(MATCH_PARENT, WRAP_CONTENT).apply { topMargin = dp(if (i == 0) 28 else 12) }
            })
        }
    }

    private fun line(s: String, sp: Float, bold: Boolean) = box.addView(TextView(a).apply {
        text = s
        setTextColor(navy)
        setTextSize(TypedValue.COMPLEX_UNIT_SP, sp)
        setLineSpacing(0f, 1.35f)
        if (bold) { setTypeface(typeface, Typeface.BOLD); accessibilityHeading() }
        layoutParams = LinearLayout.LayoutParams(MATCH_PARENT, WRAP_CONTENT).apply { topMargin = dp(if (bold) 16 else 14) }
    })

    private fun View.accessibilityHeading() {
        if (android.os.Build.VERSION.SDK_INT >= 28) isAccessibilityHeading = true
    }
}
