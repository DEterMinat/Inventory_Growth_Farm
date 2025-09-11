const express = require('express');
const router = express.Router();
const {
  InventoryCategory,
  InventoryItem,
  Warehouse,
  Supplier,
  InventoryTransaction,
  StockAdjustment,
  PurchaseOrder,
  PurchaseOrderItem,
  StockAlert
} = require('../models');
const { authenticateToken } = require('../middleware/auth');
const { validateInventoryData } = require('../middleware/validation');

// ===== INVENTORY CATEGORIES =====

// Get all categories
router.get('/categories', authenticateToken, async (req, res) => {
  try {
    const categories = await InventoryCategory.findAll({
      include: [
        {
          model: InventoryCategory,
          as: 'children',
          required: false
        },
        {
          model: InventoryCategory,
          as: 'parent',
          required: false
        }
      ],
      order: [['sortOrder', 'ASC'], ['name', 'ASC']]
    });

    res.json({
      success: true,
      data: categories,
      message: 'Categories retrieved successfully'
    });
  } catch (error) {
    console.error('Error fetching categories:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching categories',
      error: error.message
    });
  }
});

// Create new category
router.post('/categories', authenticateToken, async (req, res) => {
  try {
    const category = await InventoryCategory.create(req.body);
    res.status(201).json({
      success: true,
      data: category,
      message: 'Category created successfully'
    });
  } catch (error) {
    console.error('Error creating category:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating category',
      error: error.message
    });
  }
});

// ===== WAREHOUSES =====

// Get all warehouses
router.get('/warehouses', authenticateToken, async (req, res) => {
  try {
    const warehouses = await Warehouse.findAll({
      include: [
        {
          model: User,
          as: 'manager',
          attributes: ['id', 'firstName', 'lastName', 'email']
        }
      ],
      order: [['warehouseName', 'ASC']]
    });

    res.json({
      success: true,
      data: warehouses,
      message: 'Warehouses retrieved successfully'
    });
  } catch (error) {
    console.error('Error fetching warehouses:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching warehouses',
      error: error.message
    });
  }
});

// Create new warehouse
router.post('/warehouses', authenticateToken, async (req, res) => {
  try {
    const warehouse = await Warehouse.create(req.body);
    res.status(201).json({
      success: true,
      data: warehouse,
      message: 'Warehouse created successfully'
    });
  } catch (error) {
    console.error('Error creating warehouse:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating warehouse',
      error: error.message
    });
  }
});

// ===== SUPPLIERS =====

// Get all suppliers
router.get('/suppliers', authenticateToken, async (req, res) => {
  try {
    const { page = 1, limit = 10, search, type, status } = req.query;
    const offset = (page - 1) * limit;

    const whereClause = {};
    if (search) {
      whereClause[Op.or] = [
        { companyName: { [Op.like]: `%${search}%` } },
        { contactPerson: { [Op.like]: `%${search}%` } },
        { email: { [Op.like]: `%${search}%` } }
      ];
    }
    if (type) whereClause.supplierType = type;
    if (status !== undefined) whereClause.isActive = status === 'true';

    const suppliers = await Supplier.findAndCountAll({
      where: whereClause,
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['companyName', 'ASC']]
    });

    res.json({
      success: true,
      data: suppliers.rows,
      pagination: {
        total: suppliers.count,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(suppliers.count / limit)
      },
      message: 'Suppliers retrieved successfully'
    });
  } catch (error) {
    console.error('Error fetching suppliers:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching suppliers',
      error: error.message
    });
  }
});

// Create new supplier
router.post('/suppliers', authenticateToken, async (req, res) => {
  try {
    const supplier = await Supplier.create(req.body);
    res.status(201).json({
      success: true,
      data: supplier,
      message: 'Supplier created successfully'
    });
  } catch (error) {
    console.error('Error creating supplier:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating supplier',
      error: error.message
    });
  }
});

// ===== INVENTORY ITEMS =====

