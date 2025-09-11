const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const InventoryTransaction = sequelize.define('InventoryTransaction', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    transactionNumber: {
      type: DataTypes.STRING(50),
      unique: true,
      allowNull: false,
      comment: 'หมายเลขธุรกรรม'
    },
    itemId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'inventory_items_GrowthFarm',
        key: 'id'
      },
      comment: 'รายการสินค้า'
    },
    warehouseId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'warehouses_GrowthFarm',
        key: 'id'
      },
      comment: 'คลังสินค้า'
    },
    transactionType: {
      type: DataTypes.ENUM('IN', 'OUT', 'TRANSFER', 'ADJUSTMENT', 'RETURN', 'DAMAGE', 'EXPIRED'),
      allowNull: false,
      comment: 'ประเภทธุรกรรม'
    },
    referenceType: {
      type: DataTypes.ENUM('PURCHASE_ORDER', 'SALES_ORDER', 'TRANSFER_ORDER', 'ADJUSTMENT', 'RETURN', 'MANUAL'),
      comment: 'ประเภทเอกสารอ้างอิง'
    },
    referenceId: {
      type: DataTypes.INTEGER,
      comment: 'ID เอกสารอ้างอิง'
    },
    referenceNumber: {
      type: DataTypes.STRING(100),
      comment: 'หมายเลขเอกสารอ้างอิง'
    },
    quantityBefore: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      comment: 'จำนวนก่อนหน้า'
    },
    quantityChange: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      comment: 'จำนวนที่เปลี่ยนแปลง'
    },
    quantityAfter: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      comment: 'จำนวนหลังการเปลี่ยนแปลง'
    },
    unitCost: {
      type: DataTypes.DECIMAL(10, 2),
      comment: 'ต้นทุนต่อหน่วย'
    },
    totalCost: {
      type: DataTypes.DECIMAL(15, 2),
      comment: 'ต้นทุนรวม'
    },
    batchNumber: {
      type: DataTypes.STRING(100),
      comment: 'หมายเลข Batch'
    },
    serialNumber: {
      type: DataTypes.STRING(100),
      comment: 'หมายเลขซีเรียล'
    },
    expiryDate: {
      type: DataTypes.DATE,
      comment: 'วันหมดอายุ'
    },
    manufacturingDate: {
      type: DataTypes.DATE,
      comment: 'วันที่ผลิต'
    },
    location: {
      type: DataTypes.STRING(100),
      comment: 'ตำแหน่งในคลัง'
    },
    reason: {
      type: DataTypes.STRING(255),
      comment: 'เหตุผล'
    },
    description: {
      type: DataTypes.TEXT,
      comment: 'รายละเอียด'
    },
    userId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'users_GrowthFarm',
        key: 'id'
      },
      comment: 'ผู้ทำรายการ'
    },
    approvedBy: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'users_GrowthFarm',
        key: 'id'
      },
      comment: 'ผู้อนุมัติ'
    },
    transactionDate: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
      comment: 'วันที่ทำรายการ'
    },
    approvedDate: {
      type: DataTypes.DATE,
      comment: 'วันที่อนุมัติ'
    },
    status: {
      type: DataTypes.ENUM('PENDING', 'APPROVED', 'REJECTED', 'CANCELLED'),
      defaultValue: 'APPROVED',
      comment: 'สถานะ'
    },
    tags: {
      type: DataTypes.JSON,
      comment: 'แท็ก'
    },
    metadata: {
      type: DataTypes.JSON,
      comment: 'ข้อมูลเพิ่มเติม'
    },
    attachments: {
      type: DataTypes.JSON,
      comment: 'ไฟล์แนบ'
    }
  }, {
    tableName: 'inventory_transactions_GrowthFarm',
    comment: 'ธุรกรรมคลังสินค้า',
    indexes: [
      {
        fields: ['transactionNumber']
      },
      {
        fields: ['itemId']
      },
      {
        fields: ['warehouseId']
      },
      {
        fields: ['transactionType']
      },
      {
        fields: ['transactionDate']
      },
      {
        fields: ['userId']
      },
      {
        fields: ['status']
      },
      {
        fields: ['referenceType', 'referenceId']
      }
    ]
  });

  InventoryTransaction.associate = (models) => {
    InventoryTransaction.belongsTo(models.InventoryItem, {
      foreignKey: 'itemId',
      as: 'item'
    });

    InventoryTransaction.belongsTo(models.Warehouse, {
      foreignKey: 'warehouseId',
      as: 'warehouse'
    });

    InventoryTransaction.belongsTo(models.User, {
      foreignKey: 'userId',
      as: 'user'
    });

    InventoryTransaction.belongsTo(models.User, {
      foreignKey: 'approvedBy',
      as: 'approver'
    });
  };

  return InventoryTransaction;
};
