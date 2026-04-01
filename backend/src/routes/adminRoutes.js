const express = require("express");
const adminController = require("../controllers/adminController");

const router = express.Router();

router.post("/login", adminController.login);
router.post("/update-status", adminController.updateStatus);
router.post("/change-password", adminController.changePassword);
router.get("/status-history", adminController.statusHistory);

module.exports = router;
