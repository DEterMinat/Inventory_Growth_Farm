const express = require('express');
const router = express.Router();
const { Order, OrderItem, InventoryItem, User } = require('../models');
const { authenticateToken, authorize } = require('../middleware/auth');
const { validateOrder } = require('../middleware/validation');
const { Op } = require('sequelize');

// GET /api/orders - Get all orders with filtering and pagination
router.get('/', authenticateToken, async (req, res) => {
  try {
    const {
      page = 1,
      limit = 20,
      status,
      supplier,
      dateFrom,
      dateTo,
      sortBy = 'order_date',
      sortOrder = 'DESC'
    } = req.query;

    const offset = (page - 1) * limit;
    const where = {};

    // Status filter
    if (status) {
      where.status = status;
    }

    // Supplier filter
    if (supplier) {
      where.supplier = { [Op.like]: `%${supplier}%` };
    }

    // Date range filter
    if (dateFrom || dateTo) {
      where.order_date = {};
      if (dateFrom) {
        where.order_date[Op.gte] = new Date(dateFrom);
      }
      if (dateTo) {
        where.order_date[Op.lte] = new Date(dateTo);
      }
    }

    const { count, rows } = await Order.findAndCountAll({
      where,
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [[sortBy, sortOrder.toUpperCase()]],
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
          attributes: ['id', 'first_name', 'last_name']
        }
      ]
    });

    res.json({
      success: true,
      data: {
        orders: rows,
        pagination: {
          total: count,
          page: parseInt(page),
          limit: parseInt(limit),
          totalPages: Math.ceil(count / limit)
        }
      }
    });
  } catch (error) {
    console.error('Error fetching orders:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch orders',
      message: error.message
    });
  }
});

// GET /api/orders/:id - Get single order
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    const order = await Order.findByPk(id, {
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
          attributes: ['id', 'first_name', 'last_name']
        },
        {
          model: User,
          as: 'updater',
          attributes: ['id', 'first_name', 'last_name']
        }
      ]
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        error: 'Order not found'
      });
    }

    res.json({
      success: true,
      data: order
    });
  } catch (error) {
    console.error('Error fetching order:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch order',
      message: error.message
    });
  }
});

// POST /api/orders - Create new order
router.post('/', authenticateToken, authorize(['admin', 'manager', 'operator']), validateOrder, async (req, res) => {
  try {
    const { supplier, supplier_contact, expected_delivery_date, delivery_address, note, items } = req.body;

    // Calculate total amount
    let total_amount = 0;
    for (const item of items) {
      total_amount += item.quantity * item.unit_price;
    }

    // Create order
    const order = await Order.create({
      supplier,
      supplier_contact,
      total_amount,
      expected_delivery_date,
      delivery_address,
      note,
      created_by: req.user.id,
      updated_by: req.user.id
    });

    // Create order items
    const orderItems = [];
    for (const item of items) {
      const orderItem = await OrderItem.create({
        order_id: order.id,
        item_id: item.item_id,
        item_name: item.item_name,
        quantity: item.quantity,
        unit: item.unit,
        unit_price: item.unit_price,
        total_price: item.quantity * item.unit_price,
        note: item.note
      });
      orderItems.push(orderItem);
    }

    // Fetch the complete order with items
    const createdOrder = await Order.findByPk(order.id, {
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
          attributes: ['id', 'first_name', 'last_name']
        }
      ]
    });

    res.status(201).json({
      success: true,
      message: 'Order created successfully',
      data: createdOrder
    });
  } catch (error) {
    console.error('Error creating order:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to create order',
      message: error.message
    });
  }
});

