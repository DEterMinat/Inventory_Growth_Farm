const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const PurchaseOrder = sequelize.define('PurchaseOrder', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    purchaseOrderNumber: {
      type: DataTypes.STRING(50),
      unique: true,
      allowNull: false,
      comment: 'หมายเลขใบสั่งซื้อ'
    },
    supplierId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'suppliers_GrowthFarm',
        key: 'id'
      },
      comment: 'ผู้จำหน่าย'
    },
    warehouseId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'warehouses_GrowthFarm',
        key: 'id'
      },
      comment: 'คลังรับสินค้า'
    },
    orderDate: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
      comment: 'วันที่สั่งซื้อ'
    },
    expectedDeliveryDate: {
      type: DataTypes.DATE,
      comment: 'วันที่คาดว่าจะได้รับ'
    },
    actualDeliveryDate: {
      type: DataTypes.DATE,
      comment: 'วันที่ได้รับจริง'
    },
    subtotal: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: false,
      defaultValue: 0,
      comment: 'ยอดรวมก่อนภาษี'
    },
    taxAmount: {
      type: DataTypes.DECIMAL(15, 2),
      defaultValue: 0,
      comment: 'ยอดภาษี'
    },
    discountAmount: {
      type: DataTypes.DECIMAL(15, 2),
      defaultValue: 0,
      comment: 'ยอดส่วนลด'
    },
    shippingCost: {
      type: DataTypes.DECIMAL(15, 2),
      defaultValue: 0,
      comment: 'ค่าขนส่ง'
    },
    totalAmount: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: false,
      defaultValue: 0,
      comment: 'ยอดรวมสุทธิ'
    },
    currency: {
      type: DataTypes.STRING(10),
      defaultValue: 'THB',
      comment: 'สกุลเงิน'
    },
    exchangeRate: {
      type: DataTypes.DECIMAL(10, 4),
      defaultValue: 1,
      comment: 'อัตราแลกเปลี่ยน'
    },
    paymentTerms: {
      type: DataTypes.STRING(100),
      comment: 'เงื่อนไขการชำระเงิน'
    },
    deliveryTerms: {
      type: DataTypes.STRING(100),
      comment: 'เงื่อนไขการส่งมอบ'
    },
    status: {
      type: DataTypes.ENUM('DRAFT', 'PENDING', 'APPROVED', 'SENT', 'CONFIRMED', 'PARTIALLY_RECEIVED', 'RECEIVED', 'CANCELLED', 'REJECTED'),
      defaultValue: 'DRAFT',
      comment: 'สถานะ'
    },
    priority: {
      type: DataTypes.ENUM('LOW', 'MEDIUM', 'HIGH', 'URGENT'),
      defaultValue: 'MEDIUM',
      comment: 'ความสำคัญ'
    },
    requestedBy: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'users_GrowthFarm',
        key: 'id'
      },
      comment: 'ผู้ร้องขอ'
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
    approvedDate: {
      type: DataTypes.DATE,
      comment: 'วันที่อนุมัติ'
    },
    sentDate: {
      type: DataTypes.DATE,
      comment: 'วันที่ส่งใบสั่งซื้อ'
    },
    confirmedDate: {
      type: DataTypes.DATE,
      comment: 'วันที่ผู้จำหน่ายยืนยัน'
    },
    departmentId: {
      type: DataTypes.INTEGER,
      comment: 'แผนกที่ร้องขอ'
    },
    projectId: {
      type: DataTypes.INTEGER,
      comment: 'โครงการที่เกี่ยวข้อง'
    },
    budgetCode: {
      type: DataTypes.STRING(50),
      comment: 'รหัสงบประมาณ'
    },
    deliveryAddress: {
      type: DataTypes.TEXT,
      comment: 'ที่อยู่จัดส่ง'
    },
    specialInstructions: {
      type: DataTypes.TEXT,
      comment: 'คำแนะนำพิเศษ'
    },
    internalNotes: {
      type: DataTypes.TEXT,
      comment: 'หมายเหตุภายใน'
    },
    supplierNotes: {
      type: DataTypes.TEXT,
      comment: 'หมายเหตุจากผู้จำหน่าย'
    },
    attachments: {
      type: DataTypes.JSON,
      comment: 'ไฟล์แนบ'
    },
    trackingNumber: {
      type: DataTypes.STRING(100),
      comment: 'หมายเลขติดตาม'
    },
    isRecurring: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      comment: 'สั่งซื้อซ้ำ'
    },
    recurringPeriod: {
      type: DataTypes.ENUM('DAILY', 'WEEKLY', 'MONTHLY', 'QUARTERLY', 'YEARLY'),
      comment: 'ช่วงเวลาสั่งซื้อซ้ำ'
    },
    nextOrderDate: {
      type: DataTypes.DATE,
      comment: 'วันที่สั่งซื้อครั้งถัดไป'
    }
  }, {
    tableName: 'purchase_orders_GrowthFarm',
    comment: 'ใบสั่งซื้อ',
    indexes: [
      {
        fields: ['purchaseOrderNumber']
      },
      {
        fields: ['supplierId']
      },
      {
        fields: ['warehouseId']
      },
      {
        fields: ['status']
      },
      {
        fields: ['orderDate']
      },
      {
        fields: ['requestedBy']
      },
      {
        fields: ['priority']
      }
    ]
  });

  PurchaseOrder.associate = (models) => {
    PurchaseOrder.belongsTo(models.Supplier, {
      foreignKey: 'supplierId',
      as: 'supplier'
    });

    PurchaseOrder.belongsTo(models.Warehouse, {
      foreignKey: 'warehouseId',
      as: 'warehouse'
    });

    PurchaseOrder.belongsTo(models.User, {
      foreignKey: 'requestedBy',
      as: 'requester'
    });

    PurchaseOrder.belongsTo(models.User, {
      foreignKey: 'approvedBy',
      as: 'approver'
    });

    PurchaseOrder.hasMany(models.PurchaseOrderItem, {
      foreignKey: 'purchaseOrderId',
      as: 'items'
    });

    PurchaseOrder.hasMany(models.GoodsReceipt, {
      foreignKey: 'purchaseOrderId',
      as: 'receipts'
    });
  };

  return PurchaseOrder;
};
