@echo off
echo ============================================
echo   Android Environment Check
echo ============================================
echo.

echo [1/5] Java (JDK 17 required)
"E:\AndroidBuild\jdk17\bin\java.exe" -version 2>&1
if errorlevel 1 (echo   [X] java not found) else (echo   [OK] java available)
echo.

echo [2/5] JAVA_HOME
if defined JAVA_HOME (echo   [OK] JAVA_HOME=%JAVA_HOME%) else (echo   [!] JAVA_HOME not set)
echo.

echo [3/5] Android SDK
if exist "E:\Asdk\platforms\android-36" (echo   [OK] SDK android-36 found) else (echo   [X] SDK android-36 missing)
if exist "E:\Asdk\platform-tools\adb.exe" (echo   [OK] adb found) else (echo   [X] adb missing)
echo.

echo [4/5] Gradle
if exist "E:\AGradle\gradle-8.14.3\bin\gradle.bat" (echo   [OK] Gradle 8.14.3 found) else (echo   [X] Gradle missing)
echo.

echo [5/5] Gradle Wrapper
if exist "%~dp0gradle\wrapper\gradle-wrapper.jar" (echo   [OK] wrapper jar exists) else (echo   [X] wrapper jar missing)
echo.

echo ============================================
echo   Run build.bat to compile the project.
echo ============================================
pause
