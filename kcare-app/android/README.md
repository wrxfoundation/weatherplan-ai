# K-CARE 안드로이드 앱 (구글 플레이용 TWA)

웹(kcarelife.com)을 주소창 없이 여는 안드로이드 앱 프로젝트다. 화면과 기능은 전부 웹이고,
이 프로젝트는 그 웹을 여는 껍데기다 — **웹을 배포하면 앱 화면도 같이 바뀐다** (앱을 다시 올릴 필요가 없다).
등록 순서 · Play Console 답안은 `../docs/GOOGLE-PLAY.md`.

| 항목 | 값 |
|---|---|
| 패키지 이름 | `com.kcarelife.app` (Play Console 에 등록됨 — 바꿀 수 없다) |
| 여는 주소 | `https://kcarelife.com/start?app=android` (`?app=android` = 앱으로 열림 표시 · `lib/app-mode.js`) |
| 대상 / 최소 API | 36 (Android 16) / 24 (Android 7.0) |
| 권한 | 없음 — 광고 ID · 알림 · 위치 · 구글 결제 모두 끔 |
| 아이콘 길게 누르기 | SOS 도움 요청(`/elder?sos=1`) · 지금 와 주세요(`/elder`) — 웹 매니페스트의 바로가기 |
| 1.0.0 (버전 코드 1) | 2026-11-30 만듦 |

**`hctest/` 는 별도 앱이다** — 헬스 커넥트 연동 시험 앱(`com.kcarelife.hctest`, 2026-12-21). 스토어에 올리지 않고, 운영 앱 빌드(`:app`)에는 영향이 없다 (`hctest/README.md`).
그 앱만 코틀린을 써서 맨 위 `build.gradle` 에 코틀린 플러그인 · `mavenCentral()` 이 들어갔다.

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
