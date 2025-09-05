#!/bin/bash

echo "🌱 Growth Farm - Setup Script"
echo "================================"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    print_error "Node.js is not installed. Please install Node.js v16 or higher."
    exit 1
fi

# Check Node.js version
NODE_VERSION=$(node --version | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 16 ]; then
    print_error "Node.js version 16 or higher is required. Current version: $(node --version)"
    exit 1
fi

print_status "Node.js version: $(node --version) ✓"

# Check if MySQL is installed
if ! command -v mysql &> /dev/null; then
    print_warning "MySQL is not installed or not in PATH. Please ensure MySQL is installed and running."
fi

# Setup Backend
echo ""
print_status "Setting up Backend..."
cd BACKEND

# Install dependencies
print_status "Installing backend dependencies..."
npm install

# Check if .env file exists
if [ ! -f ".env" ]; then
    print_status "Creating .env file from template..."
    cp .env.example .env
    print_warning "Please edit .env file with your database credentials before running the server."
fi

# Setup Frontend
echo ""
print_status "Setting up Frontend..."
cd ../FRONTEND/Inventory_Growth_farm

# Install dependencies
print_status "Installing frontend dependencies..."
npm install

# Go back to root
cd ../..

# Create run script
echo ""
print_status "Creating run scripts..."

# Create backend run script
cat > run-backend.sh << 'EOF'
#!/bin/bash
echo "🚀 Starting Growth Farm Backend..."
cd BACKEND
npm run dev
EOF

# Create frontend run script
cat > run-frontend.sh << 'EOF'
#!/bin/bash
echo "📱 Starting Growth Farm Frontend..."
cd FRONTEND/Inventory_Growth_farm
npm start
EOF

# Create combined run script
cat > run-all.sh << 'EOF'
#!/bin/bash
echo "🌱 Starting Growth Farm - Full Stack"
echo "====================================="

# Function to cleanup background processes
cleanup() {
    echo ""
    echo "Shutting down services..."
    kill $BACKEND_PID $FRONTEND_PID 2>/dev/null
    exit
}

# Set trap to cleanup on script exit
trap cleanup EXIT INT TERM

# Start backend in background
echo "🚀 Starting Backend Server..."
cd BACKEND
npm run dev &
BACKEND_PID=$!
cd ..

# Wait a bit for backend to start
sleep 3

# Start frontend in background
echo "📱 Starting Frontend App..."
cd FRONTEND/Inventory_Growth_farm
npm start &
FRONTEND_PID=$!
cd ../..

echo ""
echo "✅ Both services are starting..."
echo "📊 Backend API: http://localhost:3000"
echo "📱 Frontend App: http://localhost:8081"
echo ""
echo "Press Ctrl+C to stop all services"

# Wait for background processes
wait
EOF

# Make scripts executable
chmod +x run-backend.sh
chmod +x run-frontend.sh
chmod +x run-all.sh

print_status "Run scripts created successfully!"

echo ""
echo "🎉 Setup completed!"
echo ""
echo "📋 Next steps:"
echo "1. Edit BACKEND/.env with your database credentials"
echo "2. Create MySQL database: CREATE DATABASE growth_farm_db;"
echo "3. Run database seeding: cd BACKEND && npm run seed"
echo "4. Start the application:"
echo "   - Backend only: ./run-backend.sh"
echo "   - Frontend only: ./run-frontend.sh"
echo "   - Full stack: ./run-all.sh"
echo ""
echo "🔑 Default login credentials:"
echo "   Username: admin"
echo "   Password: admin123"
echo ""
echo "📚 API Documentation: http://localhost:3000/health"
echo "📱 Mobile App: http://localhost:8081"