// Get all inventory items with advanced filtering
router.get('/items', authenticateToken, async (req, res) => {
  try {
    const { 
      page = 1, 
      limit = 10, 
      search, 
      category, 
      warehouse, 
      status, 
      lowStock,
      sortBy = 'itemName',
      sortOrder = 'ASC'
    } = req.query;
    
    const offset = (page - 1) * limit;
    const whereClause = {};

    // Search functionality
    if (search) {
      whereClause[Op.or] = [
        { itemName: { [Op.like]: `%${search}%` } },
        { itemCode: { [Op.like]: `%${search}%` } },
        { description: { [Op.like]: `%${search}%` } }
      ];
    }

    // Filters
    if (category) whereClause.categoryId = category;
    if (warehouse) whereClause.warehouseId = warehouse;
    if (status) whereClause.status = status;
    if (lowStock === 'true') {
      whereClause[Op.and] = sequelize.where(
        sequelize.col('currentStock'),
        Op.lte,
        sequelize.col('minimumStock')
      );
    }

    const items = await InventoryItem.findAndCountAll({
      where: whereClause,
      include: [
        {
          model: InventoryCategory,
          as: 'category',
          attributes: ['id', 'name', 'code']
        },
        {
          model: Warehouse,
          as: 'warehouse',
          attributes: ['id', 'warehouseName', 'warehouseCode']
        },
        {
          model: Supplier,
          as: 'supplier',
          attributes: ['id', 'companyName', 'supplierCode']
        }
      ],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [[sortBy, sortOrder.toUpperCase()]]
    });

    // Calculate stock status for each item
    const itemsWithStatus = items.rows.map(item => {
      const itemData = item.toJSON();
      if (itemData.currentStock <= 0) {
        itemData.stockStatus = 'OUT_OF_STOCK';
      } else if (itemData.currentStock <= itemData.minimumStock) {
        itemData.stockStatus = 'LOW_STOCK';
      } else if (itemData.maximumStock && itemData.currentStock >= itemData.maximumStock) {
        itemData.stockStatus = 'OVERSTOCK';
      } else {
        itemData.stockStatus = 'IN_STOCK';
      }
      return itemData;
    });

    res.json({
      success: true,
      data: itemsWithStatus,
      pagination: {
        total: items.count,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(items.count / limit)
      },
      message: 'Inventory items retrieved successfully'
    });
  } catch (error) {
    console.error('Error fetching inventory items:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching inventory items',
      error: error.message
    });
  }
});

// Get single inventory item
router.get('/items/:id', authenticateToken, async (req, res) => {
  try {
    const item = await InventoryItem.findByPk(req.params.id, {
      include: [
        {
          model: InventoryCategory,
          as: 'category'
        },
        {
          model: Warehouse,
          as: 'warehouse'
        },
        {
          model: Supplier,
          as: 'supplier'
        },
        {
          model: InventoryTransaction,
          as: 'transactions',
          limit: 10,
          order: [['transactionDate', 'DESC']]
        }
      ]
    });

    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Item not found'
      });
    }

    res.json({
      success: true,
      data: item,
      message: 'Item retrieved successfully'
    });
  } catch (error) {
    console.error('Error fetching item:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching item',
      error: error.message
    });
  }
});

// Create new inventory item
router.post('/items', authenticateToken, validateInventoryData, async (req, res) => {
  try {
    // Generate item code if not provided
    if (!req.body.itemCode) {
      const category = await InventoryCategory.findByPk(req.body.categoryId);
      const count = await InventoryItem.count({ where: { categoryId: req.body.categoryId } });
      req.body.itemCode = `${category.code}${String(count + 1).padStart(4, '0')}`;
    }

    const item = await InventoryItem.create(req.body);
    
    // Create initial stock transaction if currentStock > 0
    if (req.body.currentStock > 0) {
      await InventoryTransaction.create({
        transactionNumber: `TXN${Date.now()}`,
        itemId: item.id,
        warehouseId: item.warehouseId,
        transactionType: 'IN',
        referenceType: 'MANUAL',
        quantityBefore: 0,
        quantityChange: req.body.currentStock,
        quantityAfter: req.body.currentStock,
        unitCost: req.body.unitCost || 0,
        totalCost: (req.body.unitCost || 0) * req.body.currentStock,
        reason: 'Initial stock',
        userId: req.user.id
      });
    }

    res.status(201).json({
      success: true,
      data: item,
      message: 'Item created successfully'
    });
  } catch (error) {
    console.error('Error creating item:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating item',
      error: error.message
    });
  }
});

// Update inventory item
router.put('/items/:id', authenticateToken, async (req, res) => {
  try {
    const item = await InventoryItem.findByPk(req.params.id);
    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Item not found'
      });
    }

    await item.update(req.body);
    
    res.json({
      success: true,
      data: item,
      message: 'Item updated successfully'
    });
  } catch (error) {
    console.error('Error updating item:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating item',
      error: error.message
    });
  }
});

// ===== STOCK MANAGEMENT =====

