const express = require("express");
const customerController = require("../controllers/customerController");
const validateCustomer = require("../middleware/validateCustomer");

const router = express.Router();

router.post("/register", validateCustomer, customerController.register);
router.get("/dashboard", customerController.dashboard);
router.get("/check-phone", customerController.checkPhone);

module.exports = router;
