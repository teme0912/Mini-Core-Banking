require("dotenv").config();

const express = require("express");
const cors = require("cors");
const path = require("path");
const customerRoutes = require("./routes/customerRoutes");
const adminRoutes = require("./routes/adminRoutes");

const app = express();
const port = Number(process.env.PORT || 5000);

app.use(cors());
app.use(express.json());

const frontendPath = path.join(__dirname, "../../frontend");
app.use(express.static(frontendPath));

app.get("/health", (req, res) => {
  res.status(200).json({ success: true, message: "Server is running" });
});

app.get("/", (req, res) => {
  res.sendFile(path.join(frontendPath, "index.html"));
});

app.use("/api/customers", customerRoutes);
app.use("/api/admin", adminRoutes);

app.use((err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  if (err.sqlState === "45000") {
    statusCode = 400;
  }

  res.status(statusCode).json({
    success: false,
    message: err.message || "Internal server error"
  });
});

app.listen(port, () => {
  console.log(`Backend running on http://localhost:${port}`);
});
