const API_BASE = "http://localhost:5000/api/customers";
const ADMIN_API_BASE = "http://localhost:5000/api/admin";

const welcomePageEl = document.getElementById("welcomePage");
const choicePageEl = document.getElementById("choicePage");
const checkPageEl = document.getElementById("checkPage");
const appPageEl = document.getElementById("appPage");
const startBtnEl = document.getElementById("startBtn");
const appBackBtnEl = document.getElementById("appBackBtn");
const appHomeBtnEl = document.getElementById("appHomeBtn");
const themeToggleBtnEl = document.getElementById("themeToggleBtn");
const adminToggleBtnEl = document.getElementById("adminToggleBtn");
const choiceBackBtnEl = document.getElementById("choiceBackBtn");
const choiceHomeBtnEl = document.getElementById("choiceHomeBtn");
const choiceIndividualBtnEl = document.getElementById("choiceIndividualBtn");
const choiceNonIndividualBtnEl = document.getElementById("choiceNonIndividualBtn");
const choiceCheckBtnEl = document.getElementById("choiceCheckBtn");
const checkPageBackBtnEl = document.getElementById("checkPageBackBtn");
const checkPageHomeBtnEl = document.getElementById("checkPageHomeBtn");

const adminLoginModalEl = document.getElementById("adminLoginModal");
const adminModalLoginFormEl = document.getElementById("adminModalLoginForm");
const modalAdminUsernameEl = document.getElementById("modalAdminUsername");
const modalAdminPasswordEl = document.getElementById("modalAdminPassword");
const adminModalMessageEl = document.getElementById("adminModalMessage");
const adminModalCancelBtnEl = document.getElementById("adminModalCancelBtn");

const containerEl = document.querySelector(".container");
const registrationPanelEl = document.getElementById("registrationPanel");
const dashboardPanelEl = document.getElementById("dashboardPanel");
const adminFiltersEl = document.getElementById("adminFilters");
const viewCategoryFilterEl = document.getElementById("viewCategoryFilter");
const viewStatusFilterEl = document.getElementById("viewStatusFilter");

const registerForm = document.getElementById("registerForm");
const messageEl = document.getElementById("message");
const clientTypeEl = document.getElementById("clientType");
const rowsEl = document.getElementById("customerRows");
const refreshBtn = document.getElementById("refreshBtn");
const dashboardSearchEl = document.getElementById("dashboardSearch");
const clearDashboardFiltersBtnEl = document.getElementById("clearDashboardFiltersBtn");
const dashboardLastUpdatedEl = document.getElementById("dashboardLastUpdated");

const modeLabelEl = document.getElementById("modeLabel");

const individualKycBoxEl = document.getElementById("individualKycBox");
const nonIndividualKycBoxEl = document.getElementById("nonIndividualKycBox");

const checkPhoneInputEl = document.getElementById("checkPhoneInput");
const checkPhoneBtnEl = document.getElementById("checkPhoneBtn");
const checkPhoneMessageEl = document.getElementById("checkPhoneMessage");
const checkResultCardEl = document.getElementById("checkResultCard");
const checkClientIdEl = document.getElementById("checkClientId");
const checkClientNameEl = document.getElementById("checkClientName");
const checkClientCategoryEl = document.getElementById("checkClientCategory");
const checkClientTypeEl = document.getElementById("checkClientType");
const checkClientStatusEl = document.getElementById("checkClientStatus");

const adminPanelEl = document.getElementById("adminPanel");
const adminSecureAreaEl = document.getElementById("adminSecureArea");
const adminMessageEl = document.getElementById("adminMessage");
const adminWhoEl = document.getElementById("adminWho");
const adminInfoCardEl = document.getElementById("adminInfoCard");
const adminSessionBadgeEl = document.getElementById("adminSessionBadge");

