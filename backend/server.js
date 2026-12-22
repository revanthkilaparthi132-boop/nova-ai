
const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

const DATA_DIR = path.join(__dirname, "data");
const DATA_FILE = path.join(DATA_DIR, "users.json");

// Middleware
app.use(cors());
app.use(express.json({ limit: "20kb" }));

// Read existing users
function readUsers() {
  fs.mkdirSync(DATA_DIR, { recursive: true });

  if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, "[]", "utf8");
  }

  const data = fs.readFileSync(DATA_FILE, "utf8").trim();

  if (!data) return [];

  const users = JSON.parse(data);

  if (!Array.isArray(users)) {
    throw new Error("Invalid users.json format");
  }

  return users;
}

// Save users
function saveUsers(users) {
  fs.mkdirSync(DATA_DIR, { recursive: true });

  fs.writeFileSync(
    DATA_FILE,
    JSON.stringify(users, null, 2),
    "utf8"
  );
}

// Backend health check
app.get("/api/health", (req, res) => {
  res.status(200).json({
    status: "ok",
    service: "Nova API"
  });
});

// Account registration
app.post("/api/auth/register", (req, res) => {
  try {
    const name = String(req.body?.name || "").trim();
    const phone = String(req.body?.phone || "").trim();
    const language = String(req.body?.language || "en");

    // Remove spaces, brackets, hyphens and other formatting
    const normalizedPhone = phone.replace(/\D/g, "");

    // Validate name and Indian mobile number
    if (
      name.length < 2 ||
      name.length > 80 ||
      !/^\d{10}$/.test(normalizedPhone)
    ) {
      return res.status(400).json({
        message: "Enter a valid name and 10-digit phone number."
      });
    }

    // Read existing accounts
    const users = readUsers();

    // Check duplicate phone number
    if (
      users.some(user => user.phone === normalizedPhone)
    ) {
      return res.status(409).json({
        message: "This phone number is already registered."
      });
    }

    // Create new account
    const user = {
      id: `nova_${Date.now()}`,
      name: name,
      phone: normalizedPhone,
      language: language,
      createdAt: new Date().toISOString()
    };

    // Save account
    users.push(user);
    saveUsers(users);

    console.log("NEW ACCOUNT CREATED:", user.name);

    return res.status(201).json({
      message: "Account created successfully.",
      user: user
    });

  } catch (error) {
    console.error("REGISTER ERROR:", error);

    return res.status(500).json({
      message: "Registration failed. " + error.message
    });
  }
});

// Handle invalid JSON
app.use((err, req, res, next) => {
  console.error("SERVER ERROR:", err.message);

  if (err instanceof SyntaxError && err.status === 400) {
    return res.status(400).json({
      message: "Invalid JSON request. Please check the submitted data."
    });
  }

  return res.status(500).json({
    message: "Internal server error."
  });
});

// Start backend
app.listen(PORT, () => {
  console.log(`Nova backend running at http://localhost:${PORT}`);
});
