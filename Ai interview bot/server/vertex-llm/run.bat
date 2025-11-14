@echo off
echo ========================================
echo    Vertex AI Python Script Runner
echo ========================================
echo.

echo 📁 Current directory: %CD%
echo.

echo 📦 Installing dependencies...
pip install -r requirements.txt
if %errorlevel% neq 0 (
    echo ❌ Failed to install dependencies
    pause
    exit /b 1
)

echo.
echo 🚀 Running main.py...
echo.
python main.py

echo.
echo ✅ Script completed!
pause

