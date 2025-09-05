const express = require('express');
const router = express.Router();
const { InventoryLog, InventoryItem, User } = require('../models');
const { authenticateToken } = require('../middleware/auth');
const { Op } = require('sequelize');

// GET /api/logs - Get inventory logs with filtering and pagination
router.get('/', authenticateToken, async (req, res) => {
  try {
    const {
      page = 1,
      limit = 50,
      item_id,
      transaction_type,
      dateFrom,
      dateTo,
      created_by,
      sortBy = 'transaction_date',
      sortOrder = 'DESC'
    } = req.query;

    const offset = (page - 1) * limit;
    const where = {};

    // Item filter
    if (item_id) {
      where.item_id = item_id;
    }

    // Transaction type filter
    if (transaction_type) {
      where.transaction_type = transaction_type;
    }

    // User filter
    if (created_by) {
      where.created_by = created_by;
    }

    // Date range filter
    if (dateFrom || dateTo) {
      where.transaction_date = {};
      if (dateFrom) {
        where.transaction_date[Op.gte] = new Date(dateFrom);
      }
      if (dateTo) {
        where.transaction_date[Op.lte] = new Date(dateTo);
      }
    }

    const { count, rows } = await InventoryLog.findAndCountAll({
      where,
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [[sortBy, sortOrder.toUpperCase()]],
      include: [
        {
          model: InventoryItem,
          as: 'item',
          attributes: ['id', 'name', 'unit']
        },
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
        logs: rows,
        pagination: {
          total: count,
          page: parseInt(page),
          limit: parseInt(limit),
          totalPages: Math.ceil(count / limit)
        }
      }
    });
  } catch (error) {
    console.error('Error fetching inventory logs:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch inventory logs',
      message: error.message
    });
  }
});

// GET /api/logs/item/:itemId - Get logs for specific item
router.get('/item/:itemId', authenticateToken, async (req, res) => {
  try {
    const { itemId } = req.params;
    const { page = 1, limit = 20 } = req.query;

    const offset = (page - 1) * limit;

    const { count, rows } = await InventoryLog.findAndCountAll({
      where: { item_id: itemId },
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['transaction_date', 'DESC']],
      include: [
        {
          model: InventoryItem,
          as: 'item',
          attributes: ['id', 'name', 'unit']
        },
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
        logs: rows,
        pagination: {
          total: count,
          page: parseInt(page),
          limit: parseInt(limit),
          totalPages: Math.ceil(count / limit)
        }
      }
    });
  } catch (error) {
    console.error('Error fetching item logs:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch item logs',
      message: error.message
    });
  }
});

// GET /api/logs/summary - Get logs summary for dashboard
router.get('/summary', authenticateToken, async (req, res) => {
  try {
    const { days = 7 } = req.query;
    const dateFrom = new Date();
    dateFrom.setDate(dateFrom.getDate() - parseInt(days));

    // Get transaction summary
    const transactionSummary = await InventoryLog.findAll({
      where: {
        transaction_date: {
          [Op.gte]: dateFrom
        }
      },
      attributes: [
        'transaction_type',
        [require('sequelize').fn('COUNT', require('sequelize').col('id')), 'count'],
        [require('sequelize').fn('SUM', require('sequelize').col('quantity')), 'total_quantity']
      ],
      group: ['transaction_type']
    });

    // Get most active items
    const mostActiveItems = await InventoryLog.findAll({
      where: {
        transaction_date: {
          [Op.gte]: dateFrom
        }
      },
      attributes: [
        'item_id',
        [require('sequelize').fn('COUNT', require('sequelize').col('InventoryLog.id')), 'transaction_count']
      ],
      include: [
        {
          model: InventoryItem,
          as: 'item',
          attributes: ['name', 'unit']
        }
      ],
      group: ['item_id'],
      order: [[require('sequelize').fn('COUNT', require('sequelize').col('InventoryLog.id')), 'DESC']],
      limit: 10
    });

    // Get recent transactions
    const recentTransactions = await InventoryLog.findAll({
      limit: 10,
      order: [['transaction_date', 'DESC']],
      include: [
        {
          model: InventoryItem,
          as: 'item',
          attributes: ['name', 'unit']
        },
        {
          model: User,
          as: 'creator',
          attributes: ['first_name', 'last_name']
        }
      ]
    });

    res.json({
      success: true,
      data: {
        transaction_summary: transactionSummary,
        most_active_items: mostActiveItems,
        recent_transactions: recentTransactions
      }
    });
  } catch (error) {
    console.error('Error fetching logs summary:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch logs summary',
      message: error.message
    });
  }
});

module.exports = router;
