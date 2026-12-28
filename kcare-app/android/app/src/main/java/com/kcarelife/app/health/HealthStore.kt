package com.kcarelife.app.health

import android.content.Context
import android.security.keystore.KeyGenParameterSpec
import android.security.keystore.KeyProperties
import android.util.Base64
import java.security.KeyStore
import javax.crypto.Cipher
import javax.crypto.KeyGenerator
import javax.crypto.SecretKey
import javax.crypto.spec.GCMParameterSpec

// 기기 토큰을 폰의 안드로이드 키 저장소로 잠가 둔다. 이 토큰은 어르신 한 분의 요약을 '올리기만' 할 수 있다.
// 새 폰으로 백업이 옮겨져도 키는 따라가지 않아 풀리지 않는다 — 그러면 연결 전으로 보고 다시 연결하게 한다.
object HealthStore {
    private const val ALIAS = "kcare-health-token"
    private fun prefs(c: Context) = c.applicationContext.getSharedPreferences("health", Context.MODE_PRIVATE)

    private fun key(): SecretKey {
        val ks = KeyStore.getInstance("AndroidKeyStore").apply { load(null) }
        (ks.getKey(ALIAS, null) as? SecretKey)?.let { return it }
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

    fun token(c: Context): String? = try {
        prefs(c).getString("t", null)?.let {
            val raw = Base64.decode(it, Base64.NO_WRAP)
            val x = Cipher.getInstance("AES/GCM/NoPadding").apply { init(Cipher.DECRYPT_MODE, key(), GCMParameterSpec(128, raw, 0, 12)) }
            String(x.doFinal(raw, 12, raw.size - 12))
        }
    } catch (_: Exception) {
        null
    }

    fun clear(c: Context) = prefs(c).edit().clear().apply()

    // 하루에 한 번은 지난 30일을 통째로 다시 올린다 — 밴드가 며칠 떨어져 있다 뒤늦게 넘어온 기록을 놓치지 않게
    fun lastFull(c: Context): Long = prefs(c).getLong("full", 0)
    fun setLastFull(c: Context, at: Long) = prefs(c).edit().putLong("full", at).apply()

    // 지금 예약된 읽기 간격(분) — 0 이면 간격을 적지 않던 판이 예약한 것
    fun every(c: Context): Long = prefs(c).getLong("every", 0)
    fun setEvery(c: Context, min: Long) = prefs(c).edit().putLong("every", min).apply()
}
