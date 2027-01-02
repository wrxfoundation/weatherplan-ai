package com.kcarelife.app.health

import android.content.Context
import android.security.keystore.KeyGenParameterSpec
import android.security.keystore.KeyProperties
import android.util.Base64
import java.security.KeyStore
import javax.crypto.AEADBadTagException
import javax.crypto.Cipher
import javax.crypto.KeyGenerator
import javax.crypto.SecretKey
import javax.crypto.spec.GCMParameterSpec

// 기기 토큰을 폰의 안드로이드 키 저장소로 잠가 둔다. 이 토큰은 어르신 한 분의 요약을 '올리기만' 할 수 있다.
// 새 폰으로 백업이 옮겨져도 키는 따라가지 않아 풀리지 않는다 — 그러면 연결 전으로 보고 다시 연결하게 한다.
object HealthStore {
    private const val ALIAS = "kcare-health-token"
    private fun prefs(c: Context) = c.applicationContext.getSharedPreferences("health", Context.MODE_PRIVATE)

    // 키 저장소가 잠깐 답하지 않음 — 연결이 끝난 것이 아니다. 다음 차례에 다시 해 본다
    class Busy(e: Exception) : Exception(e)

    private fun oldKey() = KeyStore.getInstance("AndroidKeyStore").apply { load(null) }.getKey(ALIAS, null) as? SecretKey
    private fun key(): SecretKey {
        oldKey()?.let { return it }
        return KeyGenerator.getInstance(KeyProperties.KEY_ALGORITHM_AES, "AndroidKeyStore").run {
            init(
                KeyGenParameterSpec.Builder(ALIAS, KeyProperties.PURPOSE_ENCRYPT or KeyProperties.PURPOSE_DECRYPT)
                    .setBlockModes(KeyProperties.BLOCK_MODE_GCM).setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE).build(),
            )
            generateKey()
        }
    }

    fun saveToken(c: Context, token: String) {
        val x = Cipher.getInstance("AES/GCM/NoPadding").apply { init(Cipher.ENCRYPT_MODE, key()) }
        val out = x.iv + x.doFinal(token.toByteArray())
        prefs(c).edit().clear().putString("t", Base64.encodeToString(out, Base64.NO_WRAP)).apply()
    }

    // 잠근 그대로의 글자 — 연결한 적이 있는지, 그 사이 다시 연결했는지 견줄 때만 쓴다 (풀지 않아 빠르다)
    fun sealed(c: Context): String? = prefs(c).getString("t", null)

    // null 은 연결 전이거나 다시는 풀 수 없는 것(다시 깐 앱 · 새 폰으로 옮긴 백업). 잠깐 못 푼 것은 Busy
    fun token(c: Context): String? {
        val t = sealed(c) ?: return null
        return try {
            val raw = Base64.decode(t, Base64.NO_WRAP)
            val k = oldKey() ?: return null
            val x = Cipher.getInstance("AES/GCM/NoPadding").apply { init(Cipher.DECRYPT_MODE, k, GCMParameterSpec(128, raw, 0, 12)) }
            String(x.doFinal(raw, 12, raw.size - 12))
        } catch (_: AEADBadTagException) {
            null // 다른 키로 잠근 것
        } catch (e: Exception) {
            throw Busy(e)
        }
    }

    fun clear(c: Context) = prefs(c).edit().clear().apply()

    // 서버가 마지막으로 받은 때 — 앱을 여러 번 여닫아도 잇달아 보내지 않게
    fun lastOk(c: Context): Long = prefs(c).getLong("ok", 0)
    fun setLastOk(c: Context, at: Long) = prefs(c).edit().putLong("ok", at).apply()

    // 하루에 한 번은 지난 30일을 통째로 다시 올린다 — 밴드가 며칠 떨어져 있다 뒤늦게 넘어온 기록을 놓치지 않게
    fun lastFull(c: Context): Long = prefs(c).getLong("full", 0)
    fun setLastFull(c: Context, at: Long) = prefs(c).edit().putLong("full", at).apply()

    // 지금 예약된 읽기 간격(분) — 0 이면 간격을 적지 않던 판이 예약한 것
    fun every(c: Context): Long = prefs(c).getLong("every", 0)
    fun setEvery(c: Context, min: Long) = prefs(c).edit().putLong("every", min).apply()
}
