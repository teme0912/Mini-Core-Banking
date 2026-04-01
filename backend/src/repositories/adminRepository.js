const pool = require("../config/db");

async function ensureDefaultAdmin() {
  await pool.query(
    "CREATE TABLE IF NOT EXISTS cr.admin_users (username VARCHAR(60) PRIMARY KEY, password_text VARCHAR(100) NOT NULL, updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP) ENGINE=InnoDB"
  );

  await pool.query(
    "CREATE TABLE IF NOT EXISTS cr.client_status_history (history_id INT AUTO_INCREMENT PRIMARY KEY, account_number CHAR(4) NOT NULL, old_status VARCHAR(20) NOT NULL, new_status VARCHAR(20) NOT NULL, changed_by VARCHAR(60) NOT NULL, changed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, INDEX idx_status_account (account_number)) ENGINE=InnoDB"
  );

  await pool.query(
    "INSERT INTO cr.admin_users (username, password_text) VALUES (?, ?) ON DUPLICATE KEY UPDATE username = username",
    ["temu", "1234"]
  );
}

async function adminLogin(username, password) {
  const [rows] = await pool.query("CALL cr.sp_admin_login(?, ?)", [username, password]);
  const firstSet = rows[0] || [];
  return firstSet[0] || null;
}

async function updateClientStatus(accountNumber, newStatus, adminUsername) {
  const [rows] = await pool.query("CALL cr.sp_update_client_status(?, ?, ?)", [
    accountNumber,
    newStatus,
    adminUsername
  ]);
  const firstSet = rows[0] || [];
  return firstSet[0] || null;
}

async function changeAdminPassword(username, oldPassword, newPassword) {
  const [rows] = await pool.query("CALL cr.sp_admin_change_password(?, ?, ?)", [
    username,
    oldPassword,
    newPassword
  ]);
  const firstSet = rows[0] || [];
  return firstSet[0] || null;
}

async function getStatusHistory() {
  const [rows] = await pool.query("CALL cr.sp_get_status_history()");
  return rows[0] || [];
}

module.exports = {
  ensureDefaultAdmin,
  adminLogin,
  updateClientStatus,
  changeAdminPassword,
  getStatusHistory
};