const statusUpdateFormEl = document.getElementById("statusUpdateForm");
const changePasswordFormEl = document.getElementById("changePasswordForm");
const loadHistoryBtnEl = document.getElementById("loadHistoryBtn");
const historyRowsEl = document.getElementById("historyRows");
const quickApproveBtnEl = document.getElementById("quickApproveBtn");
const quickRejectBtnEl = document.getElementById("quickRejectBtn");
const quickHoldBtnEl = document.getElementById("quickHoldBtn");

const statTotalEl = document.getElementById("statTotal");
const statPendingEl = document.getElementById("statPending");
const statApprovedEl = document.getElementById("statApproved");
const statRejectedEl = document.getElementById("statRejected");
const statHoldEl = document.getElementById("statHold");
const statusAccountNumberEl = document.getElementById("statusAccountNumber");
const newStatusEl = document.getElementById("newStatus");

let loggedInAdmin = "";
let currentStep = "welcome";
let currentTheme = localStorage.getItem("theme") || "day";
let activeRegistrationMode = "INDIVIDUAL";
let dashboardCustomers = [];

const typeMap = {
  INDIVIDUAL: ["INDIVIDUAL_CLIENT", "MINORS", "GROUPS", "STAFFS"],
  NON_INDIVIDUAL: ["CORPORATE", "ASSOCIATION", "BANK", "NGOS"]
};

function showMessage(text, type) {
  messageEl.textContent = text;
  messageEl.className = `message ${type}`;
}

function showCheckPhoneMessage(text, type) {
  checkPhoneMessageEl.textContent = text;
  checkPhoneMessageEl.className = `message ${type}`;
}

function fillCheckResult(data) {
  if (!checkResultCardEl) {
    return;
  }

  checkResultCardEl.classList.remove("hidden");
  checkClientIdEl.textContent = data.account_number || "-";
  checkClientNameEl.textContent = data.client_name || "-";
  checkClientCategoryEl.textContent = data.category || "-";
  checkClientTypeEl.textContent = data.client_type || "-";
  checkClientStatusEl.textContent = data.status || "-";
}

function clearCheckResult() {
  if (!checkResultCardEl) {
    return;
  }

  checkResultCardEl.classList.add("hidden");
  checkClientIdEl.textContent = "-";
  checkClientNameEl.textContent = "-";
  checkClientCategoryEl.textContent = "-";
  checkClientTypeEl.textContent = "-";
  checkClientStatusEl.textContent = "-";
}

function showAdminMessage(text, type) {
  if (!adminMessageEl) {
    return;
  }

  adminMessageEl.textContent = text;
  adminMessageEl.className = `message ${type}`;
}

function showAdminModalMessage(text, type) {
  if (!adminModalMessageEl) {
    return;
  }

  adminModalMessageEl.textContent = text;
  adminModalMessageEl.className = `message ${type}`;
}

function openAdminLoginModal() {
  showAdminModalMessage("", "");
  modalAdminUsernameEl.value = "";
  modalAdminPasswordEl.value = "";
  adminLoginModalEl.classList.remove("hidden");
  modalAdminUsernameEl.focus();
}

function closeAdminLoginModal() {
  adminLoginModalEl.classList.add("hidden");
}

function openAdminPanel() {
  adminPanelEl.classList.remove("hidden");
}

function closeAdminPanel() {
  adminPanelEl.classList.add("hidden");
}

function applyTheme(theme) {
  currentTheme = theme === "night" ? "night" : "day";
  document.body.setAttribute("data-theme", currentTheme);
  themeToggleBtnEl.textContent = currentTheme === "night" ? "Day" : "Night";
  localStorage.setItem("theme", currentTheme);
}

function formatDateTime(value) {
  if (!value) {
    return "-";
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "-";
  }

  return date.toLocaleString();
}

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

