const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const InventoryCategory = sequelize.define('InventoryCategory', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    name: {
      type: DataTypes.STRING(255),
      allowNull: false,
      comment: 'ชื่อหมวดหมู่สินค้า'
    },
    description: {
      type: DataTypes.TEXT,
      comment: 'คำอธิบายหมวดหมู่'
    },
    code: {
      type: DataTypes.STRING(20),
      unique: true,
      comment: 'รหัสหมวดหมู่'
    },
    icon: {
      type: DataTypes.STRING(100),
      comment: 'ไอคอนหมวดหมู่'
    },
    color: {
      type: DataTypes.STRING(20),
      comment: 'สีของหมวดหมู่'
    },
    parentId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'inventory_categories_GrowthFarm',
        key: 'id'
      },
      comment: 'หมวดหมู่แม่'
    },
    sortOrder: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      comment: 'ลำดับการแสดง'
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
      comment: 'สถานะการใช้งาน'
    }
  }, {
    tableName: 'inventory_categories_GrowthFarm',
    comment: 'หมวดหมู่สินค้าคลัง',
    indexes: [
      {
        fields: ['code']
      },
      {
        fields: ['parentId']
      },
      {
        fields: ['isActive']
      }
    ]
  });

  InventoryCategory.associate = (models) => {
    // Self-referencing association for parent-child categories
    InventoryCategory.belongsTo(models.InventoryCategory, {
      as: 'parent',
      foreignKey: 'parentId'
    });
    
    InventoryCategory.hasMany(models.InventoryCategory, {
      as: 'children',
      foreignKey: 'parentId'
    });

    // Association with inventory items
    InventoryCategory.hasMany(models.InventoryItem, {
      foreignKey: 'categoryId',
      as: 'items'
    });
  };

  return InventoryCategory;
};
