# Growth Farm Backend API

ระบบจัดการสินค้าคงคลังสำหรับฟาร์มเกษตร (Growth Farm Inventory Management System)

## 🌱 ภาพรวม

Growth Farm Backend เป็น REST API ที่พัฒนาด้วย Node.js, Express.js และ MySQL สำหรับจัดการระบบสินค้าคงคลังของฟาร์มเกษตร รองรับการจัดการสินค้า การสั่งซื้อ การติดตามสต็อก และการออกรายงาน

## 🚀 เทคโนโลยีที่ใช้

- **Node.js** - JavaScript Runtime
- **Express.js** - Web Framework
- **MySQL** - Database
- **Sequelize** - ORM
- **JWT** - Authentication
- **Bcrypt** - Password Hashing
- **Joi** - Validation
- **Moment.js** - Date/Time Handling

## 📋 ความสามารถหลัก

### 🔐 Authentication & Authorization
- ระบบล็อกอิน/ล็อกเอาท์
- JWT Token Authentication
- Role-based Access Control (Admin, Manager, Operator, Viewer)
- Profile Management

### 📦 Inventory Management
- จัดการรายการสินค้า (CRUD)
- ติดตามสต็อกสินค้า
- การปรับปรุงจำนวนสินค้า (เข้า/ออก)
- แจ้งเตือนสต็อกต่ำ
- จัดหมวดหมู่สินค้า

### 🛒 Order Management
- สร้างคำสั่งซื้อ
- ติดตามสถานะคำสั่งซื้อ
- รับสินค้าและอัพเดทสต็อก
- จัดการซัพพลายเออร์

### 📊 Reporting & Analytics
- รายงานสินค้าคงคลัง
- รายงานการทำธุรกรรม
- รายงานคำสั่งซื้อ
- Dashboard สรุป

### 📝 Activity Logging
- บันทึกการเข้า/ออกสินค้า
- ติดตามประวัติการเปลี่ยนแปลง
- Audit Trail

## 🛠️ การติดตั้งและเรียกใช้

### ข้อกำหนดเบื้องต้น
- Node.js (v16 หรือสูงกว่า)
- MySQL (v8.0 หรือสูงกว่า)
- npm หรือ yarn

### ขั้นตอนการติดตั้ง

1. **Clone Repository**
   ```bash
   git clone <repository-url>
   cd BACKEND
   ```

2. **ติดตั้ง Dependencies**
   ```bash
   npm install
   ```

3. **สร้างไฟล์ Environment**
   ```bash
   cp .env.example .env
   ```

4. **แก้ไขการตั้งค่าใน .env**
   ```env
   # Database Configuration
   DB_HOST=localhost
   DB_PORT=3306
   DB_NAME=growth_farm_db
   DB_USER=root
   DB_PASSWORD=your_password

   # JWT Configuration
   JWT_SECRET=your_super_secret_jwt_key
   JWT_EXPIRES_IN=24h

   # Server Configuration
   PORT=3000
   NODE_ENV=development
   ```

5. **สร้างฐานข้อมูล**
   ```sql
   CREATE DATABASE growth_farm_db;
   ```

6. **เรียกใช้ Database Migration และ Seeding**
   ```bash
   npm run seed
   ```

7. **เริ่มต้น Server**
   ```bash
   # Development
   npm run dev

   # Production
   npm start
   ```

## 📚 API Documentation

### Base URL
```
http://119.59.102.61:30088/api
```

### Authentication Endpoints
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/auth/login` | เข้าสู่ระบบ |
| GET | `/auth/profile` | ดูข้อมูลโปรไฟล์ |
| PUT | `/auth/profile` | อัพเดทโปรไฟล์ |
| POST | `/auth/change-password` | เปลี่ยนรหัสผ่าน |

### Inventory Endpoints
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/inventory` | ดูรายการสินค้าทั้งหมด |
| GET | `/inventory/:id` | ดูรายละเอียดสินค้า |
| POST | `/inventory` | เพิ่มสินค้าใหม่ |
| PUT | `/inventory/:id` | แก้ไขข้อมูลสินค้า |
| POST | `/inventory/:id/adjust` | ปรับปรุงจำนวนสินค้า |
| DELETE | `/inventory/:id` | ลบสินค้า |
| GET | `/inventory/alerts/low-stock` | ดูสินค้าที่สต็อกต่ำ |

