# Pocket Draw Android project

This project contains the original Pocket Draw interface, launcher artwork and a Java Android host. It uses application ID ink.pocketdraw.share, version code 6 and target SDK 36.

Open this directory in Android Studio with Gradle JDK 17, SDK Platform 36 and Android SDK Build Tools 35.0.0. Sync the project, then run the app on a test device. Check drawing, zoom, colour selection, saving, photo import, sharing, and reopening drafts.

For a private test build run ./gradlew :app:assembleDebug. For an unsigned release bundle run ./gradlew :app:bundleRelease. On Windows use gradlew.bat.

The release must be signed with the correct upload key before submission. No private key or password is included. Do not upload this project ZIP to Play Console.
