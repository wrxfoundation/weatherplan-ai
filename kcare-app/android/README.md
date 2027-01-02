# K-CARE 안드로이드 앱 (구글 플레이용 TWA)

웹(kcarelife.com)을 주소창 없이 여는 안드로이드 앱 프로젝트다. 화면과 기능은 전부 웹이고,
이 프로젝트는 그 웹을 여는 껍데기다 — **웹을 배포하면 앱 화면도 같이 바뀐다** (앱을 다시 올릴 필요가 없다).
등록 순서 · Play Console 답안은 `../docs/GOOGLE-PLAY.md`.

| 항목 | 값 |
|---|---|
| 패키지 이름 | `com.kcarelife.app` (Play Console 에 등록됨 — 바꿀 수 없다) |
| 여는 주소 | `https://kcarelife.com/start?app=android&hc=1` (`app=android` = 앱으로 열림 · `hc=1` = 밴드 연결을 할 줄 아는 앱 · `lib/app-mode.js`) |
| 대상 / 최소 API | 36 (Android 16) / **26 (Android 8.0)** — 1.0.0 은 24. 헬스 커넥트 라이브러리가 26 을 요구한다 |
| 권한 | 헬스 커넥트 읽기 4종(걸음 · 수면 · 심박 · 산소포화도) + 백그라운드 읽기 · 인터넷. 광고 ID · 알림 · 위치 · 구글 결제는 없음 |
| 아이콘 길게 누르기 | SOS 도움 요청(`/elder?sos=1`) · 지금 와 주세요(`/elder`) · **로그아웃**(`/logout` — 1.1.0 부터). `app/build.gradle` 의 `shortcuts` 가 원본이고, 빌드할 때 `res/xml/shortcuts.xml` 이 만들어진다. **앱에 들어 있는 메뉴라 웹 배포로는 바뀌지 않는다 — 새 버전을 올려야 한다** |
| 1.0.0 (버전 코드 1) | 2026-11-30 만듦 · 2026-12-18 출시 |
| 1.1.0 (버전 코드 2) | 2026-12-22 — 밴드 연결(헬스 커넥트) · 2027-01-01 아이콘 메뉴에 로그아웃. **아직 올리지 않았다** — 시험 · 처리방침 · 건강 앱 선언이 먼저다 (`../docs/HEALTH-CONNECT.md` 7장) |

**`hctest/` 는 별도 앱이다** — 헬스 커넥트 연동 시험 앱(`com.kcarelife.hctest`, 2026-12-21). 스토어에 올리지 않고, 운영 앱 빌드(`:app`)에는 영향이 없다 (`hctest/README.md`).
그 앱만 코틀린을 써서 맨 위 `build.gradle` 에 코틀린 플러그인 · `mavenCentral()` 이 들어갔다.

## 밴드 연결 (`app/src/main/java/com/kcarelife/app/health/`)

| 파일 | 하는 일 |
|---|---|
| `HealthLinkActivity` | 웹(`/band`)의 '동의하고 연결하기'가 `kcare://health-link?code=…` 로 연다. 이름 확인 → 권한 → 기기 토큰 → 첫 기록 |
| `HealthSync` | 15분마다, 그리고 앱을 열 때(`LauncherActivity`) 읽어 `/api/health/ingest` 로 올림 (WorkManager). 서버가 '연결 끊김'이라고 하면 토큰을 지우고 멈춘다 |
| `HealthReader` · `SleepMath` | 시간별 · 날짜별 요약 만들기. 수면 묶기는 단위 시험이 있다 |
| `HealthStore` | 기기 토큰을 안드로이드 키 저장소로 잠가 둔다 |
| `HealthRationaleActivity` | 헬스 커넥트가 요구하는 '데이터를 이렇게 씁니다' 화면 |

```bash
./gradlew :app:testDebugUnitTest :app:assembleDebug   # 시험용 'K-CARE 시험' (com.kcarelife.app.test) — 스토어 앱과 같이 깔린다
```
`OpenSyncTest` 는 Robolectric 을 쓴다 — 처음 돌릴 때 안드로이드 틀 파일(300MB쯤)을 받는다.

