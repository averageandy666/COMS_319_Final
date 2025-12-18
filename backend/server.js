const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");

const app = express();
app.use(cors());
app.use(express.json());

// Load products data
let productsData;
try {
  const productsPath = path.join(__dirname, "products.json");
  const fileContent = fs.readFileSync(productsPath, "utf8");
  productsData = JSON.parse(fileContent);
  console.log("✓ Products loaded successfully");
  console.log(`  - Mens: ${productsData.mens?.length || 0} products`);
  console.log(`  - Womens: ${productsData.womens?.length || 0} products`);
  console.log(`  - Gear: ${productsData.gear?.length || 0} products`);
} catch (error) {
  console.error("✗ Error loading products.json:", error.message);
  console.error("  Make sure products.json is in the same directory as server.js");
  process.exit(1);
}

// --- Product Routes ---

// Get all products (flattened array with category field)
app.get("/api/products", (req, res) => {
  console.log("GET /api/products");
  try {
    const allProducts = [
      ...(productsData.mens || []).map((p, idx) => ({ ...p, category: "mens", index: idx })),
      ...(productsData.womens || []).map((p, idx) => ({ ...p, category: "womens", index: idx })),
      ...(productsData.gear || []).map((p, idx) => ({ ...p, category: "gear", index: idx }))
    ];
    console.log(`  Returning ${allProducts.length} products`);
    res.json(allProducts);
  } catch (error) {
    console.error("  Error:", error.message);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Get products by category
app.get("/api/products/category/:category", (req, res) => {
  const { category } = req.params;
  console.log(`GET /api/products/category/${category}`);

  const products = productsData[category];

  if (!products) {
    console.log(`  Category '${category}' not found`);
    return res.status(404).json({ error: "Category not found" });
  }

  const productsWithCategory = products.map((p, idx) => ({ ...p, category, index: idx }));
  console.log(`  Returning ${productsWithCategory.length} products`);
  res.json(productsWithCategory);
});

// Get single product by category and index
app.get("/api/products/:category/:index", (req, res) => {
  const { category, index } = req.params;
  console.log(`GET /api/products/${category}/${index}`);

  const products = productsData[category];

  if (!products || !products[index]) {
    console.log(`  Product not found`);
    return res.status(404).json({ error: "Product not found" });
  }

  console.log(`  Returning product: ${products[index].name}`);
  res.json({ ...products[index], category, index: parseInt(index) });
});

// --- Mock Login Route ---
app.post("/auth/login", (req, res) => {
  const { username, password } = req.body;

  const users = {
    "adminUser": { password: "pass", role: "admin" },
    "normalUser": { password: "pass", role: "user" }
  };

  const user = users[username];

  if (!user || user.password !== password) {
    return res.json({ success: false, message: "Invalid credentials" });
  }

  res.json({ success: true, role: user.role });
});

// Admin Login
app.post("/auth/admin-login", (req, res) => {
  const { username, password } = req.body;

  if (username === "admin" && password === "admin123") {
    return res.json({ success: true, role: "admin" });
  }

  res.json({ success: false, message: "Invalid admin login" });
});

// Admin routes
app.post("/admin/create", (req, res) => {
  const newAdmin = req.body;
  res.json({
    success: true,
    message: "Admin created",
    admin: newAdmin
  });
});

app.delete("/admin/delete/:id", (req, res) => {
  const adminId = req.params.id;
  res.json({
    success: true,
    message: `Admin ${adminId} deleted`
  });
});

app.post("/admin/create-user", (req, res) => {
  const newUser = req.body;
  res.json({
    success: true,
    message: "User created by admin",
    user: newUser
  });
});

app.delete("/admin/delete-user/:id", (req, res) => {
  const id = req.params.id;
  res.json({
    success: true,
    message: `User ${id} deleted by admin`
  });
});

// User routes
app.get("/users/:id", (req, res) => {
  res.json({
    id: req.params.id,
    name: "Sample User",
    email: "user@test.com"
  });
});

app.put("/users/:id", (req, res) => {
  res.json({
    success: true,
    message: "User updated",
    updated: req.body
  });
});

// Basket routes
app.post("/basket/add", (req, res) => {
  res.json({
    success: true,
    message: "Item added to basket",
    item: req.body
  });
});

app.get("/basket", (req, res) => {
  res.json([
    { id: 1, name: "Goggles", price: 12.99 },
    { id: 2, name: "Swim Cap", price: 7.99 }
  ]);
});

// Checkout
app.post("/checkout", (req, res) => {
  res.json({
    success: true,
    message: "Checkout complete! Order placed."
  });
});

// Health check endpoint
app.get("/health", (req, res) => {
  res.json({
    status: "ok",
    message: "Backend is running",
    productsLoaded: !!productsData
  });
});

// Catch-all 404 handler
app.use((req, res) => {
  console.log(`404 - Route not found: ${req.method} ${req.path}`);
  res.status(404).json({
    error: "Route not found",
    path: req.path,
    method: req.method
  });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log("\n========================================");
  console.log(`✓ Backend server running on port ${PORT}`);
  console.log(`✓ Test at: http://localhost:${PORT}/health`);
  console.log(`✓ Products at: http://localhost:${PORT}/api/products`);
  console.log("========================================\n");
});