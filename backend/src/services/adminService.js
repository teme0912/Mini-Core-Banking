const adminRepository = require("../repositories/adminRepository");

async function login(username, password) {
  await adminRepository.ensureDefaultAdmin();
  const result = await adminRepository.adminLogin(username, password);

  if (!result || result.is_valid !== 1) {
    const error = new Error("Invalid admin username or password.");
    error.statusCode = 401;
    throw error;
  }

  return { username: result.username };
}

async function updateStatus(accountNumber, newStatus, adminUsername) {
  await adminRepository.ensureDefaultAdmin();
  return adminRepository.updateClientStatus(accountNumber, newStatus, adminUsername);
}

async function changePassword(username, oldPassword, newPassword) {
  if (!newPassword || newPassword.length < 4) {
    const error = new Error("New password must be at least 4 characters.");
    error.statusCode = 400;
    throw error;
  }

  return adminRepository.changeAdminPassword(username, oldPassword, newPassword);
}

async function statusHistory() {
  return adminRepository.getStatusHistory();
}

module.exports = {
  login,
  updateStatus,
  changePassword,
  statusHistory
};
