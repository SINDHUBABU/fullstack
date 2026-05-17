@echo off
echo Starting ArtVerse Full Stack Platform...
echo ========================================

:: Check for Java
java -version >nul 2>&1
if %errorlevel% neq 0 (
    echo Error: Java is not installed or not in PATH! Please install Java 17+.
    pause
    exit /b
)

:: Check for Node
node -v >nul 2>&1
if %errorlevel% neq 0 (
    echo Error: Node.js is not installed or not in PATH! Please install Node.
    pause
    exit /b
)

:: Start Backend
echo Launching Spring Boot Backend...
start cmd /k "cd backend && mvnw.cmd spring-boot:run"

:: Start Frontend
echo Launching React Vite Frontend...
start cmd /k "cd frontend && npm.cmd run dev"

echo ========================================
echo Backend will be running at: http://localhost:8080
echo Frontend will be running at: http://localhost:5173
echo ========================================
pause
