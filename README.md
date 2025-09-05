# Growth Farm - Inventory Management System

## 🌱 ภาพรวมโครงการ

Growth Farm เป็นระบบจัดการสินค้าคงคลังสำหรับฟาร์มเกษตร ที่ออกแบบมาเพื่อช่วยเกษตรกรและผู้ประกอบการด้านการเกษตรในการจัดการสินค้า ติดตามสต็อก และวางแผนการสั่งซื้อได้อย่างมีประสิทธิภาพ

### ✨ คุณสมบัติหลัก

#### 📦 การจัดการสินค้าคงคลัง
- **ติดตามสต็อกแบบเรียลไทม์** - ดูจำนวนสินค้าคงคลังปัจจุบัน
- **การแจ้งเตือนสต็อกต่ำ** - แจ้งเตือนเมื่อสินค้าใกล้หมด
- **จัดหมวดหมู่สินค้า** - แยกประเภทสินค้า (เมล็ดพันธุ์, ปุ๋ย, ยาฆ่าแมลง, เครื่องมือ)
- **บันทึกการเข้า-ออกสินค้า** - ติดตามประวัติการใช้งาน

#### 🛒 การจัดการคำสั่งซื้อ
- **สร้างคำสั่งซื้อ** - จัดทำใบสั่งซื้อสินค้า
- **ติดตามสถานะ** - ติดตามสถานะคำสั่งซื้อ (รอดำเนินการ, จัดส่ง, ส่งมอบแล้ว)
- **จัดการซัพพลายเออร์** - ข้อมูลผู้จำหน่าย

#### 📊 รายงานและการวิเคราะห์
- **รายงานสินค้าคงคลัง** - สรุปยอดคงเหลือ
- **รายงานการทำธุรกรรม** - ประวัติการเข้า-ออกสินค้า
- **รายงานการสั่งซื้อ** - สรุปคำสั่งซื้อรายเดือน/รายปี
- **Dashboard แสดงสถิติ** - ภาพรวมระบบ

#### 👥 การจัดการผู้ใช้
- **ระบบสิทธิ์การใช้งาน** - Admin, Manager, Operator, Viewer
- **ระบบล็อกอิน/ล็อกเอาท์** - ความปลอดภัย
- **จัดการโปรไฟล์** - แก้ไขข้อมูลส่วนตัว

## 🏗️ สถาปัตยกรรมระบบ

### Backend (Node.js + Express + MySQL)
```
BACKEND/
├── config/           # การตั้งค่าฐานข้อมูล
├── models/           # โมเดลฐานข้อมูล
├── routes/           # API endpoints
├── middleware/       # Middleware (auth, validation)
├── seeds/            # ข้อมูลเริ่มต้น
└── server.js         # เซิร์ฟเวอร์หลัก
```

### Frontend (React Native + Expo)
```
FRONTEND/Inventory_Growth_farm/
├── app/
│   └── (tabs)/       # หน้าจอแท็บต่างๆ
├── components/       # คอมโพเนนต์ที่ใช้ร่วมกัน
├── services/         # API service layer
└── constants/        # ค่าคงที่
```

## 🚀 การติดตั้งและใช้งาน

### ข้อกำหนดระบบ
- Node.js v16+
- MySQL v8.0+
- Expo CLI (สำหรับ mobile app)

### ขั้นตอนการติดตั้ง

#### Windows
```bash
# รันสคริปต์ setup
setup.bat
```

#### macOS/Linux
```bash
# ให้สิทธิ์ execute
chmod +x setup.sh

# รันสคริปต์ setup
./setup.sh
```

### การตั้งค่าฐานข้อมูล

1. **สร้างฐานข้อมูล MySQL**
   ```sql
   CREATE DATABASE growth_farm_db;
   ```

2. **แก้ไขไฟล์ .env**
   ```env
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=your_password
   DB_NAME=growth_farm_db
   ```

3. **Seed ข้อมูลเริ่มต้น**
   ```bash
   # Windows
   seed-database.bat
   
   # macOS/Linux
   cd BACKEND && npm run seed
   ```

### การเริ่มใช้งาน

#### Backend API
```bash
# Windows
run-backend.bat

# macOS/Linux
./run-backend.sh
```
เซิร์ฟเวอร์จะทำงานที่: http://localhost:3000

#### Frontend Mobile App
```bash
# Windows
run-frontend.bat

# macOS/Linux  
./run-frontend.sh
```
แอปจะทำงานที่: http://localhost:8081

## 👤 บัญชีผู้ใช้เริ่มต้น

| บทบาท | Username | Password | คำอธิบาย |
|--------|----------|----------|----------|
| Admin | admin | admin123 | ผู้ดูแลระบบ (สิทธิ์เต็ม) |
| Manager | manager1 | manager123 | ผู้จัดการ (จัดการสินค้า, รายงาน) |
| Operator | operator1 | operator123 | ผู้ปฏิบัติการ (ปรับสต็อก, สั่งซื้อ) |

