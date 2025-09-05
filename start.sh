#!/bin/bash

echo "🌱 Growth Farm - Quick Start Guide"
echo "=================================="
echo ""

# Check if we're in the right directory
if [ ! -d "BACKEND" ] || [ ! -d "FRONTEND" ]; then
    echo "❌ Error: Please run this script from the Growth Farm root directory"
    echo "The directory should contain BACKEND and FRONTEND folders"
    exit 1
fi

echo "📋 Pre-flight checks:"
echo "✅ Project structure verified"

# Check Node.js
if ! command -v node &> /dev/null; then
    echo "❌ Node.js not found. Please install Node.js v16 or higher"
    exit 1
fi
echo "✅ Node.js $(node --version) found"

# Check npm
if ! command -v npm &> /dev/null; then
    echo "❌ npm not found. Please install npm"
    exit 1
fi
echo "✅ npm $(npm --version) found"

# Check MySQL (optional)
if command -v mysql &> /dev/null; then
    echo "✅ MySQL found"
else
    echo "⚠️  MySQL not found in PATH (but may be installed)"
fi

echo ""
echo "🚀 Starting Growth Farm system..."
echo ""

# Function to start backend
start_backend() {
    echo "🔧 Starting Backend API server..."
    cd BACKEND
    if [ ! -f ".env" ]; then
        echo "📝 Creating .env file..."
        cp .env.example .env
        echo "⚠️  Please configure your database settings in BACKEND/.env"
    fi
    
    echo "📦 Installing backend dependencies..."
    npm install
    
    echo "🌱 Starting server on http://localhost:3000"
    npm start &
    BACKEND_PID=$!
    cd ..
}

# Function to start frontend
start_frontend() {
    echo "📱 Starting Frontend mobile app..."
    cd FRONTEND/Inventory_Growth_farm
    
    echo "📦 Installing frontend dependencies..."
    npm install
    
    echo "🔥 Starting Expo development server..."
    npm start &
    FRONTEND_PID=$!
    cd ../..
}

# Trap to kill background processes on script exit
cleanup() {
    echo ""
    echo "🛑 Shutting down Growth Farm..."
    if [ ! -z "$BACKEND_PID" ]; then
        kill $BACKEND_PID 2>/dev/null
    fi
    if [ ! -z "$FRONTEND_PID" ]; then
        kill $FRONTEND_PID 2>/dev/null
    fi
    echo "👋 Goodbye!"
    exit 0
}

trap cleanup INT TERM

# Ask user what to start
echo "What would you like to start?"
echo "1) Backend only"
echo "2) Frontend only" 
echo "3) Both (recommended)"
echo "4) Setup only (install dependencies)"
read -p "Enter your choice (1-4): " choice

case $choice in
    1)
        start_backend
        echo "✅ Backend started. Press Ctrl+C to stop."
        wait $BACKEND_PID
        ;;
    2)
        start_frontend
        echo "✅ Frontend started. Press Ctrl+C to stop."
        wait $FRONTEND_PID
        ;;
    3)
        start_backend
        sleep 3
        start_frontend
        echo ""
        echo "✅ Growth Farm is running!"
        echo "🔗 Backend API: http://localhost:3000"
        echo "📱 Frontend App: http://localhost:8081"
        echo ""
        echo "📖 Default admin login:"
        echo "   Username: admin"
        echo "   Password: admin123"
        echo ""
        echo "Press Ctrl+C to stop all services."
        wait
        ;;
    4)
        echo "📦 Installing dependencies only..."
        cd BACKEND
        npm install
        cd ../FRONTEND/Inventory_Growth_farm
        npm install
        cd ../..
        echo "✅ Dependencies installed. Run this script again to start services."
        ;;
    *)
        echo "❌ Invalid choice. Please run the script again."
        exit 1
        ;;
esac
