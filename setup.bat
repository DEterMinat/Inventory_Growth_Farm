@echo off
echo 🌱 Growth Farm - Setup Script (Windows)
echo ========================================

:: Check if Node.js is installed
where node >nul 2>nul
if errorlevel 1 (
    echo [ERROR] Node.js is not installed. Please install Node.js v16 or higher.
    pause
    exit /b 1
)

echo [INFO] Node.js version: 
node --version

:: Check if npm is installed
where npm >nul 2>nul
if errorlevel 1 (
    echo [ERROR] npm is not installed. Please install npm.
    pause
    exit /b 1
)

:: Setup Backend
echo.
echo [INFO] Setting up Backend...
cd BACKEND

:: Install dependencies
echo [INFO] Installing backend dependencies...
call npm install

:: Check if .env file exists
if not exist ".env" (
    echo [INFO] Creating .env file from template...
    copy .env.example .env
    echo [WARNING] Please edit .env file with your database credentials before running the server.
)

:: Setup Frontend
echo.
echo [INFO] Setting up Frontend...
cd ..\FRONTEND\Inventory_Growth_farm

:: Install dependencies
echo [INFO] Installing frontend dependencies...
call npm install

:: Go back to root
cd ..\..

:: Create run scripts
echo.
echo [INFO] Creating run scripts...

:: Create backend run script
echo @echo off > run-backend.bat
echo echo 🚀 Starting Growth Farm Backend... >> run-backend.bat
echo cd BACKEND >> run-backend.bat
echo npm run dev >> run-backend.bat

:: Create frontend run script
echo @echo off > run-frontend.bat
echo echo 📱 Starting Growth Farm Frontend... >> run-frontend.bat
echo cd FRONTEND\Inventory_Growth_farm >> run-frontend.bat
echo npm start >> run-frontend.bat

:: Create database seeding script
echo @echo off > seed-database.bat
echo echo 🌱 Seeding Growth Farm Database... >> seed-database.bat
echo cd BACKEND >> seed-database.bat
echo node seeds\seedDatabase.js >> seed-database.bat
echo pause >> seed-database.bat

echo [INFO] Setup scripts created successfully!

echo.
echo 🎉 Setup completed!
echo.
echo 📋 Next steps:
echo 1. Edit BACKEND\.env with your database credentials
echo 2. Create MySQL database: CREATE DATABASE growth_farm_db;
echo 3. Run database seeding: seed-database.bat
echo 4. Start the application:
echo    - Backend only: run-backend.bat
echo    - Frontend only: run-frontend.bat
echo.
echo 🔑 Default login credentials:
echo    Username: admin
echo    Password: admin123
echo.
echo 📚 API Documentation: http://localhost:3000/health
echo 📱 Mobile App: http://localhost:8081

pause
