import java.net.URI
import org.gradle.api.DefaultTask
import org.gradle.api.provider.Property
import org.gradle.api.tasks.Input
import org.gradle.api.tasks.TaskAction

plugins {
  alias(libs.plugins.android.application)
  alias(libs.plugins.kotlin.compose)
  alias(libs.plugins.google.devtools.ksp)
  alias(libs.plugins.secrets)
}

fun allowedApiBaseUrl(value: String, allowEmulatorHttp: Boolean): Boolean {
  val uri = runCatching { URI(value) }.getOrNull() ?: return false
  if (uri.rawUserInfo != null || uri.query != null || uri.fragment != null) return false
  if (uri.host.isNullOrBlank()) return false
  return uri.scheme == "https" ||
    (allowEmulatorHttp && uri.scheme == "http" && uri.host == "10.0.2.2")
}

val configuredReleaseApiUrl = providers.gradleProperty("patientApiBaseUrl")
  .orElse(providers.gradleProperty("reportAssistantBaseUrl"))
  .orNull
val releaseApiUrlForConfiguration = configuredReleaseApiUrl ?: "https://api.invalid"

android {
  namespace = "com.example"
  compileSdk { version = release(36) { minorApiLevel = 1 } }

  defaultConfig {
    applicationId = "com.aistudio.ocuagent.ptcare"
    minSdk = 24
    targetSdk = 36
    versionCode = 1
    versionName = "1.0"

    testInstrumentationRunner = "androidx.test.runner.AndroidJUnitRunner"
  }

  // Do not remove or modify these signingConfigs. They are necessary for building, installing,
  // and updating Android apps in AI Studio.
  signingConfigs {
    create("release") {
      val keystorePath = System.getenv("KEYSTORE_PATH") ?: "${rootDir}/my-upload-key.jks"
      storeFile = file(keystorePath)
      storePassword = System.getenv("STORE_PASSWORD")
      keyAlias = "upload"
      keyPassword = System.getenv("KEY_PASSWORD")
    }
    create("debugConfig") {
      storeFile = file("${rootDir}/debug.keystore")
      storePassword = "android"
      keyAlias = "androiddebugkey"
      keyPassword = "android"
    }
  }

  buildTypes {
    release {
      buildConfigField("String", "PATIENT_API_BASE_URL", "\"$releaseApiUrlForConfiguration\"")
      buildConfigField("String", "REPORT_ASSISTANT_BASE_URL", "\"$releaseApiUrlForConfiguration\"")
      isCrunchPngs = false
      isMinifyEnabled = false
      proguardFiles(getDefaultProguardFile("proguard-android-optimize.txt"), "proguard-rules.pro")
      // Do not remove or modify this signingConfig assignment. It is necessary for Android apps in
      // AI Studio.
      signingConfig = signingConfigs.getByName("release")
    }
    debug {
      val assistantUrl = providers.gradleProperty("reportAssistantBaseUrl").getOrElse("http://10.0.2.2:8000")
      require(allowedApiBaseUrl(assistantUrl, allowEmulatorHttp = true)) { "Use HTTPS except for the Android emulator host" }
      val apiUrl = providers.gradleProperty("patientApiBaseUrl").getOrElse(assistantUrl)
      require(allowedApiBaseUrl(apiUrl, allowEmulatorHttp = true)) { "Use HTTPS except for the Android emulator host" }
      buildConfigField("String", "PATIENT_API_BASE_URL", "\"$apiUrl\"")
      buildConfigField("String", "REPORT_ASSISTANT_BASE_URL", "\"$assistantUrl\"")
      // Do not remove or modify this signingConfig assignment. It is necessary for Android apps in
      // AI Studio.
      signingConfig = signingConfigs.getByName("debugConfig")
    }
  }
  compileOptions {
    sourceCompatibility = JavaVersion.VERSION_11
    targetCompatibility = JavaVersion.VERSION_11
  }
  buildFeatures {
    compose = true
    buildConfig = true
  }
  dependenciesInfo {
    includeInApk = false
    includeInBundle = true
  }
}

abstract class VerifyReleaseApi : DefaultTask() {
  @get:Input abstract val apiConfigured: Property<Boolean>
  @get:Input abstract val validApiUrl: Property<Boolean>

  @TaskAction
  fun verify() {
    require(apiConfigured.get()) { "Set -PpatientApiBaseUrl=https://<your-api-host> for release builds" }
    require(validApiUrl.get()) {
      "Release API URL must be an absolute HTTPS URL without credentials, query or fragment"
    }
  }
}

val verifyReleaseApi = tasks.register<VerifyReleaseApi>("verifyReleaseApi") {
  apiConfigured.set(configuredReleaseApiUrl != null)
  validApiUrl.set(configuredReleaseApiUrl?.let { allowedApiBaseUrl(it, allowEmulatorHttp = false) } == true)
}
tasks.matching { it.name == "preReleaseBuild" }.configureEach {
  dependsOn(verifyReleaseApi)
}

// Configure the Secrets Gradle Plugin to use .env and .env.example files
// to match the convention used in Web projects.
secrets {
  propertiesFileName = ".env"
  defaultPropertiesFileName = ".env.example"
}

// Some unused dependencies are commented out below instead of being removed.
// This makes it easy to add them back in the future if needed.
dependencies {
  implementation(platform(libs.androidx.compose.bom))
  // implementation(libs.accompanist.permissions)
  implementation(libs.androidx.activity.compose)
  // implementation(libs.androidx.camera.camera2)
  // implementation(libs.androidx.camera.core)
  // implementation(libs.androidx.camera.lifecycle)
  // implementation(libs.androidx.camera.view)
  implementation(libs.androidx.compose.material.icons.core)
  implementation(libs.androidx.compose.material.icons.extended)
  implementation(libs.androidx.compose.material3)
  implementation(libs.androidx.compose.ui)
  implementation(libs.androidx.compose.ui.graphics)
  implementation(libs.androidx.compose.ui.tooling.preview)
  implementation(libs.androidx.core.ktx)
  // implementation(libs.androidx.datastore.preferences)
  implementation(libs.androidx.lifecycle.runtime.compose)
  implementation(libs.androidx.lifecycle.runtime.ktx)
  implementation(libs.androidx.lifecycle.viewmodel.compose)
  implementation(libs.androidx.navigation.compose)
  implementation(libs.androidx.room.ktx)
  implementation(libs.androidx.room.runtime)
  // implementation(libs.coil.compose)
  implementation(libs.converter.moshi)
  implementation(libs.kotlinx.coroutines.android)
  implementation(libs.kotlinx.coroutines.core)
  implementation(libs.logging.interceptor)
  implementation(libs.moshi.kotlin)
  implementation(libs.okhttp)
  // implementation(libs.play.services.location)
  implementation(libs.retrofit)
  testImplementation(libs.androidx.compose.ui.test.junit4)
  testImplementation(libs.androidx.junit)
  testImplementation(libs.junit)
  testImplementation(libs.kotlinx.coroutines.test)
  androidTestImplementation(platform(libs.androidx.compose.bom))
  androidTestImplementation(libs.androidx.compose.ui.test.junit4)
  androidTestImplementation(libs.androidx.espresso.core)
  androidTestImplementation(libs.androidx.junit)
  androidTestImplementation(libs.androidx.runner)
  debugImplementation(libs.androidx.compose.ui.test.manifest)
  debugImplementation(libs.androidx.compose.ui.tooling)
  "ksp"(libs.androidx.room.compiler)
  "ksp"(libs.moshi.kotlin.codegen)
}
