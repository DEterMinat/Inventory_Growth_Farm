const Joi = require('joi');

// Validation schemas
const inventoryItemSchema = Joi.object({
  name: Joi.string().min(2).max(100).required(),
  name_en: Joi.string().max(100).optional(),
  description: Joi.string().optional(),
  category: Joi.string().valid('seeds', 'fertilizer', 'pesticide', 'tools', 'equipment', 'other').required(),
  quantity: Joi.number().min(0).required(),
  unit: Joi.string().min(1).max(20).required(),
  min_quantity: Joi.number().min(0).required(),
  max_quantity: Joi.number().min(0).optional(),
  unit_price: Joi.number().min(0).optional(),
  supplier: Joi.string().max(100).optional(),
  location: Joi.string().max(100).optional(),
  expiry_date: Joi.date().optional(),
  batch_number: Joi.string().max(50).optional(),
  image_url: Joi.string().uri().optional()
});

const loginSchema = Joi.object({
  username: Joi.string().min(3).required(),
  password: Joi.string().min(6).required()
});

const registerSchema = Joi.object({
  username: Joi.string().min(3).max(50).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
  first_name: Joi.string().min(1).max(50).required(),
  last_name: Joi.string().min(1).max(50).required(),
  role: Joi.string().valid('admin', 'manager', 'operator', 'viewer').optional(),
  phone: Joi.string().max(20).optional()
});

const orderSchema = Joi.object({
  supplier: Joi.string().min(1).max(100).required(),
  supplier_contact: Joi.string().max(100).optional(),
  expected_delivery_date: Joi.date().optional(),
  delivery_address: Joi.string().optional(),
  note: Joi.string().optional(),
  items: Joi.array().items(
    Joi.object({
      item_id: Joi.string().uuid().optional(),
      item_name: Joi.string().min(1).max(100).required(),
      quantity: Joi.number().min(0.01).required(),
      unit: Joi.string().min(1).max(20).required(),
      unit_price: Joi.number().min(0).required(),
      note: Joi.string().optional()
    })
  ).min(1).required()
});

// Validation middleware functions
const validateInventoryItem = (req, res, next) => {
  const { error } = inventoryItemSchema.validate(req.body);
  
  if (error) {
    return res.status(400).json({
      success: false,
      error: 'Validation error',
      details: error.details.map(detail => detail.message)
    });
  }
  
  next();
};

const validateLogin = (req, res, next) => {
  const { error } = loginSchema.validate(req.body);
  
  if (error) {
    return res.status(400).json({
      success: false,
      error: 'Validation error',
      details: error.details.map(detail => detail.message)
    });
  }
  
  next();
};

const validateRegister = (req, res, next) => {
  const { error } = registerSchema.validate(req.body);
  
  if (error) {
    return res.status(400).json({
      success: false,
      error: 'Validation error',
      details: error.details.map(detail => detail.message)
    });
  }
  
  next();
};

const validateOrder = (req, res, next) => {
  const { error } = orderSchema.validate(req.body);
  
  if (error) {
    return res.status(400).json({
      success: false,
      error: 'Validation error',
      details: error.details.map(detail => detail.message)
    });
  }
  
  next();
};

// Generic validation middleware
const validate = (schema) => {
  return (req, res, next) => {
    const { error } = schema.validate(req.body);
    
    if (error) {
      return res.status(400).json({
        success: false,
        error: 'Validation error',
        details: error.details.map(detail => detail.message)
      });
    }
    
    next();
  };
};

module.exports = {
  validateInventoryItem,
  validateLogin,
  validateRegister,
  validateOrder,
  validate,
  schemas: {
    inventoryItemSchema,
    loginSchema,
    registerSchema,
    orderSchema
  }
};