function setRegistrationMode(mode) {
  activeRegistrationMode = mode === "NON_INDIVIDUAL" ? "NON_INDIVIDUAL" : "INDIVIDUAL";

  const isIndividual = activeRegistrationMode === "INDIVIDUAL";
  individualKycBoxEl.classList.toggle("hidden", !isIndividual);
  nonIndividualKycBoxEl.classList.toggle("hidden", isIndividual);

  modeLabelEl.textContent = isIndividual
    ? "Current Mode: Individual Registration"
    : "Current Mode: Non-Individual Registration";

  modeLabelEl.classList.toggle("individual", isIndividual);
  modeLabelEl.classList.toggle("non-individual", !isIndividual);

  document.body.setAttribute("data-reg-mode", isIndividual ? "individual" : "non-individual");

  if (clientTypeEl) {
    clientTypeEl.innerHTML = "";
    const options = typeMap[activeRegistrationMode] || [];
    options.forEach((type) => {
      const option = document.createElement("option");
      option.value = type;
      option.textContent = type.replaceAll("_", " ");
      clientTypeEl.appendChild(option);
    });
  }
}

function setDashboardLastUpdated() {
  if (!dashboardLastUpdatedEl) {
    return;
  }

  dashboardLastUpdatedEl.textContent = "";
}

function setChoiceMode(mode) {
  const selectedMode = mode === "NON_INDIVIDUAL" ? "NON_INDIVIDUAL" : "INDIVIDUAL";
  if (choiceIndividualBtnEl) {
    choiceIndividualBtnEl.classList.toggle("active", selectedMode === "INDIVIDUAL");
  }
  if (choiceNonIndividualBtnEl) {
    choiceNonIndividualBtnEl.classList.toggle("active", selectedMode === "NON_INDIVIDUAL");
  }

  setRegistrationMode(selectedMode);
  showFlowStep("app");
}

function updateAdminModeUI() {
  const isAdmin = Boolean(loggedInAdmin);

  dashboardPanelEl.classList.toggle("hidden", !isAdmin);
  registrationPanelEl.classList.toggle("hidden", isAdmin);
  adminFiltersEl.classList.toggle("hidden", !isAdmin);
  containerEl.classList.toggle("admin-view", isAdmin);

  if (adminSessionBadgeEl) {
    adminSessionBadgeEl.textContent = isAdmin ? `Admin: ${loggedInAdmin}` : "Admin: -";
  }
}

function setAdminLoggedInState() {
  adminSecureAreaEl.classList.remove("hidden");
  adminInfoCardEl.classList.remove("hidden");
  adminWhoEl.textContent = loggedInAdmin;
  updateAdminModeUI();
}

function setAdminLoggedOutState() {
  loggedInAdmin = "";
  adminSecureAreaEl.classList.add("hidden");
  adminInfoCardEl.classList.add("hidden");
  adminWhoEl.textContent = "-";
  historyRowsEl.innerHTML = "";
  closeAdminPanel();
  updateAdminModeUI();
}

function showFlowStep(step) {
  currentStep = step;
  welcomePageEl.classList.toggle("hidden", step !== "welcome");
  choicePageEl.classList.toggle("hidden", step !== "choice");
  checkPageEl.classList.toggle("hidden", step !== "check");
  appPageEl.classList.toggle("hidden", step !== "app");

  if (adminSessionBadgeEl) {
    adminSessionBadgeEl.classList.toggle("hidden", step !== "welcome");
  }
}

function goHome() {
  setAdminLoggedOutState();
  document.body.removeAttribute("data-reg-mode");
  showFlowStep("welcome");
}

function updateSummaryCards(customers) {
  const summary = {
    TOTAL: customers.length,
    PENDING: 0,
    APPROVED: 0,
    REJECTED: 0,
    HOLD: 0
  };

  customers.forEach((customer) => {
    if (summary[customer.status] !== undefined) {
      summary[customer.status] += 1;
    }
  });

  statTotalEl.textContent = String(summary.TOTAL);
  statPendingEl.textContent = String(summary.PENDING);
  statApprovedEl.textContent = String(summary.APPROVED);
  statRejectedEl.textContent = String(summary.REJECTED);
  statHoldEl.textContent = String(summary.HOLD);
}

