@echo off
echo 🌱 Growth Farm - Quick Start (Windows)
echo ===================================== 
echo.

REM Check if we're in the right directory
if not exist "BACKEND" (
    echo ❌ Error: BACKEND folder not found
    echo Please run this script from the Growth Farm root directory
    pause
    exit /b 1
)

if not exist "FRONTEND" (
    echo ❌ Error: FRONTEND folder not found  
    echo Please run this script from the Growth Farm root directory
    pause
    exit /b 1
)

echo 📋 Pre-flight checks:
echo ✅ Project structure verified

REM Check Node.js
where node >nul 2>nul
if errorlevel 1 (
    echo ❌ Node.js not found. Please install Node.js v16 or higher
    pause
    exit /b 1
)

for /f "tokens=*" %%i in ('node --version') do set NODE_VERSION=%%i
echo ✅ Node.js %NODE_VERSION% found

REM Check npm
where npm >nul 2>nul
if errorlevel 1 (
    echo ❌ npm not found. Please install npm
    pause
    exit /b 1
)

echo ✅ npm found
echo.

echo 🚀 Growth Farm Quick Start Options:
echo.
echo 1) Start Backend only
echo 2) Start Frontend only  
echo 3) Start Both (recommended)
echo 4) Setup only (install dependencies)
echo 5) Seed database
echo.
set /p choice=Enter your choice (1-5): 

if "%choice%"=="1" goto start_backend
if "%choice%"=="2" goto start_frontend
if "%choice%"=="3" goto start_both
if "%choice%"=="4" goto setup_only
if "%choice%"=="5" goto seed_db
echo ❌ Invalid choice
pause
exit /b 1

:start_backend
echo.
echo 🔧 Starting Backend API server...
cd BACKEND

if not exist ".env" (
    echo 📝 Creating .env file...
    copy .env.example .env
    echo ⚠️  Please configure your database settings in BACKEND\.env
)

echo 📦 Installing backend dependencies...
call npm install

echo 🌱 Starting server on http://localhost:3000
echo Press Ctrl+C to stop the server
call npm start
goto end

:start_frontend
echo.
echo 📱 Starting Frontend mobile app...
cd FRONTEND\Inventory_Growth_farm

echo 📦 Installing frontend dependencies...
call npm install

echo 🔥 Starting Expo development server...
echo The app will be available at http://localhost:8081
call npm start
goto end

:start_both
echo.
echo 🔧 Starting Backend API server...
cd BACKEND

if not exist ".env" (
    echo 📝 Creating .env file...
    copy .env.example .env
    echo ⚠️  Please configure your database settings in BACKEND\.env
)

echo 📦 Installing backend dependencies...
call npm install

start "Growth Farm Backend" cmd /k "npm start"
echo ✅ Backend started in separate window

echo.
echo 📱 Starting Frontend mobile app...
cd ..\FRONTEND\Inventory_Growth_farm

echo 📦 Installing frontend dependencies...
call npm install

echo 🔥 Starting Expo development server...
start "Growth Farm Frontend" cmd /k "npm start"
echo ✅ Frontend started in separate window

echo.
echo ✅ Growth Farm is running!
echo 🔗 Backend API: http://localhost:3000
echo 📱 Frontend App: http://localhost:8081
echo.
echo 📖 Default admin login:
echo    Username: admin
echo    Password: admin123
echo.
echo Both services are running in separate windows.
echo Close those windows to stop the services.
goto end

:setup_only
echo.
echo 📦 Installing dependencies only...

echo Installing backend dependencies...
cd BACKEND
call npm install

echo Installing frontend dependencies...
cd ..\FRONTEND\Inventory_Growth_farm
call npm install

cd ..\..
echo ✅ Dependencies installed successfully!
echo Run this script again to start services.
goto end

:seed_db
echo.
echo 🌱 Seeding database with sample data...
cd BACKEND

if not exist ".env" (
    echo 📝 Creating .env file...
    copy .env.example .env
    echo ⚠️  Please configure your database settings in BACKEND\.env first
    echo Then run this option again.
    pause
    goto end
)

echo 📦 Installing dependencies if needed...
call npm install

echo 🗃️ Seeding database...
call npm run seed

if %ERRORLEVEL% EQU 0 (
    echo ✅ Database seeded successfully!
    echo.
    echo 👤 Sample user accounts created:
    echo    Admin: admin / admin123
    echo    Manager: manager1 / manager123  
    echo    Operator: operator1 / operator123
) else (
    echo ❌ Database seeding failed
    echo Please check your database configuration in .env
)
goto end

:end
echo.
pause