// Adjust stock
router.post('/items/:id/adjust', authenticateToken, async (req, res) => {
  const transaction = await sequelize.transaction();
  
  try {
    const { adjustmentType, physicalQuantity, reason, description } = req.body;
    
    const item = await InventoryItem.findByPk(req.params.id, { transaction });
    if (!item) {
      await transaction.rollback();
      return res.status(404).json({
        success: false,
        message: 'Item not found'
      });
    }

    const systemQuantity = item.currentStock;
    const adjustmentQuantity = physicalQuantity - systemQuantity;

    // Create stock adjustment record
    const adjustment = await StockAdjustment.create({
      adjustmentNumber: `ADJ${Date.now()}`,
      itemId: item.id,
      warehouseId: item.warehouseId,
      adjustmentType,
      systemQuantity,
      physicalQuantity,
      adjustmentQuantity,
      reason,
      description,
      countedBy: req.user.id,
      status: 'APPROVED'
    }, { transaction });

    // Create inventory transaction
    await InventoryTransaction.create({
      transactionNumber: `TXN${Date.now()}`,
      itemId: item.id,
      warehouseId: item.warehouseId,
      transactionType: adjustmentQuantity > 0 ? 'IN' : 'OUT',
      referenceType: 'ADJUSTMENT',
      referenceId: adjustment.id,
      quantityBefore: systemQuantity,
      quantityChange: Math.abs(adjustmentQuantity),
      quantityAfter: physicalQuantity,
      reason: `Stock Adjustment: ${reason}`,
      userId: req.user.id
    }, { transaction });

    // Update item stock
    await item.update({
      currentStock: physicalQuantity,
      lastStockUpdate: new Date()
    }, { transaction });

    // Check for stock alerts
    await checkStockAlerts(item, transaction);

    await transaction.commit();

    res.json({
      success: true,
      data: adjustment,
      message: 'Stock adjusted successfully'
    });
  } catch (error) {
    await transaction.rollback();
    console.error('Error adjusting stock:', error);
    res.status(500).json({
      success: false,
      message: 'Error adjusting stock',
      error: error.message
    });
  }
});

// ===== STOCK ALERTS =====

// Get stock alerts
router.get('/alerts', authenticateToken, async (req, res) => {
  try {
    const { status = 'ACTIVE', severity, alertType } = req.query;
    
    const whereClause = {};
    if (status) whereClause.status = status;
    if (severity) whereClause.severity = severity;
    if (alertType) whereClause.alertType = alertType;

    const alerts = await StockAlert.findAll({
      where: whereClause,
      include: [
        {
          model: InventoryItem,
          as: 'item',
          attributes: ['id', 'itemCode', 'itemName', 'currentStock', 'minimumStock']
        },
        {
          model: Warehouse,
          as: 'warehouse',
          attributes: ['id', 'warehouseName', 'warehouseCode']
        }
      ],
      order: [['severity', 'DESC'], ['createdAt', 'DESC']]
    });

    res.json({
      success: true,
      data: alerts,
      message: 'Stock alerts retrieved successfully'
    });
  } catch (error) {
    console.error('Error fetching stock alerts:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching stock alerts',
      error: error.message
    });
  }
});

// Acknowledge alert
router.patch('/alerts/:id/acknowledge', authenticateToken, async (req, res) => {
  try {
    const alert = await StockAlert.findByPk(req.params.id);
    if (!alert) {
      return res.status(404).json({
        success: false,
        message: 'Alert not found'
      });
    }

    await alert.update({
      status: 'ACKNOWLEDGED',
      acknowledgedBy: req.user.id,
      acknowledgedAt: new Date()
    });

    res.json({
      success: true,
      data: alert,
      message: 'Alert acknowledged successfully'
    });
  } catch (error) {
    console.error('Error acknowledging alert:', error);
    res.status(500).json({
      success: false,
      message: 'Error acknowledging alert',
      error: error.message
    });
  }
});

// ===== HELPER FUNCTIONS =====

async function checkStockAlerts(item, transaction) {
  const alerts = [];

  // Low stock alert
  if (item.currentStock <= item.minimumStock && item.currentStock > 0) {
    alerts.push({
      itemId: item.id,
      warehouseId: item.warehouseId,
      alertType: 'LOW_STOCK',
      currentQuantity: item.currentStock,
      thresholdQuantity: item.minimumStock,
      message: `${item.itemName} is running low. Current: ${item.currentStock}, Minimum: ${item.minimumStock}`,
      severity: 'MEDIUM'
    });
  }

  // Out of stock alert
  if (item.currentStock <= 0) {
    alerts.push({
      itemId: item.id,
      warehouseId: item.warehouseId,
      alertType: 'OUT_OF_STOCK',
      currentQuantity: item.currentStock,
      thresholdQuantity: 0,
      message: `${item.itemName} is out of stock`,
      severity: 'HIGH'
    });
  }

  // Overstock alert
  if (item.maximumStock && item.currentStock >= item.maximumStock) {
    alerts.push({
      itemId: item.id,
      warehouseId: item.warehouseId,
      alertType: 'OVERSTOCK',
      currentQuantity: item.currentStock,
      thresholdQuantity: item.maximumStock,
      message: `${item.itemName} is overstocked. Current: ${item.currentStock}, Maximum: ${item.maximumStock}`,
      severity: 'LOW'
    });
  }

  // Create alerts
  for (const alertData of alerts) {
    // Check if similar alert already exists
    const existingAlert = await StockAlert.findOne({
      where: {
        itemId: alertData.itemId,
        alertType: alertData.alertType,
        status: 'ACTIVE'
      },
      transaction
    });

    if (!existingAlert) {
      await StockAlert.create(alertData, { transaction });
    }
  }
}

module.exports = router;
