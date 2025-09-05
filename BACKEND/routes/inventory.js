const express = require('express');
const router = express.Router();
const { InventoryItem, InventoryLog, User } = require('../models');
const { authenticateToken, authorize } = require('../middleware/auth');
const { validateInventoryItem } = require('../middleware/validation');
const { Op } = require('sequelize');

// GET /api/inventory - Get all inventory items with filtering and pagination
router.get('/', authenticateToken, async (req, res) => {
  try {
    const {
      page = 1,
      limit = 20,
      search,
      category,
      status,
      sortBy = 'name',
      sortOrder = 'ASC'
    } = req.query;

    const offset = (page - 1) * limit;
    const where = {};

    // Search filter
    if (search) {
      where[Op.or] = [
        { name: { [Op.like]: `%${search}%` } },
        { name_en: { [Op.like]: `%${search}%` } },
        { description: { [Op.like]: `%${search}%` } }
      ];
    }

    // Category filter
    if (category) {
      where.category = category;
    }

    // Status filter
    if (status) {
      where.status = status;
    }

    const { count, rows } = await InventoryItem.findAndCountAll({
      where,
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [[sortBy, sortOrder.toUpperCase()]],
      include: [
        {
          model: User,
          as: 'creator',
          attributes: ['id', 'first_name', 'last_name']
        }
      ]
    });

    res.json({
      success: true,
      data: {
        items: rows,
        pagination: {
          total: count,
          page: parseInt(page),
          limit: parseInt(limit),
          totalPages: Math.ceil(count / limit)
        }
      }
    });
  } catch (error) {
    console.error('Error fetching inventory items:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch inventory items',
      message: error.message
    });
  }
});

// GET /api/inventory/:id - Get single inventory item
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    const item = await InventoryItem.findByPk(id, {
      include: [
        {
          model: User,
          as: 'creator',
          attributes: ['id', 'first_name', 'last_name']
        },
        {
          model: User,
          as: 'updater',
          attributes: ['id', 'first_name', 'last_name']
        },
        {
          model: InventoryLog,
          as: 'logs',
          limit: 10,
          order: [['created_at', 'DESC']],
          include: [
            {
              model: User,
              as: 'creator',
              attributes: ['id', 'first_name', 'last_name']
            }
          ]
        }
      ]
    });

    if (!item) {
      return res.status(404).json({
        success: false,
        error: 'Inventory item not found'
      });
    }

    res.json({
      success: true,
      data: item
    });
  } catch (error) {
    console.error('Error fetching inventory item:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch inventory item',
      message: error.message
    });
  }
});

// POST /api/inventory - Create new inventory item
router.post('/', authenticateToken, authorize(['admin', 'manager']), validateInventoryItem, async (req, res) => {
  try {
    const itemData = {
      ...req.body,
      created_by: req.user.id,
      updated_by: req.user.id
    };

    const item = await InventoryItem.create(itemData);

    // Log the creation
    await InventoryLog.create({
      item_id: item.id,
      transaction_type: 'in',
      quantity: item.quantity,
      quantity_before: 0,
      quantity_after: item.quantity,
      note: 'สร้างรายการสินค้าใหม่',
      created_by: req.user.id
    });

    const createdItem = await InventoryItem.findByPk(item.id, {
      include: [
        {
          model: User,
          as: 'creator',
          attributes: ['id', 'first_name', 'last_name']
        }
      ]
    });

    res.status(201).json({
      success: true,
      message: 'Inventory item created successfully',
      data: createdItem
    });
  } catch (error) {
    console.error('Error creating inventory item:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to create inventory item',
      message: error.message
    });
  }
});

