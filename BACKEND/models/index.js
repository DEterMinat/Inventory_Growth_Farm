const InventoryItem = require('./InventoryItem');
const InventoryLog = require('./InventoryLog');
const Order = require('./Order');
const OrderItem = require('./OrderItem');
const User = require('./User');

// Define associations
InventoryItem.hasMany(InventoryLog, {
  foreignKey: 'item_id',
  as: 'logs'
});

InventoryLog.belongsTo(InventoryItem, {
  foreignKey: 'item_id',
  as: 'item'
});

Order.hasMany(OrderItem, {
  foreignKey: 'order_id',
  as: 'items'
});

OrderItem.belongsTo(Order, {
  foreignKey: 'order_id',
  as: 'order'
});

OrderItem.belongsTo(InventoryItem, {
  foreignKey: 'item_id',
  as: 'inventoryItem'
});

InventoryItem.hasMany(OrderItem, {
  foreignKey: 'item_id',
  as: 'orderItems'
});

// User associations
User.hasMany(InventoryLog, {
  foreignKey: 'created_by',
  as: 'inventoryLogs'
});

User.hasMany(Order, {
  foreignKey: 'created_by',
  as: 'orders'
});

User.hasMany(InventoryItem, {
  foreignKey: 'created_by',
  as: 'createdItems'
});

InventoryLog.belongsTo(User, {
  foreignKey: 'created_by',
  as: 'creator'
});

Order.belongsTo(User, {
  foreignKey: 'created_by',
  as: 'creator'
});

Order.belongsTo(User, {
  foreignKey: 'updated_by',
  as: 'updater'
});

InventoryItem.belongsTo(User, {
  foreignKey: 'created_by',
  as: 'creator'
});

InventoryItem.belongsTo(User, {
  foreignKey: 'updated_by',
  as: 'updater'
});

module.exports = {
  InventoryItem,
  InventoryLog,
  Order,
  OrderItem,
  User
};