### Orders Endpoints
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/orders` | ดูรายการคำสั่งซื้อ |
| GET | `/orders/:id` | ดูรายละเอียดคำสั่งซื้อ |
| POST | `/orders` | สร้างคำสั่งซื้อใหม่ |
| PUT | `/orders/:id/status` | อัพเดทสถานะคำสั่งซื้อ |
| POST | `/orders/:id/receive` | รับสินค้าจากคำสั่งซื้อ |
| DELETE | `/orders/:id` | ยกเลิกคำสั่งซื้อ |

### Reports Endpoints
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/reports/inventory` | รายงานสินค้าคงคลัง |
| GET | `/reports/transactions` | รายงานการทำธุรกรรม |
| GET | `/reports/orders` | รายงานคำสั่งซื้อ |
| GET | `/reports/dashboard` | สรุปข้อมูลหน้าแดชบอร์ด |

### Logs Endpoints
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/logs` | ดูประวัติการทำธุรกรรม |
| GET | `/logs/item/:itemId` | ดูประวัติของสินค้าแต่ละรายการ |

## 🔧 การกำหนดค่า

### Database Schema
ระบบใช้ฐานข้อมูล MySQL ที่ประกอบด้วยตารางหลัก:
- `users` - ข้อมูลผู้ใช้
- `inventory_items` - ข้อมูลสินค้า
- `inventory_logs` - ประวัติการเข้า/ออกสินค้า
- `orders` - คำสั่งซื้อ
- `order_items` - รายการสินค้าในคำสั่งซื้อ

### User Roles
- **Admin**: สิทธิ์เต็มทุกฟังก์ชัน
- **Manager**: จัดการสินค้า สั่งซื้อ ดูรายงาน
- **Operator**: ปรับปรุงสต็อก สั่งซื้อ
- **Viewer**: ดูข้อมูลเท่านั้น

## 🧪 การทดสอบ

```bash
# รันการทดสอบ
npm test

# รันการทดสอบแบบ watch mode
npm run test:watch
```

## 📈 การ Monitor และ Logging

- ใช้ Morgan สำหรับ HTTP request logging
- Error handling และ logging ระดับ application
- Health check endpoint: `/health`

## 🔒 Security Features

- Helmet.js สำหรับ security headers
- Rate limiting
- Input validation ด้วย Joi
- Password hashing ด้วย bcrypt
- JWT token expiration

## 🚀 การ Deploy

### การตั้งค่าสำหรับ Production

1. **ตั้งค่า Environment Variables**
   ```env
   NODE_ENV=production
   JWT_SECRET=secure_production_secret
   DB_HOST=production_db_host
   ```

2. **Install PM2 สำหรับ Process Management**
   ```bash
   npm install -g pm2
   pm2 start server.js --name "growth-farm-api"
   ```

3. **Setup Nginx Reverse Proxy** (แนะนำ)

## 🤝 Default Users

หลังจากรัน seeding แล้ว จะมี user เริ่มต้น:

| Username | Password | Role | Description |
|----------|----------|------|-------------|
| admin | admin123 | admin | ผู้ดูแลระบบ |
| manager1 | manager123 | manager | ผู้จัดการ |
| operator1 | operator123 | operator | ผู้ปฏิบัติการ |

## 📞 การติดต่อและสนับสนุน

หากมีปัญหาหรือข้อสงสัย กรุณาติดต่อทีมพัฒนา Growth Farm

---

**Growth Farm Backend API v1.0**  
พัฒนาโดย Growth Farm Development Team  
© 2025 Anjaree Foundation
