package com.kcarelife.hctest

import android.content.Context
import java.io.File

// 백그라운드 확인 일지 — 폰 안의 파일 하나 (최근 500줄). 서버로 보내지 않는다.
object ProbeLog {
    private const val MAX_LINES = 500
    private fun file(ctx: Context) = File(ctx.filesDir, "probe-log.txt")

    @Synchronized
    fun append(ctx: Context, line: String) {
        val f = file(ctx)
        val lines = (if (f.exists()) f.readLines() else emptyList()) + line
        f.writeText(lines.takeLast(MAX_LINES).joinToString("\n") + "\n")
    }

    fun read(ctx: Context): String = file(ctx).let { if (it.exists()) it.readText() else "" }

    fun clear(ctx: Context) {
        file(ctx).delete()
    }
}