시험용 앱은 지우지 말고 위에 깐다(지우면 연결과 권한이 사라진다). 앱-도메인 연결이 없어 주소창이 보인다 (정상). 아이콘 메뉴 파일도 따로다(`src/debug/res/xml/shortcuts.xml` — 시험용 앱을 연다 · 2027-01-01). 단추를 누를 서버는 운영 사이트다 — 웹 배포와 `supabase/health.sql` 이 먼저다.

## 서명 키

- 업로드 키(`kcare-upload.keystore`)와 비밀번호(`signing-key-info.txt`)는 **회사가 따로 보관**한다. 이 저장소에는 없다(`.gitignore`).
- Play Console 은 구글 앱 서명을 쓴다 — 실제 앱 서명 키는 구글이 갖고, 이 키는 '업로드 키'다.
  잃어버리면 Play Console 앱 서명 화면에서 업로드 키 재설정을 요청한다.
- **앱 서명 키 SHA-256 (구글 보관 · Play Console 앱 서명 화면)**: `41:DA:F4:08:45:96:45:F9:DA:17:60:8E:5E:77:98:4F:EB:2D:AC:55:9F:01:AB:E0:F5:C2:0F:BA:61:93:25:DB`
  — 스토어에서 받은 앱은 이 키로 서명된다. 앱-도메인 연결(`ANDROID_SHA256_FINGERPRINTS`)에 **반드시** 들어가야 한다.
- 업로드 키 SHA-256: `DB:E5:AD:43:11:55:EA:A7:BE:27:EC:14:60:4C:B6:FF:1C:DA:FB:06:1B:CA:47:CE:5E:E9:7F:59:18:F1:9B:E5`
  (공개돼도 되는 값 — 앱-도메인 연결에 같이 넣으면 직접 설치한 시험 APK 도 주소창 없이 열린다)

## 다음 버전 만들기

필요한 것: JDK 17 이상 · Android SDK(플랫폼 36 · 빌드툴 36) · 업로드 키.

1. `app/build.gradle` 의 `versionCode` 를 1 올리고 `versionName` 을 바꾼다 (같은 번호는 다시 올릴 수 없다).
2. `local.properties` 에 `sdk.dir=/안드로이드/SDK/경로` 를 적는다.
3. `./gradlew bundleRelease` → `app/build/outputs/bundle/release/app-release.aab`
4. 업로드 키로 서명한다 (비밀번호는 환경변수로 — 명령줄 · 기록에 남기지 않는다):

   ```bash
   export KP='비밀번호'   # signing-key-info.txt 의 값
   jarsigner -sigalg SHA256withRSA -digestalg SHA-256 -keystore kcare-upload.keystore \
     -storepass:env KP -keypass:env KP app/build/outputs/bundle/release/app-release.aab kcare
   unset KP
   ```

5. Play Console › 테스트 및 출시 › (트랙) › 새 버전 만들기 에 올린다.

**대상 API 수준은 해마다 올려야 한다** (구글이 매년 8월 말 기준을 올린다). `compileSdkVersion` · `targetSdkVersion` 을 올리고 빌드한다.

## 처음부터 다시 만들 때

`generate-twa.mjs` — `@bubblewrap/core` 로 운영 사이트의 매니페스트를 읽어 이 프로젝트를 만든 스크립트다.
웹 매니페스트(이름 · 색 · 아이콘 · 바로가기)를 바꾼 뒤 앱에도 반영하려면 다시 돌린다.

```bash
npm install @bubblewrap/core@1.28.0   # 아무 빈 폴더에서
node generate-twa.mjs <그 폴더> <새 프로젝트 폴더>
```

만든 뒤 `app/build.gradle` 의 `versionName` 을 확인한다 (생성기가 `"1"` 로 적는다). `androidbrowserhelper` 2.8 은 최소 API 24 가 필요하다.
