function validateCustomer(req, res, next) {
  const {
    category,
    clientType,
    clientName,
    email,
    phone,
    dateOfBirth,
    nationalId,
    guardianName,
    registrationNumber,
    taxId,
    incorporationDate,
    contactPerson
  } = req.body;

  const individualTypes = ["INDIVIDUAL_CLIENT", "MINORS", "GROUPS", "STAFFS"];
  const nonIndividualTypes = ["CORPORATE", "ASSOCIATION", "BANK", "NGOS"];

  if (!category || !clientType || !clientName || !email || !phone) {
    return res.status(400).json({
      success: false,
      message: "category, clientType, clientName, email, and phone are required."
    });
  }

  if (!["INDIVIDUAL", "NON_INDIVIDUAL"].includes(category)) {
    return res.status(400).json({
      success: false,
      message: "category must be INDIVIDUAL or NON_INDIVIDUAL."
    });
  }

  if (category === "INDIVIDUAL" && !individualTypes.includes(clientType)) {
    return res.status(400).json({
      success: false,
      message: "Invalid individual clientType."
    });
  }

  if (category === "NON_INDIVIDUAL" && !nonIndividualTypes.includes(clientType)) {
    return res.status(400).json({
      success: false,
      message: "Invalid non-individual clientType."
    });
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({
      success: false,
      message: "Please provide a valid email."
    });
  }

  if (category === "INDIVIDUAL") {
    if (!dateOfBirth || !nationalId) {
      return res.status(400).json({
        success: false,
        message: "Individual KYC requires dateOfBirth and nationalId."
      });
    }

    const dob = new Date(dateOfBirth);
    if (Number.isNaN(dob.getTime())) {
      return res.status(400).json({
        success: false,
        message: "dateOfBirth must be a valid date (YYYY-MM-DD)."
      });
    }

    const age = new Date().getFullYear() - dob.getFullYear();
    if (clientType === "MINORS" && age >= 18) {
      return res.status(400).json({
        success: false,
        message: "MINORS client must be below 18 years."
      });
    }

    if (clientType !== "MINORS" && age < 18) {
      return res.status(400).json({
        success: false,
        message: "Client must be at least 18 years old."
      });
    }

    if (clientType === "MINORS" && !guardianName) {
      return res.status(400).json({
        success: false,
        message: "guardianName is required for MINORS."
      });
    }
  }

  if (category === "NON_INDIVIDUAL") {
    if (!registrationNumber || !taxId || !incorporationDate || !contactPerson) {
      return res.status(400).json({
        success: false,
        message: "Non-individual KYC requires registrationNumber, taxId, incorporationDate, and contactPerson."
      });
    }

    const incorp = new Date(incorporationDate);
    if (Number.isNaN(incorp.getTime())) {
      return res.status(400).json({
        success: false,
        message: "incorporationDate must be a valid date (YYYY-MM-DD)."
      });
    }
  }

  return next();
}

module.exports = validateCustomer;
