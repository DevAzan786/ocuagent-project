# Android patient companion

The Android app is a native Kotlin and Jetpack Compose patient companion. It uses registered-phone OTP, stores patient session material with Android Keystore, and loads patient-scoped approved reports, report history, PDFs, and appointment state from the backend.

## Local build

Install JDK 17 and Android SDK 36.1, set `JAVA_HOME` and `local.properties` for the local SDK path, then run from this directory:

```powershell
.\gradlew.bat :app:testDebugUnitTest :app:assembleDebug
```

The Gradle 9.6.0 wrapper is checked in with distribution checksum verification. The debug API defaults to `http://10.0.2.2:8000` for an Android emulator; physical devices need an HTTPS backend URL or a locally trusted development setup.

## Release artifact

Release builds require an HTTPS backend URL and a provisioned upload keystore. Supply signing values through the build environment; do not commit the keystore or passwords.

```powershell
$env:KEYSTORE_PATH = 'C:\secure\ocuagent-upload.jks'
$env:STORE_PASSWORD = '<from-secret-store>'
$env:KEY_PASSWORD = '<from-secret-store>'
.\gradlew.bat :app:assembleRelease -PpatientApiBaseUrl=https://api.example.org
```

The release task only creates a local artifact. It does not establish device acceptance, live SMS delivery, clinical approval, or deployment. OcuAgent is not ready for clinical production use; review the root README for the current project status.
