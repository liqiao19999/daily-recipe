@echo off
echo ============================================
echo   MyApp Build Script
echo ============================================
echo.
echo Using local Android environment:
echo   JDK     : E:\AndroidBuild\jdk17
echo   SDK     : E:\Asdk
echo   Gradle  : E:\AGradle\gradle-8.14.3
echo   Cache   : .\.gradle-home (project-local)
echo   AndroidUser: .\.android-home (project-local)
echo.

set JAVA_HOME=E:\AndroidBuild\jdk17
set ANDROID_HOME=E:\Asdk
set ANDROID_SDK_ROOT=E:\Asdk
set ANDROID_USER_HOME=%~dp0.android-home
set GRADLE_USER_HOME=%~dp0.gradle-home
set TMP=%~dp0.tmp
set TEMP=%~dp0.tmp
set PATH=%JAVA_HOME%\bin;%PATH%

cd /d "%~dp0"

echo [1/2] Building Debug APK (online - Aliyun mirror) ...
call "E:\AGradle\gradle-8.14.3\bin\gradle.bat" assembleDebug --no-daemon --console=plain --max-workers=1
if errorlevel 1 (
    echo.
    echo [X] Build FAILED. See errors above.
    pause
    exit /b 1
)

echo.
echo [2/2] Build SUCCESS.
echo APK: %~dp0app\build\outputs\apk\debug\app-debug.apk
echo.
echo Install to device:
echo   E:\Asdk\platform-tools\adb.exe install -r "%~dp0app\build\outputs\apk\debug\app-debug.apk"
pause
