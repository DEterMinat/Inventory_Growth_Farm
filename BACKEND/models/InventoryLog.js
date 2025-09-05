const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const InventoryLog = sequelize.define('InventoryLog', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  item_id: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'inventory_items',
      key: 'id'
    }
  },
  transaction_type: {
    type: DataTypes.ENUM('in', 'out', 'adjustment', 'transfer', 'expired', 'damaged'),
    allowNull: false
  },
  quantity: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    validate: {
      notEmpty: true
    }
  },
  quantity_before: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false
  },
  quantity_after: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false
  },
  unit_price: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: true,
    validate: {
      min: 0
    }
  },
  total_value: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: true,
    validate: {
      min: 0
    }
  },
  reference_number: {
    type: DataTypes.STRING(50),
    allowNull: true
  },
  supplier: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  location_from: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  location_to: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  note: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  created_by: {
    type: DataTypes.UUID,
    allowNull: true
  },
  transaction_date: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW
  }
}, {
  tableName: 'inventory_logs',
  indexes: [
    {
      fields: ['item_id']
    },
    {
      fields: ['transaction_type']
    },
    {
      fields: ['transaction_date']
    },
    {
      fields: ['created_by']
    }
  ]
});

module.exports = InventoryLog;
