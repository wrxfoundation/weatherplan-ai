package com.kcarelife.app.health

import android.content.Context
import com.kcarelife.app.R
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import org.json.JSONObject
import java.net.HttpURLConnection
import java.net.URL

// K-CARE 서버(/api/health/*) 부르기. status 0 은 서버에 닿지 못한 것이다.
object HealthApi {
    data class Answer(val status: Int, val body: JSONObject) {
        val ok get() = status in 200..299
        val error: String get() = body.optString("error")
    }

    suspend fun post(c: Context, path: String, body: JSONObject, token: String? = null): Answer = withContext(Dispatchers.IO) {
        try {
            val http = URL("https://${c.getString(R.string.hostName)}$path").openConnection() as HttpURLConnection
            try {
                http.requestMethod = "POST"
                http.connectTimeout = 15_000
                http.readTimeout = 20_000
                http.instanceFollowRedirects = false // 로그인 화면으로 넘기는 답을 성공으로 읽지 않게
                http.doOutput = true
                http.setRequestProperty("Content-Type", "application/json")
                if (token != null) http.setRequestProperty("Authorization", "Bearer $token")
                http.outputStream.use { it.write(body.toString().toByteArray()) }
                val code = http.responseCode
                val text = (if (code < 400) http.inputStream else http.errorStream)?.bufferedReader()?.use { it.readText() } ?: ""
                Answer(code, try { JSONObject(text) } catch (_: Exception) { JSONObject() })
            } finally {
                http.disconnect()
            }
        } catch (_: java.io.IOException) {
            Answer(0, JSONObject())
        }
    }
}