function syncStatusSelectionFromClientId() {
  const accountNumber = String(statusAccountNumberEl?.value || "").trim();
  if (!/^\d{4}$/.test(accountNumber)) {
    return;
  }

  const customer = dashboardCustomers.find((item) => String(item.account_number) === accountNumber);
  if (!customer) {
    showAdminMessage("Client ID not found.", "error");
    return;
  }

  const status = String(customer.status || "").toUpperCase();
  if (newStatusEl && ["PENDING", "APPROVED", "REJECTED", "HOLD"].includes(status)) {
    newStatusEl.value = status;
  }

  showAdminMessage(`Current status for ${accountNumber}: ${status}`, "success");
}

function renderDashboardRows(customers) {
  rowsEl.innerHTML = "";

  if (!customers || customers.length === 0) {
    rowsEl.innerHTML = '<tr><td colspan="10">No records found.</td></tr>';
    return;
  }

  customers.forEach((customer) => {
    const row = document.createElement("tr");
    row.dataset.accountNumber = customer.account_number;

    row.innerHTML = `
      <td>${customer.account_number}</td>
      <td>${customer.category}</td>
      <td>${customer.client_type}</td>
      <td>${customer.client_name}</td>
      <td>${customer.email}</td>
      <td>${customer.phone}</td>
      <td>${customer.age ?? "-"}</td>
      <td>${customer.status}</td>
      <td>${customer.account_number}</td>
      <td>${formatDateTime(customer.created_at)}</td>
    `;

    // Click a row to quickly target status updates.
    row.addEventListener("click", () => {
      if (statusAccountNumberEl) {
        statusAccountNumberEl.value = customer.account_number || "";
        syncStatusSelectionFromClientId();
      }
    });

    rowsEl.appendChild(row);
  });
}

function applyDashboardFilter() {
  const query = String(dashboardSearchEl.value || "").trim().toLowerCase();
  const categoryFilter = viewCategoryFilterEl.value || "ALL";
  const statusFilter = viewStatusFilterEl.value || "ALL";

  const filteredByView = dashboardCustomers.filter((customer) => {
    const categoryMatch = categoryFilter === "ALL" || customer.category === categoryFilter;
    const statusMatch = statusFilter === "ALL" || customer.status === statusFilter;
    return categoryMatch && statusMatch;
  });

  if (!query) {
    renderDashboardRows(filteredByView);
    return;
  }

  const filtered = filteredByView.filter((customer) => {
    return [
      customer.account_number,
      customer.client_name,
      customer.email,
      customer.phone,
      customer.status,
      customer.category,
      customer.client_type
    ].some((value) => String(value || "").toLowerCase().includes(query));
  });

  renderDashboardRows(filtered);
}

async function loadDashboard() {
  try {
    const response = await fetch(`${API_BASE}/dashboard`);
    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || "Failed to load dashboard");
    }

    dashboardCustomers = result.data || [];
    updateSummaryCards(dashboardCustomers);
    applyDashboardFilter();
    setDashboardLastUpdated();
    syncStatusSelectionFromClientId();
  } catch (error) {
    showAdminMessage(error.message, "error");
  }
}

async function submitStatusUpdate(newStatus) {
  if (!loggedInAdmin) {
    showAdminMessage("Login as admin first.", "error");
    return;
  }

  const accountNumber = String(statusAccountNumberEl?.value || "").trim();
  if (!/^\d{4}$/.test(accountNumber)) {
    showAdminMessage("Enter a valid 4-digit client ID.", "error");
    return;
  }

  const selectedStatus = String(newStatus || document.getElementById("newStatus")?.value || "").toUpperCase();

  if (!["PENDING", "APPROVED", "REJECTED", "HOLD"].includes(selectedStatus)) {
    showAdminMessage("Invalid status selected.", "error");
    return;
  }

  try {
    const response = await fetch(`${ADMIN_API_BASE}/update-status`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ accountNumber, newStatus: selectedStatus, adminUsername: loggedInAdmin })
    });

    const result = await response.json();
    if (!response.ok) {
      throw new Error(result.message || "Status update failed.");
    }

    showAdminMessage(`Status updated: ${result.data.old_status} -> ${result.data.new_status}`, "success");
    loadDashboard();
  } catch (error) {
    showAdminMessage(error.message, "error");
  }
}

