plugins {
    id("com.android.application")
}

android {
    namespace = "dev.batteryhub.agent"
    compileSdk = 35

    defaultConfig {
        applicationId = "dev.batteryhub.agent"
        minSdk = 26
        targetSdk = 35
        versionCode = 4
        versionName = "0.5.0"
    }
}
