const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const PurchaseOrderItem = sequelize.define('PurchaseOrderItem', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    purchaseOrderId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'purchase_orders_GrowthFarm',
        key: 'id'
      },
      comment: 'ใบสั่งซื้อ'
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
    quantityOrdered: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      comment: 'จำนวนที่สั่ง'
    },
    quantityReceived: {
      type: DataTypes.DECIMAL(10, 2),
      defaultValue: 0,
      comment: 'จำนวนที่ได้รับ'
    },
    quantityPending: {
      type: DataTypes.DECIMAL(10, 2),
      defaultValue: 0,
      comment: 'จำนวนคงค้าง'
    },
    unitPrice: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      comment: 'ราคาต่อหน่วย'
    },
    totalPrice: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: false,
      comment: 'ราคารวม'
    },
    discountPercent: {
      type: DataTypes.DECIMAL(5, 2),
      defaultValue: 0,
      comment: 'เปอร์เซ็นต์ส่วนลด'
    },
    discountAmount: {
      type: DataTypes.DECIMAL(15, 2),
      defaultValue: 0,
      comment: 'จำนวนเงินส่วนลด'
    },
    netAmount: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: false,
      comment: 'จำนวนเงินสุทธิ'
    },
    taxPercent: {
      type: DataTypes.DECIMAL(5, 2),
      defaultValue: 7,
      comment: 'เปอร์เซ็นต์ภาษี'
    },
    taxAmount: {
      type: DataTypes.DECIMAL(15, 2),
      defaultValue: 0,
      comment: 'จำนวนเงินภาษี'
    },
    lineTotal: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: false,
      comment: 'รวมแต่ละรายการ'
    },
    expectedDeliveryDate: {
      type: DataTypes.DATE,
      comment: 'วันที่คาดว่าจะได้รับ'
    },
    actualDeliveryDate: {
      type: DataTypes.DATE,
      comment: 'วันที่ได้รับจริง'
    },
    status: {
      type: DataTypes.ENUM('PENDING', 'CONFIRMED', 'PARTIALLY_RECEIVED', 'RECEIVED', 'CANCELLED'),
      defaultValue: 'PENDING',
      comment: 'สถานะ'
    },
    specifications: {
      type: DataTypes.TEXT,
      comment: 'คุณสมบัติเฉพาะ'
    },
    brand: {
      type: DataTypes.STRING(100),
      comment: 'ยี่ห้อ'
    },
    model: {
      type: DataTypes.STRING(100),
      comment: 'รุ่น'
    },
    warrantePeriod: {
      type: DataTypes.INTEGER,
      comment: 'ระยะเวลาการรับประกัน (เดือน)'
    },
    leadTime: {
      type: DataTypes.INTEGER,
      comment: 'ระยะเวลาการจัดส่ง (วัน)'
    },
    notes: {
      type: DataTypes.TEXT,
      comment: 'หมายเหตุ'
    },
    isUrgent: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      comment: 'ด่วน'
    },
    costCenter: {
      type: DataTypes.STRING(50),
      comment: 'ศูนย์ต้นทุน'
    },
    projectCode: {
      type: DataTypes.STRING(50),
      comment: 'รหัสโครงการ'
    },
    glAccount: {
      type: DataTypes.STRING(50),
      comment: 'บัญชีแยกประเภท'
    }
  }, {
    tableName: 'purchase_order_items_GrowthFarm',
    comment: 'รายการสินค้าในใบสั่งซื้อ',
    indexes: [
      {
        fields: ['purchaseOrderId']
      },
      {
        fields: ['itemId']
      },
      {
        fields: ['status']
      },
      {
        fields: ['expectedDeliveryDate']
      }
    ]
  });

  PurchaseOrderItem.associate = (models) => {
    PurchaseOrderItem.belongsTo(models.PurchaseOrder, {
      foreignKey: 'purchaseOrderId',
      as: 'purchaseOrder'
    });

    PurchaseOrderItem.belongsTo(models.InventoryItem, {
      foreignKey: 'itemId',
      as: 'item'
    });

    PurchaseOrderItem.hasMany(models.GoodsReceiptItem, {
      foreignKey: 'purchaseOrderItemId',
      as: 'receipts'
    });
  };

  return PurchaseOrderItem;
};
