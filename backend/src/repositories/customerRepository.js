const pool = require("../config/db");

async function registerCustomer(customer) {
  const {
    category,
    clientType,
    clientName,
    email,
    phone,
    addressLine,
    dateOfBirth,
    gender,
    nationalId,
    occupation,
    guardianName,
    registrationNumber,
    taxId,
    incorporationDate,
    contactPerson,
    contactPersonId
  } = customer;

  // MySQL returns one result set per SELECT in the procedure.
  const [rows] = await pool.query(
    "CALL cr.sp_register_customer(?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
    [
      category,
      clientType,
      clientName,
      email,
      phone,
      addressLine || null,
      dateOfBirth || null,
      gender || null,
      nationalId || null,
      occupation || null,
      guardianName || null,
      registrationNumber || null,
      taxId || null,
      incorporationDate || null,
      contactPerson || null,
      contactPersonId || null
    ]
  );

  const firstResultSet = rows[0] || [];
  return firstResultSet[0] || null;
}

async function getDashboardData() {
  const [rows] = await pool.query(
    "CALL cr.sp_get_dashboard_data()"
  );

  return rows[0] || [];
}

async function findCustomerByPhone(phone) {
  const [rows] = await pool.query(
    "CALL cr.sp_find_customer_by_phone(?)",
    [phone]
  );

  const firstSet = rows[0] || [];
  return firstSet[0] || null;
}

module.exports = {
  registerCustomer,
  getDashboardData,
  findCustomerByPhone
};
