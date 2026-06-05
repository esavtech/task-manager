# Сборка Android APK

Проект обёрнут в [Capacitor](https://capacitorjs.com). Web-bundle Vite разворачивается в нативном `WebView` Android и упаковывается в обычный `.apk`.

## Способ 1 — GitHub Actions (рекомендуется, ничего не нужно ставить локально)

Workflow находится в `.github/workflows/android-apk.yml`. Он запускается:

- автоматически при push в `main` / `master`;
- автоматически при PR;
- вручную из вкладки **Actions → Build Android APK → Run workflow**;
- при пуше тега `v*` — APK дополнительно прикрепляется к GitHub Release.

### Что сделать

1. Залить проект в GitHub:

   ```bash
   git init
   git add .
   git commit -m "init: task manager with capacitor"
   git branch -M main
   git remote add origin git@github.com:<вы>/<репо>.git
   git push -u origin main
   ```

2. Открыть **Actions** в репозитории, дождаться завершения job `Build APK` (~3–5 мин).

3. Скачать APK: в успешном run внизу есть артефакт **`task-manager-debug-apk`**.

4. Установить на телефон:
   - перенести `.apk` на устройство;
   - включить «Установка из неизвестных источников» для файлового менеджера / браузера;
   - открыть файл и подтвердить установку.

> Сборка не подписана production-ключом — это **debug APK**. Для публикации в Google Play нужен release-keystore (см. ниже).

## Способ 2 — Локально (требует Android Studio)

### Что нужно поставить один раз

1. **Java JDK 21** ([Temurin](https://adoptium.net/temurin/releases/?version=21)).
2. **Android Studio** ([download](https://developer.android.com/studio)) — он сам поставит Android SDK и установит переменные окружения.
3. В **Settings → System → Environment Variables** убедиться, что заданы:
   - `JAVA_HOME` (на папку JDK)
   - `ANDROID_HOME` (по умолчанию `%LOCALAPPDATA%\Android\Sdk`)

### Сборка

```bash
npm install
npm run cap:sync          # build + копирует web-bundle в android/
cd android
./gradlew assembleDebug   # Windows: .\gradlew.bat assembleDebug
```

APK будет здесь:

```
android/app/build/outputs/apk/debug/app-debug.apk
```

### Установка на подключённое устройство

```bash
adb install -r android/app/build/outputs/apk/debug/app-debug.apk
```

Или открыть проект в Android Studio:

```bash
npm run android:open
```

…и нажать **Run** ▶️.

## Release-сборка (подписанный APK для распространения)

1. Создать keystore (один раз):

   ```bash
   keytool -genkey -v -keystore release.keystore -alias task-manager \
     -keyalg RSA -keysize 2048 -validity 10000
   ```

2. Поместить `release.keystore` в `android/app/` (он уже в `.gitignore`).

3. Добавить в `android/app/build.gradle` (внутри `android { ... }`):

   ```groovy
   signingConfigs {
       release {
           storeFile file("release.keystore")
           storePassword System.getenv("KEYSTORE_PASS")
           keyAlias "task-manager"
           keyPassword System.getenv("KEY_PASS")
       }
   }
   buildTypes {
       release {
           signingConfig signingConfigs.release
           minifyEnabled true
       }
   }
   ```

4. Сборка:

   ```bash
   set KEYSTORE_PASS=...   # Linux/Mac: export
   set KEY_PASS=...
   cd android
   ./gradlew assembleRelease
   # или для Play: ./gradlew bundleRelease  → .aab
   ```

## Обновление кода в APK

Любое изменение в `src/` требует:

```bash
npm run cap:sync   # build + sync
# далее обычная сборка APK (CI или локально)
```

## Иконки и сплеш-скрин

Регенерируются из `public/favicon.svg`:

```bash
npm run assets:generate
```

Замените `public/favicon.svg` на свой логотип → запустите команду → пересоберите APK.

## Нативные интеграции

Подключены официальные плагины Capacitor:

| Плагин | Что даёт |
|--------|----------|
| `@capacitor/local-notifications` | Реальные системные уведомления для напоминаний (планируются через ОС, работают даже если приложение закрыто) |
| `@capacitor/app` | Перехват системной кнопки **Назад** — закрывает модалку / detail / поиск / фильтры, выходит только когда ничего больше не закрыть |
| `@capacitor/status-bar` | Цвет статус-бара синхронно меняется с темой приложения |
| `@capacitor/splash-screen` | Splash скрывается после полного mount React-приложения (без визуального белого мига) |

При первом запуске Android спросит разрешение на уведомления — это нужно, чтобы напоминания работали.

## Что осталось

- **Web Speech API (голос)** — работает не во всех WebView. Если нужен надёжный голос — подключить нативный `@capacitor-community/speech-recognition`.
- **iOS-сборка** — `npx cap add ios` (потребует macOS + Xcode).
- **Sync через бэкенд** — задачи сейчас только в `localStorage` устройства.
