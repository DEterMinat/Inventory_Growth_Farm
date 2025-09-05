const express = require('express');
const router = express.Router();
const { InventoryItem, InventoryLog, Order, OrderItem, User } = require('../models');
const { authenticateToken } = require('../middleware/auth');
const { Op } = require('sequelize');
const moment = require('moment');

// GET /api/reports/inventory - Get inventory report
router.get('/inventory', authenticateToken, async (req, res) => {
  try {
    const { format = 'json', category, status } = req.query;

    const where = {};
    if (category) where.category = category;
    if (status) where.status = status;

    const items = await InventoryItem.findAll({
      where,
      include: [
        {
          model: User,
          as: 'creator',
          attributes: ['first_name', 'last_name']
        }
      ],
      order: [['name', 'ASC']]
    });

    // Calculate summary statistics
    const totalItems = items.length;
    const totalValue = items.reduce((sum, item) => {
      return sum + (parseFloat(item.quantity) * parseFloat(item.unit_price || 0));
    }, 0);

    const statusCounts = items.reduce((acc, item) => {
      acc[item.status] = (acc[item.status] || 0) + 1;
      return acc;
    }, {});

    const categoryCounts = items.reduce((acc, item) => {
      acc[item.category] = (acc[item.category] || 0) + 1;
      return acc;
    }, {});

    const report = {
      generated_at: new Date(),
      summary: {
        total_items: totalItems,
        total_value: totalValue,
        status_breakdown: statusCounts,
        category_breakdown: categoryCounts
      },
      items: items
    };

    if (format === 'csv') {
      // Convert to CSV format
      const csvHeader = 'Name,Category,Quantity,Unit,Status,Unit Price,Total Value,Location,Supplier\n';
      const csvData = items.map(item => {
        const totalValue = parseFloat(item.quantity) * parseFloat(item.unit_price || 0);
        return `"${item.name}","${item.category}","${item.quantity}","${item.unit}","${item.status}","${item.unit_price || 0}","${totalValue}","${item.location || ''}","${item.supplier || ''}"`;
      }).join('\n');

      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename="inventory_report.csv"');
      res.send(csvHeader + csvData);
    } else {
      res.json({
        success: true,
        data: report
      });
    }
  } catch (error) {
    console.error('Error generating inventory report:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to generate inventory report',
      message: error.message
    });
  }
});

// GET /api/reports/transactions - Get transaction report
router.get('/transactions', authenticateToken, async (req, res) => {
  try {
    const {
      format = 'json',
      period = 'week', // week, month, quarter, year
      dateFrom,
      dateTo,
      transaction_type,
      item_id
    } = req.query;

    // Determine date range based on period
    let startDate, endDate;
    const now = moment();

    if (dateFrom && dateTo) {
      startDate = moment(dateFrom);
      endDate = moment(dateTo);
    } else {
      switch (period) {
        case 'week':
          startDate = now.clone().startOf('week');
          endDate = now.clone().endOf('week');
          break;
        case 'month':
          startDate = now.clone().startOf('month');
          endDate = now.clone().endOf('month');
          break;
        case 'quarter':
          startDate = now.clone().startOf('quarter');
          endDate = now.clone().endOf('quarter');
          break;
        case 'year':
          startDate = now.clone().startOf('year');
          endDate = now.clone().endOf('year');
          break;
        default:
          startDate = now.clone().subtract(7, 'days');
          endDate = now.clone();
      }
    }

    const where = {
      transaction_date: {
        [Op.between]: [startDate.toDate(), endDate.toDate()]
      }
    };

    if (transaction_type) where.transaction_type = transaction_type;
    if (item_id) where.item_id = item_id;

    const logs = await InventoryLog.findAll({
      where,
      include: [
        {
          model: InventoryItem,
          as: 'item',
          attributes: ['name', 'category', 'unit']
        },
        {
          model: User,
          as: 'creator',
          attributes: ['first_name', 'last_name']
        }
      ],
      order: [['transaction_date', 'DESC']]
    });

    // Calculate summary statistics
    const totalTransactions = logs.length;
    const transactionsByType = logs.reduce((acc, log) => {
      acc[log.transaction_type] = (acc[log.transaction_type] || 0) + 1;
      return acc;
    }, {});

    const totalValue = logs.reduce((sum, log) => {
      return sum + parseFloat(log.total_value || 0);
    }, 0);

    const report = {
      generated_at: new Date(),
      period: {
        start: startDate.format('YYYY-MM-DD'),
        end: endDate.format('YYYY-MM-DD'),
        type: period
      },
      summary: {
        total_transactions: totalTransactions,
        total_value: totalValue,
        transactions_by_type: transactionsByType
      },
      transactions: logs
    };

    if (format === 'csv') {
      // Convert to CSV format
      const csvHeader = 'Date,Item,Transaction Type,Quantity,Unit,Before,After,Note,User\n';
      const csvData = logs.map(log => {
        const user = log.creator ? `${log.creator.first_name} ${log.creator.last_name}` : '';
        return `"${moment(log.transaction_date).format('YYYY-MM-DD HH:mm')}","${log.item.name}","${log.transaction_type}","${log.quantity}","${log.item.unit}","${log.quantity_before}","${log.quantity_after}","${log.note || ''}","${user}"`;
      }).join('\n');

      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename="transaction_report.csv"');
      res.send(csvHeader + csvData);
    } else {
      res.json({
        success: true,
        data: report
      });
    }
  } catch (error) {
    console.error('Error generating transaction report:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to generate transaction report',
      message: error.message
    });
  }
});

