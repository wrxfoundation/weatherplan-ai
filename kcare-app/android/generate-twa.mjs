// K-CARE 안드로이드 앱(TWA) 프로젝트 만들기 — @bubblewrap/core 로 운영 사이트의 매니페스트를 읽어 만든다.
import { createRequire } from "module";
const require = createRequire(process.argv[2] + "/package.json");
const { TwaManifest, TwaGenerator, ConsoleLog } = require("@bubblewrap/core");
const OUT = process.argv[3];
const base = await TwaManifest.fromWebManifest("https://kcarelife.com/manifest.webmanifest");
const j = base.toJson();
const m = new TwaManifest({
  ...j,
  packageId: "com.kcarelife.app",
  host: "kcarelife.com",
  name: "K-CARE",
  launcherName: "K-CARE",
  startUrl: "/start?app=android",
  display: "standalone",
  themeColor: "#0A1F3C",
  themeColorDark: "#0A1F3C",
  navigationColor: "#0A1F3C",
  navigationColorDark: "#0A1F3C",
  navigationDividerColor: "#0A1F3C",
  navigationDividerColorDark: "#0A1F3C",
  backgroundColor: "#F1EFE8",
  enableNotifications: false,
  iconUrl: "https://kcarelife.com/icons/icon-512.png",
  maskableIconUrl: "https://kcarelife.com/icons/icon-maskable-512.png",
  monochromeIconUrl: undefined,
  splashScreenFadeOutDuration: 300,
  signingKey: { path: "./kcare-upload.keystore", alias: "kcare" },
  appVersionCode: 1,
  appVersionName: "1.0.0",
  fallbackType: "customtabs",
  features: {},
  enableSiteSettingsShortcut: true,
  isChromeOSOnly: false,
  isMetaQuest: false,
  orientation: "default",
  fingerprints: [],
  additionalTrustedOrigins: [],
  generatorApp: "bubblewrap-core",
  minSdkVersion: 24,
});
console.log("shortcuts", m.shortcuts.map((s) => s.name + " " + s.url).join(" | "));
console.log("minSdk", m.minSdkVersion, "start", m.startUrl, "host", m.host);
await new TwaGenerator().createTwaProject(OUT, m, new ConsoleLog("gen"));
await m.saveToFile(OUT + "/twa-manifest.json");
console.log("generated");
