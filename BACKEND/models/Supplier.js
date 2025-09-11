const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Supplier = sequelize.define('Supplier', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    supplierCode: {
      type: DataTypes.STRING(20),
      unique: true,
      allowNull: false,
      comment: 'รหัสผู้จำหน่าย'
    },
    companyName: {
      type: DataTypes.STRING(255),
      allowNull: false,
      comment: 'ชื่อบริษัท'
    },
    contactPerson: {
      type: DataTypes.STRING(255),
      comment: 'ผู้ติดต่อ'
    },
    email: {
      type: DataTypes.STRING(255),
      validate: {
        isEmail: true
      },
      comment: 'อีเมล'
    },
    phone: {
      type: DataTypes.STRING(20),
      comment: 'เบอร์โทรศัพท์'
    },
    mobile: {
      type: DataTypes.STRING(20),
      comment: 'เบอร์มือถือ'
    },
    address: {
      type: DataTypes.TEXT,
      comment: 'ที่อยู่'
    },
    city: {
      type: DataTypes.STRING(100),
      comment: 'เมือง'
    },
    province: {
      type: DataTypes.STRING(100),
      comment: 'จังหวัด'
    },
    postalCode: {
      type: DataTypes.STRING(10),
      comment: 'รหัสไปรษณีย์'
    },
    country: {
      type: DataTypes.STRING(100),
      defaultValue: 'Thailand',
      comment: 'ประเทศ'
    },
    taxId: {
      type: DataTypes.STRING(20),
      comment: 'เลขประจำตัวผู้เสียภาษี'
    },
    website: {
      type: DataTypes.STRING(255),
      comment: 'เว็บไซต์'
    },
    supplierType: {
      type: DataTypes.ENUM('LOCAL', 'INTERNATIONAL', 'MANUFACTURER', 'DISTRIBUTOR', 'WHOLESALER'),
      defaultValue: 'LOCAL',
      comment: 'ประเภทผู้จำหน่าย'
    },
    category: {
      type: DataTypes.STRING(100),
      comment: 'หมวดหมู่สินค้าหลัก'
    },
    paymentTerms: {
      type: DataTypes.STRING(100),
      comment: 'เงื่อนไขการชำระเงิน'
    },
    creditLimit: {
      type: DataTypes.DECIMAL(15, 2),
      comment: 'วงเงินเครดิต'
    },
    deliveryTime: {
      type: DataTypes.INTEGER,
      comment: 'เวลาจัดส่ง (วัน)'
    },
    minimumOrder: {
      type: DataTypes.DECIMAL(15, 2),
      comment: 'ขั้นต่ำการสั่งซื้อ'
    },
    currency: {
      type: DataTypes.STRING(10),
      defaultValue: 'THB',
      comment: 'สกุลเงิน'
    },
    rating: {
      type: DataTypes.DECIMAL(3, 2),
      validate: {
        min: 0,
        max: 5
      },
      comment: 'คะแนนประเมิน'
    },
    performanceScore: {
      type: DataTypes.DECIMAL(5, 2),
      comment: 'คะแนนประสิทธิภาพ'
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
      comment: 'สถานะการใช้งาน'
    },
    isVerified: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      comment: 'การยืนยันตัวตน'
    },
    contractStartDate: {
      type: DataTypes.DATE,
      comment: 'วันเริ่มสัญญา'
    },
    contractEndDate: {
      type: DataTypes.DATE,
      comment: 'วันสิ้นสุดสัญญา'
    },
    bankDetails: {
      type: DataTypes.JSON,
      comment: 'รายละเอียดธนาคาร'
    },
    documents: {
      type: DataTypes.JSON,
      comment: 'เอกสารประกอบ'
    },
    certifications: {
      type: DataTypes.JSON,
      comment: 'ใบรับรอง'
    },
    specialConditions: {
      type: DataTypes.TEXT,
      comment: 'เงื่อนไขพิเศษ'
    },
    notes: {
      type: DataTypes.TEXT,
      comment: 'หมายเหตุ'
    }
  }, {
    tableName: 'suppliers_GrowthFarm',
    comment: 'ผู้จำหน่าย/ซัพพลายเออร์',
    indexes: [
      {
        fields: ['supplierCode']
      },
      {
        fields: ['companyName']
      },
      {
        fields: ['email']
      },
      {
        fields: ['supplierType']
      },
      {
        fields: ['isActive']
      },
      {
        fields: ['rating']
      }
    ]
  });

  Supplier.associate = (models) => {
    Supplier.hasMany(models.InventoryItem, {
      foreignKey: 'supplierId',
      as: 'items'
    });

    Supplier.hasMany(models.PurchaseOrder, {
      foreignKey: 'supplierId',
      as: 'purchaseOrders'
    });

    Supplier.hasMany(models.SupplierEvaluation, {
      foreignKey: 'supplierId',
      as: 'evaluations'
    });
  };

  return Supplier;
};