## 📱 หน้าจอและฟังก์ชัน

### 1. หน้าแรก (Home)
- ภาพรวมสถิติสำคัญ
- แจ้งเตือนสต็อกต่ำ
- รายการธุรกรรมล่าสุด

### 2. การจัดการสินค้า (Inventory)
- รายการสินค้าทั้งหมด
- ฟังก์ชันค้นหาและกรอง
- ปรับปรุงจำนวนสต็อก
- บันทึกการเข้า-ออกสินค้า

### 3. Admin Panel (สำหรับผู้ดูแล)
- **Sidebar Navigation**
  - Dashboard
  - Inventory Management  
  - Marketplace
  - Operation Team
  - Plan Management
  - Notifications

- **ฟีเจอร์หลัก**
  - ตารางแสดงสินค้าคงคลัง
  - การแจ้งเตือนสต็อก
  - บันทึกการเข้า-ออกสินค้า
  - ฟอร์มสั่งซื้อสินค้า
  - ระบบรายงาน

### 4. การสำรวจ (Explore)
- ข้อมูลเพิ่มเติมเกี่ยวกับระบบ
- คู่มือการใช้งาน

## 🔧 API Endpoints

### Authentication
- `POST /api/auth/login` - เข้าสู่ระบบ
- `GET /api/auth/profile` - ดูโปรไฟล์
- `PUT /api/auth/profile` - แก้ไขโปรไฟล์

### Inventory
- `GET /api/inventory` - ดูรายการสินค้า
- `POST /api/inventory` - เพิ่มสินค้าใหม่
- `PUT /api/inventory/:id` - แก้ไขสินค้า
- `POST /api/inventory/:id/adjust` - ปรับปรุงสต็อก

### Orders
- `GET /api/orders` - ดูคำสั่งซื้อ
- `POST /api/orders` - สร้างคำสั่งซื้อ
- `PUT /api/orders/:id/status` - อัพเดทสถานะ

### Reports
- `GET /api/reports/inventory` - รายงานสินค้า
- `GET /api/reports/transactions` - รายงานธุรกรรม
- `GET /api/reports/dashboard` - สรุปแดชบอร์ด

## 🔒 ความปลอดภัย

- **JWT Authentication** - ระบบยืนยันตัวตนด้วย Token
- **Role-based Access Control** - จัดสิทธิ์ตามบทบาท
- **Input Validation** - ตรวจสอบข้อมูลนำเข้า
- **Password Hashing** - เข้ารหัสรหัสผ่าน
- **Rate Limiting** - จำกัดจำนวนคำขอ

## 🛠️ การพัฒนาต่อ

### Backend
```bash
cd BACKEND
npm run dev  # development mode with auto-reload
npm test     # run tests
```

### Frontend
```bash
cd FRONTEND/Inventory_Growth_farm
npm start    # start development server
npm run android  # run on Android
npm run ios      # run on iOS
```

## 📊 ตัวอย่างข้อมูล

ระบบมาพร้อมกับข้อมูลตัวอย่าง:
- **เมล็ดพันธุ์ข้าวหอมมะลิ** - 500 กก.
- **ปุ๋ยยูเรีย** - 20 กระสอบ (สต็อกต่ำ)
- **สารกำจัดวัชพืช** - 50 ลิตร  
- **จอบ** - 15 อัน
- **เครื่องฉีดยา** - 8 เครื่อง

## 🐛 การแก้ไขปัญหา

### ปัญหาที่พบบ่อย

1. **ฐานข้อมูลเชื่อมต่อไม่ได้**
   - ตรวจสอบ MySQL service
   - ตรวจสอบการตั้งค่าใน .env

2. **Frontend เชื่อมต่อ Backend ไม่ได้**
   - ตรวจสอบ Backend running ที่ port 3000
   - ตรวจสอบ API_BASE_URL ใน apiService.ts

3. **Authentication ไม่ทำงาน**
   - ตรวจสอบ JWT_SECRET ใน .env
   - ล้าง AsyncStorage ในแอป

## 📞 การสนับสนุน

หากพบปัญหาหรือต้องการความช่วยเหลือ:
- ตรวจสอบ logs ในฝั่ง Backend
- ดู browser console สำหรับ Frontend
- ติดต่อทีมพัฒนา

## 🎯 แผนการพัฒนาในอนาคต

- [ ] การแจ้งเตือนผ่าน Push Notification
- [ ] ระบบ Barcode/QR Code scanning  
- [ ] การส่งออกรายงานเป็น PDF
- [ ] Dashboard แบบ Real-time
- [ ] ระบบการอนุมัติหลายขั้นตอน
- [ ] Mobile app สำหรับ iOS และ Android

---

**Growth Farm Inventory Management System v1.0**  
พัฒนาโดย Growth Farm Development Team  
สนับสนุนโดย Anjaree Foundation  
© 2025 All Rights Reserved
