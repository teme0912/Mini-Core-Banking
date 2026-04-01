const adminService = require("../services/adminService");

async function login(req, res, next) {
  try {
    const { username, password } = req.body;
    const data = await adminService.login(username, password);

    return res.status(200).json({
      success: true,
      message: "Admin login successful.",
      data
    });
  } catch (error) {
    return next(error);
  }
}

async function updateStatus(req, res, next) {
  try {
    const { accountNumber, newStatus, adminUsername } = req.body;

    const data = await adminService.updateStatus(accountNumber, newStatus, adminUsername);

    return res.status(200).json({
      success: true,
      message: "Client status updated.",
      data
    });
  } catch (error) {
    return next(error);
  }
}

async function changePassword(req, res, next) {
  try {
    const { username, oldPassword, newPassword } = req.body;

    const data = await adminService.changePassword(username, oldPassword, newPassword);

    return res.status(200).json({
      success: true,
      message: data.message,
      data
    });
  } catch (error) {
    return next(error);
  }
}

async function statusHistory(req, res, next) {
  try {
    const data = await adminService.statusHistory();

    return res.status(200).json({
      success: true,
      data
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  login,
  updateStatus,
  changePassword,
  statusHistory
};