function validatePayload(payload) {
  const normalizedPhone = normalizeEthiopianPhone(payload.phone);
  if (!normalizedPhone) {
    showMessage("Phone number must be a valid Ethiopian number (example: 0912345678).", "error");
    return false;
  }

  payload.phone = normalizedPhone;

  if (payload.category === "INDIVIDUAL") {
    if (!payload.dateOfBirth || !payload.nationalId) {
      showMessage("Individual registration requires Date of Birth and National ID.", "error");
      return false;
    }

    const age = calculateAge(payload.dateOfBirth);
    if (payload.clientType !== "MINORS" && age < 18) {
      showMessage("Individual registration requires age 18 or above.", "error");
      return false;
    }

    if (payload.clientType === "MINORS" && age >= 18) {
      showMessage("MINORS client must be below 18 years.", "error");
      return false;
    }

    if (payload.clientType === "MINORS" && !payload.guardianName) {
      showMessage("Guardian Name is required for MINORS.", "error");
      return false;
    }
  }

  if (payload.category === "NON_INDIVIDUAL") {
    if (!payload.registrationNumber || !payload.taxId || !payload.incorporationDate || !payload.contactPerson) {
      showMessage("Non-Individual registration requires Registration No, Tax ID, Incorporation Date, and Contact Person.", "error");
      return false;
    }
  }

  return true;
}

registerForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  messageEl.textContent = "";

  const isIndividual = activeRegistrationMode === "INDIVIDUAL";

  const payload = {
    category: isIndividual ? "INDIVIDUAL" : "NON_INDIVIDUAL",
    clientType: clientTypeEl.value,
    clientName: document.getElementById("clientName").value.trim(),
    email: document.getElementById("email").value.trim(),
    phone: document.getElementById("phone").value.trim(),
    addressLine: document.getElementById("addressLine").value.trim(),
    dateOfBirth: isIndividual ? document.getElementById("dateOfBirth").value : "",
    gender: isIndividual ? document.getElementById("gender").value.trim() : "",
    nationalId: isIndividual
      ? `${document.getElementById("nationalIdType")?.value || "NATIONAL_ID"}:${document.getElementById("nationalId").value.trim()}`
      : "",
    occupation: isIndividual ? document.getElementById("occupation").value.trim() : "",
    guardianName: isIndividual ? document.getElementById("guardianName").value.trim() : "",
    registrationNumber: isIndividual ? "" : document.getElementById("registrationNumber").value.trim(),
    taxId: isIndividual ? "" : document.getElementById("taxId").value.trim(),
    incorporationDate: isIndividual ? "" : document.getElementById("incorporationDate").value,
    contactPerson: isIndividual ? "" : document.getElementById("contactPerson").value.trim(),
    contactPersonId: isIndividual ? "" : document.getElementById("contactPersonId").value.trim()
  };

  if (!validatePayload(payload)) {
    return;
  }

  try {
    const response = await fetch(`${API_BASE}/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    const result = await response.json();
    if (!response.ok) {
      throw new Error(result.message || "Registration failed");
    }

    registerForm.reset();
    setRegistrationMode(activeRegistrationMode);
    showMessage(`Registered successfully. Client ID: ${result.data.account_number}`, "success");
  } catch (error) {
    showMessage(error.message, "error");
  }
});

if (checkPhoneBtnEl) {
  checkPhoneBtnEl.addEventListener("click", async () => {
    const phone = String(checkPhoneInputEl?.value || "").trim();

    if (!phone) {
      showCheckPhoneMessage("Enter phone number to check.", "error");
      return;
    }

    const normalizedPhone = normalizeEthiopianPhone(phone);
    if (!normalizedPhone) {
      showCheckPhoneMessage("Phone number must be a valid Ethiopian number (example: 0912345678).", "error");
      return;
    }

    if (checkPhoneInputEl) {
      checkPhoneInputEl.value = normalizedPhone;
    }

    try {
      const response = await fetch(`${API_BASE}/check-phone?phone=${encodeURIComponent(normalizedPhone)}`);
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Phone check failed.");
      }

      if (result.exists) {
        fillCheckResult(result.data);
        showCheckPhoneMessage(
          `Already registered: ${result.data.client_name} (Client ID ${result.data.account_number}, ${result.data.status})`,
          "error"
        );
      } else {
        clearCheckResult();
        showCheckPhoneMessage("Phone number is not registered. You can continue registration.", "success");
      }
    } catch (error) {
      clearCheckResult();
      showCheckPhoneMessage(error.message, "error");
    }
  });
}

if (adminToggleBtnEl) {
  adminToggleBtnEl.addEventListener("click", () => {
    openAdminLoginModal();
  });
}

if (adminModalCancelBtnEl) {
  adminModalCancelBtnEl.addEventListener("click", () => {
    closeAdminLoginModal();
  });
}

if (adminModalLoginFormEl) {
  adminModalLoginFormEl.addEventListener("submit", async (event) => {
    event.preventDefault();
    const username = modalAdminUsernameEl.value.trim();
    const password = modalAdminPasswordEl.value;

    if (!username || !password) {
      showAdminModalMessage("Username and password are required.", "error");
      return;
    }

    try {
      const response = await fetch(`${ADMIN_API_BASE}/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password })
      });

      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.message || "Admin login failed.");
      }

      loggedInAdmin = result.data.username;
      setAdminLoggedInState();
      closeAdminLoginModal();
      showFlowStep("app");
      openAdminPanel();
      showAdminMessage(`Welcome, ${loggedInAdmin}. You can now manage registered activities.`, "success");
      loadDashboard();
    } catch (error) {
      showAdminModalMessage(error.message, "error");
    }
  });
}