// PUT /api/inventory/:id - Update inventory item
router.put('/:id', authenticateToken, authorize(['admin', 'manager']), validateInventoryItem, async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = {
      ...req.body,
      updated_by: req.user.id
    };

    const item = await InventoryItem.findByPk(id);
    if (!item) {
      return res.status(404).json({
        success: false,
        error: 'Inventory item not found'
      });
    }

    const previousQuantity = item.quantity;
    await item.update(updateData);

    // Log the update if quantity changed
    if (previousQuantity !== item.quantity) {
      await InventoryLog.create({
        item_id: item.id,
        transaction_type: 'adjustment',
        quantity: item.quantity - previousQuantity,
        quantity_before: previousQuantity,
        quantity_after: item.quantity,
        note: 'ปรับปรุงข้อมูลสินค้า',
        created_by: req.user.id
      });
    }

    const updatedItem = await InventoryItem.findByPk(id, {
      include: [
        {
          model: User,
          as: 'creator',
          attributes: ['id', 'first_name', 'last_name']
        },
        {
          model: User,
          as: 'updater',
          attributes: ['id', 'first_name', 'last_name']
        }
      ]
    });

    res.json({
      success: true,
      message: 'Inventory item updated successfully',
      data: updatedItem
    });
  } catch (error) {
    console.error('Error updating inventory item:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update inventory item',
      message: error.message
    });
  }
});

// POST /api/inventory/:id/adjust - Adjust inventory quantity
router.post('/:id/adjust', authenticateToken, authorize(['admin', 'manager', 'operator']), async (req, res) => {
  try {
    const { id } = req.params;
    const { quantity, transaction_type, note } = req.body;

    if (!quantity || !transaction_type) {
      return res.status(400).json({
        success: false,
        error: 'Quantity and transaction type are required'
      });
    }

    const item = await InventoryItem.findByPk(id);
    if (!item) {
      return res.status(404).json({
        success: false,
        error: 'Inventory item not found'
      });
    }

    const previousQuantity = item.quantity;
    let newQuantity;

    if (transaction_type === 'in') {
      newQuantity = parseFloat(previousQuantity) + parseFloat(quantity);
    } else if (transaction_type === 'out') {
      newQuantity = parseFloat(previousQuantity) - parseFloat(quantity);
      if (newQuantity < 0) {
        return res.status(400).json({
          success: false,
          error: 'Insufficient quantity in stock'
        });
      }
    } else {
      return res.status(400).json({
        success: false,
        error: 'Invalid transaction type'
      });
    }

    await item.update({ quantity: newQuantity });

    // Log the transaction
    await InventoryLog.create({
      item_id: item.id,
      transaction_type,
      quantity: transaction_type === 'out' ? -quantity : quantity,
      quantity_before: previousQuantity,
      quantity_after: newQuantity,
      note: note || `${transaction_type === 'in' ? 'เพิ่ม' : 'เบิก'}สินค้า`,
      created_by: req.user.id
    });

    const updatedItem = await InventoryItem.findByPk(id);

    res.json({
      success: true,
      message: 'Inventory quantity adjusted successfully',
      data: updatedItem
    });
  } catch (error) {
    console.error('Error adjusting inventory quantity:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to adjust inventory quantity',
      message: error.message
    });
  }
});

// DELETE /api/inventory/:id - Delete inventory item
router.delete('/:id', authenticateToken, authorize(['admin']), async (req, res) => {
  try {
    const { id } = req.params;

    const item = await InventoryItem.findByPk(id);
    if (!item) {
      return res.status(404).json({
        success: false,
        error: 'Inventory item not found'
      });
    }

    await item.destroy();

    res.json({
      success: true,
      message: 'Inventory item deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting inventory item:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to delete inventory item',
      message: error.message
    });
  }
});

// GET /api/inventory/alerts/low-stock - Get low stock alerts
router.get('/alerts/low-stock', authenticateToken, async (req, res) => {
  try {
    const lowStockItems = await InventoryItem.findAll({
      where: {
        [Op.or]: [
          { status: 'low_stock' },
          { status: 'out_of_stock' }
        ]
      },
      order: [['quantity', 'ASC']]
    });

    res.json({
      success: true,
      data: lowStockItems
    });
  } catch (error) {
    console.error('Error fetching low stock alerts:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch low stock alerts',
      message: error.message
    });
  }
});

module.exports = router;