// GET /api/reports/orders - Get orders report
router.get('/orders', authenticateToken, async (req, res) => {
  try {
    const {
      format = 'json',
      period = 'month',
      status,
      supplier
    } = req.query;

    // Determine date range
    const now = moment();
    let startDate, endDate;

    switch (period) {
      case 'week':
        startDate = now.clone().startOf('week');
        endDate = now.clone().endOf('week');
        break;
      case 'month':
        startDate = now.clone().startOf('month');
        endDate = now.clone().endOf('month');
        break;
      case 'quarter':
        startDate = now.clone().startOf('quarter');
        endDate = now.clone().endOf('quarter');
        break;
      case 'year':
        startDate = now.clone().startOf('year');
        endDate = now.clone().endOf('year');
        break;
      default:
        startDate = now.clone().startOf('month');
        endDate = now.clone().endOf('month');
    }

    const where = {
      order_date: {
        [Op.between]: [startDate.toDate(), endDate.toDate()]
      }
    };

    if (status) where.status = status;
    if (supplier) where.supplier = { [Op.like]: `%${supplier}%` };

    const orders = await Order.findAll({
      where,
      include: [
        {
          model: OrderItem,
          as: 'items',
          include: [
            {
              model: InventoryItem,
              as: 'inventoryItem'
            }
          ]
        },
        {
          model: User,
          as: 'creator',
          attributes: ['first_name', 'last_name']
        }
      ],
      order: [['order_date', 'DESC']]
    });

    // Calculate summary statistics
    const totalOrders = orders.length;
    const totalAmount = orders.reduce((sum, order) => sum + parseFloat(order.total_amount), 0);
    
    const statusCounts = orders.reduce((acc, order) => {
      acc[order.status] = (acc[order.status] || 0) + 1;
      return acc;
    }, {});

    const supplierCounts = orders.reduce((acc, order) => {
      acc[order.supplier] = (acc[order.supplier] || 0) + 1;
      return acc;
    }, {});

    const report = {
      generated_at: new Date(),
      period: {
        start: startDate.format('YYYY-MM-DD'),
        end: endDate.format('YYYY-MM-DD'),
        type: period
      },
      summary: {
        total_orders: totalOrders,
        total_amount: totalAmount,
        status_breakdown: statusCounts,
        supplier_breakdown: supplierCounts
      },
      orders: orders
    };

    if (format === 'csv') {
      // Convert to CSV format
      const csvHeader = 'Order Number,Supplier,Order Date,Status,Total Amount,Expected Delivery,Actual Delivery\n';
      const csvData = orders.map(order => {
        return `"${order.order_number}","${order.supplier}","${moment(order.order_date).format('YYYY-MM-DD')}","${order.status}","${order.total_amount}","${order.expected_delivery_date ? moment(order.expected_delivery_date).format('YYYY-MM-DD') : ''}","${order.actual_delivery_date ? moment(order.actual_delivery_date).format('YYYY-MM-DD') : ''}"`;
      }).join('\n');

      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename="orders_report.csv"');
      res.send(csvHeader + csvData);
    } else {
      res.json({
        success: true,
        data: report
      });
    }
  } catch (error) {
    console.error('Error generating orders report:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to generate orders report',
      message: error.message
    });
  }
});

// GET /api/reports/dashboard - Get dashboard summary
router.get('/dashboard', authenticateToken, async (req, res) => {
  try {
    const now = moment();
    const startOfMonth = now.clone().startOf('month');
    const startOfWeek = now.clone().startOf('week');

    // Inventory summary
    const totalItems = await InventoryItem.count();
    const lowStockItems = await InventoryItem.count({
      where: { status: 'low_stock' }
    });
    const outOfStockItems = await InventoryItem.count({
      where: { status: 'out_of_stock' }
    });

    // Orders summary
    const pendingOrders = await Order.count({
      where: { status: 'pending' }
    });
    const ordersThisMonth = await Order.count({
      where: {
        order_date: { [Op.gte]: startOfMonth.toDate() }
      }
    });

    // Transactions summary
    const transactionsThisWeek = await InventoryLog.count({
      where: {
        transaction_date: { [Op.gte]: startOfWeek.toDate() }
      }
    });

    // Recent alerts
    const recentAlerts = await InventoryItem.findAll({
      where: {
        [Op.or]: [
          { status: 'low_stock' },
          { status: 'out_of_stock' }
        ]
      },
      limit: 5,
      order: [['updated_at', 'DESC']]
    });

    res.json({
      success: true,
      data: {
        inventory: {
          total_items: totalItems,
          low_stock_items: lowStockItems,
          out_of_stock_items: outOfStockItems
        },
        orders: {
          pending_orders: pendingOrders,
          orders_this_month: ordersThisMonth
        },
        activity: {
          transactions_this_week: transactionsThisWeek
        },
        alerts: recentAlerts
      }
    });
  } catch (error) {
    console.error('Error generating dashboard report:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to generate dashboard report',
      message: error.message
    });
  }
});

module.exports = router;
