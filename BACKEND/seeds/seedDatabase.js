const { sequelize } = require('../config/database');
const { User, InventoryItem, InventoryLog } = require('../models');
const bcrypt = require('bcrypt');

async function seedDatabase() {
  try {
    console.log('🌱 Starting database seeding...');

    // Create default admin user
    console.log('Creating default admin user...');
    const adminUser = await User.create({
      username: 'admin',
      email: 'admin@growthfarm.com',
      password: 'admin123',
      first_name: 'ผู้ดูแล',
      last_name: 'ระบบ',
      role: 'admin',
      phone: '02-123-4567'
    });

    // Create sample manager user
    console.log('Creating sample manager user...');
    const managerUser = await User.create({
      username: 'manager1',
      email: 'manager@growthfarm.com',
      password: 'manager123',
      first_name: 'สมชาย',
      last_name: 'จัดการ',
      role: 'manager',
      phone: '08-123-4567'
    });

    // Create sample operator user
    console.log('Creating sample operator user...');
    const operatorUser = await User.create({
      username: 'operator1',
      email: 'operator@growthfarm.com',
      password: 'operator123',
      first_name: 'สมหญิง',
      last_name: 'ปฏิบัติการ',
      role: 'operator',
      phone: '09-123-4567'
    });

    // Create sample inventory items
    console.log('Creating sample inventory items...');
    
    const inventoryItems = [
      {
        name: 'เมล็ดพันธุ์ข้าวหอมมะลิ',
        name_en: 'Jasmine Rice Seeds',
        description: 'เมล็ดพันธุ์ข้าวหอมมะลิ 105 คุณภาพดี',
        category: 'seeds',
        quantity: 500,
        unit: 'กก.',
        min_quantity: 50,
        max_quantity: 1000,
        unit_price: 120.00,
        supplier: 'บริษัท เมล็ดพันธุ์ไทย จำกัด',
        location: 'คลังสินค้า A-01',
        created_by: adminUser.id,
        updated_by: adminUser.id
      },
      {
        name: 'ปุ๋ยยูเรีย',
        name_en: 'Urea Fertilizer',
        description: 'ปุ๋ยยูเรีย 46-0-0 สำหรับพืช',
        category: 'fertilizer',
        quantity: 20,
        unit: 'กระสอบ',
        min_quantity: 30,
        max_quantity: 200,
        unit_price: 850.00,
        supplier: 'บริษัท ปุ๋ยไทย จำกัด',
        location: 'คลังสินค้า B-02',
        created_by: adminUser.id,
        updated_by: adminUser.id
      },
      {
        name: 'สารกำจัดวัชพืช',
        name_en: 'Herbicide',
        description: 'สารกำจัดวัชพืชสำหรับข้าว',
        category: 'pesticide',
        quantity: 50,
        unit: 'ลิตร',
        min_quantity: 20,
        max_quantity: 100,
        unit_price: 450.00,
        supplier: 'บริษัท เคมีเกษตร จำกัด',
        location: 'คลังสินค้า C-03',
        created_by: adminUser.id,
        updated_by: adminUser.id
      },
      {
        name: 'จอบ',
        name_en: 'Hoe',
        description: 'จอบสำหรับงานเกษตร',
        category: 'tools',
        quantity: 15,
        unit: 'อัน',
        min_quantity: 10,
        max_quantity: 50,
        unit_price: 350.00,
        supplier: 'บริษัท เครื่องมือการเกษตร จำกัด',
        location: 'คลังสินค้า D-04',
        created_by: managerUser.id,
        updated_by: managerUser.id
      },
      {
        name: 'เครื่องฉีดยา',
        name_en: 'Sprayer',
        description: 'เครื่องฉีดยาแบบหิ้ว 16 ลิตร',
        category: 'equipment',
        quantity: 8,
        unit: 'เครื่อง',
        min_quantity: 5,
        max_quantity: 20,
        unit_price: 2500.00,
        supplier: 'บริษัท เครื่องจักรการเกษตร จำกัด',
        location: 'คลังสินค้า E-05',
        created_by: managerUser.id,
        updated_by: managerUser.id
      }
    ];

    const createdItems = [];
    for (const itemData of inventoryItems) {
      const item = await InventoryItem.create(itemData);
      createdItems.push(item);
      
      // Create initial inventory log for each item
      await InventoryLog.create({
        item_id: item.id,
        transaction_type: 'in',
        quantity: item.quantity,
        quantity_before: 0,
        quantity_after: item.quantity,
        note: 'สต็อกเริ่มต้น - นำเข้าข้อมูลครั้งแรก',
        created_by: item.created_by,
        transaction_date: new Date()
      });
    }

    // Create some sample transaction logs
    console.log('Creating sample transaction logs...');
    
    const sampleLogs = [
      {
        item_id: createdItems[0].id, // Rice seeds
        transaction_type: 'out',
        quantity: -100,
        quantity_before: 500,
        quantity_after: 400,
        note: 'เบิกเมล็ดพันธุ์สำหรับปลูกในแปลงที่ 1',
        created_by: operatorUser.id,
        transaction_date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000) // 2 days ago
      },
      {
        item_id: createdItems[1].id, // Fertilizer
        transaction_type: 'out',
        quantity: -5,
        quantity_before: 25,
        quantity_after: 20,
        note: 'ใช้ปุ๋ยสำหรับใส่ข้าว',
        created_by: operatorUser.id,
        transaction_date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000) // 1 day ago
      },
      {
        item_id: createdItems[2].id, // Herbicide
        transaction_type: 'out',
        quantity: -10,
        quantity_before: 60,
        quantity_after: 50,
        note: 'ฉีดกำจัดวัชพืชในแปลงข้าว',
        created_by: operatorUser.id,
        transaction_date: new Date(Date.now() - 3 * 60 * 60 * 1000) // 3 hours ago
      }
    ];

    for (const logData of sampleLogs) {
      await InventoryLog.create(logData);
      
      // Update item quantity
      const item = await InventoryItem.findByPk(logData.item_id);
      await item.update({ quantity: logData.quantity_after });
    }

    console.log('✅ Database seeding completed successfully!');
    console.log('');
    console.log('🔑 Default login credentials:');
    console.log('Admin: username=admin, password=admin123');
    console.log('Manager: username=manager1, password=manager123');
    console.log('Operator: username=operator1, password=operator123');
    console.log('');

  } catch (error) {
    console.error('❌ Error seeding database:', error);
    throw error;
  }
}

// Run seeding if called directly
if (require.main === module) {
  const { testConnection, initializeDatabase } = require('../config/database');
  
  (async () => {
    try {
      await testConnection();
      await initializeDatabase();
      await seedDatabase();
      process.exit(0);
    } catch (error) {
      console.error('Failed to seed database:', error);
      process.exit(1);
    }
  })();
}

module.exports = { seedDatabase };