// PUT /api/orders/:id/status - Update order status
router.put('/:id/status', authenticateToken, authorize(['admin', 'manager']), async (req, res) => {
  try {
    const { id } = req.params;
    const { status, note } = req.body;

    if (!status) {
      return res.status(400).json({
        success: false,
        error: 'Status is required'
      });
    }

    const order = await Order.findByPk(id);
    if (!order) {
      return res.status(404).json({
        success: false,
        error: 'Order not found'
      });
    }

    const updateData = {
      status,
      updated_by: req.user.id
    };

    // If status is delivered, set actual delivery date
    if (status === 'delivered') {
      updateData.actual_delivery_date = new Date();
    }

    // If note is provided, update it
    if (note) {
      updateData.note = note;
    }

    await order.update(updateData);

    const updatedOrder = await Order.findByPk(id, {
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
        }
      ]
    });

    res.json({
      success: true,
      message: 'Order status updated successfully',
      data: updatedOrder
    });
  } catch (error) {
    console.error('Error updating order status:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update order status',
      message: error.message
    });
  }
});

// POST /api/orders/:id/receive - Receive order items (update inventory)
router.post('/:id/receive', authenticateToken, authorize(['admin', 'manager', 'operator']), async (req, res) => {
  try {
    const { id } = req.params;
    const { received_items } = req.body; // Array of { order_item_id, received_quantity }

    const order = await Order.findByPk(id, {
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
        }
      ]
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        error: 'Order not found'
      });
    }

    if (order.status !== 'delivered' && order.status !== 'shipped') {
      return res.status(400).json({
        success: false,
        error: 'Order must be delivered or shipped to receive items'
      });
    }

    // Process received items
    for (const receivedItem of received_items) {
      const orderItem = await OrderItem.findByPk(receivedItem.order_item_id);
      if (!orderItem) continue;

      // Update received quantity
      await orderItem.update({
        received_quantity: receivedItem.received_quantity
      });

      // Update inventory if item exists
      if (orderItem.item_id) {
        const inventoryItem = await InventoryItem.findByPk(orderItem.item_id);
        if (inventoryItem) {
          const previousQuantity = inventoryItem.quantity;
          const newQuantity = parseFloat(previousQuantity) + parseFloat(receivedItem.received_quantity);
          
          await inventoryItem.update({ quantity: newQuantity });

          // Log the inventory transaction
          await require('../models').InventoryLog.create({
            item_id: inventoryItem.id,
            transaction_type: 'in',
            quantity: receivedItem.received_quantity,
            quantity_before: previousQuantity,
            quantity_after: newQuantity,
            reference_number: order.order_number,
            supplier: order.supplier,
            note: `รับสินค้าจากคำสั่งซื้อ ${order.order_number}`,
            created_by: req.user.id
          });
        }
      }
    }

    // Check if all items are fully received
    const allItemsReceived = await OrderItem.findAll({
      where: {
        order_id: order.id,
        received_quantity: { [Op.lt]: require('sequelize').col('quantity') }
      }
    });

    if (allItemsReceived.length === 0) {
      await order.update({ status: 'delivered' });
    }

    const updatedOrder = await Order.findByPk(id, {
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
        }
      ]
    });

    res.json({
      success: true,
      message: 'Order items received successfully',
      data: updatedOrder
    });
  } catch (error) {
    console.error('Error receiving order items:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to receive order items',
      message: error.message
    });
  }
});

// DELETE /api/orders/:id - Cancel order
router.delete('/:id', authenticateToken, authorize(['admin', 'manager']), async (req, res) => {
  try {
    const { id } = req.params;

    const order = await Order.findByPk(id);
    if (!order) {
      return res.status(404).json({
        success: false,
        error: 'Order not found'
      });
    }

    if (order.status === 'delivered') {
      return res.status(400).json({
        success: false,
        error: 'Cannot cancel delivered order'
      });
    }

    await order.update({
      status: 'cancelled',
      updated_by: req.user.id
    });

    res.json({
      success: true,
      message: 'Order cancelled successfully'
    });
  } catch (error) {
    console.error('Error cancelling order:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to cancel order',
      message: error.message
    });
  }
});

module.exports = router;
