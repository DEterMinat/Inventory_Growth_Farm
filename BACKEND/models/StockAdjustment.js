const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const StockAdjustment = sequelize.define('StockAdjustment', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    adjustmentNumber: {
      type: DataTypes.STRING(50),
      unique: true,
      allowNull: false,
      comment: 'หมายเลขการปรับปรุงสต็อก'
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
    adjustmentType: {
      type: DataTypes.ENUM('INCREASE', 'DECREASE', 'RECOUNT', 'DAMAGE', 'EXPIRED', 'THEFT', 'RETURN'),
      allowNull: false,
      comment: 'ประเภทการปรับปรุง'
    },
    systemQuantity: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      comment: 'จำนวนในระบบ'
    },
    physicalQuantity: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      comment: 'จำนวนจริง'
    },
    adjustmentQuantity: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      comment: 'จำนวนที่ปรับ'
    },
    unitCost: {
      type: DataTypes.DECIMAL(10, 2),
      comment: 'ต้นทุนต่อหน่วย'
    },
    totalCost: {
      type: DataTypes.DECIMAL(15, 2),
      comment: 'ต้นทุนรวม'
    },
    reason: {
      type: DataTypes.STRING(255),
      allowNull: false,
      comment: 'เหตุผล'
    },
    description: {
      type: DataTypes.TEXT,
      comment: 'รายละเอียด'
    },
    countedBy: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'users_GrowthFarm',
        key: 'id'
      },
      comment: 'ผู้นับสต็อก'
    },
    verifiedBy: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'users_GrowthFarm',
        key: 'id'
      },
      comment: 'ผู้ตรวจสอบ'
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
    countDate: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
      comment: 'วันที่นับสต็อก'
    },
    verifiedDate: {
      type: DataTypes.DATE,
      comment: 'วันที่ตรวจสอบ'
    },
    approvedDate: {
      type: DataTypes.DATE,
      comment: 'วันที่อนุมัติ'
    },
    status: {
      type: DataTypes.ENUM('DRAFT', 'PENDING', 'VERIFIED', 'APPROVED', 'REJECTED'),
      defaultValue: 'DRAFT',
      comment: 'สถานะ'
    },
    batchNumber: {
      type: DataTypes.STRING(100),
      comment: 'หมายเลข Batch'
    },
    serialNumber: {
      type: DataTypes.STRING(100),
      comment: 'หมายเลขซีเรียล'
    },
    location: {
      type: DataTypes.STRING(100),
      comment: 'ตำแหน่งในคลัง'
    },
    cycleCountId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      comment: 'รอบการตรวจนับ'
    },
    variance: {
      type: DataTypes.DECIMAL(10, 2),
      comment: 'ผลต่าง'
    },
    variancePercentage: {
      type: DataTypes.DECIMAL(5, 2),
      comment: 'เปอร์เซ็นต์ผลต่าง'
    },
    attachments: {
      type: DataTypes.JSON,
      comment: 'ไฟล์แนบ (รูปภาพ, เอกสาร)'
    },
    notes: {
      type: DataTypes.TEXT,
      comment: 'หมายเหตุ'
    }
  }, {
    tableName: 'stock_adjustments_GrowthFarm',
    comment: 'การปรับปรุงสต็อก',
    indexes: [
      {
        fields: ['adjustmentNumber']
      },
      {
        fields: ['itemId']
      },
      {
        fields: ['warehouseId']
      },
      {
        fields: ['adjustmentType']
      },
      {
        fields: ['countDate']
      },
      {
        fields: ['status']
      },
      {
        fields: ['countedBy']
      }
    ]
  });

  StockAdjustment.associate = (models) => {
    StockAdjustment.belongsTo(models.InventoryItem, {
      foreignKey: 'itemId',
      as: 'item'
    });

    StockAdjustment.belongsTo(models.Warehouse, {
      foreignKey: 'warehouseId',
      as: 'warehouse'
    });

    StockAdjustment.belongsTo(models.User, {
      foreignKey: 'countedBy',
      as: 'counter'
    });

    StockAdjustment.belongsTo(models.User, {
      foreignKey: 'verifiedBy',
      as: 'verifier'
    });

    StockAdjustment.belongsTo(models.User, {
      foreignKey: 'approvedBy',
      as: 'approver'
    });
  };

  return StockAdjustment;
};