if (statusUpdateFormEl) {
  statusUpdateFormEl.addEventListener("submit", async (event) => {
    event.preventDefault();
    const newStatus = newStatusEl?.value;
    await submitStatusUpdate(newStatus);
  });
}

if (statusAccountNumberEl) {
  statusAccountNumberEl.addEventListener("input", () => {
    syncStatusSelectionFromClientId();
  });
}

if (quickApproveBtnEl) {
  quickApproveBtnEl.addEventListener("click", async () => {
    await submitStatusUpdate("APPROVED");
  });
}

if (quickRejectBtnEl) {
  quickRejectBtnEl.addEventListener("click", async () => {
    await submitStatusUpdate("REJECTED");
  });
}

if (quickHoldBtnEl) {
  quickHoldBtnEl.addEventListener("click", async () => {
    await submitStatusUpdate("HOLD");
  });
}

if (changePasswordFormEl) {
  changePasswordFormEl.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (!loggedInAdmin) {
      showAdminMessage("Login as admin first.", "error");
      return;
    }

    const oldPassword = document.getElementById("oldPassword").value;
    const newPassword = document.getElementById("newPassword").value;

    if (!oldPassword || !newPassword) {
      showAdminMessage("Old password and new password are required.", "error");
      return;
    }

    if (oldPassword === newPassword) {
      showAdminMessage("New password must be different from old password.", "error");
      return;
    }

    try {
      const response = await fetch(`${ADMIN_API_BASE}/change-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: loggedInAdmin, oldPassword, newPassword })
      });

      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.message || "Password change failed.");
      }

      showAdminMessage(result.message, "success");
      changePasswordFormEl.reset();
    } catch (error) {
      showAdminMessage(error.message, "error");
    }
  });
}

if (loadHistoryBtnEl) {
  loadHistoryBtnEl.addEventListener("click", async () => {
    if (!loggedInAdmin) {
      showAdminMessage("Login as admin first.", "error");
      return;
    }

    try {
      const response = await fetch(`${ADMIN_API_BASE}/status-history`);
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to load status history.");
      }

      historyRowsEl.innerHTML = "";
      result.data.forEach((row) => {
        const tr = document.createElement("tr");
        tr.innerHTML = `
          <td>${row.account_number}</td>
          <td>${row.client_name}</td>
          <td>${row.old_status}</td>
          <td>${row.new_status}</td>
          <td>${row.changed_by}</td>
          <td>${formatDateTime(row.changed_at)}</td>
        `;
        historyRowsEl.appendChild(tr);
      });

      if (result.data.length === 0) {
        showAdminMessage("No status history records yet.", "success");
      }
    } catch (error) {
      showAdminMessage(error.message, "error");
    }
  });
}

if (refreshBtn) {
  refreshBtn.addEventListener("click", () => {
    loadDashboard();
  });
}

if (dashboardSearchEl) {
  dashboardSearchEl.addEventListener("input", () => {
    applyDashboardFilter();
  });
}

if (viewCategoryFilterEl) {
  viewCategoryFilterEl.addEventListener("change", () => {
    applyDashboardFilter();
  });
}

if (viewStatusFilterEl) {
  viewStatusFilterEl.addEventListener("change", () => {
    applyDashboardFilter();
  });
}

if (clearDashboardFiltersBtnEl) {
  clearDashboardFiltersBtnEl.addEventListener("click", () => {
    if (dashboardSearchEl) {
      dashboardSearchEl.value = "";
    }
    if (viewCategoryFilterEl) {
      viewCategoryFilterEl.value = "ALL";
    }
    if (viewStatusFilterEl) {
      viewStatusFilterEl.value = "ALL";
    }
    applyDashboardFilter();
  });
}

if (themeToggleBtnEl) {
  themeToggleBtnEl.addEventListener("click", () => {
    applyTheme(currentTheme === "day" ? "night" : "day");
  });
}

if (startBtnEl) {
  startBtnEl.addEventListener("click", () => {
    showFlowStep("choice");
  });
}

if (appBackBtnEl) {
  appBackBtnEl.addEventListener("click", () => {
    if (loggedInAdmin) {
      goHome();
      return;
    }

    showFlowStep("choice");
  });
}

if (appHomeBtnEl) {
  appHomeBtnEl.addEventListener("click", () => {
    goHome();
  });
}

if (choiceBackBtnEl) {
  choiceBackBtnEl.addEventListener("click", () => {
    showFlowStep("welcome");
  });
}

if (choiceHomeBtnEl) {
  choiceHomeBtnEl.addEventListener("click", () => {
    goHome();
  });
}

if (choiceIndividualBtnEl) {
  choiceIndividualBtnEl.addEventListener("click", () => {
    setChoiceMode("INDIVIDUAL");
  });
}

if (choiceNonIndividualBtnEl) {
  choiceNonIndividualBtnEl.addEventListener("click", () => {
    setChoiceMode("NON_INDIVIDUAL");
  });
}

if (choiceCheckBtnEl) {
  choiceCheckBtnEl.addEventListener("click", () => {
    clearCheckResult();
    showCheckPhoneMessage("", "");
    showFlowStep("check");
  });
}

if (checkPageBackBtnEl) {
  checkPageBackBtnEl.addEventListener("click", () => {
    showFlowStep("choice");
  });
}

if (checkPageHomeBtnEl) {
  checkPageHomeBtnEl.addEventListener("click", () => {
    goHome();
  });
}

setAdminLoggedOutState();
closeAdminLoginModal();
setRegistrationMode("INDIVIDUAL");
setChoiceMode("INDIVIDUAL");
clearCheckResult();
applyTheme(currentTheme);
showFlowStep("welcome");
