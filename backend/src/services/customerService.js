const customerRepository = require("../repositories/customerRepository");

function calculateAge(dateOfBirth) {
  const today = new Date();
  const dob = new Date(dateOfBirth);
  let age = today.getFullYear() - dob.getFullYear();
  const monthDiff = today.getMonth() - dob.getMonth();

  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
    age -= 1;
  }

  return age;
}

function normalizeEthiopianPhone(phone) {
  const raw = String(phone || "").trim().replace(/[\s-]/g, "");
  if (!raw) {
    return "";
  }

  if (/^\+251[79]\d{8}$/.test(raw)) {
    return `0${raw.slice(4)}`;
  }

  if (/^251[79]\d{8}$/.test(raw)) {
    return `0${raw.slice(3)}`;
  }

  if (/^0[79]\d{8}$/.test(raw)) {
    return raw;
  }

  return "";
}

async function registerCustomer(customer) {
  const normalizedPhone = normalizeEthiopianPhone(customer.phone);
  if (!normalizedPhone) {
    const error = new Error("Phone number must be a valid Ethiopian number.");
    error.statusCode = 400;
    throw error;
  }

  customer.phone = normalizedPhone;

  if (customer.category === "INDIVIDUAL" && customer.dateOfBirth) {
    const age = calculateAge(customer.dateOfBirth);

    if (customer.clientType === "MINORS" && age >= 18) {
      const error = new Error("MINORS client must be below 18 years.");
      error.statusCode = 400;
      throw error;
    }

    if (customer.clientType !== "MINORS" && age < 18) {
      const error = new Error("Client must be at least 18 years old.");
      error.statusCode = 400;
      throw error;
    }
  }

  const result = await customerRepository.registerCustomer(customer);
  return result;
}

async function getDashboardData() {
  return customerRepository.getDashboardData();
}

async function checkCustomerByPhone(phone) {
  const normalizedPhone = normalizeEthiopianPhone(phone);
  if (!normalizedPhone) {
    const error = new Error("Phone number is required.");
    error.statusCode = 400;
    throw error;
  }

  return customerRepository.findCustomerByPhone(normalizedPhone);
}

module.exports = {
  registerCustomer,
  getDashboardData,
  checkCustomerByPhone
};
