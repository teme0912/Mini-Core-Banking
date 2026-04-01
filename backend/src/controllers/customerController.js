const customerService = require("../services/customerService");

async function register(req, res, next) {
  try {
    const result = await customerService.registerCustomer(req.body);

    return res.status(201).json({
      success: true,
      message: "Customer registered successfully.",
      data: result
    });
  } catch (error) {
    return next(error);
  }
}

async function dashboard(req, res, next) {
  try {
    const customers = await customerService.getDashboardData();

    return res.status(200).json({
      success: true,
      data: customers
    });
  } catch (error) {
    return next(error);
  }
}

async function checkPhone(req, res, next) {
  try {
    const phone = String(req.query.phone || "").trim();
    const customer = await customerService.checkCustomerByPhone(phone);

    return res.status(200).json({
      success: true,
      exists: Boolean(customer),
      data: customer
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  register,
  dashboard,
  checkPhone
};
