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

    signingConfigs {
        create("release") {
            storeFile = file("../keystore/offers-eg.jks")
            storePassword = "offerseg2026"
            keyAlias = "offers-eg"
            keyPassword = "offerseg2026"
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
