const { validationResult, body, param, query } = require("express-validator");

/**
 * Higher-order middleware to run express-validator chains and catch errors uniformly.
 */
function validate(validations) {
  return async (req, res, next) => {
    // Run all validations
    for (const validation of validations) {
      const result = await validation.run(req);
      if (result.errors.length) break;
    }

    const errors = validationResult(req);
    if (errors.isEmpty()) {
      return next();
    }

    const errorList = errors.array().map((err) => ({
      field: err.path || err.param,
      message: err.msg,
      value: err.value !== undefined ? (typeof err.value === "string" && err.value.length > 50 ? `${err.value.slice(0, 50)}...` : err.value) : undefined,
    }));

    return res.status(400).json({
      success: false,
      message: errorList[0]?.message || "Validation failed",
      errors: errorList,
    });
  };
}

/**
 * Reusable validation rule sets
 */
const rules = {
  // Product validation
  productCreate: [
    body("name").isString().trim().isLength({ min: 2, max: 200 }).withMessage("Product name must be between 2 and 200 characters"),
    body("price").isFloat({ gt: 0 }).withMessage("Price must be a valid number greater than 0"),
    body("stock").optional({ nullable: true }).isInt({ min: 0 }).withMessage("Stock must be a non-negative whole integer"),
    body("minStock").optional({ nullable: true }).isInt({ min: 0 }).withMessage("Minimum stock must be a non-negative integer"),
    body("category").optional().isString().trim().isLength({ max: 100 }).withMessage("Category name is too long (max 100 chars)"),
    body("brand").optional().isString().trim().isLength({ max: 100 }).withMessage("Brand name is too long (max 100 chars)"),
    body("mrpPrice").optional({ nullable: true }).isFloat({ min: 0 }).withMessage("MRP price must be a valid non-negative number"),
    body("image").optional({ nullable: true }).isString().trim().isLength({ max: 1000 }).withMessage("Image URL is too long"),
  ],

  productUpdate: [
    body("name").optional().isString().trim().isLength({ min: 2, max: 200 }).withMessage("Product name must be between 2 and 200 characters"),
    body("price").optional().isFloat({ gt: 0 }).withMessage("Price must be a valid number greater than 0"),
    body("stock").optional({ nullable: true }).isInt({ min: 0 }).withMessage("Stock must be a non-negative whole integer"),
    body("mrpPrice").optional({ nullable: true }).isFloat({ min: 0 }).withMessage("MRP price must be a valid non-negative number"),
  ],

  productStockAdjust: [
    body("delta").isInt({ min: -10000, max: 10000 }).withMessage("Stock adjustment delta must be an integer between -10,000 and 10,000"),
  ],

  // Customer validation
  customerCreateOrRegister: [
    body("name").isString().trim().isLength({ min: 2, max: 100 }).withMessage("Full name must be at least 2 characters"),
    body("email").isString().trim().isEmail().normalizeEmail().withMessage("A valid email address is required"),
    body("phone").optional({ nullable: true, checkFalsy: true }).isString().trim().isLength({ min: 7, max: 20 }).withMessage("Phone number must be between 7 and 20 digits"),
    body("password").optional({ nullable: true, checkFalsy: true }).isString().isLength({ min: 6 }).withMessage("Password must be at least 6 characters"),
  ],

  customerAddress: [
    body("pincode").isString().trim().isLength({ min: 3, max: 20 }).withMessage("Valid PIN / Postal code is required"),
    body("line1").optional().isString().trim().isLength({ max: 240 }).withMessage("Address line 1 is too long"),
    body("street").optional().isString().trim().isLength({ max: 240 }).withMessage("Street address is too long"),
    body("city").optional().isString().trim().isLength({ max: 100 }).withMessage("City name is too long"),
    body("state").optional().isString().trim().isLength({ max: 100 }).withMessage("State name is too long"),
  ],

  // Order placement
  orderPlace: [
    body("items").isArray({ min: 1, max: 100 }).withMessage("Order must contain between 1 and 100 items"),
    body("items.*.name").isString().trim().notEmpty().withMessage("Item name is required"),
    body("items.*.price").isFloat({ min: 0 }).withMessage("Item price must be non-negative"),
    body("items.*.qty").isInt({ min: 1, max: 100 }).withMessage("Item quantity must be between 1 and 100"),
    body("customer.name").optional().isString().trim().isLength({ max: 120 }).withMessage("Customer name is too long"),
    body("customer.email").optional().isString().trim().isLength({ max: 120 }).withMessage("Customer email is too long"),
  ],

  // Ticket creation
  ticketCreate: [
    body("issue")
      .optional()
      .isString()
      .trim()
      .isLength({ min: 3, max: 200 })
      .withMessage("Issue summary must be between 3 and 200 characters"),
    body("subject")
      .optional()
      .isString()
      .trim()
      .isLength({ min: 3, max: 200 })
      .withMessage("Subject must be between 3 and 200 characters"),
    body("description")
      .optional()
      .isString()
      .trim()
      .isLength({ min: 5, max: 5000 })
      .withMessage("Description must be between 5 and 5,000 characters"),
    body("message")
      .optional()
      .isString()
      .trim()
      .isLength({ min: 5, max: 5000 })
      .withMessage("Message must be between 5 and 5,000 characters"),
    body("severity").optional().isIn(["low", "medium", "high", "critical"]).withMessage("Invalid severity value"),
    body("priority").optional().isIn(["low", "medium", "high", "urgent", "critical"]).withMessage("Invalid priority value"),
    body("attachments").optional().isArray({ max: 5 }).withMessage("Up to 5 attachments are allowed"),
  ],

  // Enquiry & Feedback
  enquiryCreate: [
    body("name").isString().trim().isLength({ min: 2, max: 100 }).withMessage("Name is required (at least 2 characters)"),
    body("email").isString().trim().isEmail().normalizeEmail().withMessage("A valid email address is required"),
    body("message").isString().trim().isLength({ min: 5, max: 3000 }).withMessage("Message must be at least 5 characters"),
  ],

  feedbackCreate: [
    body("rating").optional().isInt({ min: 1, max: 5 }).withMessage("Rating must be between 1 and 5"),
    body("feedback").isString().trim().isLength({ min: 3, max: 2000 }).withMessage("Feedback must be at least 3 characters"),
  ],
};

module.exports = {
  validate,
  rules,
};

