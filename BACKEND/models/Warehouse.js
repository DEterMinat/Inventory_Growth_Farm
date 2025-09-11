const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Warehouse = sequelize.define('Warehouse', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    warehouseCode: {
      type: DataTypes.STRING(20),
      unique: true,
      allowNull: false,
      comment: 'รหัสคลังสินค้า'
    },
    warehouseName: {
      type: DataTypes.STRING(255),
      allowNull: false,
      comment: 'ชื่อคลังสินค้า'
    },
    description: {
      type: DataTypes.TEXT,
      comment: 'คำอธิบายคลัง'
    },
    address: {
      type: DataTypes.TEXT,
      comment: 'ที่อยู่คลัง'
    },
    latitude: {
      type: DataTypes.DECIMAL(10, 8),
      comment: 'ละติจูด'
    },
    longitude: {
      type: DataTypes.DECIMAL(11, 8),
      comment: 'ลองจิจูด'
    },
    managerId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'users_GrowthFarm',
        key: 'id'
      },
      comment: 'ผู้จัดการคลัง'
    },
    capacity: {
      type: DataTypes.DECIMAL(15, 2),
      comment: 'ความจุคลัง (ตร.ม.)'
    },
    currentUtilization: {
      type: DataTypes.DECIMAL(5, 2),
      defaultValue: 0,
      comment: 'การใช้งานปัจจุบัน (%)'
    },
    warehouseType: {
      type: DataTypes.ENUM('MAIN', 'BRANCH', 'TEMPORARY', 'DISTRIBUTION'),
      defaultValue: 'MAIN',
      comment: 'ประเภทคลัง'
    },
    storageConditions: {
      type: DataTypes.JSON,
      comment: 'เงื่อนไขการเก็บรักษา'
    },
    facilities: {
      type: DataTypes.JSON,
      comment: 'สิ่งอำนวยความสะดวก'
    },
    operatingHours: {
      type: DataTypes.JSON,
      comment: 'เวลาทำการ'
    },
    contactInfo: {
      type: DataTypes.JSON,
      comment: 'ข้อมูลติดต่อ'
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
      comment: 'สถานะการใช้งาน'
    },
    securityLevel: {
      type: DataTypes.ENUM('LOW', 'MEDIUM', 'HIGH', 'MAXIMUM'),
      defaultValue: 'MEDIUM',
      comment: 'ระดับความปลอดภัย'
    },
    automationLevel: {
      type: DataTypes.ENUM('MANUAL', 'SEMI_AUTO', 'FULLY_AUTO'),
      defaultValue: 'MANUAL',
      comment: 'ระดับอัตโนมัติ'
    }
  }, {
    tableName: 'warehouses_GrowthFarm',
    comment: 'คลังสินค้า',
    indexes: [
      {
        fields: ['warehouseCode']
      },
      {
        fields: ['managerId']
      },
      {
        fields: ['warehouseType']
      },
      {
        fields: ['isActive']
      }
    ]
  });

  Warehouse.associate = (models) => {
    Warehouse.belongsTo(models.User, {
      foreignKey: 'managerId',
      as: 'manager'
    });

    Warehouse.hasMany(models.InventoryItem, {
      foreignKey: 'warehouseId',
      as: 'items'
    });

    Warehouse.hasMany(models.InventoryTransaction, {
      foreignKey: 'warehouseId',
      as: 'transactions'
    });

    Warehouse.hasMany(models.StockAdjustment, {
      foreignKey: 'warehouseId',
      as: 'adjustments'
    });
  };

  return Warehouse;
};
