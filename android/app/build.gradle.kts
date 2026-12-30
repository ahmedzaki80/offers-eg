import java.util.Properties

plugins {
    id("com.android.application")
}

android {
    namespace = "eg.offers.app"
    compileSdk = 35

    defaultConfig {
        applicationId = "eg.offers.app"
        minSdk = 24
        targetSdk = 35
        versionCode = 1
        versionName = "1.0"
    }

    // The release key is never in the repo. Either put the four values in
    // android/keystore.properties (gitignored) or export them as environment
    // variables, which is what CI does from GitHub secrets. Paths are relative
    // to this module, so the keystore lives at android/keystore/<name>.jks and
    // the value is ../keystore/<name>.jks.
    signingConfigs {
        create("release") {
            val signingProps = Properties().apply {
                val propsFile = rootProject.file("keystore.properties")
                if (propsFile.exists()) propsFile.inputStream().use { load(it) }
            }
            fun setting(key: String, env: String): String? =
                (signingProps.getProperty(key) ?: System.getenv(env))?.takeIf { it.isNotBlank() }

            val storePath = setting("storeFile", "ANDROID_KEYSTORE_PATH")
            val storePass = setting("storePassword", "ANDROID_STORE_PASSWORD")
            val aliasName = setting("keyAlias", "ANDROID_KEY_ALIAS")
            val keyPass = setting("keyPassword", "ANDROID_KEY_PASSWORD")

            val releaseRequested = gradle.startParameter.taskNames.any { it.contains("release", ignoreCase = true) }
            val missing = listOf(
                "storeFile (ANDROID_KEYSTORE_PATH)" to storePath,
                "storePassword (ANDROID_STORE_PASSWORD)" to storePass,
                "keyAlias (ANDROID_KEY_ALIAS)" to aliasName,
                "keyPassword (ANDROID_KEY_PASSWORD)" to keyPass,
            ).filter { it.second == null }.map { it.first }

            if (releaseRequested && missing.isNotEmpty()) {
                throw GradleException(
                    "Release signing is not configured: missing ${missing.joinToString(", ")}. " +
                        "Put them in android/keystore.properties or export them as environment " +
                        "variables. There is deliberately no fallback password in this file."
                )
            }

            storeFile = storePath?.let { file(it) }
            storePassword = storePass
            keyAlias = aliasName
            keyPassword = keyPass
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = false
            signingConfig = signingConfigs.getByName("release")
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
}
